// 通行、导航目标和已获得的镇压分别记录，跳过绝不等于击杀。
function twRequired(i){
 const s=groups[i],zone=rooms[s[0]].zone;
 return !!TW_BOSS_STAGE[zone]||twRealm==='ruins'&&zone===9&&s.pack===1
}
function twFrontier(g){
 const q=g.tw;
 if(!q.beaten[groups.findIndex(s=>s[0]===3)])return 3;
 if(g.dgId==='ruins'&&q.b===9&&!q.beaten[groups.findIndex(s=>s[0]===5&&s.pack===1)])return 5;
 if(!q.beaten[groups.findIndex(s=>s[0]===7)])return 7;
 return g.ks.sup>=10000?10:9
}
function twOpenRoad(g){
 const q=g.tw;
 q.front=twFrontier(g);q.last=rooms[q.front].gate
}
function twUnload(g,room){
 const q=g.tw;
 for(let j=g.units.length-1;j>=0;j--){
   const e=g.units[j];
   if(e.team!==1||!e.alive||e.twIdx==null||groups[e.twIdx][0]!==room)continue;
   g.units.splice(j,1);delete g.byId[e.id];
   for(const u of g.party)if(u.target===e.id)u.target=0
 }
 for(const i of q.loaded)if(groups[i][0]===room)q.loaded.delete(i);
 if(room===5&&q.wall&&!q.wall.open)q.wall=null;
 // 点选下一位首领可提前载入，离开上一场时不能连新场地一起清掉。
 if(TW_BOSS_STAGE[rooms[room].zone]&&(!g.boss||groups[g.boss.twIdx]?.[0]===room)){
   g.boss=null;g.stage.boss='';g.pads=[];g.beam=null;twRealmClear(g)
 }
}
function twLoad(g){
 const q=g.tw,stage=groups[q.next][0];
 // 跳过的守卫仍留在场内。仅在走远且已脱战时卸载，原路返回可补打。
 const wanted=new Set([stage,q.where]);
 const loaded=new Set([...q.loaded].map(i=>groups[i][0]));
 for(const r of loaded)if(!wanted.has(r))twUnload(g,r);
 for(let i=0;i<groups.length;i++){
   const s=groups[i];
   if(!wanted.has(s[0])||s[0]>q.front||q.beaten[i]||q.loaded.has(i))continue;
   twSpawn(g,i);q.loaded.add(i)
 }
 twRealmLoaded(g);
}
function twNextPack(g,ignore=-1){
 const q=g.tw,k=g.ks;
 let planned=k.sup;
 for(let i=0;i<groups.length;i++)if(i!==ignore&&!q.beaten[i]&&!q.skipped[i]&&!groups[i].extra)planned+=groups[i][3];
 for(let i=0;i<groups.length;i++){
   const s=groups[i];
   if(s[0]>q.front)break;
   if(i===ignore||q.beaten[i]||q.skipped[i])continue;
   if(twRequired(i)||k.sup<10000&&(!s.extra||planned<10000))return i
 }
 // 跳过的总量大于侧翼可替代的镇压时，按距离回补最近一组。
 let index=-1,best=Infinity;
 const [x,y]=plane(g.player);
 for(let i=0;i<groups.length;i++){
   const [r,X,Y,points]=groups[i];
   if(i===ignore||!points||q.beaten[i]||r>q.front)continue;
   const d=Math.hypot(X-x,Y-y);
   if(d<best){index=i;best=d}
 }
 return index
}
function twSetGoal(g,i){
 twDropChain(g);
 const q=g.tw;
 q.next=i;q.selectedRoom=null;q.hint=g.t+3.5;
 twLoad(g)
}
function twCanChange(g){
 return g.state==='play'&&!g.pull&&!twBlast(g)&&g.player.alive
}
function twCanSkip(g){
 const q=g.tw;
 return twCanChange(g)&&!twRequired(q.next)&&twNextPack(g,q.next)>=0
}
function twSkip(g){
 if(!twCanSkip(g))return false;
 const q=g.tw,i=q.next,next=twNextPack(g,i);
 q.skipped[i]=true;twSetGoal(g,next);twAct();return true
}
function twRoomGoal(g,room){
 const q=g.tw;
 if(!Number.isInteger(room)||room<0||room>q.front)return -1;
 return groups.findIndex((s,i)=>s[0]===room&&!q.beaten[i]&&(twRequired(i)||g.ks.sup<10000))
}
function twAimRoom(g,room){
 const q=g.tw,i=twRoomGoal(g,room);
 if(i<0)return false;
 // 只把越过的普通组标作绕行。手动点回旧房间时保留已经取得的进度。
 for(let j=0;j<i;j++)if(!q.beaten[j]&&!twRequired(j))q.skipped[j]=true;
 q.skipped[i]=false;
 twSetGoal(g,i);return true
}
function twSelectRoom(g,room){
 if(!twCanChange(g)||!twAimRoom(g,room))return false;
 twAct();return true
}
function twVisit(g,where){
 const q=g.tw,last=q.where,k=g.ks;
 q.where=where;q.reached=Math.max(q.reached,where);g.stage.n=rooms[where].name;
 if(where>0&&!k.go){
   k.orKey=g.player.flags?.khOrange;k.orCom=g.player.flags?.khOrCom;k.go=true;k.t0=g.t
 }
 if(where>last&&where>groups[q.next][0]&&(!g.auto||g.manual)&&!g.five.walk&&!g.five.order){
   twAimRoom(g,where)
 }
 twLoad(g);
 ev(g,{k:'twEnter',place:g.stage.n+(where===6?g.dgId!=='ruins'?' · '+KS_RELAY[g.dgId][q.a-3].n:[' · 裂片不再分裂',' · 守卫减员',' · 信徒不再发狂'][q.a-3]:'')})
}
function twStatus(g){
 const q=g.tw;
 if(q.front===3)return '需先击败'+twRealmDefs[g.dgId].boss[0];
 if(q.front===5)return '需先引并封破墙';
 if(q.front===7)return '需先击败'+twRealmDefs[g.dgId].boss[1];
 if(q.front===9)return '还差 '+Math.ceil((10000-g.ks.sup)/100)+'% 镇压';
 return ''
}
