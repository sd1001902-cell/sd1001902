/* 首领经验沿用固定队的逐人、逐首领记录。只影响反应和决策，不改命中、伤害或治疗。
   2026-12-18 玩家反馈满级后队友几乎不犯错：应该大大减少，而不是不犯错。12 级最多减 76%（原 96%），每级仍有进步；
   每次分工另有 0.5% 的最低失误率（KH_CREW_MISS_FLOOR），复练过的招只把失误率减半，不再必对。 */
const KH_MASTERY_REDUCTION = [0,5,12,20,28,36,44,52,58,64,69,73,76];
const KH_CREW_MISS_FLOOR = .005;
const KH_CREW_FOCUS_K = .5;
const KH_MASTERY_CAP = KH_MASTERY_REDUCTION.length-1;
const khCrewLevel = x => Number.isFinite(x) ? clamp(Math.trunc(x),0,KH_MASTERY_CAP) : 0;
const khCrewReduction = xp => KH_MASTERY_REDUCTION[khCrewLevel(xp)];
function khCrewMastery(g,u) {
  if (!g.raid || u.kind!=='bot' || !u.khCrewXP) return 0;
  const id=raidCrewId(g.khDuty?.mob || g.boss?.mob);
  return id ? khCrewLevel(u.khCrewXP[id]) : 0;
}

// 战斗内由首领的 khDuty 持有，角色层仅在有效团灭后保存，击杀或更换首领即结束这一轮复练。
function khCrewNotes(g,u) {
  const row=g.khDuty?.practice?.[u.id];
  return row && row.name===u.name && row.soc===u.soc && row.cls===u.cls ? row.keys : null;
}
function khCrewFocused(g,u,key) {
  if (!key || !g.khDuty || u.kind!=='bot') return false;
  return !!(khCrewNotes(g,u)?.includes(key) || (g.khDuty.plan?.key===key && khReviewKnows(g,u)));
}
function khCrewLearn(g,u,key) {
  const d=g.khDuty;
  if (!d || u?.kind!=='bot' || u.skill===undefined || !Object.hasOwn(KH_REVIEW,key)) return;
  let keys=khCrewNotes(g,u);
  if (!keys) {
    d.practice ??= {};
    keys=[];
    d.practice[u.id]={name:u.name,soc:u.soc,cls:u.cls,keys};
  }
  if (!keys.includes(key)) keys.push(key);
  // 持续伤害的第一跳已经结算。中招后立刻恢复判断，不能站到下一跳还在等同一个延迟。
  const job=u.ai?.sk?.d;
  if (job?.on && job.key===key) job.late=job.wrong=job.forgot=0;
}
function khCrewZoneKey(g,z) {
  return z.khWave || z.kh || (g.khDuty?.bolt===z ? 'bolt' : z.kind==='cone' ? 'front' : '');
}
// 用对象身份区分每一轮任务。只有真正分给这个人的任务能用到纠错，近线与远线分开。
function khCrewTaskKey(g,task) {
  if(g.bp?.jobs?.has(task))return g.bp.id;
  if (!task) return '';
  if(g.night){
    if(task===g.night.cast)return task.kind;
    if(g.night.manor)return g.night.manor.count?'coffin':'witch';
  }
  const y=g.yd, r=g.r3, m=g.m7;
  if (y) {
    if (task===y.gaze) return 'gaze';
    if (task===y.scream) return 'scream';
    if (task===y.shel) return 'shelter';
    if (task===y.twin) return 'twin';
    if (task===y.sludge) return 'sludge';
    if (task===y.flap) return 'flap';
  }
  if (r) {
    if (task===r.inhale) return 'inhale';
    if (task===r.dance) return 'dance';
    if (task===r.spread) return 'spread';
    if (task===r.splits[0]) return 'split';
    if (task===r.gather) return 'gather';
    if (task===r.eat) return 'heart';
  }
  if (m) {
    if (task===m.sink) return 'sea';
    if (task===m.fog) return 'fog';
    if (task===m.gore) return 'gore';
    if (task===m.ram) return 'ram';
    if (m.teth.includes(task)) return task.mode;
    if (m.balls.includes(task)) return 'ball';
    if (m.cores.includes(task)) return 'core';
    if (task.kind==='neck' && m.stumps.includes(task)) return 'neck';
  }
  return '';
}
