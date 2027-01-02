/* ================= 主城排版（帮手丁三）：两套排法，CITY_LAY = 'a' | 'b' =================
   两套都一样的：
   - 大屏不放大：主城这一页单独换算（cityView）。手机照旧；iPad 横屏这种「界面整体放得很大」的屏，主城按宽 866 的设计来排，
     多出来的高度给场景（天和地面），人、热点牌、按钮都不跟着放大。主城的画（32_city.js）一笔没改，只是画布按这个大小画。
   - 顶栏一行：名字、等级职业、经验条（数字写在条里）、金币、阵营营地，挤不下时经验条先缩。
   - 主城五键导航居中，实景地图保留原有坐骑和小地图快捷键。
   - 自己缩到跟场景相称的大小，站在广场中下、底栏上面，跟左下的消息条错开。
   - 走动的人只在自己右边那片空地走；头上的名字不叠：前面的人先占位，跟别人的名字、自己、热点牌、顶栏底栏撞了就只留名字（不写公会），还撞就不写。
   A：热点牌一样大，出城、副本、战场、竞技场排成右边一列；商人牌挂在左边摊子上方。
   B：热点牌做成朱漆小匾，挂在场景里对应的东西上方（城门、天边的遗迹、摊子、兵器架、战鼓……），下面一个小尖指着它。 */
