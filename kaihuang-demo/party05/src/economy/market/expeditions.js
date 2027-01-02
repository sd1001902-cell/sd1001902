  // 组队与野外共用本期战斗预算。同阵营、合法职责、同一人不同时进两队，十人本共享周进度。

  function shareDrop(team,boss,R){
   const loot=khDrawLoot(boss,team.map(x=>({cls:x.z.c})),socPick(team,R).z.c,R)
   for(const it of loot.picks){
    const roll=gearPair(it,R),demands=[]
    for(const r of team){
     const up=betterSlot(r,it,roll)
     if(up)demands.push({r,up})
    }
    if(!demands.length)continue
    const top=demands.reduce((x,y)=>x.up.gain<y.up.gain?y:x)
    let won,s=-1
    for(const cand of demands){
     const {r,up}=cand
     const buddy=r.p.out.team.includes(top.r.i)
     if(up.gain<top.up.gain*.5&&R()<(buddy?.5:r.z.p===1?.35:.07)){
      continue
     }
     const point=1+Math.floor(100*R())
     if(point>s){s=point;won=cand}
    }
    replaceGear(won.r.p,won.up.s,it,roll)
   }
   return loot.picks.map(it=>it.id)
  }
  function progressRun(r,action){
   const {q,lv,pref,z}=r
   if(lv<40)return
   const kit={eq:q.eq,log:[],path:wornRank(q.path)}
   const next=khCrewAdvance(z,kit,{...action,role:pref.role,ti:pref.ti,t:r.stamp-1})
   q.path=next.path||q.path
   if(next.eq!==q.eq)for(const s of kitSlots){
    const it=ITEM[next.eq[s]]
    if(it&&q.eq[s]!==it.id)replaceGear(r.p,s,it,gearPair(it,r.R))
   }
   const rank=khCrewProgress(q)
   for(const id of [rank.core&&khOrangeId(z.c,pref.ti),rank.common&&khOrangeComId(z.c)]){
    const it=ITEM[id];if(!it||Object.values(q.eq).includes(id))continue
    const who={cls:z.c,lv,eq:q.eq,role:pref.role}
    const s=khEquipSlot(who,it)
    if(khCanSlot(who,it,s))replaceGear(r.p,s,it,gearPair(it,r.R))
   }
  }
  function keyReward(r,dg,layer,timed,plusLevels,R){
   const q=r.q,hit=R()<ksCrewChance(timed,plusLevels),pity=(q.path.dry||0)>=3
   let best=null
   if(hit||pity)for(const id of KS_BASE[dg]){
    const it=ITEM[ksItemId(id,layer)]
    if(!it||!canUse(r.z.c,it))continue
    const up=betterSlot(r,it,[90,90])
    if(!up||it.il<=up.il||best&&(up.il>best.il||up.il===best.il&&up.gain<=best.gain))continue
    best={...up,it}
   }
   let changed=false
   if(best){
    const roll=gearPair(best.it,R),up=betterSlot(r,best.it,roll)
    if(up&&best.it.il>up.il){
     replaceGear(r.p,up.s,best.it,roll);changed=true
    }
   }
   progressRun(r,{layer,timed,improved:changed})
  }
  const runChance=[.95,.78,.35,.46,.34]
  function canFill(r,k){return r.role===k||TREE[r.z.c].some(t=>t.role===k)}
  function presentAt(r,t,d){return r.spans.some(([a,e])=>a<=t+.0001&&e>=t+d/60-.0001)}
  function groupRuns(w,b,crew){
   const R=socR(b.seed,b.tick,19002),wk=weekKey((b.tick+1)*PERIOD-1)
   const list=[]
   for(const r of crew){
    if(r.lv<8||r.left<18||r.R()>=Math.min(1,runChance[r.p.role]+(r.raid?.18:0)+(r.lv===40?.08+.06*r.q.rank:0)))continue
    const stance=khGuildIl(r.eq)
    r.il=stance;r.rand=R()
    const peak=r.lv===40?Math.min(15,Math.max(ksPeep(w,r.z)?.practice||2,r.q.path.best||2)):0
    r.layer=r.lv===40?Math.max(2,Math.min(peak,Math.floor(stance-38),(r.q.path.best||0)+2)):0
    if(r.q.week!==wk){r.q.week=wk;r.q.locks=0}
    list.push(r)
   }
   list.sort((x,y)=>y.lv-x.lv||x.rand-y.rand)
   const assigned=new Set()
   function arrange(raid){
    const roles=raid?['tank','tank','heal','heal','dps','dps','dps','dps','dps','dps']:['tank','heal','dps','dps','dps']
    const min=raid?42:18
    for(const leader of list){
     if(assigned.has(leader)||leader.left<min||raid&&(leader.lv!==40||leader.q.locks===7))continue
     const pool=[]
     for(const r of list){
      if(r===leader||assigned.has(r)||r.z.f!==leader.z.f||r.left<min||leader.lv-r.lv>(raid||leader.lv===40?0:5)||r.lv>leader.lv||
         raid&&(r.q.locks===7))continue
      const score=(r.lv===40?Math.max(0,5-Math.abs(r.il-leader.il)*.6):0)+(leader.lv===40&&r.lv===40?12:0)+(leader.q.team.includes(r.i)?7:0)+(r.z.u>=0&&r.z.u===leader.z.u?2:0)+r.rand
      pool.push({r,score})
     }
     if(pool.length<roles.length-1)continue
     pool.sort((a,b)=>b.score-a.score)
     let team,at
     const booked=leader.lv===40
     const times=booked?[0]:new Set([leader,...pool.map(p=>p.r)].flatMap(r=>r.spans.map(x=>x[0])))
     for(const t of times){
      if(!booked&&!presentAt(leader,t,min))continue
      const g=[leader],needs=roles.slice(),start=needs.indexOf(leader.role)
      if(start<0)continue
      needs.splice(start,1)
      for(const role of needs){
       const row=pool.find(({r})=>!g.includes(r)&&r.role===role&&(booked||presentAt(r,t,min)))||pool.find(({r})=>!g.includes(r)&&canFill(r,role)&&(booked||presentAt(r,t,min)))
       if(!row)break
       g.push(row.r)
      }
      if(g.length===roles.length){team=g;at=t;break}
     }
     if(!team)continue
     const lowest=Math.min(...team.map(r=>r.lv)),avg=team.reduce((n,r)=>n+r.il,0)/team.length
     const skill=team.reduce((n,r)=>n+r.skill,0)/team.length
     const familiar=team.filter(r=>leader.q.team.includes(r.i)).length
     let region=0
     if(raid){
      region=[2,1,0].find(j=>avg>=[39,46,51][j]&&team.every(r=>!(r.q.locks&(1<<j))))
      if(region==null)continue
     }
     const layer=!raid&&lowest===40&&team.every(r=>r.layer&&r.left>=24&&(booked||presentAt(r,at,24)))&&R()<.88?
       Math.max(2,Math.floor(team.reduce((s,r)=>s+r.layer,0)/5)):0
     const minutes=raid?42:layer?24:18
     for(const r of team){
      assigned.add(r);r.left-=minutes
      if(raid)r.q.locks|=1<<region
      r.q.team=team.filter(v=>r!==v).map(v=>v.i)
     }
     const trust=Math.min(.06,.015*familiar)
     if(layer){
      const dg=socPick(KS_DG,R),win=R()<bounded(.71+skill*.31+trust+.024*(avg-43-layer),.55,.98)
      if(!win)continue
      const timed=R()<bounded(.35+skill*.59+trust+.025*(avg-42-layer),.25,.95),up=R()<.1?3:R()<.34?2:1
      for(const r of team)keyReward(r,dg,ksLootLv(layer,!timed),timed,up,R)
      if(booked&&team.every(r=>r.left>=24)&&R()<.65){
       const next=timed?Math.min(layer+up,15):Math.max(2,layer-1)
       for(const r of team)r.left-=24
       if(R()<bounded(.71+skill*.31+trust+.024*(avg-43-next),.55,.98)){
        const inTime=R()<bounded(.35+skill*.59+trust+.025*(avg-42-next),.25,.95)
        for(const r of team)keyReward(r,dg,ksLootLv(next,!inTime),inTime,1,R)
       }
      }
     }else{
      const dg=raid?KH_CREW_RAIDS[region]:DG_LIST.filter(id=>!DUNGEON[id].raid&&DUNGEON[id].min<=lowest).at(-1)
      if(!dg)continue
      const bosses=socBosses(dg)
      const clear=bounded((raid?.24:.62)+skill*.45+trust+(raid?.036*(avg-[45,50,54][region]):0),.16,.97)
      const done=R()<clear?bosses.length:Math.floor(R()*bosses.length)
      for(const boss of bosses.slice(0,done)){
       const passed=shareDrop(team,boss,R)
       if(raid||lowest===40)for(const r of team)progressRun(r,{boss,heroic:false,passed})
      }
     }
    }
   }
   arrange(true);arrange(false)
  }
