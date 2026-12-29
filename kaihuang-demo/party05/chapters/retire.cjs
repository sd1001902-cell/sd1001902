'use strict';
// 只作用于章节合并后的游戏源码。旧 ID 只用于旧档校验和待领资格，
// 角色进度、图鉴、真实货币和四个章节的原生记录均由原系统维护。
module.exports = function retire(src) {
  function change(re, text='', count=1) {
    let n=0;
    src=src.replace(re,(...args)=>{n++;return typeof text==='function'?text(...args):text});
    if(n!==count)throw Error('旧地图任务迁移锚点变化 '+re+' ('+n+')');
  }
  // 提取历史进度上限，清掉旧任务表的名称、目标、对话和发放流程。
  const rules={},gifts={},tasks={};
  function record(lines) {
    for(const row of lines.split('\n')){
      const id=row.match(/\bid: '([qmyz]\d+)'/)?.[1];
      if(!id)continue;
      const obj=row.match(/\bobj: \{([^}]+)\}/)?.[1];
      if(!obj||rules[id])throw Error('旧任务记录异常 '+id);
      const n=+(obj.match(/\bn: (\d+)/)?.[1]||1);
      rules[id]=obj.includes("k: 'relic'")?-n:n;
      if(!id.startsWith('q'))tasks[id]=[id==='z15'?40:+row.match(/\blv: (\d+)/)[1],obj.match(/\bk: '([^']+)'/)[1]];
      if(id!=='q12')gifts[id]=row.match(/\brew: (\{[^}]+\})/)[1];
    }
    return '';
  }
  change(/^const QUEST = \[\n[\s\S]*?^\];/m,record);
  change(/^QUEST\.push\(\n[\s\S]*?^\);/gm,record,3);
  change(/^if \(DUNGEON\[DG5_KEY\]\).*?QUEST\.push\([^\n]+/m,record);
  if(Object.keys(rules).length!==59||Object.keys(gifts).length!==58)throw Error('旧任务数变化');
  change(/^for \(const Q of QUEST\) \{\n[\s\S]*?^\}/m);
  const migration=[
    'const khPastTasks='+JSON.stringify(tasks)+';',
    'const khPastNeeds='+JSON.stringify(rules)+';',
    'const khPastGifts={'+Object.entries(gifts).map(([k,v])=>k+':'+v).join(',')+'};',
    // khCheckImport(save,true) 在结构检查之后会调用 khRepair。遇到不
    // 合法的字段不提前丢弃，保留原始记录让校验器拒绝这次导入。
    'function khMigratePast(ch){',
    ' if(!ch||!ch.q||typeof ch.q!=="object"||Array.isArray(ch.q)||!ch.qd)return;',
    ' for(const [id,v] of Object.entries(ch.q)){',
    '  if(!Object.hasOwn(khPastNeeds,id)||!v||!Number.isSafeInteger(v.n)||v.n<0)continue;',
    '  const count=khPastNeeds[id];',
    '  if(count<0&&(!Array.isArray(v.got)||v.got.length>50000||!v.got.every(i=>Number.isSafeInteger(i)&&i>=0)))continue;',
    '  if(!ch.qd[id]&&v.n>=Math.abs(count)){',
    '   if(ch.khPastDue===undefined)ch.khPastDue={};',
    '   if(!ch.khPastDue||typeof ch.khPastDue!=="object"||Array.isArray(ch.khPastDue))continue;',
    '   ch.khPastDue[id]=1;',
    '   if(v.oldReward&&khPastTasks[id]){ch.khPastOriginal={...ch.khPastOriginal,[id]:true}}',
    '  }',
    '  delete ch.q[id];',
    ' }',
    ' if(ch.khPastDue&&typeof ch.khPastDue==="object"&&!Array.isArray(ch.khPastDue)){',
    '  for(const id of Object.keys(ch.khPastDue))if(ch.qd[id])delete ch.khPastDue[id];',
    '  if(!Object.keys(ch.khPastDue).length)delete ch.khPastDue;',
    ' }',
    '}',
    // 只读空列表供旧的扩展和图鉴查询。已下线的操作不再开放。
    'const QUEST=Object.freeze([]),QBY=Object.freeze({});',
    'function qAt(){return []} function qTrack(){return []} function qOnKill(){return []}',
    'function qAccept(){return false} function qTurnIn(){return null} function qBump(){return null}',
    'function qState(ch,q){return q&&ch.qd?.[q.id]?"done":"locked"}',
    ''
  ].join('\n');
  change(/^const QBY = \{\}; for \(const Q of QUEST\)[\s\S]*?(?=^function lootGreen\()/m,migration);
  change(/^for \(const q of Object\.values\(ch\.q \|\| \{\}\)\) q\.oldReward = true;$/m);
  change(/^if\(wasTrial && !c\.qfix\)for\(const Q of QUEST\)\{\n[^\n]+\n\}/m,'khMigratePast(c);');
  change(/plain\(c,'name'\);plain\(c\.guild,'n'\);/,"khMigratePast(c);plain(c,'name');plain(c.guild,'n');");
  change(/function pickChar\(i\) \{ SAVE\.cur = i; CH = SAVE\.chars\[i\] \|\| null;/,s=>s+' if(CH){khMigratePast(CH);khMakeGood(CH)}');
  change(/need\(own\(QBY,id\)&&obj\(q\)&&int\(q\.n\)/,'need(own(khPastNeeds,id)&&obj(q)&&int(q.n)');
  change(/if\(QBY\[id\]\.obj\.k==='relic'\)/,'if(khPastNeeds[id]<0)');
  change(/for\(const \[id,q\] of Object\.entries\(ch\.q\)\)\{/,s=>
    "if(ch.khPastDue!==undefined)need(obj(ch.khPastDue)&&Object.entries(ch.khPastDue).every(([id,v])=>own(khPastNeeds,id)&&v===1),'已达标记录损坏');\n"+s);
  // 仅当玩家在新版南境亲自完成对应情节后，兑现原有的待领资格。
  // 已付款标记优先，旧奖与本次阶段奖不会同时发。首通仍在遗迹入口领。
  change(/      else if\(ch\.q\[id\]&&qState\(ch,QBY\[id\]\)==='ready'\)\{[\s\S]*?      delete ch\.q\[id\];ch\.qd\[id\]=1/,
   "      else if(ch.khPastDue?.[id]===1){\n"+
   "        const r=khPastGifts[id],item=r.q5?'b_q5_'+CLS[ch.cls].wt:r.trk|| (r.slot?greenFor(ch.cls,r.slot,r.t):'');\n"+
   "        paid=true;book.main+=r.xp||0;award(r.xp||0,r.gold||0,item,r.pot||0,'南境补给');\n"+
   "      }\n      if(ch.khPastDue)delete ch.khPastDue[id];ch.qd[id]=1;");
  change(/s\.firstBoss\|\|ch\.dg\?\.golem/g,"s.firstBoss||ch.dg?.golem||ch.khPastDue?.q12===1",1);
  change(/delete ch\.q\.q12;ch\.qd\.q12=1;/,'if(ch.khPastDue)delete ch.khPastDue.q12;ch.qd.q12=1;');
  // 不再提供旧图的 HUD、目标、采集点、自动战斗筛选与交接按钮。
  change(/^HUD\.track = qTrack\(CH, ZONE\.id\);[\s\S]*?^const rq = act\.find[^\n]+/m,
    "HUD.track=[];HUD.mark=null;G.relics=null;");
  change(/^const here = Q => qZone\(Q\) === ZONE\.id;$/m);
  change(/O\.mobs = \[\]; for \(const id in CH\.q\).*?O\.mobs\.push\(m\) \}/,'O.mobs = [];');
  change(/^function fieldSpots\(P\) \{[\s\S]*?^\}/m);
  change(/^fieldSpots\(P\);$/m);
  change(/const b = qBump\(CH, 'q11'\);.*?hudMeta\(\) \} /);
  change(/^if \(G\.relics\) for \(const q of G\.relics\) if \(!q\.got && len2[^\n]+/m);
  change(/^for \(const q of r\.q\) \{ feed\(q\.Q\.n[^\n]+/m);
  change(/out\.q = qOnKill\(ch, e\.mob\);/,'out.q = [];');
  change(/^function qPic\(Q, w, h\)[\s\S]*?(?=^function buildMenu\(\))/m);
  change(/^const act = Object\.keys\(CH\.q\)[\s\S]*?(?=^\} else \{)/m,
    "h='<div class=\"qcs scroll\"><p>回到野外后，打开行记查看当前地区的任务。</p></div>';\n");
  change(/Q_SEL = '', /);
  change(/^for \(const b of B\.querySelectorAll\('\.qc'\)\) b\.onclick[^\n]+/m);
  change(/qs = vend \? \[\] : qAt\(CH, n\.id\), seal = CH\.fac === 'seal', /);
  change(/^for \(const \{ Q, st \} of qs\) \{[\s\S]*?^\}/m);
  change(/^if \(!qs\.length && n\.id !== 'shop'[^\n]+/m);
  change(/^for \(const b of B\.querySelectorAll\('\[data-(?:acc|turn)\]'\)\)[^\n]+/gm,'',2);
  change(/^function (?:turnMsg|afterTurnIn)\(Q, r\)[^\n]+/gm,'',2);
  change(/const q = G\.dgId === 'ruins' && CH\.q\.q12 && CH\.q\.q12\.n >= 1; /);
  change(/ \+ \(q \? '<div class="note ok">任务「看守者」[^']+' : ''\)/);
  change(/\['mark', '任务', '找头上有「！」的人', '[^']+'\]/,
    "['mark','行记','点任务文字寻路','前往目标附近，点下方的交互按钮。可在行记中查看进度和支线。']");
  change(/^const quests=QUEST\.filter\([^\n]+/m,
    "const quests=[];if(id.startsWith('b_q5_'))quests.push('南境主线');");
  // 不再引导到旧营地。保留地图等级表和副本入口数据供挑战、职业和掉落系统使用。
  change(/^function zoneNote\(ch\) \{[\s\S]*?^return null;\n\}/m,
    "function zoneNote(ch){const area={10:'青岚泽',20:'幽都山',30:'涿鹿之野'}[ch.lv];return area?['世界地图已开放「'+area+'」','#7fe08a']:ch.lv>=LV_CAP?['已达满级，可回城挑战副本。','#ffd766']:null}");
  change(/^function gateLabel\(ch\) \{[\s\S]*?^function leaveCity\(\) \{/m,
    "function gateLabel(ch){return ch.lv<10?'南境 · '+Journey.southName(ch):ch.lv<20?'南境 / 青岚泽':'世界地图'}\nfunction leaveCity() {");
  change(/^function paintZoneCard\(cv, id\) \{[\s\S]*?^function showZonePick\(\) \{[\s\S]*?^\}/m,
    'function showZonePick(){if(CH)return WorldAtlas.open()}');
  change(/\['\{quest\}这个任务在哪做啊', 'quest'\], /);
  src=src.replaceAll('先完成「遗迹的门」','先点亮陨星荒原的遗迹路标')
    .replaceAll('做任务做到「遗迹的门」就能进','到陨星荒原点亮遗迹路标')
    .replaceAll('先完成寻找遗迹入口的任务','先点亮陨星荒原的遗迹路标');
  if(/QUEST\.push\(|QBY\[|CH\.q\[|qRewardItem\(/.test(src))throw Error('仍有旧任务引用');
  return src;
};

