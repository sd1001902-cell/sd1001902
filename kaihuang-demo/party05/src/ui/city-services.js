// 城内服务共用人物立绘与名牌。商店仍使用原物品和交易入口。
const khHostCSS=`#s-npc .pop:has(.khHost),#s-pop .pop:has(.khHost){width:min(641px,97%);min-width:0;max-height:96%;padding:8px 10px 9px;background:linear-gradient(150deg,#33251c,#181410 68%);border:1px solid #c69a61}
#nbody:has(.khHost){min-width:0;display:block}
#s-npc .pop:has(.khHost)>.row{margin-top:6px}
#s-npc .pop:has(.khHost) #nclose{min-width:116px;min-height:32px;padding:4px 18px}
.khHost{--shine:#edbd76;--glow:#825c35;--glass:#362719;display:grid;grid-template-columns:32% minmax(0,1fr);gap:15px;text-align:left;align-items:stretch;line-height:1.45;font-size:14px;color:#ead6b7;padding:5px 7px 6px 5px}
.khHost.cool{--shine:#accfe5;--glow:#375271;--glass:#182636}
.khHost.rose{--shine:#ecbdde;--glow:#713c62;--glass:#351c2d}
.khHost.jade{--shine:#9dd7c5;--glow:#2b695e;--glass:#102c2b}
.khHost .khEffigy{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:45% 45% 5px 5px/28% 28% 5px 5px;border:1px solid #bd925c;box-shadow:inset 0 0 0 3px #21180f,inset 0 0 0 4px #dbb66b66,inset 0 0 23px #16100999;background:radial-gradient(ellipse at 50% 40%,var(--glow),var(--glass) 85%);min-height:165px}
.khHost .khEffigy:before,.khHost .khEffigy:after{position:absolute;content:"";width:78%;aspect-ratio:1;border:1px solid var(--shine);opacity:.32}
.khHost .khEffigy:before{border-radius:50%;outline:1px dashed var(--shine);outline-offset:4px}
.khHost .khEffigy:after{transform:rotate(45deg);width:54%}
.khHost .khEffigy canvas{width:100%;height:100%;max-height:205px;object-fit:contain;position:absolute;inset:0;margin:auto;z-index:1}
.khHost h3{font:700 21px var(--serif);color:var(--shine);letter-spacing:2px;display:flex;align-items:center;gap:10px;margin:4px 0}
.khHost h3 b{border-left:1px solid #c19663;padding-left:10px;color:#ffdf9f;font:700 16px var(--serif)}
.khHost .khAt{font-size:12px;letter-spacing:1px;color:#cebb98;display:flex;align-items:center;justify-content:space-between;margin:0 0 5px;border-bottom:1px solid #836746;padding-bottom:5px}
.khHost .khAt strong{color:#ffd286;letter-spacing:0}
.khHost .khSay{margin:8px 0;line-height:1.48;font-size:14px}
.khHost .khSay.ok{color:#a9e5bf}
.khHost .khDesk{display:flex;flex-direction:column;justify-content:center;min-width:0}
.khHost .khTools{display:flex;gap:6px;flex-wrap:wrap;margin-top:3px}
.khHost .khTools button{flex:1 1 42%;min-height:42px;padding:5px 8px;font-size:14px;display:flex;justify-content:flex-start;gap:8px;align-items:center;background:linear-gradient(100deg,var(--glass),#392b20);border:1px solid #8b6c48;color:#ffe1a4;letter-spacing:.5px;box-shadow:inset 0 0 1px 1px #efce8529;border-radius:4px}
.khHost .khTools button:enabled:after{content:"›";margin-left:auto;color:#ebcb8d}
.khHost .khTools button:enabled:active{filter:brightness(1.45)}
.khHost .khTools .kaGlyph{width:23px;height:23px;flex:none}
.khHost .khTools button:disabled{opacity:.55}
.khHost .khSummary{font-size:13px;color:var(--shine);margin:2px 0}
.khHost .khSummary.dim{color:#c7b699}
#s-pop #ptitle.khTutorLabel{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
.khHost .khLessons{display:flex;gap:7px;margin:7px 0}
.khHost .khLessons span{color:#fff1c6;font:600 15px var(--serif);background:linear-gradient(95deg,#090a0b8a,transparent);display:flex;gap:5px;align-items:center;padding:3px 5px;border-left:2px solid var(--glow);flex:1}
.khHost .khLessons svg{width:36px;height:36px}
.khHost summary{cursor:pointer;font-size:13px;color:#cebd9b;line-height:26px}
.khHost details p{font-size:13px;margin:0;color:#ddcba8}
#s-pop .pop:has(.khHost) #pbtns{margin-top:7px;gap:7px;flex-wrap:nowrap}
#s-pop .pop:has(.khHost) #pbtns button{font-size:14px;min-width:0;padding:6px 12px;min-height:38px;white-space:nowrap}
#s-pop .pop:has(.khHost) #pbtns .big{min-width:128px;background:linear-gradient(#a14c26,#733018);color:#fff1bf;border:1px solid #deab5f}
.khHost[data-host^="tutor-"] .khAt strong{display:none}
@media(max-height:410px),(max-width:680px){
 .khHost{padding:3px;font-size:13px;gap:11px}
 .khHost .khEffigy{min-height:156px}
 .khHost h3{font-size:19px;margin:1px 0 4px}
 .khHost .khSay{font-size:13px;margin:4px 0 6px}
 .khHost .khTools button{gap:5px;font-size:13px;min-height:36px;letter-spacing:0}
 .khHost .khTools .kaGlyph{width:19px;height:19px}
 #s-pop .pop:has(.khHost) #pbtns{margin-top:5px}
}`;
function khHostCard(n,body){
  const tone=({shop:'jade',quarter:'cool',style:'rose',keystone:'cool',market:'jade',reforge:'cool',
    'tutor-herb':'jade','tutor-fish':'cool','tutor-alchemy':'rose','tutor-leather':'rose','tutor-wood':'jade'})[n.kind]||'';
  return '<style>'+khHostCSS+'</style><div class="khHost '+tone+'" data-host="'+n.kind+'">'+
    '<div class="khEffigy"><canvas width="352" height="368" aria-hidden="true"></canvas></div><div class="khDesk">'+
    '<div class="khAt">'+(G.pine.zone==='bell'?'钟塔城':'扶桑营')+'　·　'+esc(n.area)+'<strong>'+num(CH.gold)+' 金</strong></div>'+
    '<h3>'+esc(n.person||n.who)+'<b>'+esc(n.name)+'</b></h3>'+body+'</div></div>'
}
function khHostPaint(root,n){
  const cv=root.querySelector('.khEffigy canvas');
  if(!cv?.getContext)return;
  if(typeof CityArt!=='undefined'&&CityArt.portrait(cv.getContext('2d'),n,G.pine.zone,176,346,4.24,0,1))return;
  const fac=G.pine.zone==='bell'?'seal':'star';
  paintPortrait(cv,mkLook(n.cls,n.race,fac,0))
}
function khCityDesk(n,message){
  const g=G,ch=CH,B=$('#nbody'),who=NPC_ON;
  const active=()=>g===G&&CH===ch&&NPC_ON===who&&!khTownBusy(g);
  const back=(message='')=>{
    if(!active())return;
    $('#pbody').innerHTML='';$('#pbtns').innerHTML='';
    buildNpc(typeof message==='string'?message:'');uiShow('npc')
  };
  const work=()=>khCityWorkshop(n.kind,back,who.uid);
  const acts=new Map(),btn=(k,icon,label,fn,disabled=false)=>{
    acts.set(k,fn);
    return '<button type="button" data-kheco="'+k+'"'+(disabled?' disabled':'')+'>'+khMenuArt.icon(icon)+esc(label)+'</button>'
  };
  let text='',sub='',buttons='';
  switch(n.kind){
    case 'market':
      text='要找好货，还是给自己的宝贝找个买家？';
      sub='装备一口价，原料、制品和图纸也可竞价。';
      buttons=btn('market','auction','进入拍卖行',()=>khEco.get('market').open(back));
      break;
    case 'smith':{
      const q=khGearRepair.quote('city',ch);
      text='把家伙什儿拿来，我看看哪里要补。';
      sub=q.count?'有 '+q.count+' 件待修，全部修复需 '+num(q.cost)+' 金。':'身上装备耐久已满。';
      buttons=btn('repair','gear','维修装备',()=>khGearRepair.open('city',back))+btn('smith','raw','分解紫装',work);
      break
    }
    case 'reforge':
      text='想留住哪一道纹路？下锤之前，可得选准了。';
      sub='身上绿字平均 '+Math.round(khReforgeMean(ch))+'%。'+(khReforgeMean(ch)>99.5?'':roleOfChar(ch)==='heal'?'洗高了，治疗更足。':'全洗满'+khWorthText(roleOfChar(ch),khReforgeGain(ch))+'。');
      buttons=btn('reforge','auction',who.uid?'洗练这件装备':'挑选装备洗练',work);
      break;
    case 'quarter':
      text='功勋记在册上，好甲得穿在身上。';
      sub='山海精粹 '+num(ch.khEssence||0)+'　·　晨星碎片 '+num(ch.khShards||0);
      buttons=btn('quarter','gear','兑换套装与英雄升级',work);
      break;
    case 'style':
      text='衣上的山海纹，得衬得上你手中的兵刃。';
      sub='外观与装备属性分开保存。';
      buttons=btn('vanity','char','幻化',()=>khVanityPage(back))+btn('dress','goods','时装',()=>khDressScreen(back))+btn('style','tal','曙金染色',work);
      break;
    case 'keystone':
      text='山海万重，镇石会替你指一条路。';
      sub=ksOpen(ch)?ch.keystone?'当前镇石 · '+ksDgN(ch.keystone.dg)+' +'+ch.keystone.lv:'打开山海秘境，领取 2 层镇石。':'达到满级后开放山海秘境。';
      buttons=btn('rifts','skill','山海秘境',()=>Capital.rift(),!ksOpen(ch))+btn('keystone','raw','镇石换本',work,!ksOpen(ch)||!ch.keystone);
      break;
    case 'shop':{
      const room=POT_MAX-ch.pot;
      const junk=ch.bag.filter((id,i)=>isJunk(ch,id,i));
      const buy=k=>{
        if(buyPot(ch,k)){sfx('coin');buildNpc('已购入 '+k+' 瓶治疗药水。')}
      };
      const sell=()=>{
        if(!junk.length)return;
        let pending=true;
        KhPlate.page('出售杂物',{bg:'shop',it:junk,cap:'杂货铺',seal:'出售'},'<div class="note">把 '+junk.length+' 件杂物一并卖给杂货商？</div><div class="plLine">获得<em>'+num(junk.reduce((s,id)=>s+ITEM[id].price,0))+' 金</em></div>',[
          {t:'确认出售',big:true,fn:()=>{
            if(!pending||!active()||SCREEN!=='pop')return;
            pending=false;
            if(ch.bag.filter((id,i)=>isJunk(ch,id,i)).join('|')!==junk.join('|'))return back();
            const r=sellJunk(ch);sfx('coin');buildNpc('售出 '+r.n+' 件，获得 '+num(r.g)+' 金。');uiShow('npc')
          }},{t:'取消',fn:()=>{if(pending){pending=false;back()}}}])
      };
      text='出门之前，多备些药，腾点地方装战利品。';
      sub='治疗药水 '+ch.pot+'/'+POT_MAX+'　·　每瓶 '+num(POT_PRICE)+' 金　·　背包 '+ch.bag.length+'/'+khBagCap(ch);
      buttons=btn('pot1','goods','买 1 瓶',()=>buy(1),room<1||ch.gold<POT_PRICE)+
        btn('pot5','goods','买 5 瓶',()=>buy(5),room<5||ch.gold<POT_PRICE*5)+
        btn('junk','sell','出售杂物 · '+junk.length,sell,!junk.length)+btn('shop','bag','背包扩容',work);
      break
    }
  }
  B.innerHTML=khHostCard(n,'<p class="khSay'+(message?' ok':'')+'">'+esc(message||text)+'</p><div class="khSummary">'+esc(sub)+'</div><div class="khTools">'+buttons+'</div>');
  B.scrollTop=0;khHostPaint(B,n);
  for(const b of B.querySelectorAll('[data-kheco]'))b.onclick=()=>{
    if(!active()||!b.isConnected||SCREEN!=='npc'||b.disabled)return;
    sfx('click');acts.get(b.dataset.kheco)?.()
  }
}
// 行囊捷径只导航。摇杆打断、换地图或换角色均丢弃本次意图。
function khCityGuide(kind,uid){
  const town=khTownField(G),n=Capital.locals(town?G.pine.zone:CH?.fac==='seal'?'bell':'sun').find(x=>x.kind===kind);
  if(!n)return false;
  if(!town||khTownBusy(G)){toast('请回主城找'+n.name+'办理');return false}
  const d=G.pine;
  closeMenu();
  if(dDist(n,d.p)<=45&&DT.clear(d.zone,d.p,n)){Capital.service(kind,uid);return true}
  if(!d.walk(d.zone,Capital.approach(kind)))return false;
  Object.assign(d.trip,{cityService:n.name,desk:kind,uid});
  return true
}
