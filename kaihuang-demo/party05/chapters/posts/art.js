/* 据点任务的画：头顶「！」「？」、地上可捡的东西、采集时的圈。坐标都是屏幕像素，s 是镜头缩放。
   各章只调这几个函数，不自己画记号。 */
Object.assign(KhPosts,(()=>{
  // 头顶的记号。(x,y) 是头顶。k：'!' 可接，'?' 可交，'…' 正在做
  function sign(c,x,y,k,t,s=1){
    if(!k)return;
    const dim=k==='…',u=y-(dim?0:Math.abs(Math.sin(t*2.6))*3*s);
    c.save();c.textAlign='center';c.textBaseline='alphabetic';
    c.font='900 '+(dim?15:27)*s+'px '+FONT;c.lineJoin='round';
    c.lineWidth=5*s;c.strokeStyle='#3a1d05';c.strokeText(dim?'?':k,x,u);
    c.fillStyle=dim?'#b9b4a6':'#ffd21f';c.fillText(dim?'?':k,x,u);
    if(!dim){c.globalAlpha=.55;c.lineWidth=1.2*s;c.strokeStyle='#fff6c4';c.strokeText(k,x,u)}
    c.restore()
  }
  // 地上可捡的东西。icon：herb 草药 ore 矿石 crate 货箱 water 水囊 shell 贝壳 feather 羽毛 wood 木料 paper 信件
  const TINT={herb:'#7ed957',ore:'#7fd6ff',crate:'#e0a458',water:'#6fc8f0',shell:'#ffd9ec',feather:'#fff4d6',wood:'#c98a4b',paper:'#fff0c9'};
  function thing(c,x,y,icon,t,s=1){
    const r=8*s,u=y-r*.6;
    c.save();
    c.globalAlpha=.55+.25*Math.sin(t*4+x);c.fillStyle='#ffe98a';c.beginPath();c.ellipse(x,y,r*1.9,r*.75,0,0,6.2832);c.fill();
    c.globalAlpha=1;c.fillStyle=TINT[icon]||TINT.herb;c.strokeStyle='#2b1a0b';c.lineWidth=1.4*s;
    c.beginPath();c.ellipse(x,u,r*.8,r*.7,0,0,6.2832);c.fill();c.stroke();c.restore()
  }
  // 采集进度，f 从 0 到 1。
  function ring(c,x,y,f,s=1){
    c.save();c.lineWidth=5*s;c.strokeStyle='#1d140bcc';c.beginPath();c.arc(x,y,15*s,0,6.2832);c.stroke();
    c.lineWidth=3*s;c.strokeStyle='#ffd86b';c.beginPath();c.arc(x,y,15*s,-1.5708,-1.5708+6.2832*f);c.stroke();c.restore()
  }
  return {sign,thing,ring}
})());
