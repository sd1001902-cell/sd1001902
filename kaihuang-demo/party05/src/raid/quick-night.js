// 永夜王庭。仅观察已经出现的目标、分工圈与读条。玩家的引导、接光、打断仍独立处理。
// 返回 true 时分队/个人站位优先。补位持续上报到结算，让已抵达的队员留在圈内。
function khQuickNight(g,b,id,offer){
  const n=g.night,t=g.t;
  if(!n||n.type!==id||n.b!==b.id)return false;
  const j=n.cast,s=n.court,a=s?.event,h=s?.support,q=s?.trial;
  const enemy=k=>g.byId[k];
  function focus(key,label,hint,target,end,token,priority=82,kind='focus'){
    if(khOrderFoe(g,target)&&(!end||end>t))
      offer({key,kind,label,hint,target,priority,end,token:token??target.id,urgent:true})
  }
  function guard(key,hint,end,priority=70){
    if(end>t&&end-t<=2.65)offer({key,kind:'guard',label:'开启团减',hint,end,token:end,priority})
  }
  function weak(hint){
    if(n.weak>t)offer({key:'expose',kind:'burst',label:'全力爆发',hint,end:n.weak,token:n.weak,priority:52})
  }
  function fill(key,hint,token,point,r,need,end,anchor,exclude,priority=90,allowTank=false){
    if(!point||!(end>t))return;
    const valid=u=>u.alive&&!(u.swal>0)&&!isTank(g,u)&&!exclude?.(u);
    const inside=u=>dist(point,u)<=r;
    const have=g.party.filter(u=>(valid(u)||allowTank&&u.alive&&!(u.swal>0)&&isTank(g,u))&&inside(u)).length;
    const players=g.party.filter(u=>khOrderBot(g,u)&&valid(u)&&!inside(u));
    offer({key,kind:'fill',label:'紧急补位',hint,token,end,priority,
      fill:{x:point.x,y:point.y,r,need,have,players,anchor,valid}})
  }
  // 前七王重击前先有一轮震荡。只在正式预警后建议团减，失守再以当前唯一存活坦为圆心。
  if(s?.ramp)guard('ramp','失控横扫',s.ramp.at,84);
  if(q){
    if(!q.wide)guard('trial',q.name,q.at-.92,75);
    if(q.failed&&q.mode!=='heal'&&!j&&!a&&!h){
      const tanks=g.tanks.filter(u=>u.alive);
      if(tanks.length===1){
        const tank=tanks[0],v=q.cover;
        const end=v?.waves?v.next+(2-v.waves)*1.05:q.next+(2-q.strikes)*1.65;
        fill('last','靠坦替挡',q.at,tank,72,3,end,tank,null,96);
        return true
      }
    }
  }
  switch(id){
    case 'nt_gargoyle':
      // 给原本分工的队员先走位，避免每轮刚亮圈就发出缺人的假警报。
      if(a?.k==='stone'&&t-a.t>=1.15)fill('stone','碎岩分摊',a.t,a.z,a.r,a.need,a.at,null,null,92,!s.clock);
      if(n.shell)focus('shell','击破石甲','石甲炸裂',enemy(n.shell.id),n.shell.until,n.shell.until);
      else if(!a)weak('石翼倒地');
      return j?.kind==='stone'||a?.k==='stone';
    case 'nt_wolf':{
      const pup=n.pack?.map(enemy).find(u=>u?.alive);
      if(pup&&j?.kind!=='ring')focus('pack','集火幼狼',n.howl>t?'群嚎':'保护后排',pup,n.howl>t?n.howl:undefined,pup.id,77);
      else if(!a&&!j)weak('狼王易伤');
      return j?.kind==='ring'||j?.kind==='wolf'||a?.k==='wolf'
    }
    case 'nt_count':{
      const m=n.manor;
      if(m?.moon&&m.energy>=100)guard('feast','血月盛宴',m.moon,81);
      else if(a?.k==='blood')guard('blood','逆流',a.at);
      return !!(m?.burn?.length||m?.drops?.length)
    }
    case 'nt_witch':
      if(j?.kind==='mirror'){
        // 轮到自己拾镜就不再催着打银镜，只管走路。
        if(j.owner!==g.player.id)focus('glass','集火银镜','队友在拾镜',n.manor?.adds?.find(m=>m.u.alive)?.u,j.until,j.t0);
        return true
      }
      if(j?.kind==='veil'){
        // 真身没认出来之前不给按钮，免得替人找。
        if(j.found&&g.player.target!==b.id)focus('veil','集火真身','真身现形',b,j.until,j.t0,90,'select');
        return true
      }
      weak('镜甲破碎');
      break;
    case 'nt_rider':{
      const ride=g.rideQuest;
      if(ride?.phase==='grave'){
        // 断首在场时它最急，亡兵先放一放。碎了就提示趁跪地爆发。
        if(ride.head)focus('sever','集火断首','坦克拉开头身',enemy(ride.head.id),undefined,ride.head.id,90);
        else if(ride.kneel>t)weak('骑士跪地');
        const add=!ride.head&&ride.deadmen?.map(enemy).find(u=>u?.alive);
        if(add)focus('fallen','集火亡兵','墓园落马',add,undefined,ride.burstAt);
        if(a?.k==='ride')guard('ride','亡军战鼓',a.at);
        return !!(ride.danger||a?.k==='ride'||ride.head?.link)
      }
      if(n.head)focus('head','集火头颅','骑士落马',enemy(n.head),n.wake,n.head);
      return !!(ride&&ride.phase!=='yard'||n.chase||j?.wave)
    }
    case 'nt_siren':
      if(a?.k==='song'&&a.u.alive&&s.clock&&t-a.t>=2)fill('song','接唱金圈',a.t,a.z,a.r,4,a.at,a.u);
      if(j?.kind==='note'){
        const nun=n.sisters.map(m=>enemy(m.id)).find(u=>u?.alive);
        if(nun)focus('nun','集火修女','留青圈',nun,j.first>t?j.first:j.until,nun.id);
        if(!n.hush.length||j.verses)guard('choir','合唱',j.first);
      }else if(!j)weak('女妖易伤');
      return !!j;
    case 'nt_king':{
      if(h?.kind==='seal'&&t-h.t>=.5&&!g.tanks.some(u=>u.alive&&dist(u,h.z)<=h.r))
        fill('seal','补截星火',h.t,h.z,h.r,3,h.at,null,null,94);
      if(j?.kind==='king'){
        const u=enemy(j.guard);
        // 只切换玩家目标；实战脚本依据目标和伤害自行登记参与，贴近王座时献星加速。
        if(u?.bc&&g.player.target!==u.id)
          focus('shadow','锁定影卫','手动打断',u,Math.min(j.until,t+(9-j.age)/(dist(u,b)<118?1.65:1)),j.t0,98,'select')
      }
      return !!(j||a?.k==='seal'||h?.kind==='seal')
    }
    case 'nt_dragon':{
      const d=n.drake,z=n.breach;
      if(!d)return !!n.split;
      if(n.split){
        if(j?.kind==='wing'){
          // 判定实际所在岸，拉链者与后廊换岸者不会被拉回击打已折断的翼根。
          const side=g.player.x<b.x?1:2,wing=enemy(j.parts[side]);
          if(z?.chain?.by!==g.player.id||z.chain.latched)
            focus('wing','集火翼根',side===1?'左翼':'右翼',wing,z?.crushAt||j.until,wing?.id);
        }
        return true
      }
      if(j?.kind==='scale')focus('scale','击破颚鳞','护柱避息',enemy(j.scale),j.until,j.t0);
      const grip=d.grip;
      if(grip?.part)focus('claw','击碎龙爪','紧急救人',enemy(grip.part),grip.end,grip.t0,97);
      const v=d.relay,tank=enemy(v?.from);
      if(v?.circle&&tank?.alive&&!grip&&j?.kind!=='breath'&&!(n.strike?.zone&&!n.strike.resolved)&&!n.zones.some(m=>dist(m,v.circle)<m.r+18))
        fill('fang','合挡龙牙',v.at,v.circle,v.circle.r,3,v.next||v.at,tank,
          u=>j?.light?.by===u.id||d.bait?.by===u.id||d.fires.some(f=>f.by===u.id),96);
      if(d.clock?.warn)guard('roar','黑龙咆哮',d.clock.roar,75);
      if(n.stage===3&&n.lights>=2&&n.final-t<=28&&!j)
        offer({key:'reserve',kind:'hold',label:'预留爆发',hint:'留给龙心',end:n.final,token:n.final,priority:47});
      if(n.stage===4&&n.final+23>t)
        offer({key:'heart',kind:'burst',label:'龙心爆发',hint:'龙心暴露',end:n.final+23,token:n.final,priority:86});
      return !!(v?.circle||d.fires.length||d.bait||j?.kind==='breath'||j?.kind==='bell')
    }
  }
  return false
}
