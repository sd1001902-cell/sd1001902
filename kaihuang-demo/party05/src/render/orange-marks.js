/* 十种小触发：脚下一圈光，身边弹出一个小图形，半秒多就散。不挡人，也不跟主修的大招抢画面。 */
{
  const ink='#1f1a26',disk=(c,r,fill,edge,lw)=>{c.beginPath();c.arc(0,0,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}};
  const both=(c,fn)=>{for(const k of [-1,1]){c.save();c.scale(k,1);fn();c.restore()}};
  Object.assign(KH_OR_ART,{
    warRune:[70,76,(c,P)=>{
      both(c,()=>{
        P('M2 6L12 -19L30 -29L27 -9L15 3L18 -10L5 12Z','#c93325','#3d1420',3);
        P('M13 -17L29 -28L23 -14L18 -14L5 6Z','#ffe799');
        P('M7 8L20 5L9 19L8 11L3 16Z','#ff9552')
      });
      P('M0 -31L9 -3L0 32L-9 -3Z','#f96a22','#4c1520',3);
      P('M0 -22L4 -3L0 19L-4 -3Z','#fff9bd')
    }],
    gash:[194,46,(c,P)=>{
      P('M-92 18Q-40 -22 94 -15Q29 -7 17 0L26 -6Q-46 2 -92 18Z','#7e32df','#1d1140',3);
      P('M-86 15Q-14 -12 90 -15Q-26 -6 -86 15Z','#fff6ff');
      P('M-65 13L-43 8L-14 5L-57 12ZM16 -13L82 -19L43 -18Z','#dba2ff')
    }],
    // 小触发的底纹用一枚薄金叶托住，避免在亮色地面上看不清。
    sealLeaf:[104,102,(c,P)=>{
      const h=c.createRadialGradient(0,0,16,0,0,46);
      h.addColorStop(0,'#131522df');h.addColorStop(.55,'#121323b8');h.addColorStop(1,'#12132300');
      disk(c,46,h);
      both(c,()=>{
        P('M2 35Q39 30 40 -2L43 8L48 0Q41 26 25 32L31 27L15 37L17 34Z','#d28932','#361c13',2);
        P('M1 35Q38 32 40 1L40 12L43 11Q34 28 22 31Z','#fff6b1');
        P('M35 -11L38 -21L41 -11L38 -6Z','#ffdc81','#714124',1.3)
      });
      P('M0 28L7 36L0 45L-7 36Z','#e8a447','#351826',2);
      P('M0 30L4 36L0 38L-4 36Z','#fff9c9')
    }],
    // 铁壁缩短：玄武的甲
    guardcd:[60,64,(c,P)=>{
      P('M0 -27L17 -20L24 -4L20 13L11 23L0 27L-11 23L-20 13L-24 -4L-17 -20Z','#2f6358',ink,3);
      both(c,()=>{P('M1 -24L15 -18L8 -7L1 -10ZM16 -15L22 -3L19 8L11 5L10 -5ZM18 11L10 21L5 10L9 6Z','#6fae97','#173a34',1.4)});
      P('M0 -11L10 -5V6L0 12L-10 6V-5Z','#e3c77c',ink,2.2);P('M-5 -1L0 3L5 -1V4L0 8L-5 4Z','#2f6358')
    }],
    // 回血变盾：圆盾上烧着一颗铁心
    bulwark:[66,66,(c,P)=>{
      disk(c,29,'#4b5468',ink,3.4);disk(c,24.5,'#8793a8');disk(c,20.5,'#39404f',ink,1.8);
      for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8+.39);c.translate(0,-24.8);disk(c,2.1,'#eef3f8');c.restore()}
      P('M0 17Q-18 5 -17 -6Q-16 -15 -8 -14Q-2 -13 0 -8Q2 -13 8 -14Q16 -15 17 -6Q18 5 0 17Z','#e2583a',ink,2.6);
      P('M-9 -8L-4 -3L-6 2L0 5L-2 11M9 -8L5 -2L8 2',null,'#ffdc93',2.2);P('M-12 -7Q-10 -11 -6 -10',null,'#fff3da',2.2)
    }],
    // 奶量提高：驮日的金乌
    grace:[76,64,(c,P)=>{
      disk(c,19,'#f0b04a',ink,3);disk(c,13,'#ffe49a');
      both(c,()=>{P('M0 -3Q14 -8 34 -24L30 -13L16 -4L34 -9L23 1L15 2L26 5L12 9L3 7Z','#4a2a35','#ffd98a',1.8)});
      P('M-3 9Q-9 0 -4 -10L-6 -20L1 -15L9 -12L4 -8L4 5L1 10L3 24L0 29L-3 21Z','#2f2230','#ffd98a',1.4);P('M-1 -14L3 -11L6 -11',null,'#fff6d0',1.6)
    }],
    // 审判和神圣风暴互相加力：神将的令牌
    duet:[52,68,(c,P)=>{
      P('M-15 -16Q-18 -24 -10 -25Q-6 -31 0 -31Q6 -31 10 -25Q18 -24 15 -16L17 24L0 30L-17 24Z','#b9812c',ink,3.2);
      P('M-10 -14L10 -14L12 20L0 24L-12 20Z','#8c2f2a','#ffe39a',2);
      P('M0 -10L6 0L0 18L-6 0Z','#ffe39a',ink,1.6);P('M-8 2Q0 -5 8 2M0 -24L4 -20L0 -16L-4 -20Z','#fff6d4','#fff6d4',1.6)
    }],
    // 兽鸣叠满：仰头长啸的狼
    howl:[76,66,(c,P)=>{
      c.translate(-5,0);
      P('M-20 28Q-24 6 -12 -4L-20 -14L-6 -9Q0 -12 6 -19L14 -30L17 -21L23 -24L18 -10Q14 0 8 5Q12 18 10 28Z','#5d6f80',ink,3);
      P('M-13 26Q-15 8 -5 -2Q4 -8 11 -20L15 -15Q9 -2 0 5Q4 16 2 26Z','#d6e0da');P('M13 -21L17 -13L10 -8Z','#7a2f2c');P('M0 -8L6 -11L4 -6Z','#ffc65a',ink,1.3);
      P('M24 -13Q28 -20 26 -27M29 -9Q35 -19 31 -30',null,'#ffcf7c',2.6)
    }],
    // 游击延长：一团卷起来的风
    gale:[70,60,(c)=>{
      const spin=(lw,col)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(-31,10);c.quadraticCurveTo(-8,18,14,8);c.quadraticCurveTo(31,-2,22,-16);c.quadraticCurveTo(12,-26,2,-16);c.quadraticCurveTo(-3,-7,6,-4);c.quadraticCurveTo(12,-4,12,-10);
        c.moveTo(-29,-4);c.quadraticCurveTo(-17,1,-8,-3);c.moveTo(-18,23);c.quadraticCurveTo(4,29,25,17);c.stroke()};
      spin(8,ink);spin(4.6,'#8fd36a');spin(1.7,'#f2ffd8')
    }],
    // 残血毒伤：抬头的金蚕，滴着毒
    venom:[64,62,(c,P)=>{
      for(const [x,y,r] of [[-19,14,8],[-10,17,9],[1,16,9.5],[11,10,9.5],[16,-1,9.5]]){c.save();c.translate(x,y);disk(c,r,'#d9a63a',ink,2.6);c.restore()}
      for(const [x,y] of [[-20,11],[-11,13],[0,12],[9,6],[14,-5]]){c.save();c.translate(x,y);disk(c,3.4,'#fff0a8');c.restore()}
      c.save();c.translate(10,-14);disk(c,11,'#e9bd4c',ink,2.8);c.restore();P('M3 -17L9 -14L4 -11ZM17 -17L12 -14L17 -11Z','#7a1f1c');P('M4 -23Q1 -30 -5 -29M16 -23Q20 -30 26 -28',null,ink,2.4);
      P('M-24 -20Q-18 -10 -18 -6A6 6 0 0 1 -30 -6Q-30 -10 -24 -20Z','#7fd04a',ink,2.2)
    }],
    // 疾风延长：弯月和一片夜羽
    night:[62,62,(c,P)=>{
      P('M8 -26A26 26 0 1 0 24 14A21 21 0 1 1 8 -26Z','#7a5ad0',ink,3);P('M3 -24A24 24 0 0 0 -8 18A28 28 0 0 1 3 -24Z','#d6c6ff');
      P('M-4 14Q4 -8 26 -14Q24 6 4 12Z','#2f2a52','#d6c6ff',2);P('M-6 17Q8 2 22 -10',null,'#fff',1.4)
    }],
    // 静心：合着眼的白泽
    calm:[66,66,(c,P)=>{
      both(c,()=>{P('M5 -13Q10 -30 25 -27Q19 -23 20 -13Q18 -5 9 -6Z','#cfa04a',ink,2.6);P('M13 -3L28 -6L20 6Z','#dfe9e4',ink,2.2)});
      P('M-14 -9Q0 -18 14 -9Q17 6 8 15L5 27L0 22L-5 27L-8 15Q-17 6 -14 -9Z','#f6fbf6',ink,3);P('M0 -14Q12 -13 12 -5Q14 6 6 13L3 20L0 17Z','#cfdcd8');
      P('M-10 1Q-7 5 -3 2M10 1Q7 5 3 2',null,'#2f4a48',2.4);P('M0 -12L3 -6L0 -1L-3 -6Z','#63c6a4',ink,1.5);P('M-3 11H3',null,'#2f4a48',2)
    }],
    // 瞬步保住读条：石座上的日晷，晷针和它的影子
    haste:[68,68,(c,P)=>{
      P('M-17 27L-11 14L13 14L19 27Z','#5b6a8c',ink,2.8);P('M-9 16H11L13 20H-11Z','#a9b8dc');
      c.save();c.translate(0,-4);c.rotate(-.3);c.scale(1,.72);
      disk(c,29,'#33407e',ink,3.6);disk(c,25,'#dbe4ff');disk(c,18.5,'#6f82cf',ink,1.6);
      for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);P('M0 -23.5V-20',null,'#33407e',2.4);c.restore()}
      P('M0 0L-17 3L-14 11Z','#33407e');c.restore();
      P('M-7 13L8 -31L12 -29L1 13Z','#ffe39a',ink,2.4);P('M8 -31L12 -29L6 -10Z','#fff8dc')
    }]
  });
  const tint={guardcd:'#7fd1b0',bulwark:'#ff8a5a',grace:'#ffcf62',duet:'#ffc65a',howl:'#ffbe5c',gale:'#b6ec7c',venom:'#a8e05c',night:'#b195ff',calm:'#d8f7ea',haste:'#9fb4ff'};
  for(const kind in tint)KH_OR_DRAW[kind]=[.66,(c,g,q,Z,t,low)=>{
    const foe=g.byId?.[q.t]?.def?.art,[x,y]=khOrSelf(g,q),side=Math.cos(q.face||0)<0?-1:1;
    const k=khOrOut(t/.13),f=khOr01((.65-t)*5.1),p=khOrOut(t/.42);
    // 两段短弧只跟着触发者转，没有完整覆盖脚下的圆圈。
    if(!low&&t<.38)for(const a of [0,PI]){
      const b=a+.9*p+side*.18;
      khOrRing(c,x,y,(10+34*p)*Z,(3.6-2.4*p)*Z,tint[kind],.8*khOr01((.38-t)*5),b,b+1.82)
    }
    const X=foe?x:x-side*41*Z,Y=y-(foe?khOrHigh(g,q)+18:55)*Z-(5+11*khOrOut(t/.56))*Z;
    const S=Z*.78*(1.12*k-.12*khOrOut((t-.13)/.16));
    if(!low)khOrStamp(c,'sealLeaf',X,Y,S,f);
    khOrStamp(c,kind,X,Y,S,f,side*.18*(1-k));
    if(!low)khOrGlint(c,X+side*21*S,Y-19*S,Z*.47,(t-.09)/.25,.24)
  },'small']
}
