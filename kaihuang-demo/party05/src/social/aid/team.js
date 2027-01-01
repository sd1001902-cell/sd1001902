  // 只有当前副本中实际编入队伍的世界居民能开席。点开卡片和确认时分别复核。
  function member(ch,g,u){
    if(!ch||ch!==CH||!g||g!==G||g.kind!=='dungeon'||g.state!=='play'||!g.player?.alive||
       g.player.combat||!u?.alive||u.combat||u.kind!=='bot'||u.team!==0||!g.party?.includes(u)||skFight(g))return null;
    const p=khRelFighter(g,u,false);
    return ready(ch,p)&&p.r===u.race?p:null
  }
  // 本地试用。结合在场损耗和人数、坦克治疗、连败及本人的余钱与交情。
  function robotChoices(ch,g,p,a,trust){
    const repair=khEco.get('repair');
    if(!repair?.robot||!repair.quoteResident)return [];
    const self=repair.quoteResident(p.i,g),surplus=a.gold-reserve(a);
    if(repair.robot(g)){
      return self?.count&&self.cost>0&&self.cost<=surplus&&self.min<=75?['mend']:[]
    }
    if(!spare(a,'repairbot4')||surplus<(self?.cost||0))return [];
    let n=0,severe=false,core=false;
    function damage(q,role){
      if(!q?.count)return;
      n++;if(q.min<=30)severe=true;
      if(q.min<=60&&(role==='tank'||role==='heal'))core=true
    }
    damage(repair.quote?.('city',ch),roleOfChar(ch));
    for(const u of g.party){
      if(u.kind!=='bot'||!u.alive)continue;
      const who=khRelFighter(g,u,false);
      if(who)damage(repair.quoteResident(who.i,g),roleOf(u))
    }
    if(!n)return [];
    const r=khRelPerson(ch,p)?.retry;
    const retry=r?.dg===g.dgId&&r.n>=2&&Math.abs(socNow()-r.t)<hour;
    const need=(severe?2:0)+(core?1:0)+(retry?1:0)+(n>=3?1:0);
    return need>=2&&need+trust>=4?['robot']:[]
  }
  function team(ch,g,u){
    const denied=reason=>({reason,items:[]});
    const p=member(ch,g,u);
    if(!p)return denied('请在副本脱战后找同队的伙伴。');
    const a=ledger(p.i);
    if(!a)return denied('集市还在清点物资。');
    const {rank,r}=khRelProfile(p,ch);
    const trust=(rank>=2?1:0)+(rank>=4?1:0)+(willing(p)?1:0)+
      (ch.guild?.mem?.some(m=>m.i===p.i)||ch.crew?.some(m=>m.id===p.i)?1:0);
    const items=robotChoices(ch,g,p,a,trust);
    const left=remaining('team',khEco.now());
    let reason='';
    if(left)reason='同档团队补给还需 '+duration(left)+'。';
    else if(!trust||r&&r.trust<35||a.gold<reserve(a))reason='我还得给自己留些补给。';
    else if(khEco.get('craft')?.serve){
      const craft=khEco.get('craft');
      for(const id of services)if(spare(a,id)>0&&craft.canShare?.(ch,id))items.push(id);
    }
    return {items,reason:reason||(!items.length?'这会儿没有合适的团队用品。':'')}
  }
  function serve(ch,g,u,id){
    if(!team(ch,g,u).items.includes(id))return false;
    const p=member(ch,g,u);
    if(!p)return false;
    // 机器人和个人维修各由维修模块独立写盘。仅请求，不能代付、代扣或重复部署。
    if(id==='robot')return !!khEco.get('repair')?.placeResident?.(p.i,g);
    if(id==='mend')return !!khEco.get('repair')?.repairResident?.(p.i,g);
    const after=[],event={k:'team',t:khEco.now(),i:p.i,j:null,ch:ch.id,id,n:1};
    const ok=commit(ch,event,(m,s)=>m.adjustResident(s,p.i,{stock:{[id]:-1}}),
      d=>khEco.get('craft').serve(ch,id,d,after));
    if(ok)for(const fn of after)fn();
    return ok
  }
