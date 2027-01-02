/* 朱雀、北冥鲲、雷环。所有渐变、羽纹、冰裂都只在首次生成双倍贴图时计算。
   朱雀左右翼、身体和尾羽分开，随读条展开，随飞行收翼，命中后上扬。 */
{
  const grad=(c,x,y,X,Y,...colors)=>{
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  };
  const soft=(c,r,...colors)=>{
    const g=c.createRadialGradient(0,0,0,0,0,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
  };
  const ink='#471421',gold='#ffca62',light='#fff5bd';
  KH_OR_ART.sunFire=[224,224,c=>soft(c,110,'#fff5acfb','#ffac3dbf','#ff621d70','#ff2d092d','#f8190000')];
  KH_OR_ART.iceAir=[152,152,c=>soft(c,74,'#cafffffa','#39dffda9','#2299ff42','#3366ff00')];
  KH_OR_ART.thunderAir=[166,166,c=>soft(c,82,'#f5f3fffa','#b372ffce','#632cff56','#3610ff00')];
  // 焰羽外缘有三处缺口，金色羽轴在暗红底上转为亮黄
  const plume=(c,P,x,y,r,s,w,hot=0)=>{
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,w);
    P('M0 0C17 -13 42 -22 70 -15L62 -12Q84 -9 100 -23Q94 -7 74 -3L82 -2Q66 5 51 3L57 6Q28 10 0 0Z',
      grad(c,0,1,90,-10,hot?'#c02410':'#6d1024',hot?'#ff9422':'#d52c18',hot?'#ffec6a':'#f96116','#ffac20'),ink,2.3);
    P('M2 0Q37 -17 63 -12L56 -10Q81 -6 98 -21Q86 -5 60 -6Q34 -7 2 0Z',hot?'#fff7b9':'#ffca40');
    P('M8 -1Q41 -5 65 -3L34 0L46 2Q29 3 8 -1Z',hot?'#f26013':'#a71d14');
    P('M7 -1Q44 -9 62 -8Q90 -7 98 -22',null,hot?'#fffce0':'#ffe286',1.5);
    c.restore()
  };
  // 单侧翼根在 (0,0)，外轮廓像翻卷的火焰。近肩的飞羽短，翼尖留白。
  KH_OR_ART.cinnWing=[182,168,(c,P)=>{
    c.translate(-87,31);
    P('M3 -2C25 -24 56 -42 83 -41C115 -46 134 -77 145 -102C148 -78 137 -53 128 -47L164 -62Q139 -16 109 -9L118 -6Q79 25 31 23Q12 20 3 -2','#8b1020',ink,3);
    for(const [x,y,r,s,w] of [[64,-29,-.63,.99,.87],[65,-27,-.33,1.05,1],[61,-21,-.09,1.03,1],
      [56,-15,.13,.97,.96],[48,-8,.31,.91,.96],[39,-5,.47,.82,.9],[27,-2,.64,.73,.82],[18,1,.83,.59,.76]]){
      plume(c,P,x,y,r,s,w)
    }
    for(let i=0;i<6;i++)plume(c,P,58-9*i,-31+5*i,-.42+.237*i,.72-.036*i,.75,1);
    P('M0 0Q19 -32 50 -39Q70 -43 79 -56Q81 -44 69 -35Q84 -40 92 -47Q86 -32 66 -27Q55 -20 37 -21L46 -15Q27 -15 14 3L7 9Z',grad(c,0,0,66,-44,'#a91719','#fb591b','#ffb32d','#fff3a3'),ink,2);
    P('M3 -2Q17 -23 42 -32Q67 -39 76 -50Q66 -33 49 -31Q19 -25 3 -2Z',light);
    P('M7 1Q24 -19 40 -20Q65 -22 66 -32Q64 -37 57 -34C54 -29 58 -29 59 -31M19 -7Q44 -17 51 -12',null,'#ffea96',2.6);
    P('M31 -23L45 -30L37 -20L24 -14Z','#9c1418','#ffdb63',1.2);
    P('M29 -20L40 -26L34 -20L28 -18Z','#fffad2')
  }];
  // 鸟冠、长颈与金喙。头部独立，让飞翼转动时眼睛保持清楚
  KH_OR_ART.phoenix=[110,150,(c,P)=>{
    c.translate(0,19);
    P('M-2 -43C-16 -68 -34 -56 -48 -78C-31 -68 -19 -79 -4 -60Q-10 -75 -29 -88Q-5 -85 8 -62L15 -78L12 -40Z','#df3d14',ink,2.8);
    P('M-43 -75Q-6 -65 2 -50Q1 -68 -21 -84Q0 -76 6 -56L10 -61L7 -48','#ffce3d');
    P('M-9 -28C-16 -41 -8 -58 5 -58Q18 -60 22 -47L38 -42L21 -38C6 -37 14 -17 15 -4Q18 19 0 47Q-14 27 -17 8Q-21 -4 -9 -28Z',grad(c,0,-52,8,43,'#ff8a17','#cc2615','#ff9818','#fc5617','#8a1221'),ink,3);
    P('M-9 -8C-6 -26 -17 -43 3 -52C-5 -39 0 -31 2 -21L4 -27Q14 -5 5 17Q3 0 -5 -10L-9 -8',gold);
    P('M19 -48Q32 -49 38 -41L36 -38Q32 -43 20 -39L15 -41Z',light,ink,2);
    P('M0 -49L18 -48Q11 -36 0 -49Z',ink);P('M5 -47L15 -46L10 -44Z','#ffffe6');
    P('M-16 -11L0 -1L15 -12L8 9L0 38L-10 9Z','#f7911e','#9e1812',1.6);
    P('M-13 -7L0 2L13 -7L1 24Z',light);P('M0 6L5 10L0 19L-5 10Z','#ff9823')
  }];
  KH_OR_ART.fireTail=[148,138,(c,P)=>{
    c.translate(0,-60);
    for(const s of [1,-1]){
      c.save();c.scale(s,1);
      P('M0 0C11 36 77 42 57 90Q56 62 30 63C-6 55 -4 32 0 0Z',grad(c,0,0,60,76,'#ffdb45','#dc3115','#ff8d11'),ink,2.3);
      P('M2 5C7 49 56 33 58 79Q53 56 30 54Q1 49 2 5Z',light);
      P('M6 17Q7 49 29 65Q52 83 29 115Q34 90 18 82Q-2 68 6 17Z','#fe4d16',ink,2.2);
      P('M3 39Q10 65 27 76Q39 87 32 102Q35 85 22 80Q6 70 3 39Z',gold);c.restore()
    }
    P('M1 0C26 44 -10 87 0 125C-26 79 -5 65 -14 30Z','#e92f10',ink,2);
    P('M2 5Q13 26 -3 76L-6 110Q-16 73 2 5Z',gold);
    P('M-7 45L1 63L-9 87L-15 66Z','#760f22',light,2);
    P('M-7 54L-4 64L-9 76L-12 65Z',gold)
  }];
  KH_OR_ART.dive=[206,106,(c,P)=>{
    // 前胸贴住弹道，尾部留三条不同长度的长焰
    c.translate(18,4);
    P('M18 -10Q-8 -26 -58 -37Q-35 -19 -18 -16Q-46 -26 -91 -18Q-47 -10 -22 -3Q-68 -5 -116 25Q-39 11 -16 14Q-35 30 -64 42Q-30 41 17 16Z',grad(c,-104,2,12,4,'#ff392000','#f62315ba','#ff6011','#ffca42'));
    P('M-107 22Q-50 8 -7 10L-58 39Q-16 24 34 9L12 -6C-11 -21 -64 -21 -79 -17L-15 -5Z',gold);
    P('M42 -9Q4 -22 -44 -5Q-14 -4 -9 5L-32 14Q2 20 40 7Z','#ed4215',ink,2.5);
    P('M37 -4Q16 4 -21 9Q1 19 37 3Z',light);
    P('M22 -8C36 -30 48 -19 57 -17L72 -5L59 2Q35 16 12 4L26 0L5 -2Z','#f3620c',ink,2.6);
    P('M41 -14Q15 -17 9 -38Q32 -21 47 -24L57 -16Z','#ffab0f',ink,1.7);
    P('M44 -10L57 -12L51 -6Z',ink);P('M49 -10L55 -11L52 -9Z',light);
    P('M59 -14Q77 -12 81 -4L59 -2Z',light,ink,1.8)
  }];
  KH_OR_ART.ember=[50,28,(c,P)=>plume(c,P,-22,6,0,.43,.59,1)];
  KH_OR_ART.solarSeal=[186,186,(c,P)=>{
    for(const side of [1,-1]){
      c.save();c.scale(side,1);
      P('M0 -81A81 81 0 0 1 0 81M5 -75A75 75 0 0 1 5 75M34 -56A65 65 0 0 1 58 -31M65 0A65 65 0 0 1 0 65',null,'#ffa438',2.1);
      for(let j=0;j<6;j++){
        c.rotate(Math.PI/6);
        P('M-8 -77L0 -90L8 -77L0 -68Z','#992515',gold,1.4);
        P('M-3 -79L0 -86L3 -79L0 -74Z',light)
      }c.restore()
    }
  }];
  // 爆心为透空环，便于辨认首领轮廓
  KH_OR_ART.blast=[252,252,(c,P)=>{
    for(let i=0;i<10;i++){
      c.rotate(TAU/10);
      const k=.85+.14*Math.cos(i*4);c.save();c.scale(k,k);
      P('M-38 50Q-4 60 15 92L9 73Q34 98 56 99Q40 85 32 62L32 79Q20 46 8 37Z',grad(c,0,40,30,99,'#fff3ad','#ffa118','#f33e0e','#bd152074'));
      P('M-12 48Q-2 51 11 67L10 55Q22 58 30 71Q18 51 4 45Z',light);
      c.restore()
    }
  }];
  // 冰枪沿刃刻出北斗折线，后端飞溅的分叉留出空隙
  KH_OR_ART.ice=[286,112,(c,P)=>{
    c.translate(134,0);
    for(const side of [-1,1]){
      c.save();c.scale(1,side);
      P('M-94 9L-178 36L-147 18L-206 44L-182 23L-266 51L-223 22L-270 14L-203 9Z',grad(c,0,9,0,42,'#153272','#26c4fc','#b6ffff'),'#134b82',2.4);
      P('M-139 17L-262 49L-223 22L-229 30L-190 17L-191 22Z','#d0faff');
      P('M-145 15L-229 30L-209 18L-239 15L-198 13Z','#008ede');
      c.restore()
    }
    P('M0 0L-161 -29L-192 -24L-237 0L-187 27L-161 29Z',grad(c,0,-28,0,28,'#f2ffff','#51c5ff','#2755cf','#0574ce','#9afffc'),'#0c3464',3);
    P('M-3 0L-161 -29L-137 -10L-188 -17L-166 -4Z','#bbffff');
    P('M-9 1L-162 19L-191 27L-164 28Z','#5bf9ff');
    P('M-4 0L-154 -6L-201 0L-153 4Z','#faffff');
    P('M-153 -9L-159 -24L-85 -10L-142 -15Z','#2386e8');
    P('M-48 4L-101 14L-145 14L-82 5Z','#0c3fa7');
    P('M-230 0L-193 -19L-138 -1L-193 20Z','#1356ad','#a8f8ff',2);
    P('M-213 -1L-187 -10L-160 0L-189 10Z','#3cdeff','#e2ffff',1.6);
    P('M-199 0L-188 -8L-178 0L-188 9Z','#fffef3');
    P('M-139 -19L-112 -7L-87 -9L-75 0L-48 6L-24 4M-156 16L-139 7L-127 17L-117 9L-95 5M-160 -29L-3 0L-163 29',null,'#e3ffff',1.4)
  }];
  KH_OR_ART.frostGem=[32,56,(c,P)=>{
    P('M0 -25L12 -5L0 24L-12 -5Z',grad(c,-12,0,10,0,'#40b6ff','#d5ffff','#008ce4'),'#003369',2.2);
    P('M0 -23L-11 -6L0 -2L11 -6Z','#deffff');
    P('M0 -2L11 -6L0 22Z','#0072cb');P('M-7 -4L0 1L7 -4L0 10Z','#faffff')
  }];
  KH_OR_ART.kun=[144,86,(c,P)=>{
    const edge='#0d3157';
    P('M-27 -6Q-40 -17 -65 -15L-56 -6L-64 12Q-44 8 -27 2Z','#247bc5',edge,2);
    P('M-49 0L-61 -12L-46 -9L-29 0L-61 9Z','#89fcff');
    P('M16 -8Q-4 -31 -28 -30L-18 -2Z','#39b3d5',edge,2);
    P('M57 -4C52 -21 24 -27 2 -17L-18 -7L-42 -9L-38 4Q-15 6 -8 13C23 32 65 19 57 -4Z',grad(c,0,-23,0,20,'#50e4ff','#1376b3','#10448d','#52ccf2'),edge,2.6);
    P('M-25 3C4 3 27 20 57 6Q43 29 9 16Z','#b2f5fa');
    P('M53 7Q40 10 35 18M43 9L34 11L21 18M26 10L11 15',null,'#46bad9',1.2);
    P('M-13 -8Q-1 -16 27 -18L45 -13L23 -14Q4 -12 -13 -8Z','#b3ffff');
    P('M3 -3C-1 12 -15 22 -32 19Q-12 30 7 20L3 26Q22 19 22 6',grad(c,0,0,0,25,'#1e5da5','#50edff'),edge,1.7);
    P('M-7 20Q12 16 16 6M-9 -6L2 -9L7 -4L18 -8L30 -4M30 -4Q50 -30 66 -19M29 -4Q47 -42 58 -31',null,'#f9d077',1.8);
    P('M32 -3L47 -5Q41 6 32 -3Z','#041532','#f9edba',1.5);
    P('M38 -3L43 -3L40 0Z','#fff9db')
  }];
  KH_OR_ART.iceCrack=[650,92,(c,P)=>{
    for(let i=0;i<10;i++){
      c.save();c.translate(-292+64*i,0);c.scale(1,i%2?1:-1);
      P('M-32 42L-14 8L21 -8L-1 12L-7 33L24 41ZM25 -43L7 -17L19 -23L30 -42Z',i%3?'#7acaff61':'#55caf38c');
      P('M-18 43L-14 8L20 -8L29 -32L22 -43M-14 10L-28 4M0 3L5 18L24 26M13 -4L9 -13L-3 -19L-5 -31',null,'#beffffc0',1.5);
      P('M-29 41L-11 41L-16 19ZM12 -40L29 -40L24 -26Z','#c2fcff99');c.restore()
    }
  }];
  // 两圈雷纹朝相反方向转，露出白紫色的球核
  KH_OR_ART.orb=[124,124,(c,P)=>{
    soft(c,60,'#ffffff','#e2cbff','#7524ea','#461993b3','#321a7b00');
    for(let i=0;i<5;i++){
      c.rotate(TAU/5);
      P('M-2 -37Q21 -40 32 -20L25 -23L22 -15L13 -18L19 -30L5 -24L11 -33L-8 -31Z','#9352ef','#291051',2.5);
      P('M-12 -18L-3 -33L18 -33L10 -29L26 -24L11 -25L14 -16L3 -27Z','#ebdcff');
      P('M-2 -35L-14 -48L-9 -46L-12 -59L0 -43L-7 -46Z','#d39aff')
    }
    P('M-9 -8L4 -13L14 -1L6 12L-8 10L-14 0Z','#fff9fb','#ded0ff',2)
  }];
  KH_OR_ART.stormRing=[136,136,(c,P)=>{
    for(let i=0;i<3;i++){
      c.rotate(TAU/3);
      P('M-21 -39L2 -53L-1 -44L39 -34L26 -33L51 -10L44 -13L53 -2L42 -8L47 3L28 -20L35 -20L13 -37L21 -37L-6 -40L-3 -46Z','#f9faff','#ac76f8',1.4);
      P('M23 -39L30 -54L27 -49L43 -48L31 -44L35 -44L37 -39Z','#ffe099')
    }
  }];
  // 路上顶起来的冰棱，底边在贴图下沿
  KH_OR_ART.thorn=[64,72,(c,P)=>{
    const ink='#14263c';
    c.translate(0,34);
    P('M-26 0L-24 -20L-14 -34L-10 0Z','#3d6787',ink,2.6);P('M-24 -20L-14 -34L-15 -6Z','#b7dcea');
    P('M8 0L15 -28L24 -40L26 0Z','#33597a',ink,2.6);P('M8 0L15 -28L24 -40L17 -4Z','#9ccbe0');
    P('M-14 0L-9 -46L3 -66L13 -38L14 0Z','#3f7097',ink,3);P('M-9 -46L3 -66L1 -8L-12 -2Z','#d9f1f8');P('M3 -66L13 -38L12 -2L1 -8Z','#5f97ba');
    P('M-30 1Q0 -9 30 1Q0 7 -30 1Z','#8dbfd6',ink,1.8)
  }];
  KH_OR_ART.chip=[34,16,(c,P)=>{P('M-15 1L-7 -6L15 0L-6 6Z','#45759a','#14263c',1.8);P('M-15 1L-7 -6L15 0L-5 -1Z','#d3ecf4')}];
  KH_OR_ART.star=[64,64,(c,P)=>{const d='M0 -30Q3 -4 26 0Q3 4 0 30Q-3 4 -26 0Q-3 -4 0 -30Z';P(d,'rgba(255,255,255,.34)');c.scale(.84,.84);P(d,'rgba(255,255,255,.5)');c.scale(.74,.74);P(d,'#ffffff')}];
}
// 单翼按翼根转动，振翅时末端行程长、肩部位置固定
function khOrFireWing(c,x,y,z,d,angle,depth,alpha){
  const wing=khOrArt('cinnWing');
  c.save();c.translate(x,y);c.scale(d*z,z);c.rotate(angle);c.scale(1,depth);
  c.globalAlpha*=alpha;c.drawImage(wing,-4,-115,182,168);c.restore()
}
function khOrPhoenix(c,x,y,z,dir,alpha,flap,t,low){
  if(!(alpha>.01))return;
  if(!low)khOrStamp(c,'sunFire',x,y,z,alpha*.94);
  khOrStamp(c,'fireTail',x,y+58*z,z,alpha,Math.sin(t*10)*.14,dir);
  for(const d of [-1,1])khOrFireWing(c,x+d*4*z,y+8*z,z,d,flap,.93+.1*Math.cos(14*t),alpha);
  khOrStamp(c,'phoenix',x,y,z,alpha,0,dir);
}
// 只读玩家实际进度。凤羽过期、读条中断或换系时不再画蓄力。冰晶表示未消耗的玄霜层数。
function khOrMageCharge(c,g,z,low){
  const p=g.player,s=p?.khOr;
  if(!s||s.key!==p.flags?.khOrange||!p.alive||p.swal)return;
  const fire=s.key==='mage0',ice=s.key==='mage1';
  if(!fire&&!ice)return;
  const cast=p.cast&&s.big===p.cast&&p.cast.dur>0&&p.cast.id===(fire?'m_pyro':'m_bolt')?p.cast:null;
  const n=ice?Math.min(5,khReady(g,'m_ice')?.stacks||0):0,ready=fire&&s.until>g.t;
  if(!cast&&!ready&&!n)return;
  const [x,y]=khOrSelf(g,{t:p.id}),t=g.t,u=cast?khOr01(cast.t/cast.dur):0;
  if(fire&&!cast){
    // 触发瞬间展翼，之后只留两枚小羽，避免凤羽保留的十几秒里一直挡人
    const dt=KH_MG.keep[s.tier-1]-(s.until-g.t),v=dt>=0&&dt<.64?Math.sin(dt/.64*Math.PI):0;
    for(const d of [-1,1])khOrFireWing(c,x+d*10*z,y-36*z,z*(.15+.22*v),d,-.54+v*.41,.86,.62+.27*v);
    return
  }
  const dir=Math.cos(p.face)<0?-1:1;
  if(cast){
    const f=khOrOut(u),rise=f*(1-u*.3),h=y-(46+18*rise)*z;
    if(!low){
      khOrStamp(c,fire?'sunFire':'iceAir',x,h,z*(.25+u*.73),.58+.37*u);
      if(fire){
        c.save();c.translate(x,y-3*z);c.scale(1,KY);
        khOrStamp(c,'solarSeal',0,0,z*(.49+.16*f),.44+.32*f,-t*.55);c.restore()
      }
      // 吸入的火星/碎晶从四周汇到手边
      for(let i=0;i<9;i++){
        const k=(i*.618+u*2.65)%1,a=i*2.4+1.2*k,r=18+69*(1-k);
        khOrStamp(c,fire?'ember':'chip',x+Math.cos(a)*r*z,h+Math.sin(a)*r*.69*z,z*(.46-.2*k),Math.sin(k*Math.PI),a+3.13)
      }
    }
    if(fire){
      const appear=khOr01((u-.08)*2.4),fold=khOr01((u-.88)*8);
      const size=z*(.18+.39*appear)*(1-.48*fold);
      khOrPhoenix(c,x,h-18*rise*z,size,dir,(low?.57:.84)*appear,-.56+.73*appear-.43*fold+.09*Math.sin(10*u),t,low)
    }else{
      // 裂冰汇成一根长晶，只在巨型冰刺真正起读时出现
      for(let i=0;i<(low?3:5);i++){
        const d=i===0?0:(i%2?1:-1)*Math.ceil(i/2);
        khOrStamp(c,'frostGem',x+d*(20-12*u)*z,h-(21-Math.abs(d)*9)*z,z*(.48+.63*u-.12*Math.abs(d)),.38+.48*u,d*(.4-.35*u))
      }
    }
    if(u>.76)khOrGlint(c,x+dir*19*z,y-42*z,z*1.42,(u-.76)/.24,.42)
  }
  // 交错摆放，按层数点亮，基础自动也读取同一个玄霜状态
  for(let i=0;i<n;i++){
    const a=(i-(n-1)/2)*.55,b=x+Math.sin(a)*39*z,Y=y-(37+Math.cos(a)*35+2*Math.sin(i*2+t*3))*z;
    khOrStamp(c,'frostGem',b,Y,z*.4,cast?.52:.98,a);
    if(!low)khOrStamp(c,'star',b-2*z,Y-4*z,z*.2,.6+.35*Math.sin(i+t*5))
  }
}
// 用真实弹道给定的坐标和朝向，避免额外预演或二次命中
function khOrMageFlight(c,g,x,y,ang,z,low){
  const t=g.t,s=z*(low?.68:.81),wave=Math.sin(22*t);
  c.save();c.translate(x,y);c.rotate(ang);c.scale(s,Math.cos(ang)<0?-s:s);c.translate(-47,0);
  if(!low){
    khOrStamp(c,'sunFire',0,0,.79,.87,0,1.35,.7);
    for(let i=-1;i<=1;i++){
      const k=t*20+i,h=i*13;
      khOrStamp(c,'ember',-91+9*Math.cos(k),h+6*Math.sin(k),1.45,.83,.18*i,2.3+i*.39,.85);
      khOrStamp(c,'star',-141+13*Math.sin(k),h*1.63+7*Math.cos(k),.35,.8,k)
    }
  }
  khOrFireWing(c,29,2,.49,-1,-.2+.18*wave,-.58-.14*wave,.9);
  khOrStamp(c,'dive',0,0,1);
  khOrFireWing(c,24,-6,.63,-1,-.58+.21*wave,.73-.24*wave,1);
  c.restore()
}
KH_OR_DRAW.phoenix=[1.02,(c,g,q,Z,t,low,glow)=>{
  const [x,y0]=W2S(q.x,q.y),h=khOrHigh(g,q),dir=q.x>=q.px?1:-1,y=y0-h*Z;
  const lite=low||q.under,hit=khOrOut(t/.32),f=khOr01(t/.93),open=khOrOut(t/.235);
  khOrBeat(q,t,lite?1.6:4,lite?6:15,'fire',220,112,h);
  const ground=khOrOut(t/.54);
  khOrRing(c,x,y0,(17+117*ground)*Z,(6-4*ground)*Z,'#ffbe58',.81*(1-ground));
  if(t<.52){
    const a=khOr01((.52-t)*3.1);
    khOrStamp(c,'sunFire',x,y,Z*(.49+.71*hit),a*.93);
    khOrStamp(c,'blast',x,y,Z*(.39+.88*hit),a,-.38+.6*hit);
    khOrGlint(c,x,y,Z*3.2,t/.19,.42);glow(x,y,116*Z,'fire',.68*a)
  }
  // 先短促爆开，再向外展翅。约四分之一秒到达最大翼展，随后收尾羽、往上消散。
  const a=khOr01(t*24)*khOr01((.84-t)*2.35),v=khOr01((t-.24)/.53);
  const S=Z*(.25+.53*open-.14*v),Y=Math.max(y-(5+27*open+26*v*v)*Z,Math.min(y,96*S+12));
  if(!lite)khOrStamp(c,'solarSeal',x,Y,S*1.16,.65*a,t*.77);
  khOrPhoenix(c,x,Y,S,dir,a,-.81+.96*open-.46*v+.12*Math.sin(t*12),t,lite);
  for(let i=0,n=lite?4:12;i<n;i++){
    const angle=i*2.4+.42,d=(24+139*khOrOut(f))*(.74+.26*Math.sin(i*5));
    const X=x+Math.cos(angle)*d*Z,H=y+(Math.sin(angle)*d*.69+120*f*f-89*f)*Z;
    khOrStamp(c,'ember',X,H,Z*(.83-.33*f),khOr01((.94-t)*2.6),angle+t*(i%2?2.6:-3.5))
  }
}];
// 射线从施法位置出发，朝原方向一直到 640 码。画面里先把纵深压扁，再转角度
function khOrRay(q,Z,len=640,lift=36){
  const fx=q.fx??q.px,fy=q.fy??q.py,[x,y]=W2S(fx,fy),dx=q.x-fx,dy=(q.y-fy)*KY,d=Math.hypot(dx,dy);
  const flat=Math.hypot(dx,q.y-fy),face=q.face||0;
  const cos=flat>1?dx/flat:Math.cos(face),sin=flat>1?dy/flat:Math.sin(face)*KY;
  const rad=Math.atan2(sin,cos);
  return {x,y:y-lift*Z,rad,cos:Math.cos(rad),sin:Math.sin(rad),ux:cos,uy:sin/KY,d:d*Z,end:len*Math.hypot(cos,sin)*Z}
}
KH_OR_DRAW.spike=[.9,(c,g,q,Z,t,low,glow)=>{
  const r=khOrRay(q,Z),fly=640/q.speed,k=khOr01(t/fly),tip=k*r.end,L=268*Z;
  const grow=Math.max(.12,Math.min(1,(tip-36*Z)/L));
  const at=(d,h=0)=>[r.x+r.cos*d,r.y+r.sin*d+h];
  // 冰凌过去，地上接连顶起冰棱，随后碎开
  const n=low?4:8;
  for(let i=0;i<n;i++){
    const d=r.end*(i+.75)/n,born=fly*d/r.end+.02,v=t-born;if(v<0)continue;
    const side=i%2?1:-1,[X,Y]=at(d,36*Z+side*(9+i%3*4)*Z),up=khOrOut(v/.13),gone=khOr01((v-.36-.02*i)/.16);
    if(gone<1)khOrStamp(c,'thorn',X,Y-25*Z*up*(1-gone*.4),Z*(.6+.14*(i%3)),.78*(1-gone),0,side,up*(1-gone*.4));
    if(gone>0&&gone<1||v<.2&&!low)for(let j=0;j<(low?1:3);j++){
      const w=gone>0?gone:v/.2,a=j*2.1+i;
      khOrStamp(c,'chip',X+Math.cos(a)*(10+30*w)*Z,Y-(20+34*Math.sin(w*2.4))*Z+Math.sin(a)*12*w*Z,Z*.8,1-w*.8,a+w*3)
    }
  }
  if(t<fly+.1){
    const a=khOr01(t*30)*khOr01((fly+.1-t)*12),[X,Y]=at(tip-L*.5*grow);
    // 身后拖白线
    c.save();c.lineCap='round';
    for(let i=0;i<(low?2:4);i++){
      const h=[-15,13,-4,24][i]*Z,b=Math.max(0,tip-L-(120+40*i)*Z*k),e=Math.max(b,tip-L*.8);
      c.strokeStyle='rgba(214,240,250,'+a*(.75-.13*i)+')';c.lineWidth=(3-i*.5)*Z;
      c.beginPath();c.moveTo(r.x+r.cos*b-r.sin*h,r.y+r.sin*b+r.cos*h);c.lineTo(r.x+r.cos*e-r.sin*h,r.y+r.sin*e+r.cos*h);c.stroke()
    }
    c.restore();
    if(!low)khOrStamp(c,'iceAir',X,Y,Z,.67*a,r.rad,2.12*grow,.79);
    khOrStamp(c,'ice',X,Y,Z,a,r.rad,grow,.48+.52*grow);
    if(!low){
      khOrStamp(c,'star',...at(tip-187*Z*grow),Z*.79,a,t*3);
      khOrStamp(c,'star',...at(tip-18*Z*grow),Z*.58,a*.8,t*-4)
    }
    glow(...at(tip-L*.4),95*Z,'ice',.5*a)
  }
  // 扎穿目标那一下
  const v=t-fly*r.d/r.end;
  if(v>=0&&v<.34&&r.d>20*Z){
    const w=khOrOut(v/.34),[X,Y]=at(r.d);
    khOrBeat(q,v,low?1.6:3.5,low?5:13,'ice',190,70);khOrGlint(c,X,Y,Z*3.4,v/.34,.5);glow(X,Y,120*Z,'ice',.8*(1-w));
    for(let i=0;i<(low?3:9);i++){const b=i*2.4;khOrStamp(c,'chip',X+Math.cos(b)*(16+62*w)*Z,Y+Math.sin(b)*(12+44*w)*Z,Z*1.1,1.1-w,b+w)}
  }
}];
// 凝霜：冰面到时间，沿着整条路一路炸开
KH_OR_DRAW.shatter=[.86,(c,g,q,Z,t,low,glow)=>{
  const r=khOrRay(q,Z,640,0),n=low?5:9,at=(d,h=0)=>[r.x+r.cos*d-r.sin*h,r.y+r.sin*d+r.cos*h];
  khOrBeat(q,t-.04,low?1.4:3.5,low?4:12,'ice',200,90,20);
  const flash=khOr01(t*22)*khOr01((.3-t)*6);
  if(flash>0){
    c.save();c.translate(...at(r.end/2));c.rotate(r.rad);c.globalAlpha*=.62*flash;c.fillStyle='#dff7ff';
    c.beginPath();c.ellipse(0,0,r.end/2,24*Z,0,0,TAU);c.fill();c.restore();
    if(!low)for(let i=0;i<4;i++)khOrStamp(c,'iceAir',...at(r.end*(i+.5)/4,-22*Z),Z*1.25,.8*flash,0,1,.7);
  }
  for(let i=0;i<n;i++){
    const v=t-.028*i;if(v<0)continue;
    const d=r.end*(i+.6)/n,side=i%2?1:-1,[X,Y]=at(d,side*(6+i%3*5)*Z),up=khOrOut(v/.1),gone=khOr01((v-.2)/.22);
    if(gone<1)khOrStamp(c,'thorn',X,Y-34*Z*up,Z*(.95+.2*(i%3)),.95*(1-gone),0,side,up*(1-gone*.5));
    if(v>.06)for(let j=0;j<(low?1:3);j++){
      const w=khOr01((v-.06)/.5),a=j*2.1+i*1.3;if(w>=1)break;
      khOrStamp(c,'chip',X+Math.cos(a)*(8+58*w)*Z,Y-(18+96*w-120*w*w)*Z+Math.sin(a)*14*w*Z,Z*1.15,1-w*w,a+w*5)
    }
    if(!low&&i%2===0)khOrGlint(c,X,Y-40*Z,Z*1.5,v/.3,i)
  }
  for(let i=0;i<3;i++)glow(...at(r.end*(i+.5)/3),110*Z,'ice',.7*khOr01((.4-t)*4))
}];
// 小鲲衔着一根细冰凌，沿原来的路再游一遍
KH_OR_DRAW.echo=[.14,(c,g,q,Z,t,low)=>{
  const r=khOrRay(q,Z),fly=640/q.speed,k=khOr01(t/fly),a=khOr01(t*24)*khOr01((fly+.11-t)*10);
  const d=k*r.end,at=(s,h=0)=>[r.x+r.cos*s-r.sin*h,r.y+r.sin*s+r.cos*h],flip=r.cos<0?-1:1;
  const hop=u=>-Math.sin(u*Math.PI*2.5)*11*Z*flip;
  if(!low)for(let i=1;i<7;i++){
    const u=k-i*.03;if(u<0)continue;
    const [X,Y]=at(u*r.end-48*Z,hop(u)+(i%2?10:-8)*Z);
    khOrStamp(c,'chip',X,Y,Z*(.85-.09*i),a*(.95-.13*i),r.rad+i)
  }
  // 鲲落在冰凌之后，补刺尖端的位移和伤害进度相同
  const size=Z*.71,[x,y]=at(d-86*Z,hop(k)),turn=r.rad-Math.cos(k*Math.PI*2.5)*.19*flip;
  if(!low)khOrStamp(c,'iceAir',x,y,Z*.89,a*.69,r.rad,1.38,.62);
  khOrStamp(c,'ice',...at(d-43*Z),Z*.32,a,r.rad,1,.73);
  khOrStamp(c,'kun',x,y,size,a,turn,1,flip)
}];
// 一道折线电光，外紫内白。seed 每隔几帧换一次，看着在跳
function khOrBolt(c,x,y,X,Y,seed,w,a=1){
  const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)||1,n=Math.max(5,Math.min(18,Math.ceil(L/(5*w)))),p=[];
  for(let i=0;i<=n;i++){
    const q=i/n,u=i&&i<n?q+.31*Math.sin(seed*8.3+i*5.6)/n:q;
    const j=(Math.sin(seed*8.7+i*4.39)+Math.cos(i*12+seed)*.77)*Math.sin(q*Math.PI)*Math.min(8*w,L*.13);
    p.push([x+dx*u-dy/L*j,y+dy*u+dx/L*j])
  }
  c.save();c.globalAlpha*=a;c.lineJoin='miter';
  c.beginPath();c.moveTo(...p[0]);for(const v of p)c.lineTo(...v);
  for(const [col,k] of [['#6b4df062',6],['#ae78ff',2.45],['#fff9ff',.97]]){
    c.strokeStyle=col;c.lineWidth=k*w;c.stroke()
  }
  if(n>8){
    c.beginPath();
    for(let i=3;i<n-2;i+=5){
      const [x0,y0]=p[i],side=i%2?1:-1;
      c.moveTo(x0,y0);c.lineTo(x0+5*w,y0+6*w*side);c.lineTo(x0+2*w,y0+8*w*side);c.lineTo(x0+8*w,y0+13*w*side)
    }
    c.lineWidth=.77*w;c.strokeStyle='#dbbaff';c.stroke()
  }
  c.restore()
}
// 雷球直线飞过，擦到近处的敌人就跳一道电
KH_OR_DRAW.orb=[.16,(c,g,q,Z,t,low,glow)=>{
  const r=khOrRay(q,Z),fly=640/q.speed,k=khOr01(t/fly),d=k*r.end,a=khOr01(t*18)*khOr01((fly+.14-t)*7),beat=Math.floor(t*22);
  const at=d=>[r.x+r.cos*d,r.y+r.sin*d],[X,Y]=at(d),S=Z*(.62+.34*khOr01(t*7));
  if(!low)khOrStamp(c,'thunderAir',X,Y,S,.88*a);
  for(let i=1;i<=(low?1:3);i++){
    const bend=Math.sin(t*23-i*.68)*i*5*Z,[u,v]=at(Math.max(0,d-i*28*Z));
    khOrStamp(c,'stormRing',u-r.sin*bend,v+r.cos*bend,S*(1-.2*i),a*(.54-.09*i),-t*9+i)
  }
  khOrBolt(c,...at(Math.max(0,d-(low?90:170)*Z)),X,Y,beat,2.1*Z,a*.85);
  // 脚下一道影子，看得出它贴着地走
  c.fillStyle='rgba(20,10,36,'+.34*a+')';c.beginPath();c.ellipse(X,Y+36*Z,27*Z,27*Z*KY,0,0,TAU);c.fill();
  khOrStamp(c,'orb',X,Y,S,a,t*7);
  khOrStamp(c,'stormRing',X,Y,S*(.98+.07*Math.cos(t*33)),a,-t*6);
  if(!low)khOrStamp(c,'star',X,Y,S*1.18,a,t*4);
  const near=[];
  for(const e of g.units){
    if(!khOrFoe(e)||!e.combat)continue;
    const [ex,ey]=W2S(e.x,e.y),h=Math.min(60,utop(e)*.45)*Z,l=Math.hypot(ex-X,ey-h-Y);
    const ax=e.x-q.fx,ay=e.y-q.fy,along=ax*r.ux+ay*r.uy,across=Math.abs(ax*r.uy-ay*r.ux);
    if(along>0&&along<=640&&across<e.r+34&&Math.abs(along-640*k)<=52)near.push([l,ex,ey-h])
  }
  near.sort((m,n)=>m[0]-n[0]);
  for(const [,ex,ey] of near.slice(0,low?1:3)){khOrBolt(c,X,Y,ex,ey,beat+ex,1.7*Z,a);if(!low)khOrStamp(c,'star',ex,ey,Z*(.55+.25*Math.sin(t*50)),a,beat)}
  glow(X,Y,96*Z,'violet',.48*a)
}];
