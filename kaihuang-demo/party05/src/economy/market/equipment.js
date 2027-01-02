  // 在同一市场草稿内结算。只留 14 个部位、最近的队伍和有限的进度，不保留战斗回放。
  const kitSlots=['weapon','head','shoulder','chest','hands','legs','feet','neck','back','wrist','ring','ring2','trinket','trinket2']
  const kitCache=new WeakMap()
  const equipOf=(p,s)=>p.worn?.[s]||{id:p.out.eq[s],roll:p.tuned?.[p.out.eq[s]]}
  const keySlot=s=>s==='ring'||s==='trinket'?[s,s+'2']:[s]
  const outfitFields=['eq','lv','team','path','week','locks','days','job','rank']
  const pathLimits={best:20,runs:999999,n:9999999,up:99999,normal:0xffffff,heroic:0xffffff,wk:3000000000,kills:0xffffff,gifts:7,core:3,common:3,dry:3}
  function kitValid(p,z,size){
    const q=p.out
    if(q===undefined)return true
    if(!keys(q,outfitFields)||!keys(q.eq,kitSlots)||!int(q.lv,1,LV_CAP)||!int(q.days,0,30)||
       !['tank','heal','dps'].includes(q.job)||!int(q.rank,-1,5)||!int(q.week,0,3000000000)||!int(q.locks,0,7)||
       !list(q.team,9)||new Set(q.team).size!==q.team.length||!q.team.every(i=>int(i,0,size-1)&&i!==z.i)||
       !recordLike(q.path)||!Object.entries(q.path).every(([k,n])=>Object.hasOwn(pathLimits,k)&&int(n,0,pathLimits[k])))return false
    const who={cls:z.c,lv:q.lv,eq:q.eq}
    for(const slot of kitSlots){
      const id=q.eq[slot]
      if(id===''&&!p.worn?.[slot]&&['ring2','trinket2'].includes(slot))continue
      if(typeof id!=='string'||!Object.hasOwn(ITEM,id)||p.worn?.[slot]&&p.worn[slot].id!==id)return false
      if(p.who===z.n&&!khCanSlot(who,ITEM[id],slot))return false
    }
    return true
  }
  function outfitLevel(w,z,day,days){
    return bounded(Math.floor(z.L-Math.max(0,w.d-day-days)*socRate(z.L)*z.k*z.act*.85),1,LV_CAP)
  }
  function historyGear(b,w){
    const first=socDayN(Math.max(0,b.tick*PERIOD)),ranks=seniority(w)
    for(const z of w.P){
      const p=b.people[z.i]
      if(p.out||p.who!==z.n)continue
      const a=ranks[z.i],fresh=!b.at&&!b.journal.length
      const lv=fresh?outfitLevel(w,z,first,a.days):socLv(w,z,Math.max(b.at,b.tick*PERIOD))
      const eq=khGuildStarter(z,lv)
      p.out={eq,lv,team:[],path:{},week:0,locks:0,days:a.days,job:a.job,rank:a.rank}
      if(fresh&&lv===LV_CAP&&!z.kit)inheritGear(p,z,w,a)
      // 旧档先保留个人实装和买来的绑定实物，不重演交易或重复领取掉落。
      if(!fresh||z.kit){
        const current=z.kit?.eq||(!fresh?natural(z,lv):null)
        for(const slot of kitSlots){
          const id=current?.[slot]
          if(id&&khCanSlot({cls:z.c,lv,eq},ITEM[id],slot))eq[slot]=id
        }
      }
      for(const slot in p.worn){
        const it=ITEM[p.worn[slot].id],s=khSlotBase(slot)
        if(s==='ring'||s==='trinket'){
          const other=slot===s?s+'2':s
          if(khSameGear(eq[other],it))eq[other]=greenFor(z.c,other,tierOf(lv))
        }
        p.out.lv=Math.max(p.out.lv,it.minLv||it.lv||1)
        eq[slot]=it.id
      }
    }
  }
  // 世界、申请卡、固定队和实战通过同一入口读取。不动正在预热的草稿。
  function worldGear(person,lv,personal){
    const save=typeof SAVE==='undefined'?null:SAVE
    if(!person||save?.soc?.P?.[person.i]!==person||person.khHost)return null
    const p=save.khMarket?.people?.[person.i]
    if(!p?.out||p.who!==person.n)return null
    return {...actualSet(p,person,lv,personal?.eq)}
  }
  // 旧档里居民记过二阶、三阶，可上场一直只按穿着的一阶算。按实际强度接着记，以后照新节奏升。
  const wornRank=h=>h.n===undefined&&(h.core>1||h.common>1)?{...h,core:Math.min(1,h.core||0),common:Math.min(1,h.common||0)}:h
  // 居民自己打出来的履历，和队友橙装共用一份记录（guild/progression.js 的 khCrewCareer）。
  function career(person){
    const save=typeof SAVE==='undefined'?null:SAVE
    if(!person||save?.soc?.P?.[person.i]!==person||person.khHost)return null
    const p=save.khMarket?.people?.[person.i]
    return p?.out&&p.who===person.n?wornRank(p.out.path):null
  }
  function actualSet(p,z,lv,owned){
    const set=p.out.eq
    if(lv<p.out.lv)return khFitKit(z,lv,{eq:set}).eq
    if(!owned||owned===set)return set
    let next=set
    // 真人同行的分装保留在 kit。按个人实得的更优装备合并，不恢复按最高层借出的整套。
    const pref=taste(z,SAVE.soc.seed)
    for(const s of kitSlots){
      const id=owned[s]
      if(!id||id===set[s])continue
      const it=ITEM[id],old=ITEM[next[s]]
      if(!it||!khCanSlot({cls:z.c,lv,eq:next},it,s)||old?.q===4&&it.q!==4||old?.setTier&&!it.setTier&&it.q!==4)continue
      if(it.q!==4&&!it.setTier&&scoreFor(it,{roll:p.tuned?.[id]},pref,z.c)<=scoreFor(old,equipOf(p,s),pref,z.c))continue
      if(next===set)next={...set}
      next[s]=id
    }
    return next
  }
  function takePartyLoot(p,z,lv){
    const next=actualSet(p,z,lv,z.kit?.eq)
    if(next===p.out.eq)return
    for(const s of kitSlots)if(p.out.eq[s]!==next[s]){
      const it=ITEM[next[s]]
      const R=socR(SAVE.soc.seed,z.i,skHash(it.id),8852)
      replaceGear(p,s,it,p.tuned?.[it.id]||gearPair(it,R))
    }
  }
  function attend(b,w,z,p,lv,battle,day,hour,stamp,raid){
    const i=z.i,q=p.out,seed=b.seed,R=socR(seed,i,b.tick,19001)
    const pref=taste(z,seed)
    q.lv=Math.max(q.lv,lv)
    takePartyLoot(p,z,lv)
    const spans=[]
    for(const [shift,wins] of hoursFor(w,z,day))for(const [a,e] of wins){
      const start=Math.max(hour-6,a-shift),end=Math.min(hour,e-shift)
      if(end>start)spans.push([start-hour+6,end-hour+6])
    }
    return {i,z,p,q,eq:q.eq,lv,day,stamp,raid,R,left:battle,spans,pref,role:lv===40?q.job:pref.role,skill:socSkill(z)}
  }
  function replaceGear(p,s,it,roll){
    const q=p.out,old=q.eq[s]
    if(p.worn?.[s]){
      if(p.fresh===p.worn[s].uid)delete p.fresh
      delete p.worn[s]
      if(!Object.keys(p.worn).length)delete p.worn
    }
    if(p.tuned)delete p.tuned[old]
    q.eq[s]=it.id
    if(it.q>=2&&khGearDual(it))(p.tuned??={})[it.id]=roll
    outfitCache.delete(p);kitCache.delete(p)
  }
  function seniority(w){
   const histories=[]
   for(const z of w.P){
    const front=z.L>=40&&!z.khHost,pr=front?ksPeep(w,z)?.practice||2:0
    let veteran=front?pr*1.35+socSkill(z)*6+z.act*3+Math.min(29,w.d-z.j-30)*.13+((z.fk&128)?6:(z.fk&64)?4:(z.fk&32)?2:0):0
    histories.push({i:z.i,job:ksRoleP(z),f:z.f,c:z.c,pr,rank:front?0:-1,veteran,age:w.d-z.j})
   }
   const pack=histories.filter(a=>a.rank===0),compare=(a,b)=>b.veteran-a.veteran||a.i-b.i
   const seniors=new Set()
   for(const f of ['seal','star']){
    const local=pack.filter(a=>a.f===f).sort(compare)
    const nr=Math.round(local.length*.45),take=Math.round(nr*2/9)
    // 每阵营按可担任的职责分组。牧师不足时，圣骑士可排进治疗席。
    for(const role of ['heal','tank','dps']){
     const count=role==='dps'?nr-2*take:take
     const ready=local.filter(a=>!seniors.has(a)&&a.job===role)
     if(role==='heal')ready.push(...local.filter(a=>a.c==='paladin'))
     for(const a of ready.slice(0,count)){seniors.add(a);a.job=role}
    }
    for(const a of local.filter(a=>!seniors.has(a)).slice(0,Math.max(0,nr-[...seniors].filter(a=>a.f===f).length)))seniors.add(a)
   }
   ;[...seniors].sort(compare).forEach((a,i)=>{a.rank=i<Math.round(pack.length*.075)?5:i<Math.round(pack.length*.225)?4:3})
   const rest=pack.filter(a=>!seniors.has(a)).sort(compare)
   rest.forEach((a,i)=>{a.rank=i<Math.round(pack.length*.225)?2:i<rest.length-Math.round(pack.length*.15)?1:0})
   for(const a of histories)a.days=a.rank<0?0:a.rank>=2?30:a.rank===1?14+(a.i%10):3+(a.i%7)
   return histories
  }
  const vintage={}
  function inheritGear(p,z,w,a){
   const rank=a.rank
   if(rank<2)return
   const R=socR(w.seed,z.i,71136),eq=p.out.eq
   // 只在第一次建档据履历逐件抽取过去的收获，不补钱包和库存，不重置后来换过的装备。
   const who={cls:z.c,lv:40,eq,role:a.job}
   const layer=bounded([0,0,4,8,12,15][rank]+Math.round((a.pr-9)*.18+R()*2-1),2,15)
   const slots=kitSlots.map(s=>({s,x:R()})).sort((a,b)=>a.x-b.x)
   const count=[0,0,9,12,13,14][rank]+(rank===5?0:Math.floor(2*R()))
   const ids=Object.values(KS_BASE).flat()
   p.out.path.best=layer
   for(let j=0;j<count;j++){
    const s=slots[j].s,L=bounded(layer-Math.floor(R()*(rank===5?3:4)),2,15)
    const key=z.c+'-'+L+'-'+khSlotBase(s)
    const pool=vintage[key]??=ids.map(id=>ITEM[ksItemId(id,L)]).filter(it=>it&&it.slot===khSlotBase(s)&&canUse(z.c,it))
    const can=pool.filter(it=>khCanSlot(who,it,s))
    if(!can.length)continue
    const it=socPick(can,R)
    eq[s]=it.id
    if(khGearDual(it))(p.tuned??={})[it.id]=gearPair(it,R)
   }
  }

  function outfitScore(r){
   let v=kitCache.get(r.p)
   if(!v){
    v={tot:fullStats(r.z,r.p,r.eq,r.pref),scores:{}}
    kitCache.set(r.p,v)
   }
   return v
  }
  function betterSlot(r,it,roll){
   if(!it||!mayEquip({cls:r.z.c,lv:r.lv},it))return null
   const k=khSlotBase(it.slot)
   let best
   for(const s of keySlot(k)){
    const id=r.eq[s],old=ITEM[id]
    if(old&&(old.q===4||old.setTier&&!it.setTier||old.id===it.id&&it.q<=1||old.il>it.il+8&&it.q<=old.q))continue
    if(!khCanSlot({cls:r.z.c,lv:r.lv,eq:r.eq},it,s))continue
    if(old&&old.q===1&&it.q===1&&old.il===it.il&&old.slot===it.slot)continue
    const v=outfitScore(r),prev=v.scores[s]??=scoreFor(old,equipOf(r.p,s),r.pref,r.z.c,v.tot)
    const val=scoreFor(it,{roll},r.pref,r.z.c,v.tot)
    let gain=val-prev
    if(it.setTier&&it.setTier!==old?.setTier){
     const n=Object.values(r.eq).filter(id=>ITEM[id]?.setTier===it.setTier).length
     if(n%2===1)gain+=Math.min(16,prev*.32)
    }
    if(gain>.001&&(!best||gain>best.gain))best={s,gain,il:old?.il||0}
   }
   return best
  }
  const gearPair=(it,R)=>it?.q>=2&&khGearDual(it)?[rollStat(R),rollStat(R)]:[90,90]
  function claimField(r,id){
   const it=ITEM[id];if(!it)return
   const {p,R}=r,roll=gearPair(it,R)
   const best=betterSlot(r,it,roll)

   if(best){
    replaceGear(p,best.s,it,roll)
    return
   }
   if(!gearService()||!khGearTransferable(it))return
   const items=p.pieces
   // 仅把野外实获、未绑定的剩余装备收入既有五件货包。满仓只淘汰低价的零成本货，无金币返还。
   if(items.length>=5){
    let at=-1,low=it.price
    for(let j=0;j<items.length;j++){
     const v=items[j];if(p.pieceCost?.[v.uid]===0&&ITEM[v.id].price<low){at=j;low=ITEM[v.id].price}
    }

    if(at<0)return
    delete p.pieceCost[items[at].uid];items.splice(at,1)
   }
   const v=gearService().create(null,id,{gearSource:'wild'})
   if(!v||!gearService().valid(v))return
   v.roll=roll;items.push(v);(p.pieceCost??={})[v.uid]=0
  }
  const elitesByLevel={}
  function fieldFinds(r){
   const {q,z,lv,left,R}=r
   if(!left)return
   const mobs=Math.floor(left)
   let kills=0
   for(let j=0;j<mobs;j++)if(R()<.11)kills++
   for(let j=0;j<kills;j++)claimField(r,greenFor(z.c,socPick(kitSlots,R),tierOf(lv)))
   const elites=elitesByLevel[lv]??=ZONE_LIST.flatMap(id=>ZONES[id].elites).filter(e=>e.lv<=lv&&e.lv>=lv-7)
   if(!elites.length)return
   const n=Math.floor(left/22+R())
   for(let j=0;j<n;j++){
    const e=socPick(elites,R),boss=e.mob,base=ELITE_DROP[boss]||MOB[boss].drop

    const has=base&&(Object.values(q.eq).includes(base)||r.p.pieces.some(x=>x.id===base))
    claimField(r,base&&!has?base:greenFor(z.c,socPick(kitSlots,R),tierOf(e.lv)))
    const extra=khFieldPrize(boss,z.c)
    if(extra&&!Object.values(q.eq).includes(extra)&&!r.p.pieces.some(x=>x.id===extra)&&R()<.15)claimField(r,extra)
    const rare=KH_RARE_BY_BOSS[boss]
    if(rare&&R()<KH_LOOT_RULE[boss].rare)claimField(r,rare)
   }
  }
