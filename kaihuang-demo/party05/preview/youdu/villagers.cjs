'use strict';
// 保留 05 的体型、头脸和装备层。取现有路人的肘腕坐标，只给围炉和做活的几个人换手势。
module.exports=function villagers(html){
  const fusion=html.indexOf('const KH_FUSION');
  const start=html.indexOf('function npc(A,T,t,a,head)',fusion);
  const end=html.indexOf('const hand=bow?pullX:staff?',start);
  if(fusion<0||start<fusion||end<=start||end-start>12500)throw Error('请复核 05 路人画笔');
  let brush=html.slice(start,end);
  function patch(key,next){
    if(brush.split(key).length!==2)throw Error('复核村民手势 '+key);
    brush=brush.replace(key,()=>next);
  }
  patch('function fist(x,y,r){',`function fist(x,y,r){
    if(look.mittens){
      X(x,y,r,()=>{
        draw('M-13-8L-13-14H12L13-7Z','#9a3828',2);
        draw('M-12-7Q-18 12 -4 15Q16 16 13-7Z','#fff1cd',2.6);
        L('M-10-4H10','#c28f54',2);
        draw('M4-6Q15-17 20-8Q22 4 8 6Z','#d43425',2);
      });return
    }`);
  patch('const right=plain?', 'const right=look.chilled||look.tea?28:look.sewing?26:look.mittens?69:plain?');
  patch('const wrist=plain?', 'const wrist=look.chilled||look.tea?-125:look.sewing?-111:look.mittens?-118+flow*7:plain?');
  return html.slice(0,start)+brush+`
    if(look.chilled||look.tea){
      if(look.chilled){
        draw('M-39-144Q6-128 38-149L54-66L27-78L18-91L-15-72L-49-88Z',G(-23,-139,14,-72,'#8599c1','#435680','#334067'));
        L('M-45-99L-16-86L17-103L31-91L49-86','#e3c58d',4);
      }
      arm(-1,-37,-110,-9,-125);arm(1,40,-107,28,-125);
      draw('M-17-135H36Q32-112 10-112Q-9-112-17-135Z','#f3e7cb',3);
      E(10,-136,25,5,'#854830','#ebce9f',3);
      L('M-6-122Q7-117 22-123','#587494',3);
      fist(-10,-124,-1);fist(30,-124,1);return
    }
    if(look.sewing){
      const pull=9*flow;
      arm(-1,-46,-109,-23+pull,-117-flow*7);
      draw('M-9-129L35-119L22-82L-23-94Z',G(-8,-121,18,-98,'#c54534','#922722','#6b2324'),2.5);
      L('M-9-98L2-95M7-94L16-92','#f5cc82',3);
      fist(29,-115,.1);
      X(-20+pull,-120-flow*7,.23,()=>{
        L('M0 3L15-14','#fffdea',3);
        fist(0,0,-.1)
      });return
    }
    if(look.mittens){
      arm(-1,-47,-109,13,-116-flow*6);
      fist(13,-116-flow*6,-1);
      L('M24-111Q35-91 54-111','#ab7850',4);return
    }
    `+html.slice(end);
};
