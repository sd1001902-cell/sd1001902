// 以手势峰值对齐放弦、命中、施法三个时间点。只移动画笔，不改变脚下判定或镜头。
const flourishes={
  guard:['w_bash','w_charge','w_wall','w_mount','w_reflect','w_taunt','pl_taunt','pl_shield','pl_ward'],
  ground:['w_quake','w_army','pl_ground'],
  veil:['r_step','r_evade','m_blink','r_phantom'],
  aim:['h_aim','h_pierce'],rain:['h_rain','h_locust','h_bomb'],
  device:['h_roll','h_trap','h_horn','h_bite','r_oil','r_cloud','w_shout','w_rage','pl_bless','m_wit'],
  frost:['m_ice','m_freeze','m_ring','m_frostbolt','m_abyss'],
  ember:['m_bolt','m_pyro','m_firering','m_meteor','m_phoenix'],
  storm:['m_chain','m_storm','m_counter'],
  mend:['p_mend','p_ward','p_prayer','p_bloom','p_hot','p_pray','p_purify','p_bell','pl_light','pl_dawn','pl_corona'],
  cross:['r_exec','r_stab','r_flurry'],venom:['r_poison','r_kick'],
  radiant:['p_smite','pl_strike','pl_hammer','pl_judge','pl_ray'],
  curse:['wl_rot','wl_pain','wl_soul','wl_drain','wl_plague','wl_hush','wl_frenzy'],
  beast:['wl_order','wl_zheng','wl_bifang','wl_pounce','wl_king']
};
const accents={
  guard:'#9cceec',ground:'#f1ab62',veil:'#aaa4ed',aim:'#ace4ca',rain:'#cce0a5',device:'#e3c289',
  frost:'#8bdfff',ember:'#ff8c43',storm:'#b697ff',mend:'#9fefd5',cross:'#e7a6c2',venom:'#a6e576',radiant:'#ffe095',curse:'#a4ee9c',beast:'#ffb867'
};
const gestureName=Object.create(null);
for(const name of Object.keys(flourishes))for(const id of flourishes[name])gestureName[id]=name;
// 玩家全身动势。脚端反解使用与躯干完全相同的比例和支点。
// 身体向前压时，支撑脚留在原地。身高、坐骑、技能事件和判定不参与这层变换。
const footing05={
  // 静立倾角、前倾增量、腾空高度、呼吸速度、空闲重心
  warrior:[.032,.108,5.4,2.08,1.4],paladin:[-.009,.106,5,1.93,1.2],
  hunter:[.018,.131,6.4,2.29,1.4],rogue:[.056,.16,5.3,2.52,1.9],
  priest:[-.022,.09,4.7,1.75,1.1],mage:[-.008,.104,5.4,1.86,1.35]
};
function heroPose(A,mode,hit,roll){
  const {c,role,act,skill,move,phase,time,p,sx,sy,stride:step}=A;
  const [rest,pitch,hop,speed,shift]=footing05[role];
  const female=A.heroFace.female,magic=act==='cast',peak=magic?.62:.5;
  const ease=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
  const pulse=(l,h,r)=>p<h?ease((p-l)/(h-l)):ease((r-p)/(r-h));
  const wind=act?pulse(.08,peak-.17,peak):0;
  const strike=act?pulse(peak-.172,peak,peak+(magic?.22:.31)):0;
  const recover=act?pulse(peak,peak+.19,1):0;
  const energy=act?pulse(.06,peak,1):0;
  const sway=time*speed+(female?.43:0),quiet=(1-move)*(1-energy);
  const breath=Math.sin(sway)*quiet,swing=Math.cos(phase)*move;
  const reach=move*Math.cos(phase*2);
  let x=shift*Math.sin(sway-.63)*quiet-.95*swing;
  let y=-breath*1.12-hop*(move-reach)*.5;
  let lean=rest+pitch*move+.009*breath+.008*step;
  if(A.gait){
   const g=A.gait;
   x+=.43*swing+.56*step;
   y=g.dip-1.12*breath;
   lean=rest+g.inclination+.009*breath+.008*step;
  }
  const quick=role==='rogue',holy=role==='paladin';
  if(roll){
    lean+=Math.PI*2*ease(p);y-=12*energy;
  }else if(mode==='veil'){
    x+=13*(recover-wind);lean+=-.135*wind+.077*recover;y+=9*wind+5*strike;
  }else if(mode==='guard'){
    const bash=skill==='w_bash'||skill==='w_charge';
    x+=(bash?13:3)*strike-4*wind;
    lean+=(bash?.102:.038)*strike-.035*wind;y+=5*wind+8*strike+3*recover;
  }else if(mode==='ground'){
    x+=7*strike-3*wind;y+=13*strike-6*wind+4*recover;lean+=.126*strike-.114*wind+.04*recover;
  }else if(mode==='device'){
    const trap=skill==='h_trap';
    y+=(trap?19:4)*energy;lean+=(trap?.23:.038)*energy;
  }else if(act==='slash'){
    // 双匕以髋部先行，重斩以肩臂后蓄。收势保留少量前冲再回正。
    x+=(quick?17:holy?9:12)*strike-(quick?6:5)*wind+3.6*recover;
    lean+=(quick?.136:holy?.086:.106)*strike-(quick?.065:.099)*wind+.037*recover;
    y+=(quick?9:4)*wind+(quick?5:3)*strike+2*recover;
  }else if(act==='shoot'){
    const rain=mode==='rain';
    x-=3*wind+5*recover;
    lean-=rain?.148*energy:.06*wind+.027*strike-.031*recover;
    y+=(mode==='aim'?5:2)*energy;
  }else if(magic){
    const mend=mode==='mend'||role==='priest';
    x+=(mend?1:5)*strike-2.4*wind+1.8*recover;
    lean+=(mend?-.027:-.071)*wind+(mend?.023:.082)*strike+.021*recover;
    y-=(mend?4:3)*wind+2.6*strike-1.7*recover;
  }
  const pivot=roll?129:96,co=Math.cos(lean),si=Math.sin(lean);
  // 只抵消主动位移。受击和翻滚的脚要和人一起转。
  function foot(u,v){
    if(roll)return [u,v];
    const dx=u-x,dy=v-y+pivot;
    return [co*dx+si*dy*sy/sx,co*dy-si*dx*sx/sy-pivot]
  }
  A.pose={female,step,swing,breath,wind,strike,recover,energy,lean,x,y,pivot,foot};
  c.translate(x*sx,(y-pivot)*sy);c.rotate(lean-(hit||0)*.23);
  c.scale(sx,sy);c.translate(0,pivot);
  if(mode==='veil'&&A.effects)c.globalAlpha*=1-.34*energy;
}
function gesture(A,hit){
  const {act,skill,p,c,sx,sy,riding}=A;
  const mode=gestureName[skill]||(A.gear?.wp?.khForm==='warrior2'&&act==='slash'?'cross':act);
  const peak=act==='cast'?.62:.5;
  const roll=skill==='h_roll'&&!riding;
  A.mode=mode;
  const wind=act?Math.sin(Math.PI*clamp(p/peak))**2:0;
  const snap=act?Math.sin(Math.PI*clamp((p-peak+.16)/.41))**2:0;
  const fall=act?Math.sin(Math.PI*clamp((p-peak)/(.999-peak)))**2:0;
  A.flare=skill&&A.effects&&A.rank===6?Math.max(snap,.67*fall):0;
  // 青岚泽游泳的腰胯和腿脚由章节注入，陆地的支撑脚不应接管它。
  if(A.heroFace&&!riding&&!A.wet)return heroPose(A,mode,hit,roll);
  const slip=mode==='veil',rush=mode==='cross'||skill==='w_charge'||skill==='r_cut';
  const brace=mode==='guard',slam=mode==='ground';
  const amount=act?Math.sin(Math.PI*p)**2:0;
  let x=0,y=0,turn=0;
  if(roll){
    turn=Math.PI*2*p*p*(3-2*p);y=-12*amount;
  }else if(slip){
    x=10*(fall-wind);turn=-.14*wind+.06*fall;
  }else if(brace){
    const forward=skill==='w_bash'||skill==='w_charge';
    x=forward?14*snap-3*wind:1;y=9*amount;turn=(forward?.115:.037)*amount;
  }else if(slam){
    y=15*snap-5*wind;turn=.128*snap-.105*wind;x=7*snap;
  }else if(act==='slash'&&mode!=='device'){
    x=(rush?18:10)*snap-4*wind;turn=(rush?.133:.089)*snap-.062*wind;
    y=4*wind+(rush?6:2)*snap;
  }else if(mode==='device'){
    y=(skill==='h_trap'?22:5)*amount;turn=(skill==='h_trap'?.25:.048)*amount;
  }else if(act==='shoot'){
    turn=mode==='rain'?-.134*amount:-.046*wind+.033*fall;
    x=-6*fall;y=mode==='aim'?6*amount:0;
  }else if(act==='cast'){
    turn=(mode==='mend'?-.029:-.055)*wind+(mode==='mend'?.028:.095)*fall;
    y=-3*amount;
  }

  const lean=(riding?.036:0)+A.move*.051+turn-(hit||0)*.23;
  const pivot=roll?129:96;
  c.translate(x*sx*(riding?.21:1),sy*(-pivot+(riding?0:y-4*Math.abs(A.stride))));
  if(lean)c.rotate(lean);
  c.scale(sx,sy);c.translate(0,pivot);
  if(slip&&A.effects)c.globalAlpha*=1-.34*amount;
}
// 角色附近的短笔触。弹道仍由实际场景绘制，不再重复生成第二发箭或第二枚法球。
function followThrough(A){
  const {c,X,L,P,E,p,act,mode,role,rank,thread,low}=A;
  const v=(p-(act==='cast'?.58:act==='shoot'?.49:.385))/(act==='cast'?.39:.415);
  if(v<=0||v>=1||!A.effects||mode==='device'||A.charging)return;
  const weight=Math.sin(v*Math.PI),full=rank===6;
  const unique=KH_LEGEND_ON&&A.gear?.wp?.legend?A.gear.wp.c4:null;
  const ink=unique||(full?thread.c4:accents[mode])||(role==='rogue'?'#bbabf4':role==='priest'?'#ffdc90':'#bcd9e9');
  const pale=full?thread.c3:'#fff9e4';
  c.save();
  c.globalAlpha*=weight*(low?.75:.9);
  c.lineCap='round';
  if(mode==='guard'){
    X(-47+v*14,-94,-.08,()=>{
      L('M-8 -52Q-53 -20 -23 48',ink,6);
      L('M-27 -35Q-39 -15 -34 8',pale,2.8);
      if(!low)L('M-42 -29L-52 -43M-49 1L-64 -2M-41 27L-54 31',ink,3.6)
    })
  }else if(mode==='ground'){
    X(22,-7,0,()=>{
      P('M-99 -4Q-72 -16 -47 -15Q-88 -6 -78 3Q-19 21 78 3Q94 -4 50 -13Q83 -13 99 -4Q109 15 7 20Q-97 21 -99 -4Z',ink,null);
      if(!low)L('M19 -8L39 -26L41 -12L77 -46M-26 -8L-49 -27M67 -5L93 -21',pale,3)
    },.56+.80*v)
  }else if(mode==='veil'){
    X(-12+34*v,-4,0,()=>{
      L('M-42 -179L-112 -157M-36 -105L-139 -85M-65 -71L-108 -55',ink,5.3);
      if(!low)L('M-107 -119L-129 -112M-61 -32L-119 -20',pale,2.4)
    });
  }else if(act==='slash'){
    const quick=role==='rogue',size=quick?.95:1;
    X(A.pose?60:41,-112,A.pose?-.74+v*1.65:-.98+v*1.87,()=>{
      P('M42 -94Q108 -52 94 54L86 76Q101 -36 42 -94Z',ink,null);
      L('M70 -63Q102 -24 93 44',pale,2.8);
      if(full||mode==='cross')L('M52 -68Q85 -37 85 -1',ink,3);
    },size);
    if(mode==='cross')X(A.pose?52:19,-112,A.pose?.55-1.42*v:.69-1.94*v,()=>P('M35 -84Q94 -32 87 53Q104 -33 35 -84Z',pale,null));
  }else if(act==='shoot'){
    X(89,-134,mode==='rain'?-.45:mode==='aim'?-.04:.14,()=>{
      L('M-10 0H43',pale,3);
      L('M-21 -8L12 -5M-12 9L25 5',ink,4);
      if(mode==='rain'||full)L('M6 -13L40 -24M2 15L38 24',ink,3.1)
    })
  }else if(act==='cast'){
    const prayer=mode==='mend',cold=mode==='frost';
    X(prayer?-66:78,prayer?-142:-139+5*v,.18*v,()=>{
      if(prayer){
        L('M-30 8Q-12 15 0 -22Q10 14 35 8M-17 17Q0 26 18 17',ink,4.7);
        P('M0 -35L4 -23L15 -20L3 -16L0 -5L-3 -16L-15 -20L-4 -23Z',pale,null);
      }else if(mode==='storm'){
        L('M-24 2L7 -17L1 -2L46 -24L36 -13',ink,6);L('M-5 -8L5 -15L1 -2L32 -18',pale,2)
      }else{
        const ray=cold?'M-21 6L-3 -8L-9 -16L13 -7L41 -31L29 -13L15 -5L32 10L12 4L6 23L1 9Z':'M-20 -17Q-3 5 12 -4L2 -14Q17 -13 43 4Q14 2 3 15Q-19 13 -20 -17Z';
        P(ray,ink,null);E(4,0,7,5,pale);
      }
    },.59+.53*v);
  }
  if(unique&&!low){
    // 传说武器随招式掠过专属色，不添加常驻光环。封存期间不掠光。
    X(mode==='mend'?-73:81,-138-16*v,-.28+.9*v,()=>{
      L('M-19 -17L-25 -27M-2 -23L-1 -38M13 -20L23 -31',unique,3.4)
    })
  }
  if(full&&!low){
    X(mode==='mend'||mode==='guard'?-87:113,-91-20*v,0,()=>{
      P(badges[A.wl?'warlock':role],pale,ink,1.6);
      L('M-17 0L-11 4M12 -4L18 0',ink,2.5)
    },.91*weight);
  }
  c.restore();
}
