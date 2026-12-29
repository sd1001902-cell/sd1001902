/* 《山海志》收藏与心愿。只在实际入手时写一条首获记录。出售、换下和跨周都不清空。 */
function khCatalogMount(id) {
  return typeof KH_MOUNTS!=='undefined' && Object.prototype.hasOwnProperty.call(KH_MOUNTS,id) ? KH_MOUNTS[id] : null;
}
function khCatalogItem(id) {
  return typeof id==='string' && Object.prototype.hasOwnProperty.call(ITEM,id) ? ITEM[id] : khCatalogMount(id);
}
function khWished(ch,id) {return id==='starstag'?!!ch?.ksDress?.wish:!!ch?.khWish?.includes(id)}
function khWishToggle(ch,id) {
  if (!ch || typeof id!=='string' || !khCatalogItem(id)) return false;
  // 成绩坐骑不写老版本要求为物品编号的心愿数组。
  if(id==='starstag'){ch.ksDress={...ch.ksDress,wish:!khWished(ch,id)};return ch.ksDress.wish}
  const ids=ch.khWish||(ch.khWish=[]), i=ids.indexOf(id);
  if (i<0) ids.push(id); else ids.splice(i,1);
  return i<0;
}
function khRecordElite(ch,boss) {
  if (!ch || !MOB[boss]?.elite) return 0;
  const counts=ch.khEliteKills||(ch.khEliteKills={});
  return counts[boss]=(counts[boss]||0)+1;
}
function khFindKills(ch,boss) {
  return (MOB[boss]?.elite ? ch.khEliteKills?.[boss] : ch.dg?.[boss])||0;
}
function khRemember(ch,id,info={}) {
  if (!ch || typeof id!=='string' || !khCatalogItem(id)) return;
  info=info||{};
  const finds=ch.khFinds||(ch.khFinds={}), now=Date.now();
  let entry=finds[id];
  // 入包和副本结算可能在同一拍分别传来物品和点数。只允许补齐同一拍的空记录。
  if (entry && (!entry.at || entry.boss || entry.source || entry.roll || now-entry.at>250 || now<entry.at || info.legacy)) return entry;
  if (!entry) entry=finds[id]={at:info.legacy ? 0 : now};
  if (info.legacy) return entry;
  const boss=info.boss;
  if (typeof boss==='string' && MOB[boss]?.n) {
    entry.boss=boss;
    const n=Number.isInteger(info.kills)?info.kills:khFindKills(ch,boss);
    if (n>0) entry.kills=n;
  }
  if (typeof info.source==='string' && info.source) entry.source=info.source.slice(0,80);
  const r=info.roll;
  const all=Array.isArray(r?.rolls)?r.rolls:null, me=all?.find(u=>u.me);
  const roll=Number.isInteger(r)?r:me?.v;
  if (roll>0 && roll<=100) {
    entry.roll=roll;
    if (me?.choice) entry.choice=me.choice;
    if (me?.dice?.length>1) entry.dice=me.dice.slice(-8);
    const count=Number.isInteger(info.contestants)?info.contestants:
      me?all.filter(u=>!u.me && u.choice===me.choice).length:null;
    if (count!=null && count>=0) entry.contestants=count;
    const size=info.partySize||all?.length;
    if (size>0) entry.partySize=size;
  }
  return entry;
}
function khCollectSync(ch,fresh=false) {
  if (!ch) return;
  const source=fresh?{source:'初始装备'}:{legacy:true};
  for (const id of [...Object.values(ch.eq||{}),...(ch.bag||[])]) if (id && !ch.khFinds?.[id]) khRemember(ch,id,source);
  for (const id in ch.mounts||{}) if (ch.mounts[id] && !ch.khFinds?.[id]) {
    const m=ch.mounts[id];
    const entry=khRemember(ch,id,m.time?m:{legacy:true});
    if(entry && m.time)entry.at=m.time;
  }
}
function khHeldState(ch,id) {
  if (khCatalogMount(id)) return typeof khMountOwned==='function' && khMountOwned(ch,id) ? '已驯服' : '';
  if (SLOTS.some(k=>ch.eq[k]===id)) return '已穿戴';
  if (ch.bag.includes(id)) return '背包';
  if (ch.khStash?.some(it=>it.id===id)) return '待领取';
  return ch.khFinds?.[id]?'曾获得':'';
}
/* 五人本首领的一句打法，山海志的首领页用。照 abil、m4、m5、m6 里的真实机制写，最要命的一招放前面。
   「」里是招名，数字和那一招的数据对得上（tests/leveling-test.cjs 逐句核对），改机制时一起改。团本首领按职责写在 KH_DUTIES。 */
