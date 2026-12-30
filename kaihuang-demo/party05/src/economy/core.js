// 角色本地市集与生活技能。各组在启动前注册，渲染和读取不改存档。
const khEco=(()=>{
  const api=Object.create(null),catalog=Object.create(null);
  const sizes=[2,5,11,23];
  for(const [skill,labels] of Object.entries({
    mine:'铜矿石 青铁矿 寒晶矿 赤金矿',herb:'止血草 泽兰 雪参 丹心花',
    skin:'粗皮 韧皮 霜兽皮 赤鳞皮',wood:'松木 泽柳木 云杉木 扶桑木',fish:'银鳞鱼 青鲈 冰鳟 赤尾鲤'
  }))labels.split(' ').forEach((name,i)=>{
    const id=skill+(i+1);
    catalog[id]=Object.freeze({id,name,skill,tier:i+1,price:sizes[i]})
  });
  Object.freeze(catalog);
  const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const empty=()=>({v:1,mats:{},market:{},gather:{}});
  const read=ch=>ch?.khEco??empty();
  const add=(key,mod)=>{
    if(api[key]||!record(mod))throw Error('生活模块重复或格式有误 '+key);
    api[key]=mod;
  };
  const get=key=>api[key];
  function valid(data){
    if(data===undefined)return true;
    if(!record(data)||data.v!==1||Object.keys(data).some(k=>!['v','mats','market','gather'].includes(k))||
       !record(data.mats)||!Object.entries(data.mats).every(([id,v])=>catalog[id]&&Number.isSafeInteger(v)&&v>=1&&v<=999999))return false;
    for(const k of ['market','gather']){
      if(!record(data[k]))return false;
      if(api[k]?.valid?!api[k].valid(data[k]):Object.keys(data[k]).length>0)return false;
    }
    return true;
  }
  function change(data,id,n){
    if(typeof id!=='string'||!catalog[id]||!Number.isSafeInteger(n)||!record(data?.mats))return false;
    const count=(data.mats[id]??0)+n;
    if(!Number.isSafeInteger(count)||count<0||count>999999)return false;
    if(count)data.mats[id]=count;else delete data.mats[id];
    return true
  }
  let busy=false;
  function tx(ch,mutate){
    if(!ch||CH!==ch||busy||!SAVE?.chars?.includes(ch)||typeof mutate!=='function')return false;
    const before=ch.khEco,gold=ch.gold,pot=ch.pot;
    busy=true;
    let written=false,ok=false;
    try{
      if(!valid(before))return false;
      const draft=before===undefined?empty():JSON.parse(JSON.stringify(before)),wallet={gold,pot};
      if(mutate(draft,wallet)!==true||ch!==CH||!valid(draft)||
         !Number.isSafeInteger(wallet.gold)||wallet.gold<0||
         !Number.isSafeInteger(wallet.pot)||wallet.pot<0||wallet.pot>POT_MAX)return false;
      written=true;
      ch.khEco=draft;ch.gold=wallet.gold;ch.pot=wallet.pot;
      ok=!!saveGame();
      if(ok&&G?.player&&pot!==wallet.pot)G.player.pot=wallet.pot;
      return ok
    }catch(err){return false}
    finally{
      if(written&&!ok){
        if(before===undefined)delete ch.khEco;else ch.khEco=before;
        ch.gold=gold;ch.pot=pot;
      }
      busy=false;
    }
  }
  const now=()=>Date.now();
  // 时间异常时沿用原结算上限。显示当地恢复时间，避免读档让订单和节点重复结算。
  function clockHint(at){
    if(!Number.isSafeInteger(at)||at<=khEco.now()+60000)return '';
    const t=new Date(at),two=x=>String(x).padStart(2,'0');
    return '设备时间回拨，'+t.getFullYear()+'年'+(t.getMonth()+1)+'月'+t.getDate()+'日 '+
      two(t.getHours())+':'+two(t.getMinutes())+' 后继续计时'
  }
  const nodes=g=>{
    if(!g||g.ks||g.kind==='dungeon'||g.kind==='arena'||g.kind==='bg'||['bell','sun'].includes(g.pine?.zone))return [];
    const key=g.ql&&!g.ridge||g.ridge&&g.zone?.id==='youshan'?'field23':'field14';
    return api[key]?.nodes?.(g)||[];
  };
  return {catalog,add,get,valid,read,change,tx,now,clockHint,nodes}
})();
// 仅注册精简版的装备和维修服务，旧生活存档沿用原字段。
khEco.add('gearTrade',khGearTrade);
khEco.add('repair',khGearRepair);
