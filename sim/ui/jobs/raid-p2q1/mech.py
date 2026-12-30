# 一个首领从开打到倒下：每个机制第一次、第二次出现时停下来拍一张，记下屏幕上的提示
import re
from rh import *
B,H,CLS_,TI,W,HH=sys.argv[1],sys.argv[2]=='1',sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6])
MAXS=int(sys.argv[7]) if len(sys.argv)>7 else 2
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(HERE+'/abl.txt',encoding='utf8').read();ab='const relayOn'+src.split('const relayOn')[1].split('const AB_DUTY=')[0]
WATCH="(()=>{"+ab+r""";const A=AB['%s'];window.__ab=A;const st={};window.__watch=(max)=>{const g=G;let k=0;
 for(;k<max;k++){if(!__one())return {end:1,screen:SCREEN,t:g?.t,state:g?.state};const b=g.bossU.find(u=>u.mob==='%s');if(!b||!b.alive||g.state!=='play')return {end:1,screen:SCREEN,t:g.t,state:g.state,alive:b?.alive};
  const s=g.bp||{},n=g.night,out=[];
  for(const m in A){const d=A[m];let on=false;try{if(d[0]==='terror')on=!!n?.tr?.list?.some(w=>w.key===d[1]);else if(d[0]==='zone')on=g.zones.some(z=>z.team===0&&d[1].test(z.n||''));else on=g.party.some(u=>u.alive&&d[1](g,b,s,u,n))}catch(e){}
   const q=st[m]||(st[m]={on:false,c:0,w:0});if(on&&!q.on){q.c++;q.w=g.t+(d[0]==='zone'?.7:1.5);q.shot=0}if(!on&&q.on&&!q.shot&&q.c<=%d){q.shot=1;out.push([m,q.c,'late'])}q.on=on;if(on&&!q.shot&&g.t>=q.w&&q.c<=%d){q.shot=1;out.push([m,q.c,''])}}
  if(out.length)return {hit:out,t:+(g.t-b.combatT).toFixed(1),hp:+(b.hp/b.hpMax).toFixed(2),note:g.khNotice&&g.khNotice.until>g.t?g.khNotice.s:'',wave:g.khDuty?.wave?.reason||'',st:(()=>{try{const p=g.night&&(NT_PLANS[g.night.type]?.area.status?.(g,b,g.night)||NT_THRONE.status(g,b,g.night));return p||''}catch(e){return ''}})(),alive:g.party.filter(u=>u.alive).length,me:g.player.alive?Math.round(100*g.player.hp/g.player.hpMax):0,tank:g.byId[b.target]===g.player?1:0}}
 return {more:1,t:g.t}};return Object.keys(A).length})()"""%(B,B,MAXS,MAXS)
async def main():
    dg=dgof(B);g=await boot(cls=CLS_,tree=TI,gear=GEAR[dg],w=W,h=HH)
    try:
        q=await at(g,dg,B,H);say('表',await g.ev(WATCH))
        if not q or not q[0]:
            await fr(g,2);await g.shot('no_%s'%B);say('没开起来',await g.ev("[G.khNotice&&G.khNotice.s,G.bossU.map(b=>[b.mob,b.alive]),G.region.n]"))
        n=0;seen={}
        for k in range(900):
            r=await g.ev("__watch(300)")
            if isinstance(r,dict) and r.get('__err'):say('ERR',r);break
            if r.get('end'):say('结束',r);break
            if r.get('hit'):
                await fr(g,2);nm='%s_%s'%(B,'H' if H else 'N')
                for m,c,l in r['hit']:
                    f=nm+'_'+re.sub(r'[^\w\u4e00-\u9fff]','',m)+str(c)
                    if n<44:await g.shot(f,q=60)
                    n+=1;say('拍',m,c,l,f,{k:v for k,v in r.items() if k!='hit'})
        await asyncio.sleep(.2);await fr(g,3);await g.shot('%s_%s_end'%(B,'H' if H else 'N'),q=60)
        say('收尾',await g.ev("[SCREEN,G&&G.state,G&&G.khWipe&&G.khWipe.rows,document.querySelector('#s-pop')?.innerText?.slice(0,400)]"))
        say('报错',g.errors[:6])
    finally:await bye(g)
asyncio.run(main())