const KH_FIVE_TIPS={
  badger:'「追猎」盯上你就绕着场子跑，停下来两三下就倒。',
  tusk:'「冲撞」瞄你就躲到柱子后；「震地」亮金圈，全队一起站进去。',
  golem:'「充能」亮水晶，每块站 2 秒，漏一块掉四成血；「星骸震荡」要断。',
  bifang:'「焚天」躲到石柱背后，没躲开必倒；「火引」点你就离开队友。',
  qinpi:'两只血压平，10 秒内一起打倒，不然又站起来；别打披护羽的。',
  jiuying:'「水火分界」半边起火，跑到另一半；「九首连啼」三声都要断。',
  gudiao:'「掠食」叼走人，7 秒内全力打它才松口，不然多半摔死。',
  jiuweihu:'「媚眼」一定打断；「九尾幻身」只打脚下有狐火的真身。',
  yayu:'「潜渊」后脚下起圈，马上跑开；「桎梏」锁住两人，往两头拉。',
  kui:'「雷环」连着三圈，每圈都站进缺口；「雷骨」粘上就碰队友传走。',
  daxie:'「缩壳」就停手，打壳会伤自己；「吐沫」困住人，先打破水泡。',
  kun:'「涨潮」站进正中那圈，别泡水里；「潮印」和同色的站一起。',
  tg_dashe:'「伏听」时站住别动，谁动咬谁；「循迹」盯你就往空地走。',
  tg_longchi:'「镇龙符」亮了，坦克引它踩上去；其他人站绿色那面打。',
  tg_jiufeng:'「涅槃」变火茧，15 秒内打碎，不然又活；「九首环顾」时别动。'
};
/* 来源索引只供打开书页时查询。保存的是物品 ID，不在存档中复制掉落表或人物数据。 */
function khJournalPlaces() {
  const places=[],byBoss=Object.create(null);
  for (const id of [...DG_LIST,...ZONE_LIST]) {
    const dg=DUNGEON[id], z=dg||ZONES[id], place={id,n:z.n,raid:!!dg?.raid,field:!dg,lv:z.lv,foes:[]};
    const stages=dg?dg.stages:z.elites;
    for (const row of stages) {
      const boss=dg?row.boss:row.mob;
      if (!boss||!MOB[boss]||byBoss[boss]) continue;
      const foe={boss,n:row.bn||khFieldNames[boss]||MOB[boss].n.split(' · ').pop(),lv:dg?dg.lv:row.lv,place};
      byBoss[boss]=foe;place.foes.push(foe);
    }
    if (place.foes.length) places.push(place);
  }
  return {places,byBoss};
}
function khJournalLoot(ch,foe,party=null,heroic=false) {
  const {boss,place}=foe;
  const info=khLootInfo(boss,party,ch.cls,heroic,ch), rows=[];
  for (const kind of ['sets','base','rares','legends','mounts']) {
    if (place.field && kind==='base') {
      const extra=khFieldPrize(boss,ch.cls);
      if(extra&&ITEM[extra])rows.push({id:extra,kind,p:hasItem(ch,extra)||ch.khStash?.some(r=>r.id===extra)?0:.15});
      const id=ELITE_DROP[boss]||MOB[boss]?.drop;
      if (ITEM[id]) rows.push({id,kind,p:hasItem(ch,id)?0:1,replace:hasItem(ch,id)});
      continue;
    }
    for (const rec of info[kind]||[]) {
      if (khCatalogItem(rec.id)) rows.push({id:rec.id,p:rec.p,kind});
    }
  }
  return {info,rows};
}
/* 按本队职业计算特定装备的出现率。尚未组队时仅展示职业池整体概率和分配规则。
   传奇、稀有、坐骑概率互相独立；常规装备的概率包含了优先抽本职业的第一件。 */
function khJournalIndex(ch,g,heroic=!!g?.heroic) {
  const {places,byBoss}=khJournalPlaces(), sources=Object.create(null);
  for (const place of places) {
    const party=g?.kind==='dungeon'&&g.dgId===place.id&&g.party?.length?g.party:null;
    for (const foe of place.foes) {
      const {rows,info}=khJournalLoot(ch,foe,party,heroic);
      foe.info=info;foe.rows=rows;
      if (party) {
        // 总图鉴仍保留这次队伍缺少的职业对应来源，标明当前为零，避免让人误以为物品失去来源。
        const all=khLootInfo(foe.boss,null,ch.cls,heroic);
        for (const kind of ['sets','legends']) for (const item of all[kind]) {
          if (!info[kind].some(x=>x.id===item.id)) {
            const row={id:item.id,kind,p:0,missing:true};
            (sources[item.id]||(sources[item.id]=[])).push({foe,row});
          }
        }
      }
      for (const r of rows) {
        const pool=r.kind==='legends'?info.legend:r.kind==='sets'?1:0;
        if(r.kind==='legends'&&(info.bias||info.forced)){
          if(!party&&!info.forced&&info.legends.length>1&&ITEM[r.id].setCls!==ch.cls)r.others=info.legend*.4;
        }else if (pool && !party) r.pool=pool;
        (sources[r.id]||(sources[r.id]=[])).push({foe,row:r});
      }
    }
  }
  return {places,byBoss,sources};
}
function khJournalRate(row) {
  const pct=n=>+(100*n).toFixed(n<.01?2:1)+'%';
  return row.others?pct(row.others)+' ÷ 其他职业数':row.replace?'已持有':row.missing?'队伍缺此职业 · 0%':row.pool?pct(row.pool)+' ÷ 职业数':pct(row.p);
}
/* 只在点开没有首领来源的普通、优秀装备和任务奖励时才反查对应等级与任务。 */
function khJournalOrigin(ch,id) {
  const it=ITEM[id]; if(!it)return '';
  const cls=canUse(ch.cls,it)?ch.cls:CLS_LIST.find(c=>canUse(c,it));
  if(!cls)return '';
  const quests=QUEST.filter(q=>qRewardItem({cls},q)===id).map(q=>'任务「'+q.n+'」');
  if(it.q===0)quests.push('初始装备');
  if(it.q===1) {
    const levels=[];
    for(let lv=1;lv<=LV_CAP;lv++) {
      if(SLOTS.some(s=>greenFor(cls,s,tierOf(lv))===id))levels.push(lv);
    }
    if(levels.length)quests.push('野外 '+levels[0]+'–'+levels[levels.length-1]+' 级怪物或离线历练');
  }
  return quests.join('　')||it.source||'';
}

