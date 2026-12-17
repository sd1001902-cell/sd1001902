'use strict';
// 仅在 Node 模拟中加载。每次锁道后横移，金色窗口中段按闸。按原拍间隔回奏。
function ntChapelGuide(g,b,n,j){
  if(!j)return;
  const p=g.player,h=ntChapelPane();
  if(j.kind==='horse'){
    const q=j.wave;
    if(q){
      if(g.t<q.start+.26)return;
      p.mx=p.my=0;
      if(Math.abs(p[q.cross]-q.track)<q.radius+38){
        const pos=ntCavalryExit(b,p,q);
        moveTo(p,pos.x,pos.y,4);
      }
      g.input.mx=p.mx;g.input.my=p.my;
    }else if(j.gate&&!j.gate.cut&&!j.gate.caught&&j.gate.progress>=.46){
      return ntChapelTap(g,b,n,j,0,0,h);
    }
  }else if(j.kind==='note'&&j.answering&&!j.result&&g.t>=j.reply+.28+j.index*j.step){
    const i=j.reverse?j.seq.length-j.index-1:j.index;
    return ntChapelTap(g,b,n,j,0,0,{x:h.x+72*(j.seq[i]-1),y:h.y});
  }
}
module.exports=ntChapelGuide;

function testChapel(){
  function fight(mob,cls,heroic,late,edge=0,seed=45119){
    const ch=newChar('seal','human',cls,'试奏');
    ch.lv=40;
    const list=raidBosses('night');
    const g=newDungeon(charStats(ch),'night',seed,{from:0,done:list.slice(0,list.indexOf(mob)),heroic});
    if(!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===mob),p=g.player;
    g.t=17;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*16;u.y=u.py=b.y+100+i*4});
    p.target=b.id;
    engage(g,b,p);raidMapTick(g,TICK);
    assert.equal(g.seal.b,b.id);
    g.seal.closed=1;
    for(const u of g.party)u.sealIn=1;
    if(late)b.hp=Math.floor(b.hpMax*.46);
    if(edge){
      const r=b.arena.r-42;
      p.x=b.arena.x+r*dcos(edge);p.y=b.arena.y+r*dsin(edge);
      b.x=b.arena.x+r*dcos(edge+.38);b.y=b.arena.y+r*dsin(edge+.38);
    }
    ntStart(g,b);ntBegin(g,b);
    const n=g.night,j=n.cast;
    assert.equal(j.kind,mob==='nt_rider'?'horse':'note');
    if(j.kind==='note'){
      assert.equal(j.seq.length,late?4:3);
      assert.equal(j.reverse,late);
      assert.equal(new Set(j.seq).size,3);
    }
    return {g,p,b,n,j};
  }
  function until(s,stop,drive){
    const {g,p,b,n,j}=s;
    while(g.state==='play'&&n.cast===j&&!stop?.(s)&&g.t<j.t0+13){
      if(drive)ntChapelGuide(g,b,n,j);
      tickG(g);
      assert(dist(b,b.arena)<b.arena.r);
      g.ev.length=0;
    }
    assert(g.t<j.t0+13);
  }
  function press(s,i=1,world=false){
    const {g,p,b,n,j}=s,m=ntChapelPane();
    m.x+=72*(i-1);
    if(!world)return ntEncounterTap(g,m);
    return ntChapelTap(g,b,n,j,CAM.x+(m.x-LW/2-CAM.sx)/VIEW.z,CAM.y+(m.y-LH/2-CAM.sy)/(VIEW.z*KY));
  }
  let count=0;
  for(const mob of ['nt_rider','nt_siren'])for(const cls of ['priest','warrior','mage','rogue']){
    for(const heroic of [true,false])for(const late of [true,false]){
      for(const edge of [0,count*.73+.31]){
        const s=fight(mob,cls,heroic,late,edge,45119+count);
        until(s,null,true);
        const {g,b,n,j}=s;
        const label=[mob,cls,heroic,late,edge,g.t,g.state,n.failure,j.hits].join(' ');
        assert.equal(n.cast,null,label);
        assert.equal(n.won,1,label);
        assert(n.weak>g.t,label);
        if(mob==='nt_rider'){
          assert.equal(j.hits,0,label);
          assert.equal(j.sweeps,2,label);
          assert.equal(j.round,1,label);
          assert.equal(g.byId[n.head].mob,'nt_head');
          assert(dist(g.byId[n.head],b.arena)<b.arena.r);
        }else{
          assert.equal(j.bad,0,label);
          assert.equal(j.index,j.seq.length,label);
        }
        count++;
      }
    }
  }
  const rider=()=>fight('nt_rider','warrior',true,false);
  const choir=()=>fight('nt_siren','priest',false,true);
  // 无伤首闸奖励仅结算一次，回马及受击后仍有正常的八秒头颅窗口。
  for(const [dodge,retry] of [[true,false],[true,true],[false,false]]){
    const v=rider(),{g,b,n,j}=v;
    until(v,()=>!!j.gate,dodge);
    if(retry){assert(press(v));until(v,()=>j.round===2)}
    until(v,()=>ntGateOpen(j));
    const hp=b.hp;
    assert(press(v));
    assert(press(v));
    ntTickCast(g,b,n,j,TICK);
    assert.equal(hp-b.hp,dodge&&!retry?Math.round(b.hpMax*.015):0);
    assert(n.head&&n.won===1&&n.wake===g.t+8);
    assert(!press(v));
  }
  // 只替换测试内的音源。确认主音、泛音、静音及还原混音通道。
  {
    const oldTone=tone,oldAC=AC,oldOn=SND_ON,route=KHS.route;
    const heard=[];
    try{
      AC={state:'running'};SND_ON=true;
      tone=f=>{heard.push(f);assert.equal(KHS.route,KHS.cue)};
      for(let i=0;i<3;i++)ntChapelCue(i);
      SND_ON=false;
      ntChapelCue(1);
      assert.deepEqual(heard,[523.25,1046.5,659.26,1318.52,783.99,1567.98]);
      assert.equal(KHS.route,route);
    }finally{tone=oldTone;AC=oldAC;SND_ON=oldOn}
  }
  const s=rider();
  until(s,()=>!!s.j.gate);
  assert.equal(s.j.hits,2,'不动会被两次骑阵击中');
  assert(press(s));
  assert(s.j.gate.cut);
  until(s,null,true);
  assert.equal(s.j.round,2);
  assert(s.n.head);
  const bad=rider();
  until(bad,null,false);
  assert.equal(bad.n.miss,1);
  assert(!bad.n.head&&bad.n.zones.some(z=>z.title==='断椅'));
  const fix=choir();
  assert(press(fix,0));
  assert(!fix.j.index&&!fix.j.bad,'示范拍不接收输入');
  until(fix,()=>fix.j.answering);
  const expected=ntNextChime(fix.j);
  assert(press(fix,(expected+1)%3,true));
  assert.equal(fix.j.bad,1);
  assert.equal(fix.j.flash,expected);
  assert(press(fix,expected));
  assert(!fix.j.index,'同一拍重复触控去抖');
  until(fix,null,true);
  assert.equal(fix.n.won,1);
  const fail=choir();
  until(fail,()=>fail.j.answering);
  for(let i=0;i<2;i++){
    assert(press(fail,(ntNextChime(fail.j)+1)%3));
    for(let t=0;t<6;t++)tickG(fail.g);
  }
  assert.equal(fail.n.miss,1);
  assert(fail.p.gcd>1);
  const silent=choir();
  until(silent,null,false);
  assert.equal(silent.n.miss,1);
  for(const s of [rider(),choir()]){
    s.p.alive=false;
    assert(!press(s));
    until(s,null,false);
    assert.equal(s.n.won,1,'失去主角后由存活队友补位');
  }
  // 控件命中范围不侵占技能盘、药水、增益或切换目标区域。
  for(const [w,h,pad] of [[640,400,0],[710,400,40],[866,400,54],[640,480,0]]){
    LW=w;LH=h;SAFE.l=SAFE.r=pad;SAFE.b=24;hudLayout();
    const pane=ntChapelPane();
    for(const btn of [...HUD.btn,HUD.pot,HUD.buff,HUD.cyc]){
      const d=Math.hypot(Math.max(0,Math.abs(btn.x-pane.x)-105),Math.max(0,Math.abs(btn.y-pane.y)-36));
      assert(d>btn.r+5,[w,h,pad,JSON.stringify(btn),d].join(' '));
    }
  }
  return count;
}
if(require.main===module){
  const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
  const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw);
  const env={assert,window:{addEventListener(){}},setInterval(){},
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
  vm.runInNewContext(raw.replace('/* party05-end */',()=>ntChapelGuide+'\nglobalThis.result=('+testChapel+')()'),env,{timeout:30000});
  console.log('通过 · 教堂 '+env.result+' 场机制演练，交叉骑兵、回马、头颅、断椅、倒奏、纠错、失声、阵亡接力与触控范围');
}
