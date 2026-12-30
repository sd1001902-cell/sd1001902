# 每个主修把会的技能挨个放一遍，拍四格画面，记下放了哪些音、报了哪些字
import sys
from kh import *
cls,tree=sys.argv[1],int(sys.argv[2]);place=sys.argv[3] if len(sys.argv)>3 else 'xiong'
SET=r"""(()=>{const P=G.player;mobAI=()=>{};botAI=()=>{};soloAI=()=>{};G.auto=false;G.khBasic=false;G.manual=true;SND_ON=true;
 window.__s=[];window.__w=[];const F=(n,v)=>{window.__s.push(n+(v===undefined?'':':'+Math.round(v*100)/100));};sfx=F;
 try{khFoleySkill=(id)=>{window.__s.push('foley')}}catch(e){}
 const T=toast;toast=(s,k)=>{window.__w.push('提示:'+s);return T(s,k)};const B=banner;banner=(s,...a)=>{window.__w.push('横幅:'+s);return B(s,...a)};
 for(const u of G.units)if(u.team===1){u.alive=false;u.deadT=99}
 G.party.forEach((u,i)=>{if(u!==P){u.x=u.px=P.x-120-20*i;u.y=u.py=P.y+(i%2?50:-40)*i*.6;u.hp=Math.round(u.hpMax*.5)}});
 window.__ax=P.x;window.__ay=P.y;const melee=!!(CLS[P.cls].auto&&CLS[P.cls].auto.melee);const D=melee?52:190;const mk=(x,y,boss)=>{const e=mkMob(G,'tq_panzu',40,x,y,{face:Math.PI});e.combat=true;e.hp=e.hpMax=1e9;e.armor=0;if(boss)e.kind='mob';e.pull=0;return e};
 window.__E=[mk(P.x+D,P.y,1),mk(P.x+D+45,P.y+45),mk(P.x+D+45,P.y-45),mk(P.x+D-10,P.y+75)];G.pull=true;G.boss=null;P.target=window.__E[0].id;P.pet&&(P.pet.x=P.x+20);return [Math.round(P.x),Math.round(P.y),P.sk]})()"""
RST=r"""(()=>{const P=G.player;P.x=P.px=window.__ax;P.y=P.py=window.__ay;P.face=0;P.res=P.resMax;P.cds={};P.gcd=0;P.cast=null;P.queue=null;P.buffs.length=0;P.shield=0;P.cp=5;P.stk=null;P.hp=Math.round(P.hpMax*.6);P.dash=null;P.act='';if(P.t2s)t2EndEffects(P);G.proj.length=G.zones.length=G.fz.length=G.traps.length=0;G.ev.length=0;G.calm=0;G.state='play';khResetPaths(G);G.khBurst=null;khOrReset(G);khSuReset(G);P.autoT=99;const melee=!!(CLS[P.cls].auto&&CLS[P.cls].auto.melee);const D=melee?52:190;const O=[[D,0],[D+45,45],[D+45,-45],[D-10,75]];window.__E.forEach((e,i)=>{e.x=e.px=window.__ax+O[i][0];e.y=e.py=window.__ay+O[i][1];e.buffs.length=0;e.stun=0;e.face=Math.PI;e.alive=true;e.combat=true;e.hp=%s;e.bc=null});P.target=window.__E[0].id;window.__s=[];window.__w=[];return 1})()"""
async def m():
  g=await boot(cls,tree,'T3',w=844,h=390,dpr=2);await five(g,place);await g.ev(CLOCK);await g.ev("__fr(5)");print(J(await g.ev(SET)));await g.ev("__fr(40)")
  ids=await g.ev("(()=>{const L=knownSkills(CH).filter(id=>SK[id].lv<=CH.lv&&!SK[id].buff);L.push(G.player.sk[SK_SLOTS]);if(CH.cls==='warrior'&&khSpec(CH).ti>0)L.push('w_execute');if(CH.cls==='paladin'&&khSpec(CH).ti===2)L.push('hammer');return L})()")
  await hud(g,False);rows=[];info=[]
  bar=await g.ev("G.player.sk.slice()")
  for id in ids:
    real={'w_execute':'w_rend','hammer':'pl_blade'}.get(id,id)
    await g.ev(RST%('e.hpMax*.2' if id in('w_execute','hammer') else 'e.hpMax'))
    await g.ev(E("const P=G.player;if(!P.sk.includes('%s')){P.sk[6]='%s'}return 1"%(real,real)));await g.ev("__fr(24)")
    await g.ev("(window.__s=[],window.__w=[],1)")
    if id=='p_purify':await g.ev(E("addBuff(G.party[1],'dot',20,{pct:.01,a:{n:'疫潮'}});return 1"))
    r=await g.ev("castSk(G,G.player,'%s',true)"%real);ps=[];n=0
    async def cap(k):
      p=os.path.join(OUT,'tmp','%s_%d.jpg'%(id,k));os.makedirs(os.path.dirname(p),exist_ok=True);await g.pg.screenshot(path=p,type='jpeg',quality=84,clip={'x':200,'y':60,'width':480,'height':290});ps.append(p)
    ct=await g.ev("G.player.cast?G.player.cast.dur:0")
    if ct:
      await g.ev("__fr(%d)"%max(1,int(ct*60*.6)));await cap(0)
      while await g.ev("!!G.player.cast") and n<200:await g.ev("__fr(1)");n+=1
      await g.ev("__fr(6)");await cap(1);await g.ev("__fr(14)");await cap(2);await g.ev("__fr(30)");await cap(3)
    else:
      await g.ev("__fr(5)");await cap(0);await g.ev("__fr(8)");await cap(1);await g.ev("__fr(16)");await cap(2);await g.ev("__fr(35)");await cap(3)
    await g.ev("__fr(60)")
    s=await g.ev("[window.__s,window.__w,window.__E.map(e=>Math.round(e.hpMax-e.hp)).slice(0,4)]")
    nm=await g.ev("'%s'==='w_execute'?'斩杀':'%s'==='hammer'?'天罚之锤':khBarName('%s',SK['%s'],G.player.flags)"%(id,id,real,real))
    info.append({'id':id,'n':nm,'r':r,'cast':ct,'snd':s[0][:12],'say':s[1][:4],'dmg':s[2]});rows.append((nm,ps));print(J(info[-1]))
    await g.ev(E("const b=%s;G.player.sk=b;return 1"%J(bar)))
  F=font(18);W=330
  for part in range(0,len(rows),9):
    R=rows[part:part+9];H=int(290*W/480)+4;s=Image.new('RGB',(W*4+90,H*len(R)),'#181410');d=ImageDraw.Draw(s)
    for i,(nm,ps) in enumerate(R):
      d.text((4,i*H+H//2-12),nm,font=F,fill='#ffe08a')
      for k,p in enumerate(ps):im=Image.open(p).convert('RGB').resize((W-3,H-3));s.paste(im,(90+k*W,i*H))
    s.save(os.path.join(OUT,'cast_%s%d_%d.jpg'%(cls,tree,part//9)),quality=80)
  import shutil;shutil.rmtree(os.path.join(OUT,'tmp'),ignore_errors=True)
  print('errors',J(g.errors[:6]));await bye(g)
asyncio.run(m())
