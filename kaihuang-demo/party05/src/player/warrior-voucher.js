// 只保留用于 Web Crypto 验签的公开公钥。签发端不在游戏里；客户端不保存兑换码。
// 适用于同名法师的单机存档，每份存档只追加一次。昵称匹配并非全服账号认证。
const KH_WARRIOR_VOUCHER={publicKey:{"kty":"EC","crv":"P-256","x":"H-j6OhMAwBG8WmvUxnxmk_QCxjKdoDzfp2dGvZD-8Q0","y":"Rcy9PPVWb1znqKS2wiSzaRYOHp0nzK0wCKPz8EzPZcM"}};
// 两档共用三套部位搭配，满配保留英雄装与升阶武器。橙装按主修选择。
function khWarriorFits(mid){
  const gear=id=>mid?id:khHeroItemId(id);
  const common={
    weapon:mid?KH_LEGEND.warrior:'khlegend_warrior_57_hero',neck:gear('nt_dragon_neck'),back:gear('rare6_nt_dragon'),
    wrist:gear('nt_dragon_wristplate'),ring:gear('rare6_nt_king'),ring2:gear('set3_warrior_ring'),
    trinket:gear('nt_dragon_trinket'),trinket2:gear('nt_king_trinket')
  };
  for(const slot of KH_WEAVE_PARTS)if(slot)common[slot]=gear('set3_warrior_'+slot);
  return [
    {...common,back:khOrangeId('warrior',0),wrist:gear('nt_king_wristplate')},
    {...common,wrist:khOrangeId('warrior',1)},
    {...common,ring2:khOrangeId('warrior',2)}
  ];
}
function khMidWarriorPreset(fac){
  const bad=()=>{throw Error('中配战士配装与当前版本不兼容，未领取。')};
  const name=['','一','二','三','四','五','六'].map(s=>'破军'+s).find(n=>SAVE.chars.every(c=>c.name!==n));
  if(!name)throw Error('战士角色名已被占用，原角色已保留。');
  const hero=newChar(fac,fac==='star'?'kuafu':'human','warrior',name),owned=new Set();
  hero.lv=LV_CAP;hero.khWarriorTrial=1;hero.khMidWarriorTrial=1;
  for(const [i,eq] of khWarriorFits(true).entries()){
    hero.eq={};
    for(const slot of SLOTS){
      const id=eq[slot],it=ITEM[id];
      if(!it||it.heroic||!khCanSlot(hero,it,slot))bad();
      hero.eq[slot]=id;owned.add(id);
    }
    if(!khWarriorTrain(hero,i)||!khFitSave(hero,i,TREE.warrior[i].n))bad();
    hero.khFits[i].khWarrior=i+1;
    const f=charStats(hero).flags;
    if(f.khLegend!=='warrior'||f.khForm!=='warrior'+i||f.khOrange!=='warrior'+i||f.khOrT!==1||
       f.khSu6!==3||ITEM[hero.eq.weapon].il!==53||khSetCount(hero,3)!==6)bad();
  }
  if(owned.size!==18||!khWarriorTrain(hero,1))bad();
  hero.eq={...hero.khFits[1].eq};
  const worn=new Set(Object.values(hero.eq));
  hero.bag=[...owned].filter(id=>!worn.has(id));
  for(const id of owned)khRemember(hero,id,{source:'中配战士体验装备'});
  return hero;
}
function khWarriorPreset(){
  const fits=khWarriorFits(false);
  // 体验角色统一取默认主修的招牌天赋名，重名时由追加流程选后缀。
  const tree=TREE.warrior[0],cap=tree.t.find(t=>t.row===5);
  return {name:cap?.n||tree.n,fits}
}
async function khRedeemWarrior(code,stillOpen){
  const ch=CH,save=SAVE,owner=ch?.name,revision=save.khRev;
  const valid=()=>stillOpen()&&SCREEN==='pop'&&!G&&SAVE===save&&CH===ch&&save.chars[save.cur]===ch&&
    ch.name===owner&&ch.cls==='mage'&&ch.lv===40&&save.khRev===revision;
  const stale={error:'请在原角色的主城中重新打开兑换码页面。'};
  if(!ch||ch.cls!=='mage'||ch.lv!==40)return {error:'请使用对应的 40 级法师在主城领取。'};
  if(!valid())return stale;
  if(!/^ZS1-[A-Za-z0-9_-]{86}$/i.test(code))return {error:'战士兑换码不完整，请复制整行，保留大小写。'};
  if(typeof crypto==='undefined'||!crypto.subtle)return {error:'请用系统浏览器从 HTTPS 入口打开游戏。'};
  try{
    const key=await crypto.subtle.importKey('jwk',KH_WARRIOR_VOUCHER.publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,khBin(code.slice(4)),khBytes('kh05/warrior-card/v1/'+owner));
    if(!ok)return {error:'兑换码与当前法师不匹配，请检查角色名和兑换码。'}
  }catch{return {error:'无法验证战士兑换码，请复制完整原码。'}}
  if(!valid())return stale;
  try{
    if(KC.busy)await KC.busy;
    if(!valid())return stale;
    if(KC.active)kcValid();
    if(khWarriorDestination(owner,true)!==ch)return stale;
    const {hero}=khWarriorFromFits(khWarriorPreset(),ch);
    khAppendTrial(hero,'khWarriorImported');
    return {warrior:hero,message:'已新增 40 级战士「'+hero.name+'」，装等 '+charStats(hero).il+'。在角色页点「铁壁 ▾」切换破阵或狂澜。'}
  }catch(e){return {error:/[\u3400-\u9fff]/.test(e?.message||'')?e.message:'未能添加战士，请检查存档后重试。'}}
}
