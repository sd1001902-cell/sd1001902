const twUrls={
 "ruins": {
  "0": "@@base64(art/lands/trails/ruins/0.webp)@@",
  "1": "@@base64(art/lands/trails/ruins/1.webp)@@",
  "10": "@@base64(art/lands/trails/ruins/10.webp)@@",
  "11": "@@base64(art/lands/trails/ruins/11.webp)@@",
  "12": "@@base64(art/lands/trails/ruins/12.webp)@@",
  "13": "@@base64(art/lands/trails/ruins/13.webp)@@",
  "14": "@@base64(art/lands/trails/ruins/14.webp)@@",
  "15": "@@base64(art/lands/trails/ruins/15.webp)@@",
  "16": "@@base64(art/lands/trails/ruins/16.webp)@@",
  "2": "@@base64(art/lands/trails/ruins/2.webp)@@",
  "3": "@@base64(art/lands/trails/ruins/3.webp)@@",
  "4": "@@base64(art/lands/trails/ruins/4.webp)@@",
  "5": "@@base64(art/lands/trails/ruins/5.webp)@@",
  "6": "@@base64(art/lands/trails/ruins/6.webp)@@",
  "7": "@@base64(art/lands/trails/ruins/7.webp)@@",
  "8": "@@base64(art/lands/trails/ruins/8.webp)@@",
  "9": "@@base64(art/lands/trails/ruins/9.webp)@@",
  "atlas": "@@base64(art/lands/trails/ruins/atlas.webp)@@"
 },
 "xiong": {
  "0": "@@base64(art/lands/trails/xiong/0.webp)@@",
  "1": "@@base64(art/lands/trails/xiong/1.webp)@@",
  "2": "@@base64(art/lands/trails/xiong/2.webp)@@",
  "3": "@@base64(art/lands/trails/xiong/3.webp)@@",
  "4": "@@base64(art/lands/trails/xiong/4.webp)@@",
  "5": "@@base64(art/lands/trails/xiong/5.webp)@@",
  "6": "@@base64(art/lands/trails/xiong/6.webp)@@",
  "7": "@@base64(art/lands/trails/xiong/7.webp)@@",
  "atlas": "@@base64(art/lands/trails/xiong/atlas.webp)@@",
  "roads": "@@base64(art/lands/trails/xiong/roads.webp)@@"
 },
 "xuangong": {
  "0": "@@base64(art/lands/trails/xuangong/0.webp)@@",
  "1": "@@base64(art/lands/trails/xuangong/1.webp)@@",
  "2": "@@base64(art/lands/trails/xuangong/2.webp)@@",
  "3": "@@base64(art/lands/trails/xuangong/3.webp)@@",
  "4": "@@base64(art/lands/trails/xuangong/4.webp)@@",
  "5": "@@base64(art/lands/trails/xuangong/5.webp)@@",
  "6": "@@base64(art/lands/trails/xuangong/6.webp)@@",
  "7": "@@base64(art/lands/trails/xuangong/7.webp)@@",
  "atlas": "@@base64(art/lands/trails/xuangong/atlas.webp)@@",
  "roads": "@@base64(art/lands/trails/xuangong/roads.webp)@@"
 },
 "liubo": {
  "0": "@@base64(art/lands/trails/liubo/0.webp)@@",
  "1": "@@base64(art/lands/trails/liubo/1.webp)@@",
  "2": "@@base64(art/lands/trails/liubo/2.webp)@@",
  "3": "@@base64(art/lands/trails/liubo/3.webp)@@",
  "4": "@@base64(art/lands/trails/liubo/4.webp)@@",
  "5": "@@base64(art/lands/trails/liubo/5.webp)@@",
  "6": "@@base64(art/lands/trails/liubo/6.webp)@@",
  "7": "@@base64(art/lands/trails/liubo/7.webp)@@",
  "atlas": "@@base64(art/lands/trails/liubo/atlas.webp)@@",
  "roads": "@@base64(art/lands/trails/liubo/roads.webp)@@"
 },
 "tiangui": {
  "0": "@@base64(art/lands/trails/tiangui/0.webp)@@",
  "1": "@@base64(art/lands/trails/tiangui/1.webp)@@",
  "2": "@@base64(art/lands/trails/tiangui/2.webp)@@",
  "3": "@@base64(art/lands/trails/tiangui/3.webp)@@",
  "4": "@@base64(art/lands/trails/tiangui/4.webp)@@",
  "5": "@@base64(art/lands/trails/tiangui/5.webp)@@",
  "6": "@@base64(art/lands/trails/tiangui/6.webp)@@",
  "7": "@@base64(art/lands/trails/tiangui/7.webp)@@",
  "atlas": "@@base64(art/lands/trails/tiangui/atlas.webp)@@",
  "roads": "@@base64(art/lands/trails/tiangui/roads.webp)@@"
 }
};

