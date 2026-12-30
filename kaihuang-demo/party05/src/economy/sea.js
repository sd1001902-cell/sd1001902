// 三座水域秘境共用地面层。只读正在运行的图集，地标坐标按各自原投影换算。
khEco.add('sea',(()=>{
  const {sin,cos,PI}=Math,turn=2*PI;
  const probe={}; // 用地表水深，飞行单位的脚点豁免不适用于鱼群。
/* @include economy/sea/coasts.js */
/* @include economy/sea/shallows.js */
/* @include economy/sea/places.js */

  function draw(c,g){
    if(!g?.tk||!g.tw||g.state!=='play'||HUD.mapBig)return;
    const id=g.dgId;
    if(id!=='xiong'&&id!=='xuangong'&&id!=='liubo')return;
    const atlas=khAtlas(g);
    if(!atlas?.depth||atlas.loading)return;
    const [x0,y0]=atlas.xy(0,0),s=atlas.xy(1,0)[0]-x0;
    const [ox,oy]=W2S(x0-SX,(y0-SY)/KY),z=s*VIEW.z;
    const left=-ox/z,top=-oy/z,right=(LW-ox)/z,bottom=(LH-oy)/z;
    const quiet=!!(g.pull||g.zones?.length||g.tw.activeBoss!=null);
    const low=FX.low||khSamplePerf.step>=2;
    function bed(x,y){
      const X=x0+x*s,Y=y0+y*s;
      if(atlas.solid(X,Y))return -1;
      return atlas.depth(g,probe,X-SX,(Y-SY)/KY)
    }
    c.save();
    c.translate(ox,oy);c.scale(z,z);c.lineCap=c.lineJoin='round';
    if(quiet)c.globalAlpha*=.40;
    for(const group of places[id]){
      const {paint,range,moving,spots}=group;
      if(quiet&&moving)continue;
      for(let i=0;i<spots.length;i++){
        const spot=spots[i],x=spot[0],y=spot[1];
        if(x<left-range||x>right+range||y<top-range||y>bottom+range)continue;
        const d=bed(x,y);
        if(d<0)continue;
        c.save();c.translate(x,y);
        paint(c,spot,g.t,low,d,bed);
        c.restore()
      }
    }
    c.restore()
  }
  return {draw}
})());
