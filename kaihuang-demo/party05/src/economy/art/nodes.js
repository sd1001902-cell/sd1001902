// 矿脉贴着石根，草木从土中长出。鱼群贴水面游，皮革是交互提示，地图不生成剥皮点。
function turf(c){
  oval(c,0,29,44,9,'#1b111c65');
  flat(c,'M-43 28L-33 16L-6 12L16 13L34 20L41 28L22 34L-12 36Z','#483635');
  flat(c,'M-36 25L-29 19L-9 16L16 16L34 22L19 25L8 22L-12 27Z','#846047');
  flat(c,'M-41 27L-44 17L-36 22L-37 12L-27 26Z M26 27L37 15L36 22L46 21L36 28Z','#628453');
  flat(c,'M-31 28L-24 26L-20 30L-27 31Z M19 32L24 28L32 29L26 31Z','#c89762')
}
function stump(c,i){
  const p=hues.wood[i];
  // 切面、树皮、树根和新枝。歧枝的长短让小尺寸也能看见斧口。
  paint(c,'M-25 -9L-26 -21L-35 -29L-30 -34L-13 -21L9 -18L22 -13L21 -2L30 -11L37 -7L24 9L26 20L37 28L21 28L14 24L4 34L-2 23L-19 30L-14 22L-36 24L-23 12Z',p[0]);
  flat(c,'M-21 -14L-17 -10L-15 7L-20 17L-25 19L-20 8Z M-8 -5L-2 -2L-3 15L-13 24L-7 11Z M8 -2L20 -6L18 15L25 25L13 20L5 30L9 14Z',p[1]);
  stroke(c,'M-13 -4L-12 8M4 4L4 11L0 17M-31 -29L-24 -23',p[2],2.6);
  c.save();c.translate(-1,-14);c.scale(1.18,.65);rings(c,p);c.restore();
  c.save();c.translate(-24,-22);c.scale(-.72,.72);sprig(c,i);c.restore();
  c.save();c.translate(22,-8);c.rotate(-.37);c.scale(.8,.99);sprig(c,i);c.restore();
  if(i===2){
    flat(c,'M-24 -18Q-19 -26 7 -24L20 -19L6 -20Q-14 -21 -18 -15L-22 -7Z M12 -2L20 -8L17 0Z',p[3])
  }
  if(i===3)stroke(c,'M-14 16L-7 10L-3 4M6 25L12 16L12 7',brass,2.4)
}
function patch(c,m){
  const i=m.tier-1;
  if(m.skill==='skin'){
    oval(c,0,22,40,10,'#26152177');c.save();c.scale(1,.79);hide(c,i);c.restore();
    return
  }
  turf(c);
  if(m.skill==='wood')stump(c,i);
  else if(m.skill==='mine'){
    c.save();c.translate(1,-3);c.scale(.92,.92);ore(c,i);c.restore();
    flat(c,'M-44 28L-40 17L-34 24L-26 22L-15 30Z M23 32L28 26L33 23L43 26L36 31Z','#40404d');
    flat(c,'M-39 24L-38 20L-33 26L-26 24L-22 27Z M29 27L33 24L41 26Z','#87818b')
  }else{
    c.save();c.translate(0,-6);c.scale(.92,.86);herb(c,i,false);c.restore();
    flat(c,'M-22 29L-26 20L-16 28L-13 24L-9 30L-5 21L-2 28L9 23L3 31Z','#76984f')
  }
}
function shoal(c,m,t,low){
  const bend=low?0:Math.sin(2.3*t);
  oval(c,0,4,46,22,'#16354c70');oval(c,0,3,38,16,'#499d974e');
  stroke(c,'M-43 -4Q-36 -18 -4 -20M16 -19Q34 -17 42 -9M-43 13Q-34 24 -6 25M20 23Q39 18 43 10','#99efefaa',2.9);
  c.save();c.translate(-9+bend*3,-10);c.scale(-.45,.38);c.rotate(.56+bend*.15);c.globalAlpha*=.7;showIcon(c,m);c.restore();
  c.save();c.translate(6-bend*3,5+bend*2);c.scale(.75,.69);c.rotate(.28-bend*.11);showIcon(c,m);c.restore();
  stroke(c,'M-34 3Q-26 6 -10 4M-10 14Q11 18 30 10M4 -9L21 -12','#d9ffffdb',2);
  if(low)return;
  for(let j=0;j<2;j++){
    const n=wave(.69*t+j*.5);
    c.save();c.globalAlpha*=1-n;c.translate(29,-19);c.scale(.3+n,.32+n);
    stroke(c,'M-12 0C-12 -5 12 -5 12 0C12 6 -12 6 -12 0Z','#d6ffff',2.3);c.restore()
  }
}
function showNode(c,m,t){
  const low=quiet();
  if(m.skill==='fish')shoal(c,m,t,low);
  else tile(c,tiles,'n'+m.id,patch,m);
  if(low)return;
  const u=wave(t*.49+.127*m.tier);
  if(u<.52){
    const col=m.tier===4?'#ffdc76':'#fff7cf';
    const x=m.skill==='wood'?8:23,y=m.skill==='mine'?-18:-25;
    star(c,x,y,Math.sin(u/.52*Math.PI)*9,col)
  }
}
