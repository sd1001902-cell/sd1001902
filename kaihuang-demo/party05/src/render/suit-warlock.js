/* 术士六件套的图形，画在 khSuSprite 的 128 见方小图里。幽灯偏青绿，沉星偏海蓝，残烛偏紫金。
   lampghost 灯鬼 / vortex 沉渊漩涡 / eclipse 月蚀 / panther 鬼豹 / undertow 潮水 / nightbeast 夜兽 */
const KH_WL_SUIT_ART={lampghost:['lampghost','vortex','eclipse'],abyss:['panther','undertow','nightbeast']};
function khWlSuitArt(id,c,path,line,disk,shine){
  const ink='#120d1b',grad=(x,y,a,b,...v)=>{const g=c.createLinearGradient(x,y,a,b);v.forEach((q,i)=>g.addColorStop(i/(v.length-1),q));return g};
  switch(id){
    case 'lampghost':
      shine('#3fe0a0',58,-4,0);
      path('M-52 34Q-60 8 -40 -8Q-30 -44 0 -48Q28 -48 34 -20Q46 -22 58 -34L54 -20L62 -18L52 -10L58 -2Q44 -2 34 4Q34 20 20 26Q26 38 14 50Q12 34 0 34Q-4 48 -20 54Q-12 38 -24 32Q-34 46 -52 46Q-42 38 -52 34Z',grad(-50,40,40,-40,'#0e5a4600','#1f9a76','#7dffc8','#effff4'),'#0f3f34',2.4);
      path('M-16 -40Q10 -52 26 -34Q12 -40 -6 -34Q-22 -26 -28 -10Q-28 -30 -16 -40Z','#f4fff4',null);
      path('M-4 -24Q8 -28 10 -16Q0 -12 -4 -24ZM18 -22Q28 -28 30 -18Q22 -12 18 -22Z',ink);
      path('M2 -6Q16 -14 30 -6Q30 14 16 16Q2 14 2 -6Z',ink,'#eafff2',1.6);
      for(const x of [6,12,18,24])path('M'+(x-2.4)+' -8L'+x+' -1L'+(x+2.4)+' -8ZM'+(x-1.4)+' 14L'+(x+1)+' 7L'+(x+3)+' 13Z','#f4fff4',null);
      line('M40 -14Q50 -4 48 6',ink,5);line('M40 -14Q50 -4 48 6','#b7c9ba',2.4);
      path('M39 12L43 6H53L57 12L55 30L51 34H45L41 30Z','#17805f','#b7c9ba',2);path('M48 14Q55 22 48 30Q41 22 48 14Z','#effff4','#5cf5b8',2);break;
    case 'vortex':
      disk(0,0,56,'#0b1c3acc','#59b6d2',3);
      for(let i=0;i<3;i++){c.save();c.rotate(i*TAU/3);
        path('M4 2C22 14 44 4 48 -22C56 -2 48 30 18 40C-4 46 -26 34 -26 34C-4 36 26 28 32 10C24 18 10 14 4 2Z','#2f86b8','#0f1a33',2);
        path('M8 6C24 14 42 4 47 -18C50 2 40 22 22 30C34 20 36 12 36 8C28 14 16 14 8 6Z','#bff2ff',null);c.restore()}
      disk(0,0,12,'#050b1c','#9fecff',2.4);
      for(const [x,y,r] of [[-34,-22,5],[24,-38,4],[36,26,3.4],[-18,42,3]])path('M'+x+' '+(y-r*2)+'L'+(x+r*.5)+' '+(y-r*.5)+'L'+(x+r*2)+' '+y+'L'+(x+r*.5)+' '+(y+r*.5)+'L'+x+' '+(y+r*2)+'L'+(x-r*.5)+' '+(y+r*.5)+'L'+(x-r*2)+' '+y+'L'+(x-r*.5)+' '+(y-r*.5)+'Z','#ffffff',null);
      break;
    case 'eclipse':
      shine('#8a3fd0',62);
      for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14);path('M-6 -36L'+(i%2?-3:3)+' '+(i%2?-60:-52)+'L6 -36Z',i%2?'#d9a650':'#a45cae',null);c.restore()}
      disk(0,0,41,'#ffe2a0','#fff6d8',3);disk(2,1,37.5,'#160a22','#5f2c69',2);
      path('M-26 -24A36 36 0 0 0 -20 30A44 44 0 0 1 -26 -24Z','#ffc860',null);
      path('M-8 -20L-2 -8L-10 0L0 10L-6 24M14 -24L10 -10L20 -2M18 12L12 22',null,'#6b3a86',2.6);break;
    case 'panther':
      path('M-60 -14Q-44 -26 -34 -14Q-22 -26 4 -22L14 -34L20 -24L30 -34L34 -20L52 -14L60 -2L48 6L34 4Q30 12 42 18L60 22L58 30L34 28L14 14L-14 14L-26 26L-46 40L-58 38L-44 24L-40 8Q-50 -6 -60 -14Z',grad(-60,0,60,0,'#241a4400','#4a3a8a','#7a62d0','#b9a4ff'),'#d9c8ff',2);
      path('M-30 -8Q-10 -18 10 -14L24 -20L20 -8L34 -6L14 0L-12 4Z','#e6dbff',null);
      for(const [x,y] of [[-26,2],[-14,-4],[-4,6],[6,-6],[-34,10]])disk(x,y,3,'#241a44');
      path('M36 -16L48 -12L38 -8Z','#fff2a0',ink,1.4);path('M46 2L48 11L51 1ZM38 3L39 10L43 3Z','#ffffff',null);
      path('M42 18L58 14L52 20L63 21L54 25L62 31L50 28Z','#ffffff','#7a62d0',1.2);
      line('M-60 0H-40M-62 14H-48M-56 -24H-36','#b9a4ff',2.4);break;
    case 'undertow':
      path('M-60 44Q-34 40 -20 14Q-8 -30 26 -40Q58 -46 58 -16Q58 4 40 4Q28 4 28 -8Q28 -16 36 -16Q30 -26 18 -14Q4 4 18 20Q36 38 60 40Q30 56 -60 44Z',grad(0,-44,0,48,'#bff2ff','#4fa6d8','#1d4f96','#10264a'),'#0f1a33',2.6);
      path('M-44 42Q-18 34 -8 6Q4 -26 30 -34Q48 -38 52 -22Q40 -32 24 -20Q2 0 4 26Q8 40 40 46Q0 50 -44 42Z','#8fe0f6',null);
      line('M-30 44Q-4 34 2 6M58 -16Q54 -36 30 -36Q4 -30 -4 0','#ffffff',3);
      for(const [x,y,r] of [[52,-30,5],[60,-14,3.4],[44,-46,3.6],[26,-48,2.6],[34,-10,3]])disk(x,y,r,'#f4fdff','#4fa6d8',1.4);
      path('M-20 26L-12 20L-14 30ZM18 34L26 28L26 38Z','#f2a695','#ffe3d3',1);break;
    case 'nightbeast':
      // 只露上半身：弯角、宽肩、两只前爪，下面化进夜雾里
      shine('#5a2a8a',63,0,-10);
      path('M-20 -14Q-50 -8 -60 22Q-64 44 -50 60H50Q64 44 60 22Q50 -8 20 -14Z',grad(0,-14,0,60,'#4c2478','#28103ecc','#12082200'),null);
      path('M-20 -14Q-48 -8 -58 20M20 -14Q48 -8 58 20M-34 -2L-44 -12L-46 6L-58 2L-54 20M34 -2L44 -12L46 6L58 2L54 20',null,'#a878e8',2.4);
      for(const k of [-1,1]){c.save();c.scale(k,1);
        path('M12 -34Q20 -62 48 -60Q62 -56 60 -40Q52 -52 40 -48Q28 -44 26 -24Z',grad(12,-60,60,-20,'#f0d9a0','#8a5a34','#2c1448'),ink,2.4);
        path('M42 16Q56 20 58 36L54 48L50 38L48 52L42 40L38 50L34 36Q34 22 42 16Z','#3a1a5c','#a878e8',2);
        path('M54 46L57 58L50 48ZM47 50L48 62L42 50ZM38 48L36 58L33 46Z','#f4e6ff',null);c.restore()}
      path('M0 -46L10 -36L24 -36L28 -18L22 -4L16 10L6 18H-6L-16 10L-22 -4L-28 -18L-24 -36L-10 -36Z',grad(0,-46,0,18,'#6c3a9a','#2c1448','#160828'),'#a878e8',2.4);
      path('M-25 -26L-5 -16Q-12 -6 -25 -26ZM25 -26L5 -16Q12 -6 25 -26Z','#ffc860','#fff6cc',1.8);path('M-15 -19L-11 -15L-14 -13ZM15 -19L11 -15L14 -13Z',ink);
      path('M-5 -8H5L2 -3H-2Z','#8a5ac0',null);path('M-14 0Q0 -5 14 0L12 9L8 4L5 12L0 5L-5 12L-8 4L-12 9Z','#f4e6ff','#160828',1.3);
      line('M-10 -34L0 -26L10 -34M0 -40V-28','#d9a650',2.4);break;
  }
}
