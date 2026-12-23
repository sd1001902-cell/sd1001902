// 天赋橙装单列在玩家状态行，直接读战斗内核。绘制不创建蓄力，不改变冷却或战斗状态。
function khOrStatus(g,p){
  if(!p?.flags?.khOrange||!khOrReady(g,p)||/^(arena|bg|pvp)$/i.test(g.mode))return;
  const key=p.flags.khOrange,it=ITEM[khOrKeyId(key)];
  if(!it?.khOrange)return;
  const s=p.khOr?.key===key?p.khOr:{},n=s.n||0,t=g.t,tg=g.byId[p.target];
  const target=khOrFoe(tg)?tg:null;
  const r={k:'khOr:'+key,n:it.n,good:true,label:KH_OR_NAME[key],value:'就绪',fraction:0,steps:1,tip:'',hue:'#e3b470'};
  const count=(num,cap,steps=cap)=>{
    r.value=num+'/'+cap;r.fraction=Math.min(1,num/cap);r.steps=steps;
  };
  const timer=(until,dur,label)=>{
    const left=until-t;
    if(!(left>0))return false;
    r.label=label;r.value=Math.ceil(left)+'秒';r.t=left;r.fraction=Math.min(1,left/dur);return true;
  };
  switch(key){
    case 'mage1':{
      const need=khOrSpikeNeed(g,p),winter=need===6;
      // 中途开三阶凛冬可能已有 6–9 根。内核仍需下一发命中，不能显示 8/6 或提前清空。
      const remain=Math.max(1,need-n);
      r.label='冰刺';r.hue=remain===1?'#f1cf8e':'#a3d6ea';
      count(n,need,need/2);
      if(n>=need)r.value='下一根';
      r.tip=(winter?'凛冬降临中，6 根触发。':'')+'已命中 '+n+' 根，再命中 '+remain+' 根自动射出巨型冰刺。每两根点亮一格。';
      if(winter){r.d=r.tip+'凛冬结束后恢复为 10 根触发。';return r}
      break
    }
    case 'mage0':
      if(timer(s.fire?.until,p.flags.khOrT>=2?10:6,'凤火'))r.tip='已储存 '+Math.round(s.fire.sum)+' 点伤害。';
      else if(!timer(s.bird?.until,8,'火凤'))r.value='待炎爆';
      break;
    case 'mage2':
      count(n,7);r.label='雷龙';r.hue='#cfb4e7';
      if(s.awake?.until>t)r.tip='龙醒剩 '+stSec(s.awake.until-t)+'，还有 '+s.awake.free+' 次瞬发。';
      else if(p.flags.khOrT>=3)r.tip='龙醒进度 '+((s.dragons||0)%3)+'/3。';
      break;
    case 'warrior0':
      count(n,10);if(p.khOrDrT>t)r.tip='龟甲减伤还剩 '+stSec(p.khOrDrT-t)+'。';
      break;
    case 'warrior1':count(n,4);if(s.ready)r.value='下一击';break;
    case 'warrior2':count(p.stk?.id==='fury'?p.stk.n:0,t2fury(p));r.hue='#eaa092';break;
    case 'paladin0':
      if(!timer(p.khOrSh>0&&p.khOrShK==='oath'?p.khOrShT:0,10,'圣盾')&&!timer(s.cd,15,'冷却'))count(n,30,1);
      break;
    case 'paladin1':
      if(s.rel)count(s.rel.n,6);
      else{r.fraction=Math.min(1,(s.sum||0)/(p.hpMax*.6));r.value=Math.floor(r.fraction*100)+'%'}
      break;
    case 'paladin2':
      if(!timer(s.guard?.until,8,'神将')){r.label='圣印';count(target&&hasBuff(target,'seal')?.n||0,3)}
      break;
    case 'hunter0':count(s.list?.length||0,3);break;
    case 'hunter1':count(s.list?.filter(until=>until>t).length||0,3);break;
    case 'hunter2':count(s.list?.filter(f=>f.until>t).length||0,3);break;
    case 'rogue0':count(n,3);break;
    case 'rogue1':{
      const amount=target?.khOrEggBy===p.id?Math.round(target.khOrEgg):0;
      r.value=amount>=10000?(amount/10000).toFixed(1)+'万':String(amount);
      r.tip='当前目标已储存 '+amount+' 点伤害。';break
    }
    case 'rogue2':timer(s.until,6,'分身');break;
    case 'priest0':{
      const next=s.list?.find(v=>v.at>t);
      if(!timer(next?.at,1.5,'青莲')){
        const active=Object.values(s.hots||{}).filter(h=>h.until>t);
        if(active.length)r.value=active.length+'人';
      }
      break
    }
    case 'priest1':{
      const active=g.party.filter(v=>v.alive&&v.khOrShBy===p.id&&v.khOrShK==='lotus'&&v.khOrSh>0&&v.khOrShT>t);
      if(active.length)r.value=active.length+'人';
      else if(g.party.some(v=>v.alive&&v.khOrWBy===p.id&&v.shield>0))r.value='庇护中';
      break
    }
    case 'priest2':count(target?.khOrLamp?.by===p.id?target.khOrLamp.n:0,20,1);break;
    default:return
  }
  r.d=r.tip+it.effect;
  return r
}
function khOrGauge(c,p,e,x,y,w){
  const tone=e.hue,h=21;
  c.save();
  rr(c,x+.5,y-h/2,w-1,h,5);c.fillStyle='rgba(12,18,28,.94)';c.fill();
  c.strokeStyle=tone;c.lineWidth=1;c.stroke();
  c.textBaseline='alphabetic';
  txt(c,e.label,x+6,y+2.5,'600 11.5px '+FONT,tone);
  c.font='700 13px '+FONT;
  c.fillStyle='#fff6e6';c.textAlign='right';c.fillText(e.value,x+w-6,y+3,w-38);
  // 一阶、二阶各五格。每根冰刺填半格，三阶凛冬期间只需三格。
  const span=(w-9)/e.steps;
  for(let i=0;i<e.steps;i++){
    const f=Math.min(1,Math.max(0,e.steps*e.fraction-i));
    c.fillStyle='#49515f';c.fillRect(x+5+i*span,y+5.5,span-1.5,2.5);
    if(f){c.fillStyle=tone;c.fillRect(x+5+i*span,y+5.5,(span-1.5)*f,2.5)}
  }
  c.restore();
  HUD.stHit.push({x:x+w/2,y,r:12,half:w/2,e,u:p.id,mode:'me'});
}
