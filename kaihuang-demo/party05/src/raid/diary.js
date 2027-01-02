/* 团本开荒册。只读已结算的战斗事件，按角色、首领存纪录。
   G.khFight 只存在于这轮战斗，满员战斗最多保留各人的最后一击、首个倒下和少量关键节点。
   普通沿用 CH.khBook，英雄使用 CH.khHeroBook。均不参与周重置，每个首领只存首杀阵容、一份团灭摘记和累计战绩。 */
const khRaidDiary = (() => {
  const bookKey = heroic => heroic ? 'khHeroBook' : 'khBook';
  const pad = n => String(n).padStart(2, '0');
  const clock = n => { const d = Math.round(n*10); return Math.floor(d/600) + '分' + pad(Math.floor(d/10)%60) + '.' + d%10 + '秒' };
  const point = n => Math.floor(n / 60) + ':' + pad(Math.floor(n % 60));
  const day = t => {
    if (!t) return '尚未记录';
    const d = new Date(t);
    return d.getFullYear() + '.' + pad(d.getMonth()+1) + '.' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  const pct = v => !Number.isFinite(v) ? '—' : v > 0 && v < .1 ? '＜0.1%' : v.toFixed(1) + '%';
  const who = (g,id) => id === g.player.id ? '你' : (g.byId[id]?.name || '队友');
  const title = m => m === 'tq_chen' ? '沉渊三祝' : MOB[m].n.split(' · ').pop();
  const place = g => g.region?.n || g.dg.n;
  const role = u => ROLE_N[roleOf(u)] || '团员';
  const cohort = g => g.party.map(u => [String(u.name || '无名').slice(0,32),role(u),clsN(u.cls,u.fac),u === g.player ? 1 : 0]);
  const queueSave = () => { if (typeof SAVET === 'number') SAVET = Math.min(SAVET,.25) };
  function open(g,ch,b) {
    const id = b?.mob || '';
    const f = g.khFight = {
      id, start: b && Number.isFinite(b.combatT) ? Math.min(g.t,b.combatT) : g.t, low:b ? 100 : null,
      missed:0, stopped:0, hit:0, bad:0, ok:0, dead:0, got:0, dealt:0, healed:0,
      shots:{}, rows:[], repeats:{}, falls:{}, worst:null, lastActive:g.t
    };
    g.khWipe = g.khWorst = g.khTankFall = null;
    if (!b) return f;
    const key = bookKey(g.heroic);
    const book = ch[key] || (ch[key] = {});
    const r = book[id] || (book[id] = { first:Date.now(), tries:0, wipes:0, wins:0 });
    r.tries++;
    f.rec = r;
    // 三祝在切换目标、沉祝暂时入水、另两祝先死后清除实体的情况下，总血量分母都不变。
    f.foes = b.m7c ? [b,...b.m7c.sibs.map(i => g.byId[i]).filter(Boolean)] : [b];
    f.max = f.foes.reduce((n,u) => n+u.hpMax,0);
    queueSave();
    return f;
  }
  function life(f) {
    let sum = 0;
    for (const u of f.foes) if (u.alive && !u.m7down) sum += Math.max(0,u.hp);
    return Math.min(100,sum*100/Math.max(1,f.max));
  }
  // 短时同一机制仅列一次，次数仍按实际命中统计。个人责任、首个倒地及自己的致命一击另留位置。
  function line(f, time, text, weight, tag) {
    if (tag && f.repeats[tag] != null && time - f.repeats[tag] < 2.5) return;
    if (tag) f.repeats[tag] = time;
    const rows = f.rows;
    if (rows.length >= 8) {
      let low = 0;
      for (let i=1;i<rows.length;i++) if (rows[i].weight < rows[low].weight) low = i;
      if (weight < rows[low].weight) return;
      rows.splice(low,1);
    }
    const row = {time,text,weight};
    rows.push(row);
    return row;
  }
  function extract(f) {
    const keep = f.rows.slice().sort((a,b)=>b.weight-a.weight || b.time-a.time).slice(0,5);
    // 同拍的命中和倒地也要保留原先的先后次序。一下倒人最多的那一行提到最前面，输多半输在那里。
    const top = f.first || f.worst?.row;
    return f.rows.filter(x=>keep.includes(x)).sort((a,b)=>(b===top)-(a===top)).map(x=>[Math.floor(x.time),String(x.text).slice(0,90)]);
  }
  const zoneName = {cone:'正面扇形',line:'直线攻击',circle:'地面圆圈'};
  const otherHits = {
    galeHit:'被风旋击中',danceHit:'没跟上乱舞的安全区',inhaleHit:'被吞噬拉到嘴边',
    ydBurn:'没躲进御火羽',ydWall:'被振翅推到墙上',ydGazeHit:'未背对四目',ydScreamHit:'读条时被自号打断',
    m7flood:'陷入洪水',m7kindleBoom:'身上的火焰未及时熄灭'
  };
  const m7Hits = {gore:'站到最远处，承受了冲击',gorePath:'站在冲击路径上',sea:'没有及时离开塌陷区域'};
  // 同一拍可能同时结算机制、伤害和个人职责。分项计数，文字优先留带应对办法的那一条。
  const related = {
    danceHit:'dance', inhaleHit:'inhale', ydBurn:'shelter', ydGazeHit:'gaze', ydScreamHit:'scream',
    gore:'gore', gorePath:'gore', sea:'sea', m7kindleBoom:'kindle',
    splitBoom:'split', gatherBoom:'gather', eatEnd:'heart', ydSludgeBoom:'sludge', m7tethHit:'tether',
    m7regrow:'neck', m7coreBoom:'core', m7ramBreak:'ram'
  };
  function hurt(f,g,e,kind,t,duties) {
    const u = g.byId[e.t];
    if (!u || u.team !== 0) {
      if (e.s === g.player.id && u?.team === 1) f.dealt += e.v + (e.abs || 0);
      return;
    }
    if (e.v > 0) {
      const shot = f.shots[e.t] || (f.shots[e.t] = {});
      shot.v = e.v; shot.from = e.s; shot.tick = g.tick; shot.n = e.n;
      if (u === g.player) f.got += e.v;
    }
    if (e.av && !(kind === 'cone' && isTank(g,u))) {
      f.hit++;
      const me = e.t === g.player.id;
      if (me && ((kind==='circle' && duties?.spread) || (kind==='line' && duties?.lanes))) return;
      line(f,t,who(g,e.t)+'被'+(e.n && e.n!=='普攻' ? '「'+e.n+'」' : zoneName[kind] || '范围攻击')+'击中，损失 '+num(e.v)+' 生命',me?6:2,'area'+kind+(me?'me':''));
    }
  }
  function down(f,g,e,t) {
    const u = g.byId[e.u]; if (!u || u.team !== 0) return;
    const s = f.shots[u.id], me = u === g.player;
    f.dead++;
    const move = s && s.tick === g.tick ? s.n : '';
    let msg = who(g,e.u)+'（'+role(u)+'）'+(f.dead===1?'最先倒下':'倒下');
    if (s && s.tick === g.tick) {
      const src = g.byId[s.from], by = src?.name ? src.name.split(' · ').pop() : '';
      msg += move && move!=='普攻' ? '，死于「'+move+'」 '+num(s.v)+' 伤害' : '，'+(by ? by+(move||'')+'造成 ' : '最后一击 ')+num(s.v)+' 伤害';
    }
    // 最先倒的是坦克、又是开打一分钟内被普攻打倒的：这一行提到最前面，队友的主意也从它说起。
    const tank = f.dead===1 && f.rec && t<=60 && isTank(g,u) && s && (!move || move==='普攻') && g.byId[s.from]?.kind==='boss';
    const row = line(f,t,msg,tank?40:me?10:f.dead===1?9:f.dead===g.party.length?4:1);
    if (tank) { f.first = row; g.khTankFall = { id:f.id, me, cls:u.cls, t:Math.max(1,Math.round(t)) } }
    if (move && move!=='普攻') fall(f,g,u,t,move,row);
  }
  // 同一招一秒内倒下两人以上合成一行。记住倒人最多的那一下，复盘也从它说起。
  // 狂暴和大半队伍已经倒下以后的收尾不算主因。
  function fall(f,g,u,t,name,row) {
    let q = f.falls[name];
    if (!q || t-q.at>1) q = f.falls[name] = {t,ids:[],rows:[],row:null,main:name!=='狂暴' && (g.party.filter(v=>v.alive).length+g.ev.filter(e=>e.k==='die' && g.byId[e.u]?.team===0).length)*2>=g.party.length};
    q.at = t; q.ids.push(u.id); if (row) q.rows.push(row);
    const n = q.ids.length;
    if (n<2) return;
    f.rows = f.rows.filter(r=>!q.rows.includes(r) && r!==q.row); q.rows = [];
    q.row = line(f,q.t,name+'一下倒了 '+n+' 人：'+q.ids.map(id=>who(g,id)).join('、'),q.main?20+n:4) || null;
    if (!q.main || f.worst && f.worst!==q && f.worst.ids.length>=n) return;
    f.worst = q;
    // 复盘只留最近一次失误的时间，后面会被盖掉，所以当场记下这一下之前 6 秒错在哪
    const faults = g.khDuty?.review || {};
    g.khWorst = {id:f.id,n:name,count:n,keys:Object.keys(faults).filter(k=>g.t-faults[k]<=6).sort((a,b)=>faults[b]-faults[a])};
  }
  function note(f,g,e,t,duties) {
    const k = e.k, me = e.t === g.player.id;
    if (otherHits[k] || k==='m7hit' && m7Hits[e.w]) {
      f.hit++;
      if (me && duties?.[related[k==='m7hit'?e.w:k]]) return;
      line(f,t,who(g,e.t)+(otherHits[k] || m7Hits[e.w]),me?6:3,(otherHits[k]?k:e.w)+(me?'me':''));
      return;
    }
    let text = '';
    switch (k) {
      case 'khShockWarning': line(f,t,e.reason+'，全团即将受击',8,'wave'+e.reason);return;
      case 'khDuty':
        if (e.bad) { f.bad++; const first=g.night&&!f.nightMiss; if(first)f.nightMiss=1; line(f,t,e.text,first?12:8,'duty'+e.task) }
        else if (e.ok) f.ok++;
        return;
      case 'intr': f.stopped++; return;
      case 'khUnstopped':
        f.missed++;
        if (!duties?.interrupt) line(f,t,(g.byId[e.u]?.name || '敌人')+'的「'+(e.n || '读条')+'」未打断',5,'miss'+e.u);
        return;
      case 'plagueSpread': if (e.ids?.length) text = who(g,e.t)+'身边有 '+e.ids.length+' 人染上疫气'; break;
      case 'spreadBoom': if (e.bad) text = '凶顽结算时有 '+e.bad+' 人叠圈'; break;
      case 'gnawHit': if (e.n>3) text = who(g,e.t)+'的碎骨达到 '+e.n+' 层，换坦偏晚'; break;
      case 'splitBoom': if (e.n<e.need) text = who(g,e.u)+'的噬义圈只有 '+e.n+' 人，需 '+e.need+' 人分摊'; break;
      case 'flyLand': if (e.left>0) text = '穷奇落地时仍有 '+e.left+' 只随从'; break;
      case 'eatEnd': if (e.left>0) text = who(g,e.t)+'的噬心尚余 '+e.left+'% 生命值的治疗缺口'; break;
      case 'gatherBoom': if (e.n<7) text = '仅 '+e.n+' 人赶上坍缩分摊'; break;
      case 'ydSludgeBoom': if (e.n<e.need) text = '喷泥分摊只有 '+e.n+' 人，需 '+e.need+' 人'; break;
      case 'ydTwinHit': if (e.tk<2) text = '双首齐啄时两位坦克没有站在一起'; break;
      case 'ydEat': text = '鼍吃掉小鼍，回复生命并提升伤害'; break;
      case 'm7tethHit': text = who(g,e.a)+'和'+who(g,e.b)+(e.mode==='near'?'连线时没靠拢':'连线时没拉开'); break;
      case 'm7regrow': if (e.n>0) text = '断颈未封，又长出 '+e.n+' 个蛇头'; break;
      case 'm7coreBoom': text = '未用炎吐烧掉熔核，爆炸波及全团'; break;
      case 'm7duelEnd': if (e.lost) text = who(g,e.t)+'没撑过斩将，叔戈的伤害提高'; break;
      case 'm7ramBreak': text = '残柱被撞断，场地倾斜加剧'; break;
      case 'enrage': line(f,t,'战斗超时，首领狂暴',11); return;
      case 'bpWipe': line(f,t,e.why,14); return;
      case 'khHeroTimeout': line(f,t,'狂暴后 '+KH_HEROIC.grace+' 秒未击败首领，全团覆灭',14); return;
    }
    if (text) {
      f.hit++;
      if (duties?.[related[k]] && (k!=='m7tethHit' || e.a===g.player.id || e.b===g.player.id)) return;
      line(f,t,text,5,k+(k==='splitBoom'?e.u:''));
    }
  }
  function finish(f,g,result,t) {
    const r = f.rec;
    if (result==='clear' && r) {
      const first = !r.wins, record = !first && t < r.fast;
      if (first) { r.killed = Date.now(); r.roster = cohort(g); r.opening = t; r.firstAt = r.tries }
      if (first || record) r.fast = t;
      r.wins++;
      g.khClear = { id:f.id,t,first,record,n:r.tries };
    } else {
      const retreat = result==='retreat';
      if (r && !r.wins && !retreat && f.low>0) r.low = Math.min(r.low ?? 100, f.low);
      if (result==='wipe' || retreat) {
        if (retreat) line(f,t,g.khRetreat==='manual'?'主动放弃本次战斗，全队撤退。':'连续 '+KH_IDLE.out+' 秒未操作，全队撤退。移动、切换目标或放技能可继续战斗。',11);
        const last = {
          id:f.id, region:place(g), left:r?life(f):null, low:f.low, seconds:t, count:r?r.tries:0, retreat,
          missed:f.missed, stopped:f.stopped, hit:f.hit, bad:f.bad, ok:f.ok, dead:f.dead,
          got:f.got, dealt:f.dealt, healed:f.healed, rows:extract(f)
        };
        g.khWipe = last;
        if (r && retreat) r.retreats = (r.retreats || 0)+1;
        else if (r) { r.wipes++; r.last = last }
      }
    }
    if (r) queueSave();
    g.khFight = null;
  }
  function tick(g,ch) {
    if (!g.big || !ch || g.khDiaryTick===g.tick) return;
    g.khDiaryTick = g.tick;
    const evs = g.ev;
    let f = g.khFight, duties;
    // 先看封场事件，再从本拍首个伤害开始记。团灭后等待弹窗的空帧不能二次记账。
    if (!evs.length && !f) return;
    for (const e of evs) {
      if (e.k==='khDuty' && e.bad) {
        if (!duties) duties={};
        duties[e.task]=true;
      } else if (e.k==='seal') {
        const b = g.byId[e.u];
        if (b?.mob && b.arena && !b.m7main && b.mob !== f?.id) f=open(g,ch,b);
      } else if (e.k==='clear' && e.boss && f?.id!==e.boss) {
        // 开场一击即死可以直接结算，最后一战在这里已经进入 ending。
        const b = g.bossU.find(u=>u.mob===e.boss);
        if (b) f=open(g,ch,b);
      }
    }
    if (!f) {
      if (g.state!=='play' && g.state!=='wipe') return;
      if (!evs.some(e=>e.k==='dmg'||e.k==='die'||e.k==='khUnstopped'||e.k==='wipe')) return;
      f=open(g,ch);
    }
    const t = Math.max(0,Math.round((g.t-f.start)*1000)/1000);
    if (f.rec && !f.foes[0].reset) {
      const v = life(f);
      if (v>0 && v<f.low) f.low=v;
    }
    let kind='', result='';
    for (const e of evs) {
      switch (e.k) {
        case 'boom': kind = e.kind || ''; break;
        case 'dmg': f.lastActive=g.t; hurt(f,g,e,kind,t,duties); break;
        case 'heal': if (e.s===g.player.id && g.byId[e.t]?.team===0) f.healed+=e.v; break;
        case 'die': down(f,g,e,t); break;
        case 'wipe': result=e.retreat || g.khRetreat ? 'retreat' : 'wipe'; break;
        case 'unseal': if (f.rec && !result) result='reset'; break;
        case 'clear': if (f.id && f.id===e.boss) result='clear'; break;
        default: note(f,g,e,t,duties);
      }
    }
    if (result) finish(f,g,result,t);
    else if (!f.rec && g.t-f.lastActive>3 && g.calm>3) g.khFight=null;
  }
  // 弹窗复用游戏现成的按钮、画布和竖向滚动；没有常驻的 DOM 或计时器。
  const css = `<style>
  #s-pop .pop:has(.kr-book){width:min(730px,100%)}
  .kr-root{width:100%;font-size:14px;color:#d8cfbd;line-height:1.4;letter-spacing:0;font-variant-numeric:tabular-nums}
  .kr-root small{font-size:12.5px;color:#c3b59c}
  .kr-root strong{color:#ebd8a0;font-weight:600}
  .kr-root em{font-style:normal;color:#ff9f7c}
  .kr-root .kr-name{font:700 18px var(--serif);color:#ffe3a6;letter-spacing:1px}
  .kr-head,.kr-title,.kr-root .kr-log div,.kr-root .kr-pick{display:flex;align-items:center;gap:8px}
  .kr-root .kr-head{gap:12px}
  .kr-root>.note.dim{margin-top:2px;font:600 13px/1.4 var(--serif)}
  .kr-head>div{flex:1;min-width:0}
  .kr-title{justify-content:space-between}
  .kr-head canvas{flex:none;border:1px solid #b58c54;border-radius:4px;background:radial-gradient(circle at 50% 60%,#6b4a30,#1c140e);box-shadow:0 0 0 1px #140c07}
  .kr-track{height:9px;overflow:hidden;border:1px solid #6b4f30;border-radius:5px;background:#100d0b;margin:5px 0 4px}
  .kr-track i{display:block;height:100%;background:linear-gradient(#e07a52,#8e2a1c)}
  .kr-meter{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:5px;margin:6px 0 3px}
  .kr-meter>span{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:4px;padding:3px 4px 3px 5px;border:1px solid #6b5334;border-radius:4px;background:#0f0b0899;font:600 12px/1.35 var(--serif);color:#c9b996;white-space:nowrap}
  .kr-meter canvas{grid-row:span 2}
  .kr-meter b{color:#ffd98e;font:700 15px/1.25 var(--serif)}
  .kr-log{position:relative;margin:4px 0;padding-left:2px}
  .kr-log div{min-height:22px;overflow-wrap:anywhere}
  .kr-log time{position:relative;flex:none;width:58px;color:#cfae74;font:600 13px var(--num)}
  .kr-log time:after{content:'';position:absolute;right:6px;top:50%;width:7px;height:7px;margin-top:-4px;border-radius:50%;background:#a8814d;box-shadow:0 0 0 2px #2a1e14}
  .kr-log time:before{content:'';position:absolute;right:9px;top:-8px;bottom:-8px;width:1px;background:#8a6a4066}
  .kr-log .kr-top span{color:#ffce8a;font-weight:700}
  .kr-log .kr-top time:after{background:#e8583a;box-shadow:0 0 0 2px #2a1e14,0 0 8px #ff7a50}
  .kr-book{display:grid;grid-template-columns:182px minmax(0,1fr);gap:12px}
  .kr-modes{display:flex;border:1px solid #8a6a40;border-radius:4px;overflow:hidden;background:#15120e;margin-bottom:4px}
  .kr-modes button{flex:1;height:32px;color:#cabb9f;font:600 14px var(--serif)}
  .kr-modes button[aria-pressed="true"]{color:#ffe4a4;background:var(--kt-plank)}
  .kr-modes [data-kr-mode="heroic"][aria-pressed="true"]{color:#ffe0b0;background:var(--kt-lacquer)}
  .kr-pick{width:100%;height:30px;border-bottom:1px solid #4a3a28;text-align:left;padding:0 7px 0 2px;color:#d8c9ab;font:600 14px var(--serif);white-space:nowrap}
  .kr-pick canvas{flex:none;margin:-1px 0}
  .kr-pick span{flex:1;text-overflow:ellipsis;overflow:hidden}
  .kr-pick[aria-pressed="true"]{background:linear-gradient(90deg,#7a4a26,#33261a);box-shadow:inset 0 0 0 1px #d8a95c;color:#ffe6b0}
  .kr-book article{min-width:0;padding:10px 16px;font:600 14px/1.5 var(--serif);color:var(--kt-ink)}
  .kr-book article :is(small,.kr-note){font-size:13px;color:var(--kt-soft)}
  .kr-book article strong{color:var(--kt-title)}
  .kr-book article em{color:#b0301e}
  .kr-book article .kr-name{font-size:20px;color:var(--kt-title)}
  .kr-book article .kr-head{padding-bottom:6px;border-bottom:1px solid #9a5f2c66}
  .kr-book article .kr-log time{color:#8a5a30}
  .kr-book article .kr-log time:before{background:#a87c4866}
  .kr-book article .kr-log time:after{box-shadow:0 0 0 2px #ecd9ae}
  .kr-book article .kr-log .kr-top span{color:#a5341f}
  .kr-book article .kr-meter>span{color:var(--kt-soft);background:#c98a3a26;border-color:#a87c4866}
  .kr-book article .kr-meter b{color:var(--kt-title)}
  .kr-book .kr-title{flex-wrap:wrap;gap:2px 8px}
  .kr-book .kr-ranks{margin:3px 0}
  .kr-book .kr-ranks div{display:flex;justify-content:space-between;padding:2px;border-bottom:1px solid #a87c4855}
  .kr-book .kr-roster{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;margin:8px 0}
  .kr-roster div{display:flex;align-items:center;gap:6px;min-width:0;overflow-wrap:anywhere;font-size:14px;min-height:26px;border-bottom:1px solid #a87c4844}
  .kr-roster .role{flex:none;padding:2px 5px;font-size:12px;letter-spacing:0;color:#fbe6c4;background:#8a5a30;border-radius:3px}
  .kr-roster .r-tank{background:#3d6290}.kr-roster .r-heal{background:#3f7a45}.kr-roster .r-dps{background:#a5432c}
  .kr-roster div span{flex:1}
  .kr-book .kr-sum{display:flex;gap:6px;padding-top:7px}
  .kr-book .kr-sum button{padding:5px 12px;border:1px solid #a87c4880;border-radius:3px;font:600 13px var(--serif);color:#6d4a26;background:#fff3d655}
  .kr-book .kr-sum button[aria-pressed="true"]{color:#fbe6c4;border-color:#8c2415;background:#b0301e}
  .kr-book .kr-sum button:disabled{opacity:.45;pointer-events:none}
  .kr-book .kr-note{padding:6px 0 0;line-height:1.6}
  @container pop (max-width:625px){.pbWin .kr-meter{grid-template-columns:repeat(3,minmax(0,1fr))}.pbWin .kr-title{flex-wrap:wrap;gap:0 8px}}
  @container pop (max-width:690px){.kr-book{grid-template-columns:132px minmax(0,1fr);gap:8px}.kr-pick{gap:3px;font-size:13px}.kr-pick>small:first-of-type{display:none}.kr-book article{padding:9px 11px}.kr-meter{grid-template-columns:repeat(auto-fit,minmax(68px,1fr))}}
  </style>`;
  const bar = n => '<div class="kr-track"><i style="width:'+Math.min(100,Math.max(0,Number(n)||0))+'%"></i></div>';
  const portrait = (id,w=70,h=54) => cvs('data-mob="'+id+'"',w,h);
  const moments = (r,len) => '<div class="kr-log">'+r.rows.slice(0,len).map(([t,s],i)=>'<div'+(!i && /一下倒了 \d+ 人|（坦克）最先倒下/.test(s)?' class="kr-top"':'')+'><time>'+point(t)+'</time><span>'+esc(s)+'</span></div>').join('')+'</div>';
  const label = (s,n,icon) => '<span>'+(icon?cvs(icon,19):'')+esc(s)+'<b>'+esc(n)+'</b></span>';
  const rank = (s,n) => '<div><span>'+s+'</span><strong>'+n+'</strong></div>';
  const stats = a => '<div class="kr-title"><strong>关键时刻</strong><small>你的伤害 '+num(a.dealt)+'　治疗 '+num(a.healed)+'　承伤 '+num(a.got)+'</small></div>';
  function wipe(g) {
    const r=g.khWipe, note=!r?.retreat && typeof crewWipeNote==='function'?crewWipeNote(g):'';
    const prefix=g.heroic?'英雄 · ':'';
    if (!r) return '<div class="note">'+prefix+'在「'+esc(place(g))+'」复活点重整队伍，已击败的敌人不会重生。</div>'+note;
    const id=r.id, rec = id ? CH[bookKey(g.heroic)]?.[id] : null;
    const best = r.retreat ? '本次不计团灭' : rec?.wins ? '已击杀 '+esc(rec.wins)+' 次' : '开荒最低 '+pct(rec?.low);
    const head = id ? portrait(id)+'<div><div class="kr-title"><span class="kr-name">'+prefix+esc(title(id))+'　<small>第 '+r.count+' 次挑战</small></span><strong>'+clock(r.seconds)+'</strong></div>'+bar(r.left)+
    '<div class="kr-title"><span>'+(r.retreat?'撤退':'团灭')+'时剩 <em>'+pct(r.left)+'</em></span><small>本次最低 '+pct(r.low)+'　·　'+best+'</small></div></div>' :
    '<div class="kr-title"><span class="kr-name">'+prefix+esc(r.region)+' · 遭遇战</span><strong>'+clock(r.seconds)+'</strong></div>';
    return css+'<section class="kr-root"><div class="kr-head">'+head+'</div>'+
      '<div class="kr-meter">'+label('全团打断',r.stopped,'data-ic="kick"')+label('漏断',r.missed,'data-ic="sx_wail"')+label('机制失误',r.hit,'data-ui="zone"')+label('倒下',r.dead,'data-ui="skull"')+label('职责完成',r.ok,'data-ic="sx_guard"')+label('职责失误',r.bad,'data-ic="sx_down"')+'</div>'+
      stats(r)+moments(r,5)+note+'<div class="note dim">从「'+esc(r.region)+'」复活点继续。已经打倒的敌人不会回来。</div></section>';
  }
  function clear(g,id) {
    const c=g.khClear;
    if (!c || c.id!==id) return '';
    return '<div class="note" style="margin:0 0 6px;color:#ebd5a1">'+
      (c.first ? '首次击杀　·　第 '+c.n+' 次挑战' : c.record ? '刷新最快击杀纪录' : '击杀用时')+'　'+clock(c.t)+'</div>';
  }
  function detail(id,r,mode,heroic) {
    const b = title(id), guide = khDutyNotes(id,heroic);
    const tip = guide ? guide[({tank:0,heal:1,dps:2})[roleOfChar(CH)] ?? 2] : '';
    const top = '<div class="kr-head">'+portrait(id)+'<div><div class="kr-title"><span class="kr-name">'+esc(b)+'</span><small>'+
      (r?.wins?'已击杀 '+esc(r.wins)+' 次':r?'开荒中':'尚未挑战')+'</small></div>'+
      (r ? '<div class="kr-title"><span>挑战 '+esc(r.tries)+' 次　团灭 '+esc(r.wipes)+' 次'+(r.retreats?'　撤退 '+esc(r.retreats)+' 次':'')+'</span></div><small>首次挑战　'+day(r.first)+'</small>' :
        '<small>战斗开始后，自动记下本次开荒。</small>')+'</div></div>';
    const limit=KH_HEROIC.enrage[id];
    const rage=id==='nt_dragon'?'<div class="kr-note">'+'没有全程狂暴。接光破甲限时 '+khDrakeLimit({heroic}).armor+' 秒，龙心最多暴露 '+khDrakeLimit({heroic}).heart+' 秒。</div>':heroic?'<div class="kr-note">'+(limit?'输出考核 · '+point(limit)+' 后狂暴，伤害 ×2.5。再过 '+KH_HEROIC.grace+' 秒未击败，全团覆灭。'+(id==='nt_rider'?'骑乘追逐暂停计时。':''):'不设全程狂暴。按场上预警处理机制。')+'</div>':'';
    const note = rage+(tip ? '<div class="kr-note">你的职责　'+esc(tip)+'</div>' : '');
    if (!r) return top+note+'<div class="kr-note">周一重置团本进度，开荒册会一直留在这个角色的存档里。</div>';
    const tabs = '<div class="kr-sum">'+[['best','战绩',true],['last','上次团灭',r.last],['first','首杀阵容',r.roster]].map(([key,name,on])=>'<button data-view="'+key+'" aria-pressed="'+(key===mode)+'"'+(on?'':' disabled')+'>'+name+'</button>').join('')+'</div>';
    if (mode==='first' && r.roster) {
      return top+tabs+'<div class="kr-roster">'+r.roster.map(([n,k,c,me])=>'<div><i class="role r-'+(k==='坦克'?'tank':k==='治疗'?'heal':'dps')+'">'+esc(k)+'</i><span'+(me?' class="gold"':'')+'>'+esc(n)+'</span><small>'+esc(c)+'</small></div>').join('')+'</div><small>'+day(r.killed)+'　·　'+clock(r.opening)+'</small>';
    }
    if (mode==='last' && r.last) {
      const a=r.last;
      return top+tabs+'<div class="kr-meter">'+label('第 '+a.count+' 次',point(a.seconds),'data-ui="time"')+label('剩余',pct(a.left),'data-ui="hp"')+label('漏断',a.missed,'data-ic="sx_wail"')+label('职责失误',a.bad,'data-ic="sx_down"')+'</div>'+stats(a)+moments(a,5);
    }
    return top+tabs+'<div class="kr-ranks">'+rank('首杀前最低血量',r.low!=null?'剩余 '+pct(r.low):r.firstAt===1?'首战告捷':'—')+
      rank('首次击杀',r.killed?day(r.killed):'尚未击杀')+
      rank('首杀用时',r.killed?clock(r.opening):'—')+
      rank('最快击杀',r.wins?clock(r.fast):'—')+'</div>'+note;
  }
  function book(back,dg,heroic=!!G?.heroic,selected) {
    const raids=DG_LIST.filter(id=>DUNGEON[id].raid), raid=raids.includes(dg)?dg:raids[0], bosses = raidBosses(raid);
    // 翻阅未挑战的难度不会给旧角色新建记录。两种难度切换时保留正在查看的首领。
    const records=CH[bookKey(heroic)] || {};
    const wipeId=G?.state==='wipe' && !!G.heroic===heroic ? G.khWipe?.id : '';
    let id = bosses.includes(selected)?selected:bosses.includes(wipeId)?wipeId:bosses.find(b=>records[b]&&!records[b].wins)||bosses.find(b=>records[b])||bosses[0];
    const n=bosses.filter(b=>records[b]?.wins).length;
    const cards=bosses.map((m,i)=>'<button class="kr-pick" data-rboss="'+m+'" aria-pressed="'+(id===m)+'">'+portrait(m,34,29)+'<small>'+pad(i+1)+'</small><span>'+esc(title(m))+'</span>'+
      (records[m]?.wins?'<small style="color:#99c894">已胜</small>':records[m]?'<small style="color:#e8bd80">未破</small>':'')+'</button>').join('');
    const modes='<div class="kr-modes" role="group" aria-label="团本难度">'+
      '<button data-kr-mode="normal" aria-pressed="'+!heroic+'">普通</button>'+
      '<button data-kr-mode="heroic" aria-pressed="'+heroic+'">英雄</button></div>';
    const html=css+'<section class="kr-root kr-book"><nav>'+modes+cards+'</nav><article id="krPanel" class="ktLeaf"></article></section>';
    popup('开荒册 · '+(heroic?'英雄':'普通')+' · '+DUNGEON[raid].n+'　'+n+'/'+bosses.length,html,[
      ...raids.filter(id=>id!==raid).map(id=>({t:DUNGEON[id].n,fn:()=>book(back,id,heroic)})),{t:'团本挑战',fn:()=>bpHonorBook(()=>book(back,raid,heroic,id))},{t:'橙装',fn:()=>khLegendBook(()=>book(back,raid,heroic,id))},{t:'返回',fn:back}
    ]);
    for(const b of $$('#pbody [data-kr-mode]')) b.onclick=()=>{
      const next=b.dataset.krMode==='heroic';
      if(next!==heroic){sfx('click');book(back,raid,next,id)}
    };
    const panel=$('#krPanel'), buttons=$$('#pbody [data-rboss]');
    function show(mode) {
      panel.innerHTML=detail(id,records[id],mode,heroic);
      paintIcons(panel);
      for(const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.rboss===id));
      for(const b of $$('#krPanel [data-view]')) b.onclick=()=>{sfx('click');show(b.dataset.view)};
      $('#pbody').scrollTop=0;
    }
    for(const b of buttons) b.onclick=()=>{sfx('click');id=b.dataset.rboss;show('best')};
    show(wipeId===id&&!G.khRetreat&&records[id]?.last?'last':'best');
  }
  // 暂停时上一拍已经结算。只收尾当前记录，不重放击杀或伪造团灭事件。
  function retreat(g) {
    const f=g.khFight;
    if(f)finish(f,g,'retreat',Math.max(0,g.t-f.start));
  }
  // 正在打的首领还剩几成血，没封场返回空
  const left = g => g.khFight?.rec ? life(g.khFight) : null;
  return {tick,wipe,book,clear,retreat,left};
})();
function khRecordsTick(g,ch){khRaidDiary.tick(g,ch)}
function khWipeHTML(g){return khRaidDiary.wipe(g)}
function khBook(back,dg,heroic){khRaidDiary.book(back,dg,heroic)}
function khClearLine(g,id){return khRaidDiary.clear(g,id)}

