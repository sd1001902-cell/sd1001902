'use strict';
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const script = path.join(__dirname,'kaihuang-sync.cjs');
assert.ok(fs.existsSync(script), 'Missing ' + script);
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-docs-'));
const exec = (cmd,...args) => execFileSync(cmd,args,{cwd,encoding:'utf8',stdio:'pipe'}).trim();
const git = (...args) => exec('git',...args);
const sync = () => exec(process.execPath, script);
const write = (p, body) => {
  const f = path.join(cwd,p);
  fs.mkdirSync(path.dirname(f),{recursive:true});
  fs.writeFileSync(f,body);
};
const read = p => fs.readFileSync(path.join(cwd,p),'utf8');
const commit = (title, body='') => {
  git('add','-A');
  git('commit','-qm',title,...(body?['-m',body]:[]));
  return git('rev-parse','HEAD');
};
const game = 'kaihuang-demo/party05/';
const doc = n => 'docs/kaihuang/'+n+'.md';
const names = ['PROJECT','PROGRESS','TODO','CHANGELOG'];
const docs = () => Object.fromEntries(names.map(n=>[n,read(doc(n))]));
const once = (s,needle) => assert.equal(s.split(needle).length-1,1,'Expected once: '+needle);
const check = sha => {
  const d=docs();
  for(const [name,body] of Object.entries(d)) {
    assert.ok(body.includes(sha),name+' missing '+sha);
    assert.ok(body.startsWith('# 开荒 · '+name+'\n\n保留手写序言 ' + name + '\n'), name+' damaged prefix');
    assert.ok(body.endsWith('\n保留手写末段 '+name+'\n'),name+' damaged suffix');
  }
  once(d.CHANGELOG,'<!-- kh-head:'+sha+' -->');
  sync();
  assert.deepEqual(docs(),d,'rerun changed generated files');
  exec(process.execPath,script,'--check');
  return d;
};
try {
  git('init','-q','-b','main');
  git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid');
  git('config','commit.gpgSign','false');
  write(game+'index.html','<script>function khCloudSync(){}</script>\n');
  write(game+'src/game.js','// start\n');
  write(game+'src/save/cloud.js','function khCloudSync(){}\n');
  const initial=commit('基础版本');
  for (const n of names) {
    const block = n==='CHANGELOG'?'<!-- kh-head:'+initial+' -->':'<!-- kh:auto -->\n待替换\n<!-- /kh:auto -->';
    write(doc(n),'# 开荒 · '+n+'\n\n保留手写序言 '+n+'\n'+block+'\n保留手写末段 '+n+'\n');
  }
  commit('档案初始版本');
  const patch = (i, file) => {
    write(game+file,'// iteration '+i+'\n');
    return commit('迭代标题'+i, 'KH-Design: 设计选择'+i+'。\nKH-Test: 临时角色验证'+i+'。\nKH-Next: 下次核对'+i+'。');
  };
  const first=patch(1,'src/raid/weekly.js');
  write('elsewhere.txt','unrelated 1');
  const unrelated=commit('其他项目');
  const second=patch(2,'src/ui/cloud.js');
  const before=docs();
  assert.throws(()=>exec(process.execPath,script,'--check'));
  assert.deepEqual(docs(),before,'check must never write');
  sync();
  const d=check(second);
  assert.ok(d.PROJECT.includes('src/raid/') && d.PROJECT.includes('src/ui/'));
  assert.ok(d.PROJECT.includes(git('rev-parse','HEAD:'+game+'index.html')));
  for (const i of [1,2]) for(const token of ['迭代标题','设计选择','临时角色验证','下次核对']) once(d.CHANGELOG, token+i);
  assert.ok(!d.CHANGELOG.includes(unrelated));
  assert.ok(d.CHANGELOG.indexOf(second)<d.CHANGELOG.indexOf(first));
  assert.ok(d.PROJECT.includes('设计选择2'));
  assert.ok(d.PROGRESS.includes('临时角色验证2'));
  assert.ok(d.TODO.includes('下次核对2'));
  console.log('PASS  连续提交、三项交接字段、四档版本、手写内容、重复执行');
  commit('记录档案');
  write('other/index.html','other website');
  commit('无关页面');
  sync();
  assert.deepEqual(docs(),d);
  console.log('PASS  仅改档案和无关目录不推进游戏记录');
  write(game+'src/gear/sets.js','// later\n');
  const noTest=commit('仅改套装');
  sync();
  const unknown=check(noTest);
  assert.match(unknown.PROGRESS,/待[验证测]|未[附验记提测填说列]|没有[验测]/);
  assert.doesNotMatch(unknown.PROGRESS,/验证通过|测试通过|临时角色验证2/);
  assert.ok(unknown.CHANGELOG.includes('下次核对1') && unknown.CHANGELOG.includes('下次核对2'));
  commit('记录待验证');
  console.log('PASS  无测试信息时不沿用旧结论，保留历史待办');
  git('switch','-qc','feature');
  patch(3,'src/player/mounts.js');
  git('switch','-q','main');
  git('merge','--no-ff','-qm','合并坐骑校验','feature');
  const merge=git('rev-parse','HEAD');
  sync();
  const merged=check(merge);
  for(const token of ['设计选择3','临时角色验证3','下次核对3']) once(merged.CHANGELOG,token);
  commit('合并记录');
  console.log('PASS  主线合并提交推进四份档案');
  write('kaihuang/index.html','<!doctype html>\n');
  const legacy=commit('旧入口');
  sync();
  check(legacy);
  commit('旧入口记录');
  console.log('PASS  旧入口变更触发记录');
  patch(4,'src/gear/sets.js');
  for(const name of names) {
    const original=read(doc(name));
    const damaged=original.replace(/<!-- kh(?::auto|-head:[a-f0-9]{40}) -->/,'');
    assert.notEqual(damaged,original,'missing marker in fixture '+name);
    write(doc(name),damaged);
    const broken=docs();
    assert.throws(sync, 'must fail with missing marker in '+name);
    assert.deepEqual(docs(),broken,'partial writes after damaged marker in '+name);
    write(doc(name),original);
  }
  console.log('PASS  逐份破坏标记均中止，未部分写入');
  const duplicate=read(doc('CHANGELOG'))+'\n<!-- kh-head:'+legacy+' -->\n';
  write(doc('CHANGELOG'),duplicate);
  const snapshot=docs();
  assert.throws(sync);
  assert.deepEqual(docs(),snapshot);
  console.log('PASS  重复的历史标记会中止同步');
} finally {
  fs.rmSync(cwd,{recursive:true,force:true});
}
