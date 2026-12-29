'use strict'
// node docs/kaihuang/team/verify-liubo.cjs 周测目录 [--routes]
// 默认核对 auto-N、pilot-N 两组。--routes 额外核对 crab-N 的先蟹路线。
// 对照正式入口和固定周序验收，操作脚本的成绩单列，不用成功率代替正确性。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto'),{execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'../../..'),entry=path.join(root,'kaihuang-demo/party05/index.html')
const digest=()=>createHash('sha256').update(fs.readFileSync(entry)).digest('hex')
const sha=digest()
const teams={mage:[0,'法师','m_'],hunter:[0,'猎人','h_'],warrior:[1,'战士','w_'],rogue:[1,'刺客','r_'],paladin:[1,'圣骑士','pl_']}
// 2027-01-06 05:00 UTC 起的八个周三，与 live-atlas-weekly.cjs 同步。
const weeks=Array.from({length:8},(_,wk)=>[
  ['taotie','xiangliu','xingtian','bifang'][wk%4],wk>=1&&wk<=4?'kunhua':'jiuying'
])
const affNames={taotie:'饕餮',xiangliu:'相柳',xingtian:'刑天',bifang:'毕方',kunhua:'鲲化',jiuying:'九婴'}
const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min

function verifyPilot(r,mode){
  const crab=mode==='crab'
  assert.equal(r.first,crab?'daxie':'kui')
  assert.deepEqual(r.clears,crab?['daxie','kui','kun']:['kui','daxie','kun'],'首领击杀顺序不符')
  const {inputs:u,route}=r
  assert(integer(r.clicks,1)&&integer(u?.press,1)&&integer(u.movingTicks,1),'缺少点选、按键或移动')
  for(const k of ['select','potion','kicks','bursts'])assert(integer(u[k]),'操作计数异常 '+k)
  assert(Array.isArray(route)&&route.every(i=>integer(i)&&i<=20)&&new Set(route).size===route.length,'清组记录异常')
  assert.deepEqual(route.filter(i=>i>=18),crab?[19,18,20]:[18,19,20],'首领路线不符')
  assert(route.length>3,'缺少小怪路线')
  assert(Array.isArray(u.bar)&&u.bar.length===8&&new Set(u.bar).size===8&&
    u.bar.every(id=>typeof id==='string'&&id.startsWith(teams[r.cls][2])),'技能栏不符')
  assert(u.casts&&Object.keys(u.casts).length,'缺少实际施法')
  for(const [id,n] of Object.entries(u.casts)){
    const key=id==='w_execute'?'w_rend':id
    assert(integer(n,1)&&u.bar.includes(key),'施法异常 '+id)
  }
}

function readWeek(dir,mode,wk){
  const name=mode+'-'+wk+'.jsonl',seen=new Set()
  const lines=fs.readFileSync(path.join(dir,name),'utf8').trim().split(/\r?\n/)
  assert.equal(lines.length,5,name+' 必须恰好五队')
  return lines.map((line,i)=>{
    try{
      const r=JSON.parse(line)
      assert.equal(r.id,'liubo')
      assert.equal(r.build,sha.slice(0,12),'入口 SHA-256 不符')
      assert.equal(r.wk,wk)
      assert.equal(r.seed,45119+1911*wk,'周种子不符')
      assert.deepEqual(r.aff,weeks[wk],'周词缀不符')
      assert(typeof r.cls==='string'&&Object.hasOwn(teams,r.cls)&&!seen.has(r.cls),'带队职业未知或重复')
      seen.add(r.cls)
      assert.equal(r.ti,teams[r.cls][0],'专精不符')
      assert(r.win===true&&!Object.hasOwn(r,'error'),'未通关或存在异常')
      assert.deepEqual(r.clears?.slice().sort(),['daxie','kui','kun'],'三王击杀记录不符')
      assert.equal(r.clears[2],'kun')
      assert(integer(r.tail,80)&&r.tail<=100&&r.sup===100,'尾王或结算镇压不符')
      assert(integer(r.deaths)&&integer(r.wipes)&&r.wipes<8,'倒地或团灭记录异常')
      assert(Number.isFinite(r.time)&&integer(r.time*10,1)&&r.time>5*r.deaths&&r.time<=2160+5*r.deaths,'结算用时异常')
      // 输出秒数已舍入到一位。恰好显示 720.0 时沿用模拟器从未舍入时间断言的结算值。
      assert(typeof r.timed==='boolean'&&(r.time===720||r.timed===(r.time<720)),'限时判定不符')
      for(const [k,limit] of Object.entries({travel:65,stale:35,lag:12,pet:5})){
        assert(Number.isFinite(r[k])&&r[k]>=0&&r[k]<=limit,'寻路、战斗或跟队异常 '+k)
      }
      if(mode==='pilot'||mode==='crab')verifyPilot(r,mode)
      else for(const k of ['first','inputs','route','clicks','marks'])assert(!Object.hasOwn(r,k),'全自动混入操作脚本')
      return r
    }catch(e){throw Error(name+' 第 '+(i+1)+' 行校验失败，'+e.message)}
  })
}

