// 试听切换仅对本次打开的页面生效。曲目编号始终沿用曲库，离线包按实际文件缓存。
const KH_ARRANGED=new Set(['marsh','liubo','nt_dragon']);
const KH_SOUTH_MUSIC={bell:'seal',pine:'seal',peach:'star',sun:'star',waste:'wastes',hollow:''};
const KH_SOUTH_AIR={bell:'seal',sun:'star',waste:'wastes'};
const KH_RETURNS=new Map();
function khFieldMusic(id){return KH_SOUTH_MUSIC[id]??id}
function khRevised(id){return !KHS.original&&KH_ARRANGED.has(id)}
function khVillage(){return !KHS.demo&&G?.kind==='field'&&['pine','peach'].includes(G.zone?.id)}
function khUnderWell(){return !KHS.demo&&G?.kind==='field'&&G.zone?.id==='hollow'}
function khMusicTitle(){
 const id=khSceneKey();
 if(khUnderWell())return '倒悬星河 · 井下回声';
 return KH_TRACKS[KHS.key||id]?.[0]||'余音'
}
function khMusicStatus(){
 const s=KHS;
 if(!SND_ON)return '声音已关';
 if(khUnderWell())return khVol('wind',48)?'仅环境声':'环境已静音';
 if(!khVol('music',66))return '配乐已静音';
 if(s.err)return '配乐暂未载入';
 if(!s.voice||s.desired!==s.key||s.voice.preview!==!!s.demo||s.voice.revised!==s.revised&&!s.voice.fallback)return '等待播放';
 return s.voice.fallback?'新编未载入 · 正在播放原版':'正在播放'
}
function khReadEdition(id,revised,valid,done){
 if(!revised)return khRead(id,valid,done);
 // 未缓存的新版不可用时，老缓存里的原曲仍能接管。切歌后的迟到回调不能再发请求。
 function loaded(b){
  if(!valid())return;
  if(b)done(b);else khRead(id,valid,base=>done(base,true))
 }
 if(id==='nt_dragon')khBridgeScore(valid,loaded);
 else khRead(id+'_b',valid,loaded)
}
// 只记上次在场景中听到的拍点，不留解码缓冲。试听从头播放，不占用正式场景的进度。
function khRememberMusic(v){
 if(!v||v.preview||!v.duration||!v.resumeKey)return;
 const at=AC.currentTime;
 const pos=(v.offset+Math.max(0,at-v.start))%v.duration;
 KH_RETURNS.set(v.resumeKey,{pos,at})
}
function khStartOffset(v,src,t){
 const intro=v.id==='nt_dragon'&&v.revised?KH_BRIDGE_INTRO:0;
 src.loopStart=intro;
 const canResume=Object.hasOwn(KH_BEDS,v.id)||intro||v.id==='nt_hall';
 const key=canResume&&!v.preview?v.id+(v.revised?'_b':''):'';
 const last=key&&KH_RETURNS.get(key);
 let offset=0;
 if(last&&t-last.at<180){
  const [,tempo,meter]=KH_TRACKS[v.id],bar=60*meter/tempo;
  offset=intro||Math.floor(last.pos/bar)*bar;
  if(offset>=src.loopEnd)offset=intro
 }
 v.duration=src.loopEnd;v.resumeKey=key;v.offset=offset;v.start=t;
 return offset
}
function khSelectEdition(original){
 KHS.original=original;KHS.t=0;
 khSoundTick(.2);
 khNowPlaying()
}
// 不占战斗音效通道，不使用战斗随机数。水滴只在井下的环境声中响起。
function khWellDrops(s,t){
 if(s.ambKey!=='hollow'||!s.bed||t<s.dropAt)return;
 const i=s.dropIndex=(s.dropIndex||0)%5+1;
 s.dropAt=t+[0,7.1,4.6,9.8,6.3,11.2][i];
 const f=[0,824,685,947,754,881][i];
 for(const delay of [0,.16,.37]){
  const o=AC.createOscillator(),g=AC.createGain(),start=t+delay+.02;
  o.frequency.setValueAtTime(f*.68,start);o.frequency.exponentialRampToValueAtTime(f,start+.045);
  g.gain.setValueAtTime(.0001,start);
  g.gain.exponentialRampToValueAtTime(.028*Math.exp(-delay*6),start+.008);
  g.gain.exponentialRampToValueAtTime(.0001,start+.31);
  o.connect(g);g.connect(s.wind);o.onended=()=>{o.disconnect();g.disconnect()};
  o.start(start);o.stop(start+.32)
 }
}
