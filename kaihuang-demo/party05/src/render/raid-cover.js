// 首领背后的队友。只复用已经按纵深画过的在场队友，不重算装备、骨架和动画。
// 轮廓和原姿态同尺寸，每个队友只保留当前一张。主角仍使用最后一层的青色定位圈。
function khRaidPressure(g){
  return g?.kind==='dungeon'&&g.party?.length>=5&&(g.boss?.combat||g.bp?.boss?.combat)&&
    (FX.low||khSamplePerf.step>=2)
}
const khRaidCover=(()=>{
  function rim(tile) {
    const im=tile.im;
    let a=tile.rim;
    if(!a){
      const cv=mkCv(im.width,im.height),g=cv.getContext('2d');
      if(!g)return null;
      a=tile.rim={cv,g,rev:-1};
    }
    if(a.rev===tile.rev)return a.cv;
    const {cv,g}=a,w=cv.width,h=cv.height,d=Math.max(1,Math.round(tile.unit*2.5));
    g.clearRect(0,0,w,h);
    g.save();
    g.drawImage(im,d,0);g.drawImage(im,-d,0);
    g.drawImage(im,0,d);g.drawImage(im,0,-d);
    g.globalCompositeOperation='source-in';
    g.fillStyle='#d0efff';g.fillRect(0,0,w,h);
    g.globalCompositeOperation='destination-out';g.globalAlpha=.85;g.drawImage(im,0,0);
    g.globalCompositeOperation='source-over';g.globalAlpha=.54;g.drawImage(im,0,0);
    g.restore();
    a.rev=tile.rev;
    return cv
  }
  function mates(c,tiles,x,y,w,h){
    const z=VIEW.z;
    for(const tile of tiles){
      const dx=(tile.px-x)/(.445*w+7*z),dy=(y-tile.py+25*z-.47*h)/(.55*h+9*z);
      if(dx*dx+dy*dy>1)continue;
      const im=rim(tile);
      if(im)khStampMate(c,tile,tile.px,tile.py,tile.poseScale,im)
    }
  }
  // 复用地面预警的形状、进度和分摊配色，深边在火焰和白色光效上也能分开。
  function fill(c,z){
    const soak=z.kind==='soak',p=z.dur?clamp(1-z.t/z.dur,0,1):0;
    zonePath(c,z,1);
    c.fillStyle=soak?'rgba(255,192,38,.22)':'rgba(243,44,16,.26)';c.fill();
    zonePath(c,z,Math.max(.05,p));
    c.fillStyle=soak?'rgba(255,218,94,.26)':'rgba(255,96,32,.32)';c.fill()
  }
  function edge(c,z){
    const soak=z.kind==='soak';
    zonePath(c,z,1);
    c.strokeStyle='rgba(35,9,5,.88)';c.lineWidth=4.6;c.stroke();
    c.strokeStyle=soak?'#ffe387':'#ffad53';
    if(soak)c.setLineDash([10,6]);
    c.lineWidth=2.2;c.stroke();
    if(soak)c.setLineDash([])
  }
  return {mates,fill,edge}
})();
