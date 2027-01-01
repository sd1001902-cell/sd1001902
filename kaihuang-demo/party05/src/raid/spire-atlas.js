// 永夜王庭。集市分岔、酒庄与军营合流，桥梁位置由城绘上的桥头标定。
// 地名依次对应数据中的 17 个街区，不按击杀次序重排双翼。
const KH_SPIRE_SHEET={
  size:[1846,852],
  // 可选的后四列依次指定地名方向、横移量、首领名方向及地名纵移量。
  loc:[[130,729],[390,686],[386,512],[711,596,1,29],[757,381],[548,155,-1],[577,268],[320,233],[143,132,-1],[1143,612],[1325,505,-1,0,-1],[1569,469],[1390,719],[1697,699],[1053,367,1,-10,1,22],[1325,203,1,0,-1],[1731,123]],
  paths:[
    [1,2,236,713],[2,3,537,650,477,573],[3,4,474,503,540,556,609,604],
    [4,5,698,520,733,442],[5,6,674,396,618,362,628,272],[6,7],[7,8,462,262],[8,9,238,222,181,182],
    [4,10,871,591,954,599,1010,638],[10,11,1255,582],[11,12,1469,484],
    [12,13,1493,530,1457,581],[13,14,1491,746,1583,745],
    [5,15,843,405,935,395],[10,15,1001,507,975,457],[15,16,1191,249],[16,17,1504,181,1646,151]
  ],
  locks:{'4:5':[700,528],'4:10':[912,595],'5:15':[858,391],'10:15':[1001,507],'16:17':[1448,188]}
};
// 分区、附近和缩略图按实际世界投影。首领战的封场不当作常驻墙体。
function khSpireTerrain(c,g,b,pr,reg,mini,dot){
  const {X,Y,sx,sy}=pr,M=g.map,flags=ntLifeFlags(g);
  const stroke=(col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke()};
  const line=(x,y,u,v,col,w)=>{
    c.beginPath();c.moveTo(X(x),Y(y));c.lineTo(X(u),Y(v));stroke(col,w)
  };
  const visible=id=>!reg||reg===id;
  const alive=key=>g.bossU.some(e=>e.alive&&e.mob===key);
  const fill=['','#35404c','#482938','#293752','#403141'];
  for(const r of M.regions){
    if(!visible(r.id)||X(r.x1)<b.x||X(r.x0)>b.x+b.w||Y(r.y1)<b.y||Y(r.y0)>b.y+b.h)continue;
    const d=M.decks.find(q=>q.reg===r.id),open=ntRegionOpen(g,r.id);
    const roof=d?.dome&&g.crown;
    const lowered=d?.dome&&(roof?crownBridgeOpen(g):!alive('nt_king'));
    const sealed=roof&&(g.seal?.court?.zone===17||g.crownFallen);
    const landing=roof&&(sealed?crownWalkable(g):CROWN_LANDING);
    c.save();
    c.beginPath();c.rect(X(r.x0),Y(r.y0),(r.x1-r.x0)*sx,(r.y1-r.y0)*sy);c.clip();
    c.beginPath();
    if(!d)c.rect(X(r.x0),Y(r.y0),(r.x1-r.x0)*sx,(r.y1-r.y0)*sy);
    else{
      c.rect(X(r.x0),Y(r.y0),(d.x0-r.x0)*sx,(r.y1-r.y0)*sy);
      // 实景吊桥接在龙巢折线外侧，桥头已经超出旧椭圆的定义域。落稳后把两段连成一块。
      const joined=roof&&lowered&&!sealed;
      const ends=d.dome&&!lowered?[d.x0,d.x0+90]:joined?[d.x0,d.x0+d.ramp]:[d.x0,d.x0+d.ramp,...(d.dome?[]:[d.x1-d.ramp]),d.x1];
      c.moveTo(X(d.x0),Y(d.y-ntSpan(d,d.x0)));
      for(const x of ends)c.lineTo(X(x),Y(d.y-ntSpan(d,x)));
      if(landing){
        if(!joined){
          for(let i=ends.length-1;i>=0;i--)c.lineTo(X(ends[i]),Y(d.y+ntSpan(d,ends[i])));
          c.closePath();
          c.moveTo(X(landing.x+landing.edges[0].x),Y(landing.y+landing.edges[0].y));
        }
        for(const e of landing.edges)c.lineTo(X(landing.x+e.x),Y(landing.y+e.y))
      }
      if(!landing||joined)for(const x of ends.reverse())c.lineTo(X(x),Y(d.y+ntSpan(d,x)));
      c.closePath();
      if(d.dome&&!roof){
        const a=d.dome,k=Math.acos((d.x1-a.x)/a.w);
        c.moveTo(X(d.x1),Y(d.y-a.h*Math.sin(k)));
        c.ellipse(X(a.x),Y(d.y),a.w*sx,a.h*sy,0,-k,k);c.closePath()
      }else if(!d.dome)c.rect(X(d.x1),Y(r.y0),(r.x1-d.x1)*sx,(r.y1-r.y0)*sy)
    }
    c.fillStyle=open?fill[r.id]:'#222537';c.fill();stroke(open?'#a08569':'#4c4b5e',mini?.6:1.4);c.clip();
    for(const z of M.zones){
      if(z.reg!==r.id||X(z.x+z.w/2)<b.x||X(z.x-z.w/2)>b.x+b.w)continue;
      const left=X(z.x-z.w/2),top=Y(r.y0),locked=ntAtlasLock(g,z);
      if(mini)pr.ground?.(z,left,top,locked);
      const img=!mini&&khVistaPic(g,Math.ceil(z.id/4));
      if(img){
        const [u,v,w,h]=ntSpireCrop(img,(z.id-1)%4),cut=Math.ceil(h*KH_SPIRE_TOP[z.id-1]);
        c.save();c.globalAlpha=locked?.34:.68;
        c.drawImage(img,u,v+cut,w,h-cut,left,top,z.w*sx,z.h*sy);c.restore()
      }
      if(locked){c.fillStyle='#0b10254c';c.fillRect(left,top,z.w*sx,z.h*sy)}
    }
    if(lowered&&!mini){
      const skin=khVistaPic(g,5),dx=(d.x1-d.x0)*sx/3,y=Y(d.y-d.half),h=d.half*2*sy;
      c.fillStyle='#835e3d';c.fillRect(X(d.x0),y,dx*3,h);
      if(skin)for(let k=0;k<3;k++)c.drawImage(skin,...ntSpireCrop(skin,2),X(d.x0)+k*dx,y,dx+.5,h)
    }
    for(const path of M.roads){
      c.beginPath();for(const [x,y] of path)c.lineTo(X(x),Y(y));stroke(open?'#cda7778c':'#76718688',mini?1:3)
    }
    for(const a of M.arenas)if(a.reg===r.id&&!mini){
      c.beginPath();for(const [x,y] of a.rim)c.lineTo(X(a.x+x),Y(a.y+y));c.closePath();
      stroke(alive(a.boss)?'#d19e6f':'#68958e',1.4)
    }
    for(const a of M.islands)if(a.reg===r.id){
      c.beginPath();c.ellipse(X(a.x),Y(a.y),a.r*sx,a.r*sy,0,0,TAU);
      c.fillStyle='#0a1420';c.fill();stroke('#b3986b',mini?.7:1.3)
    }
    if(roof){
      // 前柱随破坏消失。塌陷后只标出还挡路的翼根，跟随 crownColumnClip。
      const breach=crownBreach(g),radius=breach?CROWN_JOINT_R:32;
      const posts=!breach?g.night?.pillars||CROWN_COLUMNS:breach.breakAt&&!breach.fallAt?CROWN_JOINTS:[];
      for(const p of posts)if(!(breach?breach.broken[p.i]:p.broken)){
        c.beginPath();c.ellipse(X(p.x),Y(p.y),radius*sx,radius*sy,0,0,TAU);
        c.fillStyle='#0a1420';c.fill();stroke('#b3986b',mini?.7:1.3)
      }
    }
    for(const a of M.barriers)if(a.reg===r.id&&alive(a.boss))
      line(a.x,r.y0,a.x,r.y1,'#da826f',mini?1.5:2.8);
    if(d?.dome&&!lowered)line(d.x0+90,r.y0,d.x0+90,r.y1,'#da826f',mini?1.5:2.8);
    c.restore();
    if(d?.dome&&!lowered&&!mini){
      c.setLineDash([3,6]);line(d.x0+90,d.y,d.x1,d.y,'#b48d78',1.5);c.setLineDash([])
    }
  }
  for(const a of M.walls){
    const gate=a.gate;if(!gate?.link.some(visible))continue;
    const lo=gate.c-gate.w/2,hi=gate.c+gate.w/2,h=a.a==='h';
    const cut=(l,r,col)=>h?line(l,a.at,r,a.at,col,mini?1.5:3):line(a.at,l,a.at,r,col,mini?1.5:3);
    cut(a.from,lo,'#81664f');cut(hi,a.to,'#81664f');cut(lo,hi,ntGateOpen(g,gate)?'#91edc7':'#ff876c')
  }
  for(const [id,x,y] of [[4,-1440,1320],[7,-3950,-1650],[15,1450,-1610]])
    if(visible(M.zones[id-1].reg)&&!flags[NT_ATLAS_SIDE[id][0]])dot(X(x),Y(y),mini?2:4.5,'#ffd481','#141d29');
}
function khSpireTip(g,z,here){
  const jump=ntShortcut(g);
  if(jump&&g.party.every(u=>u.alive)&&(z===here||z.reg===jump.id)&&!ntWardAction(g)&&!raidPullTarget(g))
    return '近路已开。收起地图，点“走近路”可直达'+['','','西翼','东翼','王宫'][jump.id]+'。';
  if(z.id===16&&ntLifeFlags(g).king)return '吊桥已放下，向东过桥可达龙巢。';
  if(z.id===3&&ntLifeFlags(g).wolf)return '从集市往北去酒庄，往东进军营。双翼可任选先后。';
  const side=NT_ATLAS_SIDE[z.id];
  if(!side)return NT_ATLAS_INFO[z.id];
  if(!ntLifeFlags(g)[side[0]])return side[1];
  return z.id===4?'集市北门通往西翼，东桥通往军营。可任选一翼先行。':'已完成本区支线。'
}
