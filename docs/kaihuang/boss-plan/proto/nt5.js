// 狼王「结阵」可行性：10 人从各自位置跑到围圈的十格要几秒，3 秒内到位几人（按队友熟练度带反应时间）
const CF=JSON.parse(ARG);const R=CF.r||105;
for(const m of [0,6,12]){let n=0,ok3=0,ok35=0,mx=[],rounds=0;
 for(let i=0;i<CF.n;i++){let st=null,done=0;const t0=NT_BRIDGE.tick,d0=NT_BRIDGE.duty;
  NT_BRIDGE.tick=(g,b,nn,dt)=>{const el=g.t-nn.t0;
    if(!st&&el>18+done*20&&!nn.cast&&!nn.tr?.list.length){let x=0,y=0;const L=liveP(g);for(const u of L){x+=u.x/L.length;y+=u.y/L.length}
      const c=ntNear(b,x,y,R+40);const s=L.map(u=>({u,a:datan2(u.y-c.y,u.x-c.x)})).sort((p,q)=>p.a-q.a);let best=0,bv=1e9;
      for(let o=0;o<10;o++){let v=0;s.forEach((q,k)=>{const a=(k+o)*TAU/s.length;v+=len2(c.x+dcos(a)*R-q.u.x,c.y+dsin(a)*R-q.u.y)});if(v<bv){bv=v;best=o}}
      st={t:g.t,c,p:{},late:{},at:{}};s.forEach((q,k)=>{const a=(k+best)*TAU/s.length;st.p[q.u.id]={x:c.x+dcos(a)*R,y:c.y+dsin(a)*R};
        st.late[q.u.id]=q.u.kind==='bot'?(g.rnd()<raidCrewRate(g,q.u,'me')?1.2+g.rnd():.15+skillOf(q.u).me*.5*g.rnd()):.35});rounds++}
    if(st){for(const u of liveP(g))if(!st.at[u.id]&&dist(u,st.p[u.id]||u)<22)st.at[u.id]=g.t-st.t;
      nn.next=Math.max(nn.next,g.t+3);nn.tr&&(nn.tr.next=Math.max(nn.tr.next,g.t+3));
      if(g.t-st.t>5){for(const id in st.p){n++;const a=st.at[id]??9;if(a<=3)ok3++;if(a<=3.5)ok35++;mx.push(a)}st=null;done++}return}
    t0(g,b,nn,dt)};
  NT_BRIDGE.duty=(g,b,nn,u)=>{if(!st)return d0(g,b,nn,u);if(g.t-st.t<st.late[u.id])return 0;const q=st.p[u.id];if(!q)return 0;dutyHold(u);u.mx=u.my=0;return moveTo(u,q.x,q.y,8)?2:1};
  const r=raidRun({dg:'night',boss:'nt_wolf',gear:'T3',heroic:true,cls:'mage',ti:1,i,master:m});if(r.err)out(r.err);NT_BRIDGE.tick=t0;NT_BRIDGE.duty=d0}
 mx.sort((a,b)=>a-b);out('熟练'+m+' 轮'+rounds+' 3秒到位'+(ok3/n*10).toFixed(1)+'人 3.5秒'+(ok35/n*10).toFixed(1)+'人 中位'+mx[mx.length>>1].toFixed(1)+'秒 九成'+mx[Math.floor(mx.length*.9)].toFixed(1)+'秒')}
