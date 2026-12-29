'use strict';
// 只烘焙地表和崖壁。d 是去掉木桥的地形，负值朝向可站立的陆地。
module.exports=function createShore({rock,ore,pit,at,sat,wave,d,N,fall}){
  // 错开的岩层。边线由相邻石块等距的折面生成，再按原画的纹理扰动。
  let seed=11867;
  function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const sites=Float32Array.from({length:256*256*3},noise);
  let dx,dy,tone,gap;
  function block(x,y){
    let first=8,second=8;
    const ix=Math.floor(x),iy=Math.floor(y);
    for(let b=iy-1;b<=iy+1;b++)for(let a=ix-1;a<=ix+1;a++){
      const i=3*((a&255)+((b&255)<<8));
      const u=x-a-.14-sites[i]*.72,v=y-b-.14-sites[i+1]*.72;
      const r=u*u+v*v;
      if(r<first){
        second=first;first=r;dx=u;dy=v;tone=sites[i+2]
      }else if(r<second)second=r
    }
    gap=second-first
  }
  // 纵向投影沿侧壁向外渐隐。横向混合后再按岩层错位，桥头下面也留出犬牙交错的侧棱。
  const wall=new Uint8Array(fall.length);
  for(let j=0;j<fall.length;j+=N){
    for(let i=j+9;i<j+N-9;i++){
      let sum=0;
      for(let k=-9;k<=9;k++)sum+=fall[i+k]*(10-Math.abs(k));
      wall[i]=Math.round(sum*2.55)
    }
  }
  return function paint(rgb,j,x,y,u,v,s,west,east,ripple){
    const i=(x|0)+(y|0)*N;
    if(s>26&&!wall[i]&&!wall[i-7]&&!wall[i+7])return;
    // 只取矿图底部的裸岩，避开轨道、矿车与晶簇。
    const g=at(u*.67+v*.18,v*.81-u*.24),k=at(u*.74+wave[v],632+Math.abs((v*.91+wave[u]+764)%764-382));
    const grain=(rock[g]-113)*.023+(ore[k+1]-86)*.016;
    const a=x+wave[v]*.12+grain*.38,b=y+wave[u]*.14+grain*.22;
    const inner=sat((y-790)/213)*sat((1440-y)/152)*sat((Math.min(x,2048-x)-689)/168);
    const outer=sat((y-897)/245)*(1-inner),forest=outer*sat((368-x+ripple)/116);
    const warm=west*(1-outer)+outer*.9-forest*.71;
    const moss=east*(1-outer)+inner+forest*.86,blue=(1-west-east)*(1-outer)*(1-inner);
    let R=0,G=0,B=0,w=1;
    if(s>0){
      // 壁面直接取陨坑原画两翼的手绘石纹，按每个断面错开，避免在悬崖上重复拉长一列。
      block((a+b*.19+ripple*.67)/22,(b-a*.51)/42);
      const side=tone>.5,slant=side?.37:-.43;
      const face=at((side?1452:77)+dx*109+dy*44,25+(tone*2135)%966+dy*193+dx*slant*120);
      const m=pit[face]*.38+pit[face+1]*.42+pit[face+2]*.2;
      const layer=sat(.35-dx*2.41-dy*.55),split=sat(gap*22);
      const light=(.51+layer*.53+tone*.21)*(.53+split*.47);
      const sample=x+dx*4+wave[v]*.15+ripple*.19;
      const q=(sample|0)+(y|0)*N,rx=sample-(sample|0),ry=y-(y|0);
      const air=((wall[q]*(1-rx)+wall[q+1]*rx)*(1-ry)+(wall[q+N]*(1-rx)+wall[q+N+1]*rx)*ry)/255;
      const shade=(.74+sat((s-3)/10)*.26)*(.72+.28*air);
      const l=(m*.54+ore[k+1]*.23+15+grain*6)*light*shade;
      R=l*(.78+warm*.28)+6;G=l*(.82+moss*.18+warm*.09)+6;B=l*(.98+blue*.11-warm*.12)+13;
      const depth=s+dy*5+grain*.63+ripple*.21;
      // 背坡只露出窄岩唇，侧坡保留半侧岩面。后方确有投影的断崖仍能从缝中看到。
      const slope=y<4||y>=N-5?1:(d[i+4*N]-d[i-4*N])/8;
      const base=(1-sat((depth-8.5)/8))*sat(.47+slope*.88);
      w=Math.max(air,base);
      // 暗河的水面比陨坑高。陡岸很快没入河面，窄河段也保留原画的水纹。
      const river=sat((1-((x-1509)/340)**2-((y-424)/317)**2)*2.46);
      w*=1-river*sat((s-3.8+grain*.28)/9);
      // 次生裂隙下缘局部露出向光石台。
      const chip=(1-sat(Math.abs(dy+.32+dx*.27)/.05))*sat(1-gap*3)*sat((s-4)/4);
      const shine=chip*(12+layer*32);
      R+=shine;G+=shine;B+=shine
    }
    if(s<14){
      // 向光的岩唇与下层断面之间留一条不连续的暗缝。侧岸也有厚度，背坡更窄。
      const sy=d[i+N]-d[i],sx=d[i+1]-d[i];
      const front=sat(.53+sy*.57);
      block((a-b*.21)/14,(b+a*.15)/9);
      const rim=s-Math.max(.74,1.45+front*1.24+ripple*.13+Math.min(.95,gap)*.84+grain*.21);
      const lip=1-sat((rim+.35)/.7);
      const edge=1-sat((Math.abs(rim+.47)-.02)/(1+tone*.49));
      const line=sat(gap*12.5),lit=sat(.56-dx*.86-dy*.47-sx*.27);
      const level=(rock[g]*.55+ore[k+1]*.24+23+grain*7)*(.76+tone*.18+.23*lit);
      const l=level*(.48+line*.52)*(1+edge*(.18+.25*lit));
      const shadow=1-(.39-.24*tone)*sat((rim+1)/.58)*(1-sat((rim-1)/4));
      R=R*shadow*(1-lip)+lip*(l*(.92+.27*warm-.12*inner)+7);
      G=G*shadow*(1-lip)+lip*(l*(.84+.17*warm+.15*moss)+6);
      B=B*shadow*(1-lip)+lip*(l*(1.01+.15*blue-.21*warm-.10*moss+.21*inner-.12*forest)+9);
      w=s<0?sat(1+s/9):Math.max(w,1-sat((rim+.16)/.86))
    }
    rgb[j]+=(R-rgb[j])*w;rgb[j+1]+=(G-rgb[j+1])*w;rgb[j+2]+=(B-rgb[j+2])*w
  }
};