/* @include ui/repair.js */
/* @include ui/repair-bot.js */
/* @include ui/camp-goods.js */
/* @include ui/war-drum.js */
/* @include ui/wear-alert.js */
/* @include ui/city-bar.js */
let CITY_LAY = 'a';      /* 玩家挑定 A（右边一列）；B 的代码留着 */
const CITY_L = { z: 1, w: 866, h: 400, hero: null, folk: null, block: [], blockT: -9 };
/* 主城这一页的换算：z = 主城相对全局界面的缩放（手机 1），w × h = 主城的设计尺寸 */
function cityView() {
  const k = LH ? CSSH / LH : 1; let z = 1;
  if (k >= 1.3) z = Math.min(1, Math.max(LW / 866, 1.3 / k));      /* 界面放大到 1.3 倍以上（iPad、电脑大窗口）才缩：宽按 866 排，高度多出来的给场景 */
  CITY_L.z = z; CITY_L.w = LW / z; CITY_L.h = LH / z; return CITY_L;
}
/* 场景里几样东西的位置（画面坐标）：扶桑营按「地面线 + 设计单位 u」，钟塔城按画面比例；跟 32_city.js 的画对得上 */
function cityAt(fac, W, H, p) { const u = Math.min(W / 866, H / 400), gy = H * .6; return fac === 'star' ? [W * p[0] + p[1] * u, gy + p[2] * u] : [W * p[0] + p[1] * u, H * p[2]] }
/* B 的匾挂在哪（匾下面尖角指的那一点）：[横向比例, 横向偏移 u, 扶桑营离地面线 u / 钟塔城画面高度比例] */
const CITY_B = {
  star: { 'sp-gate': [.82, 0, -104], 'sp-dg': [.56, 0, -140], 'sp-shop': [.2, 0, -100], 'sp-arena': [.335, 0, -128], 'sp-bg': [.655, 0, -84], 'sp-ks': [.45, 0, -96] },      /* 城门的门匾、天边的遗迹、摊子、兵器架、战鼓 */
  seal: { 'sp-gate': [.8, 0, .29], 'sp-dg': [.635, 0, .44], 'sp-shop': [.27, 0, .47], 'sp-arena': [.37, 0, .31], 'sp-bg': [.14, 0, .33], 'sp-ks': [.52, 0, .38] },      /* 城门、天边的遗迹、摊子、两面蓝旗 */
};
/* A 的商人牌：摊子顶上 */
const CITY_SHOP = { star: [.2, 0, -110], seal: [.27, 0, .45] };
const CITY_COL = ['sp-gate', 'sp-dg', 'sp-bg', 'sp-arena'];      /* A 右边一列的顺序 */
/* 自己站哪、多大（画面坐标）：x 跟左下的消息条错开，脚踩在底栏上面一点 */
function cityHero(W, H) {
  const u = Math.min(W / 866, H / 400), strip = Math.min(W * .3, 260);
  const mounted=khRideOf(CH), left=14+SAFE.l/CITY_L.z;
  if(KH_DETAIL){
    const [a,b]=khCityArt.anchor(CH?.fac||'seal',W,H,'center');
    const sc=clamp(u,.85,1.18);
    return {x:clamp(a,left+strip+(mounted?62:29)*sc,W*.54),y:clamp(b,H*.7,H-65),s:(mounted?1.055:1.34)*sc,u:sc};
  }
  return { x: Math.max(W * .36, left + strip + (mounted?94:42) * u), y: H - 60, s: (mounted?1.6:1.75) * u, u };
}
function cityCss() {
  if ($('#city-css')) return; const st = document.createElement('style'); st.id = 'city-css';
  st.textContent = `
#s-city.lay{transform-origin:0 0;right:auto;bottom:auto}
#s-city.lay #ctop{flex-wrap:nowrap;white-space:nowrap;gap:11px;padding:8px 0 0;min-width:0}
#s-city.lay #ctop>*{flex:0 0 auto}
#s-city.lay #ctop b{letter-spacing:2px}
#s-city.lay #ctop .xp{flex:0 1 190px;min-width:84px;height:14px;border-radius:3px;display:flex;align-items:center;justify-content:center}
#s-city.lay #ctop .xp em{position:relative;font:600 10px/1 var(--num);letter-spacing:.5px;color:#f0e8d8;font-style:normal;text-shadow:0 0 3px #000,0 1px 2px #000}
#s-city.lay #ctop .rw{display:flex;align-items:center;gap:3px}
#s-city.lay #cname2{margin-left:auto;letter-spacing:2px;font-size:13.5px}
#s-city.lay #cbar{gap:clamp(3px,calc(2% - 7px),6px);align-items:flex-end;padding:0 0 10px}
#s-city.lay #cbar .btn{flex:0 1 58px;min-width:0;width:58px;height:46px;padding:3px 0 0;justify-content:center;font-size:12px;gap:2px}
#s-city.lay #soc-strip{max-width:min(30%,260px);bottom:62px}
#s-city.lay .spot{transform:none;box-sizing:border-box}
#s-city.lay .spot>span{flex:1;min-width:0}
#s-city.lay .spot small{overflow:hidden;text-overflow:ellipsis}
#s-city.lay-a .spot{width:178px;height:50px;padding:0 10px 0 9px;gap:9px;background:rgba(16,13,10,.8);border-color:#b8985e;box-shadow:0 2px 10px rgba(0,0,0,.45)}
#s-city.lay-a .spot.lock{border-color:#5a4f3c;background:rgba(16,13,10,.72)}
#s-city.lay-b .spot{width:136px;height:44px;padding:0 7px 0 5px;gap:5px;font-size:13.5px;letter-spacing:1px;border:1px solid #e0b870;border-radius:2px;background:linear-gradient(#5a1e16,#36100c);box-shadow:inset 0 0 0 2px rgba(20,6,4,.55),inset 0 0 0 3px rgba(224,184,112,.25),0 4px 12px rgba(0,0,0,.6);overflow:visible}
#s-city.lay-b .spot::after{content:'';position:absolute;left:var(--px,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top:7px solid #e0b870;border-bottom:0}
#s-city.lay-b .spot small{font-size:10.5px;color:#e0c8a0;opacity:.85}
#s-city.lay-b .spot.lock{border-color:#6a5e4a;background:linear-gradient(#34302a,#201d19);color:#9a9282}
#s-city.lay-b .spot.lock::after{border-top-color:#6a5e4a}
#s-city.lay-b .spot.lock small{color:#8a8272}
/* 城中以场景为主，保留出城、副本两个短入口。其他地点既能走过去，也可以点城内展开。 */
#s-city.vista.lay{touch-action:none;overflow:hidden;--way:calc(var(--sr,0px) + 14px)}
#s-city.vista:not(.tour) #ctop{background:none;pointer-events:none}
#s-city.vista #khVista{pointer-events:auto}
#s-city #khSky{display:none}
#s-city.vista.tour #khSky{display:flex;position:absolute;left:calc(var(--sl,0px) + 14px);top:6.5px;z-index:2;gap:4px}
#s-city.vista.tour #khSky button{height:30px;min-width:51px;padding:1px 9px;color:#ffefce;border:1px solid var(--edge);border-radius:3px;background:linear-gradient(var(--lacquer),var(--deep));box-shadow:0 2px 5px #05061370;font:600 12px var(--serif);font-variant-numeric:tabular-nums;white-space:nowrap}
#s-city.vista.tour #khSky button:disabled{color:#b8b8ae;border-color:#bca67b77}
#s-city.vista.tour #khHour::after,#s-city.vista.tour #khWeather::after{content:'↻';color:#e9c37d;margin-left:4px}
#s-city.vista:not(.tour) #cbar{pointer-events:none;gap:3px;padding-bottom:8px}
#s-city.vista:not(.tour) #cbar .btn{background:none;border:0;box-shadow:none;pointer-events:auto;flex:0 1 49px;height:45px;font-size:11.5px;line-height:1.15;padding:0;white-space:nowrap;gap:2px;letter-spacing:.6px;color:#fff3d6;text-shadow:0 1px 2px #04040a,0 0 4px #000}
#s-city.vista:not(.tour) #cbar .btn canvas{filter:drop-shadow(0 2px 2px #040309)}
#s-city.vista:not(.tour) #cbar .btn:active{background:#dfc6872e}
#s-city.vista:not(.tour) #cbar .meet-gate{color:#ffe07c}
#s-city.vista:not(.tour) #cbar .meet-gate canvas{filter:drop-shadow(0 1px 3px #b57a23)}
#s-city.vista:not(.tour) #soc-strip{bottom:55px;left:calc(var(--sl,0px) + 10px);max-width:24%;min-width:10px;padding:1px 5px;line-height:1.4;font-size:10px;max-height:17px;text-shadow:0 1px 3px #080710;overflow:hidden}
#s-city.vista:not(.tour) #soc-strip .ln:not(:last-child){display:none}
#s-city.vista.lay:not(.tour) .spot{display:none}
#s-city.vista.lay:not(.tour) :is(#sp-gate,#sp-dg),#s-city.vista:not(.tour) #khItinerary{
  position:absolute;display:flex;align-items:center;justify-content:center;gap:4px;z-index:2;left:auto!important;top:44px!important;width:66px;height:32px;padding:0;transform:none;box-sizing:border-box;
  font:600 12px var(--serif);letter-spacing:1px;color:#fff3d5;border:1px solid #ffe7af69;box-shadow:0 2px 3px #07061155;
  border-radius:17px;background:linear-gradient(180deg,#1715229c,#0a0a16d6);text-shadow:0 1px 2px #000;cursor:pointer}
#s-city.vista.lay:not(.tour) #sp-dg{right:var(--way);color:#ffe4a3;border-color:#e7ba72bb}
#s-city.vista.lay:not(.tour) #sp-gate{right:calc(var(--way) + 72px)}
#s-city.vista.lay:not(.tour) :is(#sp-gate,#sp-dg) canvas{width:19px!important;height:19px!important}
#s-city.vista.lay:not(.tour) :is(#sp-gate,#sp-dg) span{flex:none}
#s-city.vista.lay :is(#sp-gate,#sp-dg) small{display:none}
#s-city.vista #khItinerary{right:calc(var(--way) + 144px)}
#s-city.vista:not(.tour) #khItinerary::before{content:'✥';font-size:17px;line-height:1;color:#ffdc93}
#s-city.vista.lay.expanded:not(.tour) :is(#sp-shop,#sp-arena,#sp-bg){display:flex;z-index:3;position:absolute;left:auto!important;right:var(--way);width:160px;height:43px;border-radius:5px;background:#11111bea;box-shadow:0 2px 8px #0c09166b;padding-left:8px}
#s-city.vista.lay.expanded:not(.tour) #sp-shop{top:132px!important}
#s-city.vista.lay.expanded:not(.tour) #sp-shop::after{display:none}
#s-city.vista.lay.expanded:not(.tour) #sp-arena{top:180px!important}
#s-city.vista.lay.expanded:not(.tour) #sp-bg{top:228px!important}
/* 展开时出城、副本并排挪到这一列最上面，免得留在街景里被下面几张牌盖住。秘境碑排最后，见 ui/keystone.js */
#s-city.vista.lay.expanded:not(.tour) :is(#sp-gate,#sp-dg){left:auto!important;right:var(--way);top:84px!important;width:77px;height:43px;transform:none;z-index:3;padding:0;gap:5px;border:1px solid var(--edge);border-radius:5px;background:#11111bea!important;box-shadow:0 2px 8px #0c09166b}
#s-city.vista.lay.expanded:not(.tour) #sp-gate{right:calc(var(--way) + 83px)}
#s-city.vista.lay.expanded:not(.tour) :is(#sp-gate,#sp-dg)::after,#s-city.expanded .kh-first-gate{display:none}
#s-city.vista.lay.expanded:not(.tour) :is(#sp-gate,#sp-dg) canvas{display:block}
#s-city.vista #khApproach{position:absolute;left:50%;transform:translateX(-50%);bottom:58px;min-width:115px;justify-content:center;align-items:center;height:35px;padding:0 16px;border-radius:19px;border:1px solid #e9bb65;color:#ffebb6;background:linear-gradient(#50361ace,#211b17f3);box-shadow:0 2px 5px #0a0713a3;font:600 13px var(--serif);letter-spacing:1px}
#s-city.vista #khApproach::before{content:'◆';font-size:9px;margin-right:7px;color:#ffd67c}
#s-city.vista.tour :is(#khItinerary,#khApproach){display:none!important}
#s-city.vista.lay:not(.tour) #sp-dg.lock{color:#d8d3c9;border-color:#afaba7}
/* 下方工具栏，分组固定在街面下沿。两个常用目的地直接落在地标上。 */
#s-city.vista:not(.tour) #ctop{height:37px;min-height:37px;gap:9px;padding-top:4px}
#s-city.vista:not(.tour) #cname2{font-weight:600;letter-spacing:1px}
#s-city.vista.lay:not(.tour) :is(#sp-gate,#sp-dg){
  left:var(--mark-x)!important;top:var(--mark-y)!important;transform:translate(-50%,-50%);
  font:700 14px/1 var(--serif);width:66px;height:38px;color:#fff4ce;gap:3px;letter-spacing:1px;
  text-shadow:0 1px 3px #120b07,0 0 5px #120b07,1px 0 2px #120b07,-1px 0 2px #120b07;
  background:radial-gradient(ellipse,#1c1311c4,transparent 72%)!important;border:0;box-shadow:none}
#s-city.vista.lay:not(.tour) #sp-dg:not(.lock){color:#fff1ae}
#s-city.vista.lay:not(.tour) :is(#sp-gate,#sp-dg)::after{
  content:'';position:absolute;left:50%;bottom:-1px;height:6px;width:6px;
  border:solid #ffdf85;border-width:0 2px 2px 0;transform:translate(-50%,-50%) rotate(45deg);filter:drop-shadow(0 1px 1px #211410)}
#s-city.vista.lay:not(.tour) :is(#sp-gate,#sp-dg) canvas{display:none}
#s-city.vista.lay:not(.tour) #khItinerary{right:var(--way);top:44px!important;background:#241911cc;border:1px solid #d3ac6999;border-radius:3px;width:62px;height:29px}
#s-city.vista:not(.tour) #khItinerary::before{content:'☰';font:13px var(--serif)}
#s-city #khSmith{position:absolute;z-index:3;right:calc(var(--sr,0px) + 84px);top:44px;height:29px;width:90px;padding:0 5px;font-size:12px;color:#ffe4a3}
#s-city.vista:not(.expanded) #khSmith,#s-city.tour #khSmith{display:none}
#s-city.vista.lay:not(.tour) #khApproach{bottom:calc(61px + var(--safeCity,0px));font-size:13px;min-height:34px;border-radius:4px;box-shadow:inset 0 0 0 2px #322012}
#s-city.vista:not(.tour) #cbar{max-width:640px;width:100%;align-self:center;align-items:flex-end;justify-content:center;gap:clamp(1px, .55%, 5px);padding:4px 5px calc(5px + var(--safeCity,0px));background:linear-gradient(0deg,#17110df0 30%,#241b12ca 95%,#cfad6a90 96%,#352517 99%);border-radius:5px 5px 1px 1px;position:relative}
#s-city.vista:not(.tour) #cbar .btn{flex:1 1 46px;max-width:53px;min-width:0;height:46px;gap:1px;padding:0;color:#f0dfba;letter-spacing:.1px;font-size:11px}
#s-city.vista:not(.tour) #cbar .btn canvas{position:relative;box-sizing:content-box;padding:2px;background:linear-gradient(#352e24,#14110e);border:1px solid #876d49;border-radius:4px;box-shadow:inset 0 0 0 1px #181510,0 1px 2px #000c;filter:none}
#s-city.vista:not(.tour) #cbar .meet-gate canvas{border-color:#edbd64;background:linear-gradient(#714428,#321e19);filter:none}
#s-city.vista:not(.tour) #soc-strip{bottom:calc(58px + var(--safeCity,0px));background:linear-gradient(90deg,#21190ecc,transparent);border:none}
/* 这周进度：名字下面一排，和右边的「城内」齐平。::before 把能点的范围放大一圈 */
#khWeek{position:absolute;left:calc(var(--sl,0px) + 14px);top:44px;z-index:2;display:flex;gap:6px}
#s-city.tour #khWeek{display:none}
#khWeek button{position:relative;display:flex;align-items:center;gap:4px;height:30px;padding:0 8px 0 5px;font:600 12px var(--serif);color:#fff1d0;background:#241911cc;border:1px solid #d3ac6999;border-radius:3px;text-shadow:0 1px 2px #000;white-space:nowrap}
#khWeek button::before{content:'';position:absolute;inset:-7px -3px}
#khWeek b{font:700 13px/1 var(--num);color:#ffdf94}
#khWeek .due::after{content:'';position:absolute;right:-4px;top:-4px;width:9px;height:9px;border-radius:50%;background:#ed4a3a;box-shadow:0 0 0 1px #ffc394}
#s-city.vista.slim:not(.tour) #ctop{gap:5px}
#s-city.vista.slim:not(.tour) #ctop .xp{min-width:48px;font-size:9px}
#s-city.vista.slim:not(.tour) #ctop .xp em{font-size:9px;letter-spacing:0}
#s-city.vista.slim:not(.tour) #cname2{max-width:84px;overflow:hidden;text-overflow:ellipsis;font-size:12px}
#s-city.vista.slim:not(.tour) #cbar .btn{font-size:10.5px}
`;
  document.head.appendChild(st);
}
// 满级以后这周还差什么：团本打了几个、秘境最好几层、升下一阶的晨星碎片。只读角色记录，不另存
function khWeekGoals(ch){
  const raids=[];
  for(const id of DG_LIST.filter(id=>DUNGEON[id].raid&&!raidNeedWhy(id)).reverse())for(const heroic of [true,false]){
    const all=raidBosses(id),done=raidWeek(ch,heroic).done,n=all.filter(b=>done.includes(b)).length;
    if(n||!heroic||all.some(b=>ch.khHeroBook?.[b]))raids.push({id,heroic,n,all:all.length});
  }
  // 先接着打到一半的，再挑靠后还没打的，都打完了就显示最靠后那个
  const raid=raids.find(r=>r.n&&r.n<r.all)||raids.find(r=>!r.n)||raids[0];
  ksSync(ch);
  // 身上生效的核心、通用依次看，哪件还能升就攒哪件。都没有就指着主修那件核心
  const worn=[khOrActive(ch),khOrActive(ch,true)].filter(Boolean),id=worn.find(id=>khOrTier(ch,id)<3)||worn[0]||khOrangeId(ch.cls,khSpec(ch)?.ti??0);
  const step=worn.length&&KH_ORANGE_UP[id]?.[khOrTier(ch,id)],have=ch.khShards||0;
  return {raid,ks:ch.ksWeekBest?.lv||0,chest:!!ch.ksChest,orange:{id,have,cost:step?.cost||0,ready:!!step&&have>=step.cost&&khOrPassed(ch,id,step)}};
}
function cityWeek(){
  let box=$('#khWeek');
  if(!CH||CH.lv<LV_CAP||!dgOpen()){box?.remove?.();return}
  if(!box){box=document.createElement('div');box.id='khWeek';$('#s-city').insertBefore(box,$('#cbar'))}
  const back=()=>{buildCity();uiShow('city')},{raid,ks,chest,orange}=khWeekGoals(CH);
  const rows=[];
  if(raid)rows.push(['data-ui="five"','团本',raid.n+'/'+raid.all,(raid.heroic?'英雄 · ':'')+DUNGEON[raid.id].n,()=>openMeetStone(raid.id,back,raid.heroic)]);
  if(ksOpen(CH))rows.push(['data-ui="dg" data-col="#9fd8e0"','秘境',ks?ks+' 层':'未打',chest?'周宝箱可以领了':'这周最好的一层',()=>ksPanel(back),chest]);
  rows.push(['data-ic="gem"','碎片',orange.cost?orange.have+'/'+orange.cost:String(orange.have),orange.ready?'晨星碎片够了，可以升阶':'晨星碎片',()=>khCollectionPage(back,'legend',orange.id),orange.ready]);
  box.innerHTML=rows.map(([icon,name,value,title,,due],i)=>'<button data-week="'+i+'" title="'+title+'" aria-label="'+name+' '+value+'，'+title+'"'+(due?' class="due"':'')+'>'+cvs(icon,18)+name+' <b>'+value+'</b></button>').join('');
  for(const b of box.querySelectorAll('[data-week]'))b.onclick=()=>{sfx('click');rows[+b.dataset.week][4]()};
}
/* buildCity 最后叫：换算、排热点牌、记下自己和走动的人的位置 */
/* 新的两个入口沿用底栏按钮；缩窄时均分宽度，不挤掉聊天或设置。 */
function cityRides(){
  const bar=$('#cbar');
  if(!bar||!CH||bar.querySelectorAll('[data-k="mount"]').length)return;
  const back=()=>{buildCity();uiShow('city')};
  const create=(key,name,open)=>{
    const b=document.createElement('button');
    b.className='btn cb'+(key==='mount'&&(khMountClaimable(CH,'horse')||khKunReady(CH))?' dot':'');
    b.dataset.k=key;
    b.innerHTML=(key==='mount'?'<canvas width="88" height="52" style="width:37px;height:22px"></canvas>':'<canvas width="66" height="66" style="width:22px;height:22px"></canvas>')+name;
    b.onclick=()=>{sfx('click');open()};
    bar.insertBefore(b,bar.querySelector('[data-k="stone"]'));
    return b
  };
  const el=create('mount','坐骑',()=>khMountPage(back));
  const c=el.querySelector('canvas')?.getContext?.('2d');
  if(c)khMountPortrait(c,khSelectedRide(CH)||'horse',44,26,82,0);
  const atlas=create('collection','收藏',()=>khCollectionPage(back));
  const g=atlas.querySelector('canvas')?.getContext?.('2d');
  if(g){
    g.save();g.scale(3,3);g.lineJoin='round';g.lineWidth=1.3;
    const part=(shape,fill,stroke)=>{
      const path=new Path2D(shape);
      g.fillStyle=fill;g.fill(path);if(stroke){g.strokeStyle=stroke;g.stroke(path)}
    };
    part('M2 5L11 7 20 5 20 19 11 21 2 19Z','#833729','#1c1414');
    part('M2 3Q7 2 11 5Q15 2 20 3L20 17Q16 16 11 19Q6 16 2 17Z','#e8c582','#3e261a');
    part('M11 6L11 18 4 15 4 5Z','#ae8540');
    part('M3 14L6 9 8 12 13 6 19 14 11 16Z','#4a6559');
    part('M10 9L13 6 16 10 13 9Z','#fff3cd');
    part('M15 13L18 12 18 20 16 18 15 21Z','#b53c2d','#562316');
    g.restore()
  }
}
function cityLay() {
  const sc = $('#s-city'); if (!sc || !CH) return; cityCss();
  // 实景城在 Capital.refresh 完成原按钮绑定后再挂载。无战局的旧城页共用五键。
  if(!G)khCityBar.mount();else cityRides();

  const V = cityView(), W = V.w, H = V.h, z = V.z, fac = CH.fac, lay = CITY_LAY === 'b' ? 'b' : 'a';
  sc.classList.add('lay'); sc.classList.toggle('lay-a', lay === 'a'); sc.classList.toggle('lay-b', lay === 'b');
  sc.style.width = W + 'px'; sc.style.height = H + 'px'; sc.style.transform = z < 1 ? 'scale(' + z + ')' : '';
  sc.style.setProperty('--sl', SAFE.l / z + 'px'); sc.style.setProperty('--sr', SAFE.r / z + 'px');
  khCityArt.bind(sc,W,H);
  khRepairCity(sc);
  sc.classList.toggle('vista',KH_DETAIL);
  sc.classList.toggle('sun',fac==='star');
  const sl = 14 + SAFE.l / z, sr = 14 + SAFE.r / z, top = 46, P = cityHero(W, H), place = (id, x, y) => { const e = $('#' + id); if (e) { e.style.left = x + 'px'; e.style.top = y + 'px' } };
  let folkR = W - sr - 20;
  if (lay === 'a') {
    const cw = KH_DETAIL?clamp((W-sl-sr)*.183,132,156):178, ch = KH_DETAIL?46:50, gap = KH_DETAIL?clamp(H*.014,5,9):6, x = W - sr - cw;
    const top=KH_DETAIL?Math.max(50,H*.433-2*ch-1.5*gap):46; [...CITY_COL, 'sp-ks'].forEach((id, i) => place(id, x, top + i * (ch + gap)));
    const [sx, sy] = KH_DETAIL?khCityArt.anchor(fac,W,H,'market'):cityAt(fac, W, H, CITY_SHOP[fac]); place('sp-shop', clamp(sx - cw / 2, sl, x - cw - 12), Math.max(top, sy - ch));
    folkR = KH_DETAIL?Math.min(W-sr-25,W*.905):x-18;
  } else {
    const bw = 136, bh = 44, R = [], free = (x, y) => !R.some(r => x < r[2] + 6 && r[0] < x + bw + 6 && y < r[3] + 8 && r[1] < y + bh + 8);
    for (const id of ['sp-dg', 'sp-gate', 'sp-arena', 'sp-shop', 'sp-bg', 'sp-ks']) { if (!$('#' + id)) continue;      /* 先排的占位；后排的撞了先左右挪（小尖还指着原来那点），再往上下挪 */
      const [ax, ay] = cityAt(fac, W, H, CITY_B[fac][id]), y0 = clamp(ay - 9 - bh, top, H - 72 - bh), lim = bw / 2 - 16; let best = null;
      for (const dy of [0, -28, 28, -56, 56]) { for (const dx of [0, -24, 24, -48, 48, -lim, lim]) { const x = clamp(ax - bw / 2 + dx, sl, W - sr - bw), y = clamp(y0 + dy, top, H - 72 - bh); if (free(x, y)) { best = [x, y]; break } } if (best) break }
      const [x, y] = best || [clamp(ax - bw / 2, sl, W - sr - bw), y0]; R.push([x, y, x + bw, y + bh]); place(id, x, y);
      const e = $('#' + id); if (e) e.style.setProperty('--px', clamp(ax - x, 12, bw - 12) + 'px');      /* 小尖指着场景里那样东西 */
    }
  }
  const fx0 = P.x + (khRideOf(CH)?(KH_DETAIL?80:106):58) * P.u;
  if(KH_DETAIL){
    const F=khCityArt.frame(W,H);
    CITY_L.folkY=[(F.y+F.k*612)/H,Math.min((H-63)/H,(F.y+F.k*706)/H)];
  }
  CITY_L.hero = P; CITY_L.folk = [fx0 / W, Math.max(fx0,folkR) / W]; CITY_L.folkN = clamp(Math.round((folkR - fx0) / (KH_DETAIL?65:64)), 1, 5); CITY_L.blockT = -9;      /* 空地窄就少站几个人 */
}
/* 名字不能压的地方（画面坐标）：热点牌、顶栏、底栏的键、消息条、自己。半秒量一次 */
function cityBlocks() {
  if (NOW - CITY_L.blockT < .5) return CITY_L.block; CITY_L.blockT = NOW; const z = CITY_L.z, B = [];
  if(!G&&SCREEN==='city')khCityBar.tick();
  for (const e of $$('#s-city .spot, #s-city #ctop>*, #khWeek, #cbar .btn, #soc-strip')) { const b = e.getBoundingClientRect(); if (!b.width) continue; const a = toLog({ clientX: b.left, clientY: b.top }), c = toLog({ clientX: b.right, clientY: b.bottom }); B.push([Math.min(a.x, c.x) / z, Math.min(a.y, c.y) / z, Math.max(a.x, c.x) / z, Math.max(a.y, c.y) / z]) }
  const P = CITY_L.hero, w=khRideOf(CH)?62:20;
  if (P) B.push([P.x-w*P.s,P.y-94*P.s,P.x+w*P.s,P.y]);
  return CITY_L.block = B;
}
/* 走动的人头上的名字：前面（离镜头近）的先占位；撞了只留名字，还撞就不写。返回每个人写几行（2 名字加公会、1 只写名字、0 不写） */
function cityNames(c, list) {
  const B = cityBlocks().slice(), out = new Map(), hit = r => B.some(b => r[0] < b[2] && b[0] < r[2] && r[1] < b[3] && b[1] < r[3]);
  c.font = '600 10.5px ' + FONT;
  for (const f of list.slice().sort((a, b) => b.Y - a.Y)) {
    const w1 = c.measureText(f.n).width / 2 + 3, w2 = f.g ? f.g.length * 4.6 + 4 : 0, r1 = [f.X - w1, f.ny - 12, f.X + w1, f.ny + 5], r2 = [f.X - Math.max(w1, w2), f.ny - 12, f.X + Math.max(w1, w2), f.ny + 16];      /* 上下多留几像素，免得两个人的名字摞成一列像「名字 + 公会」 */
    let n = 0; if (f.g && !hit(r2)) { n = 2; B.push(r2) } else if (!hit(r1)) { n = 1; B.push(r1) }
    out.set(f, n);
  }
  return out;
}
function setCityLay(k) { CITY_LAY = k === 'b' ? 'b' : 'a'; try { localStorage.setItem('kh_party05_city_lay', CITY_LAY) } catch (e) { } if (typeof SOCU !== 'undefined') SOCU.folk = null; if (CH && SCREEN === 'city') buildCity(); return CITY_LAY }      /* 换排法时走动的人重新站 */

