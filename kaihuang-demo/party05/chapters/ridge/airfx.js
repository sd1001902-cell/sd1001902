function glideWind(len=7.6,rate=24000){
 let seed=432369,lop=0,mid=0,hip=0,z=0;
 const wave=new Float32Array(Math.ceil((len+.45)*rate));
 for(let j=0;j<wave.length;j++){
   const t=j/rate,white=((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648);
   const edge=Math.min(1,t*3,Math.max(0,(len+.45-t)*2)),air=Math.sin(Math.PI*Math.min(1,t/len));
   const puff=(a,width)=>Math.exp(-(((t-a)/width)**2));
   lop+=.032*(white-lop);mid+=.084*(white-mid);hip+=.29*(white-hip);
   const w=.46+.29*air+.09*Math.sin(t*3.2)+.04*Math.sin(t*5.9);
   const flap=.55*puff(.28,.19)+.19*puff(.64,.07)+.23*puff(len-.41,.2);
   const kick=.83*puff(.33,.067)+1.1*puff(len-.06,.092);
   z+=.018*(mid-z);
   wave[j]=Math.tanh((lop-z)*(.36+air+kick*3)*w*1.32+mid*flap+(hip-mid)*(.035+.058*air+flap*.48)+white*kick*.032)*edge;
 }
 return wave
}
// 起飞和滑翔的风声。原来直接接到扬声器，不归音量管，比别的声音响好几倍。改走环境声那一路，滑杆管得到，
// 默认音量下是原来的两成（用户 2026-12-31 要求降八成）。
const AIR_LOUD=.2/.48;
function airSound(len){
 try{
   if(typeof AudioContext==='undefined'||!SND_ON)return;
   sndInit();if(!AC)return;
   const wave=glideWind(len),buff=AC.createBuffer(1,wave.length,24000);
   buff.getChannelData(0).set(wave);const play=AC.createBufferSource();play.buffer=buff;
   const soft=AC.createGain();soft.gain.value=AIR_LOUD;play.connect(soft);soft.connect(KHS.wind);
   play.onended=()=>{play.disconnect();soft.disconnect()};
   play.start();return play;
 }catch{}
}
