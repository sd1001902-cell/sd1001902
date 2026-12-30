// 由采集过程传入的秒数驱动工具，进度、是否中断和发奖都留给采集组。
function ease(v){
  v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)
}
function handle(c,length){
  c.save();c.scale(1,length/50);
  paint(c,'M-4 11L-3 -40L4 -40L5 11L1 14Z','#a36035',ink,3.3);
  stroke(c,'M0 -29V-11','#ffc277',2.4);
  flat(c,'M-3 -8L4 -10V10L-3 12Z','#724141');
  stroke(c,'M-4 -5L4 -7M-4 3L4 1M-4 10L4 8',brass,2.5);
  c.restore()
}
function chopTool(c,axe){
  handle(c,50);
  if(axe){
    paint(c,'M-10 -46L6 -44L17 -49Q28 -37 20 -23L6 -31L-10 -32Z','#7599a4');
    flat(c,'M9 -43L16 -46Q24 -37 19 -26L13 -30Q19 -35 9 -43Z','#e8feff');
    flat(c,'M4 -43L13 -38L11 -32L5 -35Z','#445871')
  }else{
    paint(c,'M-23 -31Q-17 -49 3 -46Q19 -43 23 -24Q14 -34 1 -34Q-9 -37 -23 -31Z','#8099ac');
    flat(c,'M-19 -34Q-13 -46 3 -44Q14 -42 19 -31L6 -39L-6 -40Z','#d9fbfc');
    flat(c,'M-10 -37L11 -37L4 -34Z','#405772')
  }
  paint(c,'M-5 -46L4 -46L6 -32L-6 -32Z',brass,ink,2.7);
  stroke(c,'M-3 -40L2 -42',ivory,2)
}
function debris(c,x,y,progress,wood){
  if(progress<=0||progress>=1)return;
  c.save();c.globalAlpha*=1-progress*progress;
  if(progress<.64)star(c,x,y,14*(1-progress),wood?'#ffd987':'#efffff');
  for(let i=0;i<5;i++){
    const dx=(i-2)*10*progress,dy=-(23+(i%3)*7)*progress+21*progress*progress;
    c.save();c.translate(x+dx,y+dy);c.rotate((i-2)*progress*3);
    flat(c,wood?'M-1 -6L2 -2L1 5L-2 3Z':'M-1 -5L2 1L-1 5L-2 -1Z',i%2?ivory:wood?'#f5ac51':'#a9f6ff');c.restore()
  }
  c.restore()
}
function chop(c,wood,t,low){
  const u=wave(t/(wood?1.12:.96));
  const swing=ease((u-.27)/.23),recover=ease((u-.59)/.41);
  const angle=.34-.59*ease(u/.27)+1.85*swing-1.26*recover;
  c.save();c.translate(17,29);c.scale(.6,.41);
  if(wood){
    paint(c,'M-26 -15L26 -15L29 17L-27 17Z','#905033',ink,5);
    c.translate(0,-12);c.scale(1.48,.85);rings(c,hues.wood[0])
  }else stone(c,hues.mine[1]);c.restore();
  if(!low&&u>.31&&u<.52){
    c.save();c.translate(-14,7);c.rotate(angle-1.4);c.scale(.83,.83);
    flat(c,'M14 -42Q51 -29 49 11L43 8Q45 -21 14 -42Z','#fff6d7aa');
    c.restore()
  }
  c.save();c.translate(-14,7);c.rotate(angle);c.scale(.93,.93);chopTool(c,wood);c.restore();
  if(!low)debris(c,21,24,(u-.47)*2.45,wood)
}
function gatherHerb(c,t,low){
  const u=wave(t/1.26),pull=ease((u-.24)/.27),back=ease((u-.61)/.39);
  const k=pull-back;
  c.save();c.translate(9,19);c.rotate(-.57*k);c.scale(.63,.6);herb(c,0,false);c.restore();
  c.save();c.translate(-19+8*k,12-4*k);c.rotate(.39+1.08*k);
  sickle(c);c.restore();
  if(!low){
    const v=ease((u-.38)/.59);
    if(v>0&&v<1){
      c.save();c.globalAlpha*=1-v*v;
      leaf(c,hues.herb[0],20+v*14,10-v*43,2.5*v-.9,.35);
      star(c,-1+21*v,2-22*v,7*Math.sin(Math.PI*v),ivory);c.restore()
    }
  }
}
function scrape(c,t,low){
  const u=wave(t/.94),draw=ease((u-.17)/.39),release=ease((u-.57)/.43);
  const k=draw-release,lift=Math.sin(release*Math.PI);
  c.save();c.translate(0,8);c.scale(.96,.75);hide(c,1);c.restore();
  c.save();c.translate(-12+18*k,-16+23*k-14*lift);c.rotate(-.72-.19*lift);
  knife(c);c.restore();
  if(!low&&u>.18&&u<.62){
    const f=Math.sin((u-.18)*Math.PI/.44);
    c.save();c.translate(14*k,19*k);c.globalAlpha*=f;
    stroke(c,'M-12 3Q-3 0 4 -11M-9 9L-4 6','#ffe4b2',2.6);star(c,2,-4,8,ivory);
    c.restore()
  }
}
function angling(c,t,low){
  const u=wave(t/1.92),tug=ease((u-.53)/.065)-ease((u-.62)/.21);
  const bob=2.8*Math.sin(t*4)+tug*10;
  c.save();c.translate(-38,26);c.rotate(.31);
  handle(c,35);c.restore();
  stroke(c,'M-31 2Q-20 -40 23 -30',ink,7);
  stroke(c,'M-31 2Q-20 -40 23 -30','#f2b760',3.4);
  stroke(c,'M-26 -10L-21 -6M-16 -23L-13 -18M17 -33L17 -28','#a53635',3.2);
  oval(c,-27,13,8,8,ink);oval(c,-27,13,5.5,5.5,brass);oval(c,-27,13,2.7,2.7,'#426a72');
  c.save();c.translate(23,-30);c.scale(1,(44+bob)/44);
  stroke(c,'M0 0Q-5 19 1 44',ink,3.6);stroke(c,'M0 0Q-5 19 1 44',ivory,1.75);c.restore();
  oval(c,18,26,28,8,'#3c879eb8');
  stroke(c,'M-5 26Q0 33 22 32M34 30Q50 26 37 23','#b8f3ee',2.5);
  c.save();c.translate(24,16+bob);c.rotate(.2*Math.sin(t*4));
  stroke(c,'M0 -15V12',ink,4);
  paint(c,'M0 -10C10 -5 7 6 0 9C-7 6 -10 -5 0 -10Z','#ee5941',ink,2.6);
  flat(c,'M-5 0H5L0 7Z',ivory);c.restore();
  if(!low&&tug>.1){
    c.save();c.globalAlpha*=tug;
    stroke(c,'M11 19L6 12M35 19L40 9M14 10L12 5','#b8fafa',3);c.restore()
  }
}
function work(c,skill,t){
  const low=quiet();
  if(skill==='fish')angling(c,t,low);
  else if(skill==='herb')gatherHerb(c,t,low);
  else if(skill==='skin')scrape(c,t,low);
  else chop(c,skill==='wood',t,low)
}

function sickle(c){
  handle(c,38);
  paint(c,'M-4 -27Q-2 -48 16 -45Q37 -41 31 -18Q30 -34 17 -35Q7 -36 4 -24Z','#78a6a8');
  flat(c,'M-1 -30Q5 -47 19 -41Q31 -38 31 -24Q24 -41 8 -34L4 -28Z','#d5ffff');
  stroke(c,'M-3 -25L4 -24',brass,3.8);
}

function knife(c){
  paint(c,'M-6 -3L-5 -28Q1 -33 6 -29L7 3Z','#8e543b');
  stroke(c,'M-5 -21L5 -18M-5 -13L5 -10',brass,3);
  paint(c,'M-16 -5L11 -5Q27 0 26 15Q16 10 8 14Q-19 24 -16 -5Z','#86b2bd');
  flat(c,'M-14 1Q-9 14 9 9Q19 6 24 12Q18 11 9 15Q-12 20 -14 1Z',ivory);
  stroke(c,'M-8 -4L9 -4',brass,4);
}
