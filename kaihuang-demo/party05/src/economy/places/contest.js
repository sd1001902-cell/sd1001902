// 竞技地图的地纹使用哑色、断续构图，不加高亮闭环，不复制旗帜和技能预警。
function medal(c,key){
  const arena=key==='duel',silver=key==='xing',amber=key==='feng';
  const edge=arena?'#e3bf7c91':silver?'#a6c4dd7a':amber?'#d8aa687d':'#a7c2a475';
  const base=arena?'#564734b8':silver?'#38506796':amber?'#79543d9e':'#42513d8c';
  c.save();
  for(let i=0;i<8;i++){
    c.save();c.translate(0,-50);
    path(c,'M0 -48L12 -24 8 -13 0 -18 -8 -13 -12 -24Z',base,'#251e1caa',1.8);
    path(c,'M0 -46L10 -24 0 -20 -10 -24Z M-7 -14L0 -8 7 -14 M-4 -23L0 -35 4 -23',null,edge,1.8);
    path(c,'M-23 -31L-17 -22 -18 -15 -31 -19Z M23 -31L17 -22 18 -15 31 -19Z','#18161551');
    c.restore();c.rotate(PI/4)
  }
  c.restore();
  if(arena)return;
  dot(c,0,0,39,39,base);
  const mark=silver?'M0 -31L7 -8 28 0 8 7 0 30 -7 8 -29 0 -7 -8Z M0 -31V30 M-29 0H28':
    amber?'M-3 26Q-29 23 -19 -6L-13 3Q0 -10 -6 -26Q12 -19 9 -2L19 -11Q28 15 7 25Q18 10 0 0Q3 12 -3 26Z':
    'M-24 -19H24L17 -13H-17Z M-17 -7H17 M-12 -11L-15 20H-9L-7 -11 M12 -11L15 20H9L7 -11';
  path(c,mark,'#18141968',edge,2.8)
}
function rim(c){
  // 铜嵌片压进外沿，不遮石台与阵营出场标记。
  for(let i=0;i<32;i++){
    path(c,'M-26 -321L-17 -314 0 -319 17 -314 26 -321 M-22 -305L0 -310 22 -305',null,'#231d1785',3);
    path(c,'M-25 -322L-17 -316 0 -321 17 -316 25 -322',null,'#dab98088',1.8);
    if(i%4===0){
      path(c,'M0 -317L17 -303 12 -294 0 -281 -12 -294 -17 -303Z','#3e3327ca','#b29158a9',2);
      path(c,'M0 -313L8 -302 0 -288 -8 -302Z','#997141a3','#dabe8070',2)
    }
    c.rotate(PI/16)
  }
}
function duel(v){
  stamp(v,0,0,100,100,'swords',c=>medal(c,'duel'));
  if(v.low)return;
  stamp(v,0,0,327,327,'bronze',rim,1);
  const {c,t}=v;
  for(const {x,y} of ARENA_BRAZ){
    if(!visible(v,x,y-68,43,79))continue;
    for(let i=0;i<6;i++){
      const age=(t*.47+i*.57+x*.012+7)%1;
      dot(c,x+Math.sin(i+t*2)*age*13,y-63-age*61,1.25*(1-age),2.4*(1-age),'#ffcc7b9a')
    }
  }
}
// 地面碎片按格预排，避开三座石台、两营与两条道路。单独处理干涸河床。
let banks;
function layBanks(){
  const scatter=[];
  const rng=mkRng(87321);
  for(let y=-805;y<=820;y+=101){
    for(let x=-1540;x<1590;x+=105){
      const px=x+rng()*93,py=y+rng()*94;
      if(rng()<.19)continue;
      if(bgOnRoad(px,py,79)||BG.pts.some(p=>Math.hypot(px-p.x,py-p.y)<171))continue;
      if(Math.hypot(Math.abs(px)-1400,py)<217)continue;
      const type=py>671&&py<810?'wash':Math.hypot(px,py-140)<343?'shard':px<0?'green':'ocher';
      scatter.push({x:px,y:py,type,variant:Math.floor(rng()*8)})
    }
  }
  return scatter
}
function hummock(c,type,n){
  const stone=type==='wash',dry=type==='ocher',cold=type==='shard';
  const rng=mkRng(7285+n*29);
  const dark=cold?'#151923':dry?'#382b20':'#202319';
  const hue=cold?'#58677e':stone?'#747873':dry?'#8d6740':'#586343';
  const tip=cold?'#99bee3':stone?'#b1c5ba':dry?'#c59c59':'#98a75b';
  haze(c,0,2,44,cold?'#56649b55':dry?'#9964353f':stone?'#46678252':'#5872424a');
  for(let j=0;j<18;j++){
    const x=rng()*83-41,y=rng()*50-25;
    dot(c,x,y,rng()*4+1,rng()*2+1,j%2?'#17180f5a':tip+'4c',j*.62)
  }
  const scale=.55+.15*(n%4);
  c.scale(scale,scale);
  for(let j=0;j<2+(n*3)%5;j++){
    c.save();c.translate(rng()*52-26,rng()*26-13);
    dot(c,0,3,11,6,'#14110f8f');
    if(cold||stone||j===1){
      if(cold)c.rotate(rng()*.7-.35);
      c.scale(.6+rng()*.7,cold ? .92+rng() : .4+rng()*.5);
      path(c,'M-11 1L-6 -10 1 -14 8 -8 12 3 1 7 -9 5Z',dark,'#1b1816',1.3);
      path(c,'M-10 1L-6 -10 0 -13 8 -8 5 -2 -3 2Z',hue);
      path(c,'M-8 -6L-4 -10 0 -12 6 -9 -1 -9Z',tip)
    }else{
      for(let i=-2;i<=2;i++){
        c.save();c.rotate(.44*i);c.scale(1,.43+rng()*.8);
        path(c,'M-3 2Q-2 -7 5 -23Q3 -9 1 3Z',i%2?hue:dark);
        path(c,'M-2 -2L5 -23 1 -4Z',tip+'a0');
        c.restore()
      }
      if(!dry&&j===2)for(let i=-1;i<2;i++)dot(c,i*4,-10+i*i*4,1.7,2.1,'#ddca8a')
    }
    c.restore()
  }
}
function discarded(c,east){
  // 残盾嵌进泥土，折矛朝外，避免误认成掉落。
  if(east)c.scale(-1,1);
  c.scale(.8,.8);
  dot(c,0,0,38,18,'#130f0f66',-.32);
  path(c,'M-35 25L30 -18M-14 -27L-2 0',null,'#211913',6);
  path(c,'M-35 24L30 -19M-14 -27L-2 0',null,'#896648',2);
  path(c,'M24 -19L44 -29 32 -13Z','#87817a','#221a17',1.3);
  c.rotate(-.44);
  path(c,'M-22 -16Q0 -25 22 -16L19 4 11 8 13 14 0 25Q-22 19 -22 -16Z',east?'#732f23':'#3b4d66','#241915',3);
  path(c,'M-19 -13Q0 -20 19 -13L16 2 7 7 9 13 0 21Q-19 13 -19 -13Z',null,'#b18d52',2);
  path(c,'M-10 -19L-4 -6 -7 -1 1 4M-8 20L0 5',null,'#251f19',2);
  dot(c,0,0,6,6,'#1f160e');dot(c,-1,-1,5,5,'#826842');dot(c,-2,-3,3,2,'#d5b980')
}
function front(v){
  const {c,t,low}=v;
  for(const p of BG.pts)stamp(v,p.x,p.y,100,100,p.id,a=>medal(a,p.id));
  if(!banks)banks=layBanks();
  c.globalAlpha=.78;
  for(let i=0;i<banks.length;i+=low?4:1){
    const {x,y,type,variant}=banks[i];
    if(!visible(v,x,y,50))continue;
    stamp(v,x,y,50,50,type+variant,a=>hummock(a,type,variant),1);
    if(!low&&type==='wash')dot(c,x+12,y+3,6+Math.sin(t*1.8+i)*3,.9,'#b0cfc86b')
  }
  c.globalAlpha=.86;
  for(const s of [-1,1]){
    for(const [x,y] of [[1181,72],[772,-94],[470,271]]){
      stamp(v,x*s,y,48,36,'shield'+s,a=>discarded(a,s>0))
    }
  }
  if(low)return;
  c.globalAlpha=1;
  for(const p of BG.pts){
    if(!visible(v,p.x,p.y,315))continue;
    const blue=p.id==='xing',west=p.id==='que';
    for(let i=0;i<16;i++){
      const age=(t*.2+i*.618)%1;
      const x=p.x+(i%2?-1:1)*(167+(i*61)%114)+9*Math.sin(t+i);
      const y=p.y+(i*39)%278-116-age*59;
      dot(c,x,y,Math.sin(age*PI)*2.1,.8,west?'#cfdd9296':blue?'#b4dfffaa':'#ffd19495',i+t*.55)
    }
  }
}
