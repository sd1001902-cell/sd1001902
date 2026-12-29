# 同一个人在各处是不是一个样：招募页、队伍、场上、统计页、聊天、公会、好友
from base import *
async def m():
    g=await lab(w=844,h=390);await g.char('paladin',0,'T2',40,'seal','male')
    print(await city(g));await asyncio.sleep(1)
    # 社交世界里挑 12 人：聊天头像 / 招募页 / 公会卡 / 场上
    r=await aev(g,"""const W=socWorld(),t=socNow(),out=[];const P=W.P.filter(p=>p&&p.f===CH.fac).slice(0,400);const f=d=>{let h=0;for(let i=0;i<d.length;i+=5)h=(h*31+d[i])|0;return h};
      let same=0,diff=0,n=0;const ex=[];for(const p of P.filter(p=>socLv(W,p,t)>=40).slice(0,40)){const lv=socLv(W,p,t);const A=socLook(p,lv);let B=null;try{const kit={eq:socEq(p,lv)};B=KH_FUSION.companion(WEAR.look(p.c,p.r,p.f,kit.eq),p.n)}catch(e){B=null}if(!B)continue;n++;const a=f(__px(A,2,{t:1.2},200,200)),b=f(__px(B,2,{t:1.2},200,200));if(a===b)same++;else{diff++;if(ex.length<12)ex.push([p.n,p.c,lv])}}return {n,same,diff,ex,total:P.length}""");print('聊天头像和装备页',json.dumps(r,ensure_ascii=False))
    await cvs(g,"""const W=socWorld(),t=socNow();const P=W.P.filter(p=>p&&p.f===CH.fac&&socLv(W,p,t)>=40).slice(0,10);const CW=138,H=170;const [cv,c]=__cv(CW*10,H*2);P.forEach((p,i)=>{const lv=socLv(W,p,t);__man(c,CW*(i+.5),H-20,socLook(p,lv),2.1,{t:1.2});__man(c,CW*(i+.5),H*2-20,KH_FUSION.companion(WEAR.look(p.c,p.r,p.f,socEq(p,lv)),p.n),2.1,{t:1.2});__tx(c,p.n+' '+lv,CW*i+2,14,'#ffe9b0',12)});__tx(c,'上：聊天、好友里的样子　下：点「看装备」里的样子',4,H-4,'#bff',13);return cv""",'soc_two')
    # 全部电脑人物的外观去重
    r=await aev(g,"""const W=socWorld(),t=socNow();const f=d=>{let h=0;for(let i=0;i<d.length;i+=7)h=(h*31+d[i])|0;return h};const m=new Map();let n=0;for(const p of W.P){if(!p)continue;n++;if(n>400)break;const k=f(__px(socLook(p,socLv(W,p,t)),1.4,{t:1.2},130,130));m.set(k,(m.get(k)||0)+1)}return {n,kinds:m.size,max:Math.max(...m.values()),byCls:W.P.reduce((a,p)=>{if(p)a[p.c]=(a[p.c]||0)+1;return a},{})}""");print('四百人几种样子',json.dumps(r))
    # 团本里：队伍 → 招募页脸 / 场上 / 统计页
    print('进本',await raid(g,'youdu'));await asyncio.sleep(1.5)
    await cvs(g,"""const P=G.party;const CW=138,H=170;const [cv,c]=__cv(CW*P.length,H*3);P.forEach((u,i)=>{const me=u===G.player;const A=heroLook(u),B=me?heroLook(CH):heroLook({kind:'bot',cls:u.cls,race:u.race,fac:u.fac,lv:u.lv,name:u.name});let C=null;try{C=me?A:KH_FUSION.companion(WEAR.look(u.cls,u.race,u.fac,u.gear.eq),u.name)}catch(e){}[A,B,C].forEach((L,j)=>L&&__man(c,CW*(i+.5),H*j+H-20,L,2.1,{t:1.2}));__tx(c,u.name,CW*i+2,14,'#ffe9b0',12)});__tx(c,'1 场上　2 结算／统计页、换人页头像　3 招募页',4,H-4,'#bff',13);return cv""",'raid_three')
    await g.ev("(()=>{try{khOpenStats&&khOpenStats()}catch(e){}return 1})()")
    print(g.errors[:5]);await bye(g)
asyncio.run(m())
