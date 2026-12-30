'use strict';
/* 一台机器干自己那一份：node shard.cjs 第几台 一共几台。任务清单在 plan.json。 */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync,spawn}=require('node:child_process');
const S=+process.argv[2],N=+process.argv[3],root=__dirname,P=JSON.parse(fs.readFileSync(path.join(root,'plan.json'),'utf8')),out=path.join(root,'out'),t0=Date.now();
fs.mkdirSync(out,{recursive:true});
// 压缩过的数据先解开
for(const f of fs.existsSync(path.join(root,'data'))?fs.readdirSync(path.join(root,'data')):[])if(f.endsWith('.gz')&&!fs.existsSync(path.join(root,'data',f.slice(0,-3))))fs.writeFileSync(path.join(root,'data',f.slice(0,-3)),require('node:zlib').gunzipSync(fs.readFileSync(path.join(root,'data',f))));
// 1. 把任务拆成小份。kind: rv 按格子乘种子拆；ks 按单趟拆；dm 按流派和档位拆；raw 不拆；test 跑游戏自带的测试，一个文件一份
const units=[];
for(const T of P.tasks){
  const C=T.chunk||12;let L=[];
  if(T.kind==='rv'){for(const c of T.arg.cells){const [a,b]=c.n;for(let i=a;i<b;i++)L.push({...c,n:[i,i+1]})}
    for(let k=0;k*C<L.length;k++)units.push({T,arg:{...T.arg,cells:L.filter((_,j)=>j%Math.ceil(L.length/C)===k)},cost:(T.sec||2.2)*C})}
  else if(T.kind==='ks'){for(const r of T.arg.runs)for(let i=0;i<(T.rep||1);i++)L.push({...r,n:1,from:(r.from||0)+i});
    for(let k=0;k*C<L.length;k++)units.push({T,arg:{...T.arg,runs:L.filter((_,j)=>j%Math.ceil(L.length/C)===k)},cost:(T.sec||1.4)*C})}
  else if(T.kind==='dm'){for(const g of T.arg.gear)for(const s of T.specs)units.push({T,arg:{...T.arg,gear:[g],specs:[s]},cost:T.sec||3})}
  else if(T.kind==='rp'){const n=JSON.parse(fs.readFileSync(path.join(root,'data',T.data),'utf8')).map((o,i)=>[o,i]).filter(([o])=>!T.only||T.only.includes(o.dg+o.h)||T.only.includes(o.b)).map(x=>x[1]);
    for(let k=0;k*C<n.length;k++)units.push({T,arg:{...T.arg,data:path.join(root,'data',T.data),idx:n.filter((_,j)=>j%Math.ceil(n.length/C)===k)},cost:(T.sec||2.6)*C*(T.arg?.rep||1)})}
  else if(T.kind==='test'){for(const f of execFileSync('git',['ls-tree','--name-only',P.versions[T.ver].ref+':kaihuang-demo/party05/tests'],{encoding:'utf8'}).split('\n').filter(f=>/-test\.cjs$/.test(f)))units.push({T,file:f,cost:T.sec||12})}
  else if(T.kind==='cmd')units.push({T,file:T.file,args:T.args||[],cost:T.sec||30});      // 跑仓库里带参数的脚本，原样留下输出
  else if(T.kind==='py')units.push({T,py:T.file,args:T.args||[],cost:T.sec||60});      // 真浏览器脚本 sim/ui/jobs/ 下，图片放 $KH_OUT
  else units.push({T,arg:T.arg,cost:T.sec||20});
}
units.forEach((u,i)=>u.id=i);
// 2. 大的先分，每次给最闲的那台。每台算出来的分法一样，所以不用商量
const load=Array(N).fill(0),mine=[];
for(const u of units.filter(u=>u.arg?.cells?.length!==0&&u.arg?.runs?.length!==0).sort((a,b)=>b.cost-a.cost||a.id-b.id)){let k=0;for(let i=1;i<N;i++)if(load[i]<load[k])k=i;load[k]+=u.cost;if(k===S)mine.push(u)}
// 3. 备好要测的那几版网页
const V={};
// 真浏览器：机器自带 Chrome。中文字体、playwright 和取代码同时进行，省一半准备时间；要苹果内核的再装 webkit，要解码声音的再装 ffmpeg
const later=[];
if(mine.some(u=>u.py)){
  const bg=c=>new Promise(r=>spawn('bash',['-c',c],{stdio:['ignore','ignore','inherit']}).on('close',r)),ff=mine.some(u=>u.py&&(u.T.ffmpeg||/^asset/.test(u.T.name)))?' ffmpeg':'',wk=mine.some(u=>u.py&&u.T.webkit);
  later.push((async()=>{
    const pip=bg('pip install -q --break-system-packages playwright pillow numpy >/dev/null 2>&1 || pip install -q playwright pillow numpy');
    await bg('(sudo apt-get update -qq; sudo apt-get install -y -qq --no-install-recommends fonts-noto-cjk'+ff+') >/dev/null 2>&1 || true');await pip;
    if(wk)await bg('python3 -m playwright install --with-deps webkit >/dev/null 2>&1');
  })());
}
for(const name of new Set(mine.filter(u=>u.file||u.py).map(u=>u.T.ver))){  // 自带测试要整个目录和一个画布库
  const d=path.join(root,'ver','full_'+name),git=(...a)=>execFileSync('git',a,{stdio:['ignore','ignore','inherit']});
  git('worktree','add','-f','--no-checkout','--detach',d,P.versions[name].ref);git('-C',d,'sparse-checkout','set','kaihuang-demo/party05','docs/kaihuang','.github');git('-C',d,'checkout','-q',P.versions[name].ref);
  V['full_'+name]=path.join(d,'kaihuang-demo/party05');
  if(!fs.existsSync(path.join(root,'ver/nm'))&&mine.some(u=>u.file))execFileSync('npm',['i','--silent','--no-audit','--no-fund','--prefix',path.join(root,'ver/nm'),'@napi-rs/canvas'],{stdio:['ignore','ignore','inherit']});
}
for(const name of new Set(mine.filter(u=>!u.file&&!u.py).map(u=>u.T.ver))){
  const v=P.versions[name],d=path.join(root,'ver',name);fs.mkdirSync(d,{recursive:true});
  const show=f=>execFileSync('git',['show',v.ref+':kaihuang-demo/party05/'+f],{maxBuffer:1<<28});
  fs.writeFileSync(path.join(d,'index.html'),show('index.html'));fs.writeFileSync(path.join(d,'heroic-gear-sim.cjs'),show('tests/heroic-gear-sim.cjs'));
  if(v.diff)execFileSync('patch',['-s',path.join(d,'index.html'),path.join(root,'diff',v.diff)]);
  let h=fs.readFileSync(path.join(d,'index.html'),'utf8');
  // 正式版没有自动补人。模拟要快速组队，把补人的代码放回这份网页
  const seam='return {open,apply,replace,chatSlots};',open=h.includes('function fill(q)')?'return {open,apply,replace,chatSlots,roster,fill};':fs.readFileSync(path.join(root,'js/fill.txt'),'utf8')+'\n  return {open,apply,replace,chatSlots,roster,fill};';
  for(const [a,b] of [[seam,open],...(v.sub||[])]){if(h.split(a).length!==2)throw Error(name+' 找不到要换的那句：'+a);h=h.replace(a,()=>b)}
  fs.writeFileSync(path.join(d,'index.html'),h);V[name]=path.join(d,'index.html');
}
let t1=Date.now();const cpu=os.availableParallelism?.()||os.cpus().length;let bad=0,busy=0;
const test=u=>new Promise(r=>{
  const s=Date.now(),d=V['full_'+u.T.ver];let o='';
  const p=spawn('node',['tests/'+u.file,...(u.args||[])],{cwd:d,env:{...process.env,NODE_PATH:path.join(root,'ver/nm/node_modules'),...(u.T.env||{})},stdio:['ignore','pipe','pipe'],timeout:1200000});
  p.stdout.on('data',b=>o=(o+b).slice(u.args?-200000:-4000));p.stderr.on('data',b=>o=(o+b).slice(u.args?-200000:-4000));
  p.on('close',c=>{busy+=Date.now()-s;fs.writeFileSync(path.join(out,u.T.name+'.'+u.id+'.txt'),u.args?o+(c?'\n!! 退出码 '+c:'')+'\n':JSON.stringify({test:u.file,ok:c===0?1:0,sec:+((Date.now()-s)/1000).toFixed(1),...(c===0?{}:{tail:o.slice(-1500)})})+'\n');r()});
});
const pyrun=u=>new Promise(r=>{
  const s=Date.now(),od=path.join(out,'img',u.T.name+'.'+u.id),f=fs.openSync(path.join(out,u.T.name+'.'+u.id+'.txt'),'w');fs.mkdirSync(od,{recursive:true});
  const p=spawn('python3',[path.join(root,'ui','jobs',u.py),...u.args.map(String)],{cwd:path.join(root,'ui'),env:{...process.env,PYTHONPATH:path.join(root,'ui'),PYTHONUNBUFFERED:'1',KH_ROOT:V['full_'+u.T.ver],KH_OUT:od,...(u.T.env||{})},stdio:['ignore',f,f],timeout:(u.T.limit||Math.min(1500,Math.max(420,4*(u.T.sec||60))))*1000});
  p.on('close',c=>{fs.closeSync(f);busy+=Date.now()-s;if(c!==0){bad++;fs.appendFileSync(path.join(out,u.T.name+'.'+u.id+'.txt'),'\n!! 退出码 '+c+'\n')}r()})
});
const go=u=>u.py?pyrun(u):u.file?test(u):new Promise(r=>{
  const base=path.join(out,u.T.name+'.'+u.id),af=path.join(os.tmpdir(),'arg'+u.id+'.json');fs.writeFileSync(af,typeof u.arg==='string'?u.arg:JSON.stringify(u.arg??{}));
  const s=Date.now(),f=fs.openSync(base+'.txt','w');
  const p=spawn('node',[path.join(root,'run.cjs'),...u.T.js.map(j=>path.join(root,'js',j)),'--html='+V[u.T.ver],...(u.arg===undefined?[]:['--arg=@'+af])],{stdio:['ignore',f,f],timeout:2280000});
  p.on('close',c=>{fs.closeSync(f);busy+=Date.now()-s;if(c){bad++;fs.appendFileSync(base+'.txt','\n!! 退出码 '+c+'\n')}r()});
});
(async()=>{await Promise.all(later);t1=Date.now();const q=mine.slice();await Promise.all(Array.from({length:cpu},async()=>{for(let u;u=q.shift();)await go(u)}));
  const info={shard:S,cpu,units:mine.length,bad,prep:(t1-t0)/1000,sec:(Date.now()-t1)/1000,busy:busy/1000,start:t0,end:Date.now()};
  fs.writeFileSync(path.join(out,'info.'+S+'.json'),JSON.stringify(info));console.log(info)})();
