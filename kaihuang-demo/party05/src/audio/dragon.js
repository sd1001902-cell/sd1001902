// 《断桥挽歌》混编。复用夜钟和黑龙的原始合成缓冲，前四小节只在初遇时播放。
// 以 150 BPM 的四拍小节计时，后 32 小节从 KH_BRIDGE_INTRO 起循环。
const KH_BRIDGE_INTRO=6.4;
function khBridgeScore(valid,done){
 if(!valid())return;
 if(KHS.bridgeMusic)return done(KHS.bridgeMusic);
 function fail(){if(valid())done(null)}
 function mix(night,dragon){
  const sr=dragon.sampleRate,bar=Math.round(1.6*sr),intro=Math.round(KH_BRIDGE_INTRO*sr);
  const n=intro+bar*32,buffer=AC.createBuffer(1,n,sr);
  const bells=night.getChannelData(0),horns=dragon.getChannelData(0),out=buffer.getChannelData(0);
  // 段落均在原曲上截取。以半速拉远号声，把起伏留给整段交锋。
  const clips=[];
  function take(input,at,from,bars,half,amp,fadeIn,fadeOut,brass){
   const start=intro+Math.round(at*bar),len=Math.round(bars*bar);
   clips.push({input,start,from:Math.round(from*bar),len,half,amp,
    up:1/(fadeIn*sr),down:1/(fadeOut*sr),brass,low:0})
  }
  // 断桥前，孤钟、一声低号和短暂停顿。
  take(bells,-4,0,1.7,false,.76,.009,1.15,0);
  take(horns,-3,0,2,true,.85,.5,1,.64);
  take(bells,-2,0,1.75,true,.29,.018,1.8,0);
  // 首次交锋，先完整保留原曲的问句。将两个小节拉长到四个小节，再由后四小节回答。
  take(horns,0,0,8,false,.8,.014,.1,.59);
  take(horns,8,8,4,true,.72,.05,.33,.83);
  take(bells,9,0,1.5,false,.26,.012,1.07,0);
  take(horns,12,12,4,false,.75,.01,.29,.46);
  // 留出能听清钟尾的空隙，再从原曲第五小节开始推进。
  take(bells,16,0,3.3,false,.55,.02,.96,0);
  take(horns,16,0,4,true,.38,.59,1.5,.41);
  take(horns,20,4,4,false,.75,.008,.14,.46);
  take(horns,24,8,8,false,.83,.008,.097,.74);
  const sliced=typeof window.setTimeout==='function'&&typeof performance!=='undefined';
  let clip=0,pos=0;
  const wall=Math.round(.113*sr),tower=Math.round(.31*sr),far=Math.round(.527*sr),edge=Math.round(.1*sr);
  function block(){
   if(clip===clips.length){
    // 倒序叠加不同距离的石壁反射，跨过乐句之间的空隙。循环起止点保留零值。
    const end=Math.min(pos+4096,n);
    for(;pos<end;pos++){
     const i=n-1-pos;
     if(i<wall)continue;
     const echo=out[i-wall]*.175+(i<tower?0:out[i-tower]*.115)+(i<far?0:out[i-far]*.09);
     const d=i<intro?intro-i:i-intro;
     out[i]+=echo*(pos<edge?pos/edge:d<edge?d/edge:1)
    }
    return pos===n
   }
   const c=clips[clip],end=Math.min(pos+2048,c.len);
   let low=c.low;
   for(;pos<end;pos++){
    const k=c.from+(c.half?pos>>1:pos);
    const v=c.half&&pos%2?(c.input[k]+c.input[k+1])*.5:c.input[k];
    // 把原号声的中频取出，温和饱和后并回。保留低音的重量而不添加新旋律。
    low+=(v-low)*.048;
    const x=(v-low)*5;
    const bright=x/(1+(x<0?-x:x));
    let env=pos*c.up,tail=(c.len-1-pos)*c.down;
    if(tail<env)env=tail;
    if(env>1)env=1;
    out[c.start+pos]+=(v+bright*c.brass*.34)*c.amp*env*env*(3-2*env)
   }
   c.low=low;
   if(pos===c.len){pos=0;clip++}
   return false
  }
  function step(){
   if(!valid())return;
   let complete=false;
   try{
    const deadline=sliced?performance.now()+1.7:0;
    do{complete=block()}while(!complete&&(!sliced||performance.now()<deadline))
   }catch(_){fail();return}
   if(complete){KHS.bridgeMusic=buffer;done(buffer)}
   else window.setTimeout(step,0)
  }
  return step
 }
 // 原曲已有缓存时可能同步返回。仅捕获素材准备失败，不重发回调。
 function load(id,next){
  let started=false;
  try{khNightScore(id,valid,b=>{started=true;if(valid()){if(b)next(b);else fail()}})}
  catch(e){if(started)throw e;fail()}
 }
 load('nt_dragon',dragon=>load('night',night=>{
  let step;
  try{step=mix(night,dragon)}catch(_){return fail()}
  step()
 }))
}
