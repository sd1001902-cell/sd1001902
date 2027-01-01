  // 约好友探路。只在本次会话读当前地图、职业与实际采收记录，不模拟入包。
  let outing=null;
  function guiding(ch,p){
    if(!outing||outing.ch!==ch||outing.p!==p)return false;
    const t=khEco.now();
    return t>=outing.start&&t<outing.until&&ready(ch,p)&&ch.khPals?.includes(p.i)&&
      socOnline(SAVE.soc,p,socNow())&&(!G||G.kind==='field')
  }
  function arrange(ch,p){
    if(!contact(ch,p))return false;
    if(guiding(ch,p)){outing=null;return true}
    // 剥皮依附真实尸体，固定点不含剥皮。只学剥皮时不承诺能找到固定点。
    if(!ch.khEco?.gather?.skills?.some(k=>k!=='skin'))return false;
    const start=khEco.now();
    outing={ch,p,start,until:start+hour/4,at:ch.khEco.gather.at||0,next:0};
    return true
  }
  function guide(W){
    const q=outing,{ch,p}=q;
    if(W!==SAVE.soc||!guiding(ch,p)){outing=null;return}
    const u=G?.player,b=ch.khEco?.gather,t=khEco.now(),gather=khEco.get('gather');
    if(!b||!u?.alive||!gather||G.state!=='play'||!live()||khTownField(G)||G.ks||G.raid||G.qlFerry)return;
    const at=b.at||0;
    if(at>q.at){
      // 采收提示先显示完，再找下一处。满熟练时采收时钟同样会推进。
      q.at=at;q.next=t+3500;q.target=null;return
    }
    if(t<q.next||u.combat||u.cast||u.stun>0||G.pine?.voyage||G.pine?.loadingHollow||G.ridge?.passing||
       G.pine?.fight?.battle?.()||HUD.mapBig||FX.toast||gather.motion(G))return;
    // 换层未必会更换 G，直接查该层真实节点和岸上脚点。只报方位，不假定直线可通行。
    const ranks=new Map();
    let target=null,nearest=Infinity;
    for(const n of khEco.nodes(G)){
      if(!ranks.has(n.skill))ranks.set(n.skill,gather.progress(ch,n.skill));
      const v=ranks.get(n.skill);
      if(!v?.learned||v.tier<n.tier||b.ready?.[n.id]>Math.max(t,at))continue;
      const distance=Math.hypot(n.x-u.x,n.y-u.y);
      if(distance<nearest){target=n;nearest=distance}
    }
    q.next=t+12000;
    if(!target)return;
    const angle=Math.round(Math.atan2(target.y-u.y,target.x-u.x)*4/Math.PI);
    const where=nearest<=88?'附近':['东','东南','南','西南','西','西北','北','东北'][(angle+8)%8]+'边';
    const name=khEco.catalog[target.skill+target.tier]?.name;
    if(!name||q.target===target.id&&q.where===where)return;
    q.target=target.id;q.where=where;
    toast(p.n+'：'+where+'有'+name+'。')
  }
