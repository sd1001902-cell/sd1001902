// 河上的人 · 复用原来的委托账本。只有玩家主动选了「北河复航」才连续追踪五段，随时可改追别的目标。
function RiverRoad(d,{side,step,fieldStep,crossroad,offset,near,index,visible,cleared,sideTask,patrolReady}){
 const s=d.state.story,W='waste',p=d.p;
 const order=['rope','pillar','northBoat','beacon','firstSail'];
 const onBank=offset(W,'north',-36,-7),ferry=DT.snap(W,615*1.5,159*1.5);
 const rim=Hollow.rim(),oldWoman=offset(W,rim,-19,6);
 const stages=['修通索道','校准水位','救出父子','护灯过滩','护船出发'];
 const ready=id=>cleared(index[id]);
 const available=id=>visible(index[id])&&!ready(id);
 side('beacon','芦苇里的火光',1900,[
   fieldStep(615,159,'归舟渡','给船工回话','“三处都报了平安，岸上却有人用灯给弩手指路。要照亮滩头拔掉弩手，还是熄灯走浅水？暗水里的水兽怕光。”',crossroad('举灯走滩头','熄灯走浅水','beacon')),
   fieldStep(950,143,'东桥上游拦河网','斩断拦河网','网绳松了，水兽挣脱回到深水。船尾的铜铃却忽然响起来，那是篙手约好的求救声。')
 ],{late:21,min:8,requires:()=>ready('rope')&&ready('pillar')&&ready('northBoat'),result:'船灯平安过滩，东桥有人截船。'});
 side('firstSail','第一班渡船',2100,[
   fieldStep(967,126,'东桥西坡','接过断篙','篙头卡着半截铁钩。船工说，沉钩惯在水上抢船，抬手时先闪到侧面。'),
   fieldStep(1203,72,'青岚古道绞盘','松开头缆','船上先挤满了两岸的孩子。船工把一支黑芦苇递给你。“去青岚泽看看吧。等你弄清了缘故，我们就不用再往回逃了。”')
 ],{late:21,min:8,requires:()=>ready('beacon'),result:'北河复航，前往青岚泽查明黑芦苇的来历。'});
 // 井下可以提前探索，既有机关和击败记录都有效。回地面交给井婆才按普通委托结算一次。
 side('fishLamp','沙上的第二条船',1500,[
   step(W,{...oldWoman,n:'井婆'},0,0,'交还银鱼灯','井婆把银鱼朝缺口一按，两条船影在沙上并排游过。“船牌上刻着老人孩子先上。那年坐在船头的，就是我。”')
 ],{late:12,need:'river',result:'井婆认出了当年的救生船。'});
 side('starShell','龟背上的星河',1800,[
   step(W,{...oldWoman,n:'井婆'},0,0,'拓下龟背星图','井婆把星图翻过来。龟甲的裂纹与北河水系一一相合，最深的一道刚好通往青岚泽。')
 ],{late:12,min:7,need:'river',result:'星图指向北河尽头的青岚泽。'});
 function line(){
   if(s.i!==21||d.ch.lv<8)return;
   const n=order.findIndex(id=>!ready(id));
   if(n<0)return;
   const next=index[order[n]],q=sideTask(next);
   return {id:'northRun',type:'route',zone:W,title:'北河复航 · '+(n+1)+'/5',desc:stages[n]+' · '+next.title+'，沿途接力',at:q.at,next:next.id,done:false}
 }
 function follow(){
   const q=line();
   if(!q){delete s.convoy;return false}
   s.track=q.next;s.convoy=1;
   d.toast('北河复航 · '+index[q.next].title);d.save();return true
 }
 function offer(){
   if(!line()||!near(W,onBank,25)||d.fight.info().battle)return false;
   d.dialog('渡头的老篙手','“空船要接上游的父子，东岸的灯也得有人看着。帮我把第一班船送出去吧。”\n已办完的事会跳过，换追踪可暂停。',[
     ['沿河帮忙',()=>{if(near(W,onBank,25)&&!d.fight.info().battle&&follow())d.track()}]
   ]);return true
 }
 // 只推荐当前可推进的任务。先交已达标巡守和井下信物，未接战时可直接追踪。
 // 这里不代接、不代交。选择狩猎后仍可从行记改追，切换目标不重置已有步骤。
 const jobs=['fordHunt','archHunt','pitHunt','millHunt','fishLamp','boatBed','tools','lastWater','tithe',
   'shards','bones','starShell','penitent','other','teeth'];
 const waiting=()=>s.i===19&&s.part&&!s.priestDown&&d.ch.lv<8;
 function offers(){
   if(d.zone!==W||s.track||!waiting()&&(s.i!==21||d.ch.lv>=10))return [];
   const options=[],open=jobs.filter(available);
   const run=line();
   for(const id of open){
     const a=index[id];
     if(a.need==='patrol'?patrolReady(id):a.need==='river'&&Hollow.proof(d,id))
       options.push({id,title:a.title,deliver:true})
   }
   // 交付优先。8 级带入复航，9 级保留北汊清障和救船的就近练级顺序。
   // 连续追踪按河工五段走，单项委托允许提前完成，行记与 HUD 对齐到同一条具体任务。
   if(run){
     const next=d.ch.lv===9&&['fordHunt','northBoat','pillar','rope'].find(available);
     if(next&&next!==run.next&&!options.some(a=>a.id===next))options.push({id:next,title:index[next].title});
     options.push({id:'northRun',title:'北河复航',next:run.next,stage:index[run.next].title})
   }
   for(const id of open){
     const a=index[id];
     if(a.need!=='patrol'&&!options.some(x=>x.id===id))options.push({id,title:a.title})
   }
   for(const id of open){
     const a=index[id];
     if(a.need==='patrol'&&!options.some(x=>x.id===id))options.push({id,title:a.title})
   }
   return options
 }
 function direct(id){
   if(d.trip||d.fight.info().battle||!offers().some(a=>a.id===id))return false;
   if(!d.story.track(id))return false;
   d.track();return true
 }
 // 第一次点等级目标时给出实地路线。仍可选就近猎兽，选过之后不反复打断。
 function choose(){
   if(d.trip||d.fight.info().battle)return false;
   const before=waiting(),key=before?'ford8':'ford10';
   if(s.tips[key])return false;
   const options=offers().slice(0,2).map(({id,title,deliver})=>[
     id==='northRun'?'帮忙复航':(deliver?'交付 · ':'')+title,()=>direct(id)
   ]);
   if(!options.length)return false;
   s.tips[key]=1;
   d.dialog(before?'对付烛渊前':'渡口的消息',before?'八级才能挑战烛渊。先去沿岸帮忙，完成委托后再来。也可以留在附近狩猎。':'十级就能过北桥了。沿河的委托可以随时改追，交过的差事不会重来。',[...options,['就近狩猎',()=>d.track()]]);
   return true
 }
 function addActions(out){
   if(d.zone!==W||d.fight.info().battle)return;
   if(!d.trip&&!out.length){
     const a=offers()[0];
     if(a)out.push({id:'assist-'+a.id,label:(a.deliver?'交付 · ':'前往 · ')+a.title})
   }
   for(const n of locals){
     if(index[n.id]?.need!=='patrol'||!present(n)||s.track===n.id||!near(W,n.target,21))continue;
     if(!sideTask(index[n.id]).label)out.push({id:'ask-'+n.id,label:'询问'+n.name})
   }
   if(!s.convoy&&near(W,onBank,25)&&line())out.push({id:'northRun',label:'问复航的事'});
   if(s.i>=12&&near(W,oldWoman,24)){
     const ids=['fishLamp','starShell'].filter(id=>visible(index[id])&&!ready(id)&&!Hollow.proof(d,id)&&s.track!==id);
     if(ids.length)out.push({id:'rumorWell',label:'听井婆说船影'})
   }
 }
 function rumor(){
   if(!near(W,oldWoman,24)||d.fight.info().battle)return false;
   const ids=['fishLamp','starShell'].filter(id=>visible(index[id])&&!ready(id)&&!Hollow.proof(d,id));
   if(!ids.length)return false;
   d.dialog('井婆 · 听水',s.steps.boatBed>=4?'“你找回的船牌，跟井下那孩子提的灯一样，都少了一截鱼尾。帮我去问问他，还有没有船回来？”':
     '“沙里本来有两条船影。听，两声桨响，却只见一条船。去井下看看，千灯埠的孩子还在等它。七级后也能追查盐镜里的眼睛。”',
     ids.map(id=>[index[id].title,()=>{if(near(W,oldWoman,24)&&d.story.track(id))d.track()}]));
   return true
 }
 const workers={
   millHunt:['守坡人','hunter','human'],pitHunt:['运货人','warrior','kuafu'],
   archHunt:['桥头巡守','paladin','human'],fordHunt:['水哨','hunter','qingqiu'],
   rope:['索匠','warrior','human'],pillar:['抄碑人','mage','elf'],northBoat:['寻船人','hunter','qingqiu']
 };
 const locals=Object.entries(workers).map(([id,[name,cls,race]])=>{
   const u=index[id].steps[0];
   const at=typeof u.k==='string'?offset(W,u.k,u.x,u.y):u.k;
   // 侧身让开交接脚点，居民和实物都可点。
   return {...offset(W,at,-13,5),target:at,id,name,cls,race}
 });
 locals.push({...oldWoman,id:'well',name:'井婆',cls:'priest',race:'human'},
   {...onBank,id:'northRun',name:'老篙手',cls:'hunter',race:'human'});
 function patrol(id){
   const n=locals.find(a=>a.id===id);
   if(!n||index[id]?.need!=='patrol'||!present(n)||!near(W,n.target,21)||d.fight.battle())return false;
   const q=sideTask(index[id]);
   const brief={millHunt:'沿狼窝坡的爪印往西看，兽群专咬水袋。',pitHunt:'盗墓坑外有人放哨，驿货全让他们截走了。',archHunt:'别让攀桥的兽群扯断救命绳。',fordHunt:'灯船出发前得把北汊浅滩的水兽引开。'};
   d.dialog(n.name+' · '+q.title,brief[id]+'沿途出过的力也算。\n'+q.desc,[['标出猎物',()=>{
     if(near(W,n.target,21)&&d.story.track(id))d.track()
   }]]);return true
 }
 function present(n){
   if(n.id==='well')return s.i>=12;
   if(n.id==='northRun')return s.i>=20;
   return visible(index[n.id])&&!s.steps[n.id]
 }
 // 现场器物只参与绘制和点选。船体、拦网放在实测河宽内，点中后寻路到原有的岸上交接点。
 const cards={},fixtures=['rope','pillar','northBoat','beacon','firstSail'];
 function sprite(c,t,id,x,y,w){
   const a=cards[t]||(cards[t]=new Image());
   ChapterArt.background(a,'art/meteor/'+t+'.webp');
   if(!a.naturalWidth)return;
   const [,,sw,sh]=MeteorAtlas[t][id];
   MeteorSurface.prop(c,{t,id,x,y,w,h:w*sh/sw},d,a)
 }
 function bank(x){
   const {pts}=SouthLayouts.get(W,DT.maps.waste.points).waters[0];
   for(let i=1;i<pts.length;i++){
     const [l,a,r]=pts[i-1],[u,b,t]=pts[i];
     if(x<l||x>u)continue;
     const f=(x-l)/(u-l),mid=a+f*(b-a),width=r+f*(t-r);
     return {mid,top:mid-width,bottom:mid+width}
   }
 }
 function fixture(id){
   if(!available(id))return;
   const w=sideTask(index[id]);
   if(w.basin)return;
   const n=s.steps[id]||0,{x,y}=w.at;
   const site={id,n,at:w.at,x,y};
   if(id==='northBoat'&&n!==2||id==='firstSail'&&n===1){
     const r=bank(x);
     site.boat={x,y:y>r.mid?r.bottom-12:r.top+30}
   }
   if(id==='beacon'&&n===1)site.net=bank(x);
   return site
 }
 function fixtureAt(x,y){
   for(const id of fixtures){
     const site=fixture(id);if(!site)continue;
     const boat=site.boat,net=site.net;
     if(boat&&Math.abs(x-boat.x)<=36&&y>=boat.y-49&&y<=boat.y+5||
        net&&Math.abs(x-site.x)<32&&y>net.top-10&&y<net.mid+12||
        Math.abs(x-site.x)<28&&y>site.y-32&&y<site.y+8)return site.at
   }
 }
 function show(c,site,{inView,lantern,path,oval,jewel},battle){
   const {id,n,x,y,boat,net}=site;
   if(!inView(site)&&!(boat&&inView(boat)))return;
   const cord=pts=>{path(pts,'#36281d',2);path(pts,'#baa170',.85)};
   if(boat){
     // 从北岸断缆处到对岸的搁浅点，船随任务迁移。玩家仍在岸上操作。
     const south=boat.y<y;
     cord([x+10,y-5,x+18,(y+boat.y)/2,x+26,boat.y-7]);
     HollowLand.boat(c,boat.x,boat.y+Math.sin(d.t*1.6)*.65,south);
     if(id==='firstSail')sprite(c,'camp',5,x+15,y,26);
     else if(n!==3)sprite(c,'props',1,x+12,y,15);
   }
   if(id==='northBoat'){
     if(n===2)lantern(x+8,y-13,'#dea45e');
     if(n>=2&&d.nativeArt)PineRender.resident(d,{x:x-19,y:y-3,cls:'hunter',race:'human',name:'获救的船工'},!battle&&dDist(p,site)<100,false)
   }else if(id==='pillar'){
     // 保留北岸原有的大碑，脚边是拓印用的小石模。
     if(n===3){
       path([x+11,y,x+11,y-24],'#573e2a',4);
       for(const k of [8,17])path([x+9,y-k,x+14,y-k],'#dbc9a1',1.4)
     }else{
       sprite(c,'cross',3,x+11,y,31);
       oval(x+7,y-11,4.8,3.5,'#807665','#d3b689',1);
       path([x+7,y-11,x+10,y-15],'#e2cf9b',1)
     }
   }else if(id==='rope'){
     sprite(c,n===2?'camp':'harbor',5,x+13,y,n===2?29:20);
   }else if(net){
     const top=net.top-1;
     sprite(c,'props',1,x+15,top,17);
     cord([x+14,top-7,x+4,net.mid-7,x-19,net.mid+4]);
     for(let k=0;k<6;k++){
       const u=x-21+k*6;
       path([u,net.mid+3-k*2,u+8,top+8-k*.8,u+14,net.mid-k*2],'#cec0a894',.85)
     }
     for(let k=0;k<3;k++)path([x-16,net.mid-k*9,x+18,net.mid-k*9-9],'#d8c8a69c',.8)
   }else if(id==='firstSail'){
     cord([x-9,y+1,x+13,y-13]);cord([x-12,y-3,x-17,y-12])
   }
   if(id==='beacon'||id==='firstSail')lantern(x-8,y-9,'#cb844a');
   if(!battle&&dDist(p,site)>13&&s.track===id)jewel(x+10,y-25,'#efc581',2.9)
 }
 function hit(x,y){
   if(d.zone!==W)return;
   const n=locals.find(n=>present(n)&&Math.abs(x-n.x)<13&&y>n.y-40&&y<n.y+6);
   return n?.target||n||fixtureAt(x,y)
 }
 function draw(c,art,battle){
   const {inView,lantern,word}=art;
   if(d.zone!==W)return;
   for(const n of locals){
     if(!inView(n)||!present(n))continue;
     const lead=n.id==='well'?!ready('fishLamp')||visible(index.starShell)&&!ready('starShell'):
       n.id==='northRun'?s.i===21&&!ready('firstSail')&&!s.convoy:
       true;
     if(d.nativeArt)PineRender.resident(d,n,!battle&&dDist(p,n)<115,lead)
   }
   // 靠岸的船和岸上器物在接战时仍然存在，只收起任务标志和提示字。
   if(s.i>=12&&inView(oldWoman)&&ready('fishLamp'))lantern(oldWoman.x-13,oldWoman.y-9,'#bd7741');
   if(ready('firstSail')&&p.y<478&&d.nativeArt){
     // 来回的渡船只在两座桥之间走，离桥墩留出一船身。
     const t=d.t/29%2,x=1148+314*(1-Math.abs(1-t));
     if(inView({x,y:271}))HollowLand.boat(c,x,271+Math.sin(d.t*1.7)*1.2,t>1)
   }
   if(s.i>=21&&inView(ferry)){
     if(ready('northBoat'))lantern(ferry.x-17,ferry.y-7,'#c9874a');
     if(ready('beacon'))lantern(ferry.x+17,ferry.y-7,'#c9874a');
     if(!battle&&ready('firstSail'))word(ferry.x,ferry.y-32,'归舟渡 · 已复航','#e5ceb1',7)
   }
   for(const id of fixtures){
     const site=fixture(id);
     if(site)show(c,site,art,battle)
   }
 }
 return {line,follow,offer,choose,offers,direct,rumor,patrol,addActions,draw,hit,hasFixture:id=>fixtures.includes(id)}
}
