// 做生意的人：每样货轮着上架，看卖不卖得掉、到手多少。ARG={w,days,k:一口价倍数}
const AS=JSON.parse(ARG);loadGame();SND_ON=false;reseed(555+AS.w*7919);clock.now=new Date('2027-01-04T12:00').getTime()+AS.w*864e5;
const M=khEco.get('market'),C=khEco.get('craft'),H=3600000,MI=60000;SAVE.chars.length=0;
const ch=outfit('T1','mage',1);ch.name='检查员';ch.lv=40;ch.qd.q11=1;ch.gold=5000;addChar(ch);CH=ch;socWorld();socTick();
const go=t=>{clock.now=t;socWorld();socTick();let r=M.trade(CH);for(let i=0;i<40&&!r.ok;i++){clock.now+=3000;r=M.trade(CH)}return r};
const ids=AS.ids||C.modern.map(r=>r.id),R={};let q=AS.w*7,start=clock.now;go(start);
const log0=()=>khEco.read(CH).market.log||[];
for(let d=0;d<(AS.days||16);d++){const d0=start+d*24*H;let g0=CH.gold,p0=AS.ids?AS.ids.map(i=>M.reference(i)):0;
  for(let m=0;m<=180;m+=35){go(d0+7.5*H+m*MI);
    const own=(khEco.read(CH).market.orders||[]).filter(o=>!o.seller).length;
    for(let k=own;k<8;k++){const id=ids[q++%ids.length],r=C.recipes[id],PL=khEco.get('plans'),n=r&&r.marketPrice<=40?5:1;khEco.tx(CH,x=>r?C.changeStock(x,id,n):PL.change(x,id,1));
      const buy=Math.max(2,Math.round(M.reference(id)*n*(AS.k||1))),s=Math.max(1,Math.min(buy-1,Math.round(buy*.9)));
      const a=M.trade(CH,{kind:'sell',mat:id,qty:n,start:s,buy,seq:khEco.read(CH).market.seq});const o=R[id]??={put:0,sold:0,net:0,err:''};if(a.ok)o.put++;else o.err=a.error}
  }
  go(d0+12*H);
  for(const l of (khEco.read(CH).market.log||[]))if(l.at>d0+7*H&&l.at<=d0+12.1*H&&l.kind==='sold'){const o=R[l.mat];if(o){o.sold++;o.net+=l.amount-M.fee(l.amount)}}
}
out(JSON.stringify({ids:AS.ids?1:0,refs:AS.ids?.map(i=>[i,M.reference(i),M.base(i)]),w:AS.w,k:AS.k||1,R,gold:CH.gold}));
