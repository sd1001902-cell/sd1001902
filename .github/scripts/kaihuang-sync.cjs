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
const stamp = docs.CHANGELOG.match(/<!-- kh-head:([a-f0-9]{40}) -->/);
if(!stamp) throw Error('Missing game history checkpoint');
const prior = stamp[1];
const readCommit = h => {
  const [time,title,...lines] = git('show','-s','--format=%ct%n%s%n%b',h).split('\n');
  const day = new Date((Number(time)+7*3600)*1000).toISOString().slice(0,10);
  const field = key => tidy((lines.find(s=>s.startsWith(key+':'))||'').slice(key.length+1));
  return {h,day,title:tidy(title),test:field('KH-Test'),next:field('KH-Next'),design:field('KH-Design')};
};
const c = readCommit(current);
const since = git('log','--first-parent','--format=%H',prior+'..HEAD','--',...paths).split('\n').filter(Boolean);
if (current!==prior && (since[0]!==current || git('merge-base',prior,current)!==prior))
  throw Error('Game history diverged. Reconcile the checkpoint before writing.');
const label = c.day+' · '+link(current);
const test = c.test || '提交未附测试结果，待验证';
const files = git('ls-tree','-r','--name-only','HEAD','--',source);
let inventory = '05 入口已变动，请核对新路径和存档兼容性。';
if(files===source){
  const body = git('show','HEAD:'+source);
  const mode = /function\s+khCloudSync\s*\(/.test(body) ? '检测到云同步逻辑，服务状态需实测'
    : /function\s+khCreateOffer\s*\(/.test(body) ? '检测到换机码逻辑，传递单次快照' : '存档流程待核对';
  inventory = '05 入口最近改动 '+link(last(source))+'。'+mode+'。';
}
const update = (name,section) => {
  const begin = '<!-- kh:auto -->', end = '<!-- /kh:auto -->', s = docs[name];
  if(s.split(begin).length!==2 || s.split(end).length!==2 || s.indexOf(end)<s.indexOf(begin))
    throw Error('Check managed block in '+name);
  docs[name] = s.slice(0,s.indexOf(begin)+begin.length)+'\n'+section+'\n'+s.slice(s.indexOf(end));
};
update('PROJECT','最近游戏提交 '+label+'。'+inventory+(c.design?'\n\n本次设计变更 · '+c.design:''));
update('PROGRESS',label+'　'+c.title+'\n\n验证记录 · '+test);
update('TODO','对应提交 '+label+'\n\n'+(c.next?'开发者交接 · '+c.next:'提交未附下一步，请按下方清单核对。')+
  (c.test?'\n\n已记录的验证范围 · '+test:'\n\n- [ ] 核验本次改动并在进度档案中写明实测结果。'));
if(since.length) {
  const additions = since.map(h=>{
    const r = readCommit(h);
    return '- '+r.day+' · '+link(h)+' '+r.title+(r.design?'。设计调整 · '+r.design:'')+(r.test?'。验证记录 · '+r.test:'');
  });
  docs.CHANGELOG=docs.CHANGELOG.replace(stamp[0],()=> '<!-- kh-head:'+current+' -->\n\n'+additions.join('\n'));
}
for(const n of names){
  const file=folder+n+'.md';
  if(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==docs[n]){
    fs.writeFileSync(file,docs[n]);
    console.log('Updated '+file);
  }
}
console.log('Game checkpoint '+current);
