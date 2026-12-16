// Run at the repository root in a full Git checkout. No network calls or packages.
'use strict';
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const git = (...args) => execFileSync('git',args,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
const folder = 'docs/kaihuang/';
const names = ['PROJECT','PROGRESS','TODO','CHANGELOG'];
const docs = Object.fromEntries(names.map(n => [n,fs.readFileSync(folder+n+'.md','utf8').replace(/\r\n/g,'\n')]));
const paths = ['kaihuang-demo/party05','kaihuang'];
const source = 'kaihuang-demo/party05/index.html';
const url = 'https://github.com/sd1001902-cell/sd1001902/commit/';
const link = h => '[`'+h.slice(0,8)+'`]('+url+h+')';
const tidy = s => s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ')
  .replace(/\s+/g,' ').trim().slice(0,210)
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/[\x60\\*_[\]~|@]/g,c=>'&#'+c.charCodeAt(0)+';');
const last = (...p) => git('log','--first-parent','-1','--format=%H','HEAD','--',...p);
const current = last(...paths);
if(!/^[a-f0-9]{40}$/.test(current)) throw Error('No game commit');
const stamps = [...docs.CHANGELOG.matchAll(/<!-- kh-head:([a-f0-9]{40}) -->/g)];
if(stamps.length!==1) throw Error('Expected exactly one game history checkpoint');
const [stamp] = stamps;
const prior = stamp[1];
const readCommit = h => {
  const [time,parents,title,...lines] = git('show','-s','--format=%ct%n%P%n%s%n%b',h).split('\n');
  const day = new Date((Number(time)+7*3600)*1000).toISOString().slice(0,10);
  // A GitHub merge title often has no handoff. Preserve the merged game notes too.
  const merged = parents.includes(' ')
    ? git('log','--no-merges','--reverse','--format=%B',h+'^1..'+h,'--',...paths).split('\n') : [];
  const fields = (rows,key) => rows.filter(s=>s.startsWith(key+':')).map(s=>tidy(s.slice(key.length+1))).filter(Boolean);
  const field = key => [...new Set([...fields(merged,key), ...fields(lines,key)])].join(' / ');
  return {h,day,title:tidy(title),test:field('KH-Test'),next:field('KH-Next'),design:field('KH-Design')};
};
const c = readCommit(current);
const since = git('log','--first-parent','--format=%H',prior+'..HEAD','--',...paths).split('\n').filter(Boolean);
if (current!==prior && (since[0]!==current || git('merge-base',prior,current)!==prior))
  throw Error('Game history diverged. Reconcile the checkpoint before writing.');
const label = c.day+' · '+link(current);
const test = c.test || '提交未附测试结果，待验证';
// Index paths and object IDs only. The generated HTML contains large inline images.
const root = paths[0]+'/';
const files = git('ls-tree','-r','--name-only','-z','HEAD','--',paths[0]).split('\0').filter(Boolean);
const modules = files.filter(p=>p.startsWith(root+'src/'));
const groups = new Map();
for (const path of modules) {
  const parts = path.slice((root+'src/').length).split('/');
  const group = parts.length>1 ? parts[0] : '';
  groups.set(group,(groups.get(group)||0)+1);
}
const index = [...groups].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([group,n])=>{
  const target = group ? encodeURIComponent(group)+'/' : '';
  return '['+tidy(group||'根目录')+' · '+n+'](../../'+root+'src/'+target+')';
});
let inventory = '05 入口已变动，请核对新路径和存档兼容性。';
if(files.includes(source)){
  inventory = '05 入口最近改动 '+link(last(source))+'，文件哈希 `'+git('rev-parse','HEAD:'+source)+'`。';
}
if(index.length) inventory += '\n\n05 源码共 '+modules.length+' 个文件（含图片），按目录列出数量。\n\n'+index.join(' · ');
else inventory += '\n\n未找到 05 源码目录，请核对构建路径。';
const update = (name,section) => {
  const begin = '<!-- kh:auto -->', end = '<!-- /kh:auto -->', s = docs[name];
  if(s.split(begin).length!==2 || s.split(end).length!==2 || s.indexOf(end)<s.indexOf(begin))
    throw Error('Check managed block in '+name);
  docs[name] = s.slice(0,s.indexOf(begin)+begin.length)+'\n'+section+'\n'+s.slice(s.indexOf(end));
};
update('PROJECT','最近游戏提交 '+label+'。'+inventory+'\n\n本次设计记录 · '+(c.design||'提交未附设计说明，按下方基线和实际代码核对。'));
update('PROGRESS',label+'　'+c.title+'\n\n验证记录 · '+test);
update('TODO','对应提交 '+label+'\n\n'+(c.next?'提交时的建议（完成情况见下方清单） · '+c.next:'提交未附下一步，请按下方清单核对。')+
  (c.test?'\n\n已记录的验证范围 · '+test:'\n\n- [ ] 核验本次改动并在进度档案中写明实测结果。'));
if(since.length) {
  const additions = since.map(h=>{
    const r = readCommit(h);
    return ['- '+r.day+' · '+link(h)+' '+r.title,
      r.design && '  - 设计 · '+r.design,
      '  - 验证 · '+(r.test||'提交未附测试结果，待验证'),
      r.next && '  - 当时的下一步 · '+r.next].filter(Boolean).join('\n');
  });
  docs.CHANGELOG=docs.CHANGELOG.replace(stamp[0],()=> '<!-- kh-head:'+current+' -->\n\n'+additions.join('\n'));
}
const check = process.argv.includes('--check');
for(const n of names){
  const file=folder+n+'.md';
  if(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==docs[n]){
    if(check) {
      console.error('Stale '+file);
      process.exitCode=1;
    } else {
      fs.writeFileSync(file,docs[n]);
      console.log('Updated '+file);
    }
  }
}
console.log('Game checkpoint '+current);