// 五人本共用长图。每次进本先重建完整路线，再按模式取战斗点。
function twBind(g,path){
 const a=[3,4,5].includes(path?.[0])?path[0]:5,b=[9,10].includes(path?.[1])?path[1]:10;
 twRealm=g.dgId;twConfigure(a,b,g.ks?.lv);
 if(!g.ks)groups=twLevelGroups();
 g.tw={a,b,last:1,next:0,beaten:Array(groups.length).fill(false),where:0};
 twMapButtons=[];
}
let twArtId='',twRequest=null;
function twPicture(id,key){
 return new Promise((resolve,reject)=>{
   const im=new Image();
   im.onload=()=>resolve(im);im.onerror=reject;im.src=twUrls[id][key]
 })
}
function twReleaseArt(){
 twRequest=null;twArtId='';twAtlasArt=null;
 if(twRealmArt)for(const span of twRealmArt.spans)span.close?.();
 twRealmArt=null;twMist=null;
 twTiles.length=twJoins.length=twArt.length=0
}
async function twLoadArt(id){
 if(twArtId===id||twRequest?.id===id||typeof Image==='undefined')return;
 const task=twRequest={id};
 if(twArtId!==id)twAtlasArt=null;
 const star=id==='ruins';
 try{
   const names=star?twArtSize.map((_,i)=>i):[0,1,2,3,4,5,6,7,'roads'];
   const pics=await Promise.all(names.map(key=>twPicture(id,key)));
   if(twRequest!==task)return;
   const art=star?null:await twFreezeSpans(twPaintRealm(id,pics));
   if(twRequest!==task){if(art)for(const span of art.spans)span.close?.();return}
   twReleaseArt();twRequest=task;
   if(star)pics.forEach(twBake);
   twArtId=id;twRealmArt=art;
   const atlas=await twPicture(id,'atlas');
   if(twRequest===task)twAtlasArt=atlas
 }catch{
   if(twRequest===task)twRequest=null
 }
}
function twScene(g){
 STAGE_G=null;SCENE.kind='five';SCENE.key='five_'+g.dgId;
 SCENE.g={};SCENE.props=[];SCENE.lim={x0:-3670,x1:2020,y0:-1120,y1:19700};
 twLoadArt(g.dgId)
}
// 无网或素材未到齐时仍能看见可行走地面、首领门槛和路径。进战后也不阻塞操作。
function twFallback(c,g,L,T,R,B){
 c.fillStyle='#13202e';c.fillRect(L-2,T-2,R-L+4,B-T+4);
 for(const open of [false,true]){
   c.beginPath();
   for(const [i,p] of footprints.entries()){
     if((i<=g.tw.last)!==open||p.l>R||p.r<L||p.b<T||p.a>B)continue;
     c.moveTo(...p.v[0]);for(let j=1;j<p.v.length;j++)c.lineTo(...p.v[j]);c.closePath()
   }
   c.strokeStyle=open?'#a79976':'#485764';c.lineWidth=5;c.stroke();
   c.fillStyle=open?'#444953':'#202b39';c.fill()
 }
 if(!g.tw.artRetry||NOW>=g.tw.artRetry){g.tw.artRetry=NOW+12;twLoadArt(g.dgId)}
}

