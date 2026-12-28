// Map identity stays on the original save slot. Each chapter keeps its own location.
const Journey=(()=>{
 const village=ch=>ch.fac==='seal'?'pine':'peach';
 const city=ch=>ch.fac==='seal'?'bell':'sun';
 const southName=ch=>DZONE[DORDER.includes(ch.southV1?.zone)?ch.southV1.zone:village(ch)][0];
 function sync(){
   if(!CH||!G)return;
   if(G.pine)South.sync();
   if(G.ql||G.qlFerry)QL.sync()
 }
 function leave(){
   if(G?.pine)South.leave();
   if(G?.ql)QL.sync()
 }
 function home(){
   if(!CH)return false;
   if(!saveGame())return false;
   enterCity();return true
 }
 function south(zone){
   if(!CH)return false;
   if(G&&!saveGame())return false;
   sndInit();return South.enter(zone)
 }
 async function marsh(){
   if(!CH||CH.lv<10){toast('青岚泽 10 级开放');return false}
   if(!saveGame())return false;
   sndInit();
   return QL.enter()
 }
 function north(){
   if(!CH||CH.lv<20){toast('幽都山 20 级开放');return false}
   if(!saveGame())return false;
   leave();enterField(null,'youshan');saveGame();return true
 }
 function go(id,legacy=false){
   if(!CH||!ZONE_LIST.includes(id)||!zoneOpen(CH,id))return false;
   if(!legacy&&id==='wastes')return south();
   if(!legacy&&id==='marsh')return marsh();
   saveGame();enterField(null,id);return true
 }
 function options(legacy){
   if(legacy)return [{t:'返回选图',fn:()=>showZonePick()}];
   const out=[{t:FAC[CH.fac].city,fn:()=>south(city(CH))}];
   if(CH.southV1?.zone&&CH.southV1.zone!=='waste')out.push({t:'陨星荒原',fn:()=>south('waste')});
   out.push({t:'旧地图',fn:()=>showZonePick(true)},{t:'返回',fn:()=>{buildCity();uiShow('city')}});
   return out
 }
 function card(id,w,h,rec){
   const a=id==='wastes',z=DORDER.includes(CH.southV1?.zone)?CH.southV1.zone:village(CH);
   const title=a?'南境':'青岚泽',place=a?southName(CH):QPts[CH.qlV1?.id]?.n||'南境长桥';
   const image=a?z:'map',n=a?CH.southV1?.story?.i:CH.qlV1?.main;
   return '<button class="zc kh-journey'+(rec?' on':'')+'" data-z="'+id+'"><img width="'+w+'" height="'+h+'" alt="" src="art/'+image+'.webp"><b>'+title+'</b><span>'+lvSpan(ZONES[id])+' · '+esc(place)+'</span><i>'+cvs('data-ui="quest"',14)+(Number(n)||0)+' / '+(a?21:20)+'</i>'+(rec?'<u>合适</u>':'')+'</button>'
 }
 return {sync,leave,home,south,marsh,north,go,options,card,southName}
})();