function report(dir,routes){
  if(process.env.GITHUB_SHA){
    const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()
    assert.equal(head,process.env.GITHUB_SHA,'检出提交不符')
  }
  const files=fs.readdirSync(dir).filter(f=>f.endsWith('.jsonl'))
  const read=mode=>weeks.flatMap((_,wk)=>readWeek(dir,mode,wk))
  const auto=read('auto'),pilot=read('pilot'),crab=routes?read('crab'):[]
  const series=[['全自动',auto],['先夔',pilot]]
  if(routes)series.push(['先蟹',crab])
  const count=weeks.length*series.length
  assert.equal(files.length,count,'目录应只有 '+count+' 份周测 JSONL')
  assert.equal(digest(),sha,'验收期间入口发生变化')
  const sum=(rows,key)=>rows.reduce((n,r)=>n+Number(r[key]),0)
  const timed=rows=>sum(rows,'timed')+'/'+rows.length
  const mean=rows=>(sum(rows,'time')/rows.length).toFixed(1)
  const range=rows=>{
    const t=rows.map(r=>r.tail),lo=Math.min(...t),hi=Math.max(...t)
    return lo===hi?lo+'%':lo+'%–'+hi+'%'
  }
  const overall=(label,rows,goal)=>{
    const rate=100*sum(rows,'timed')/rows.length,delta=rate-goal
    return '| '+[label,rows.length+'/'+rows.length,timed(rows),rate.toFixed(1)+'%','约 '+goal+'%',(delta>0?'+':'')+delta.toFixed(1),
      mean(rows),range(rows),sum(rows,'deaths'),sum(rows,'wipes')].join(' | ')+' |'
  }
  const split=(label,select)=>{
    const groups=series.map(([,rows])=>rows.filter(select))
    return '| '+[label,...groups.flatMap(rows=>[timed(rows),mean(rows)])].join(' | ')+' |'
  }
  const md=[
    '## 流波海墟 · 五队八周',
    '',
    '入口 SHA-256 `'+sha+'`。'+(auto.length+pilot.length+crab.length)+' 局均核对入口指纹前 12 位、队伍、周词缀、种子、击杀、镇压与限时。',
    '20 层，T3 一阶核心，熟练度 11。12 分钟含每次倒地 5 秒。固定按键'+(routes?'分别以夔和大蟹开局':'以夔开局')+'，供对照熟练手动目标，未测真人。',
    '',
    '| 模式 | 通关 | 限时 | 限时率 | B 档参考 | 差距（百分点） | 平均秒 | 尾王镇压 | 倒地 | 团灭 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    overall('全自动',auto,20),overall('固定按键 · 先夔',pilot,60),
    ...(routes?[overall('固定按键 · 先蟹',crab,60),overall('固定按键 · 两路合计',pilot.concat(crab),60)]:[]),
    '',
    '| 带队职业或周次 |'+series.map(([name])=>' '+name+'限时 | 平均秒 |').join(''),
    '| --- |'+' ---: | ---: |'.repeat(series.length),
    ...Object.entries(teams).map(([cls,[,name]])=>split(name,r=>r.cls===cls)),
    ...weeks.map((aff,wk)=>split('第 '+(wk+1)+' 周 · '+aff.map(id=>affNames[id]).join('、'),r=>r.wk===wk)),
    ''
  ].join('\n')
  console.log(md)
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,md+'\n')
}

const [dir,flag,...extra]=process.argv.slice(2)
if(!dir||dir.startsWith('--')||extra.length||(flag!==undefined&&flag!=='--routes'))
  throw Error('用法：node docs/kaihuang/team/verify-liubo.cjs 周测目录 [--routes]')
report(dir,flag==='--routes')
