  const style=`<style>
  #s-pop .pop:has(.khCraft){width:100%;max-width:808px;height:calc(100% - 16px);max-height:416px;min-width:0;padding:4px;border-color:#a7824e;border-radius:5px;background:#151310;box-shadow:0 10px 40px #000b,inset 0 0 0 2px #463629}
  #s-pop .pop:has(.khCraft) #pbtns{display:none}
  #s-pop #pbody:has(.khCraft){height:100%;container:craft / inline-size}
  .khCraft{--line:#65513a;--ink:#f4e1bb;color:#dfd0b7;text-align:left;display:flex;flex-direction:column;min-height:350px;height:100%;font-size:13px;line-height:1.35;font-variant-numeric:tabular-nums;background:repeating-linear-gradient(115deg,#f1dca503 0 1px,transparent 1px 4px),linear-gradient(150deg,#2c251e,#1a1816 54%,#151411);border:1px solid #776042}
  .khCraft header,.khCraft h3,.khCraft footer,.khCraft .kcFlex,.khCraft .kcLine,.khCraft .kcPart,.khCraft .kcLead,.khCraft .kcBar,.khCraft .kcBill,.khCraft .kcTitle{display:flex;align-items:center}
  .khCraft header{height:49px;gap:4px;padding:0 9px;background:linear-gradient(90deg,#36261d,#241e19 46%,#1b1916);border-bottom:1px solid #9c7645}
  .khCraft h3{margin:0 auto 0 0;gap:7px;font:700 19px var(--serif);letter-spacing:2px;color:#ffe1a4;text-shadow:0 2px 2px #080503;white-space:nowrap}
  .khCraft .kcFrieze{display:block;flex:1;min-width:0;width:0;max-width:265px;height:100%;margin-inline:6px;mask-image:linear-gradient(to right,transparent,#000 15% 85%,transparent);pointer-events:none}
  .khCraft h3 svg{width:34px;height:34px}
  .khCraft b{font:600 15px var(--serif);color:var(--ink)}
  .khCraft small{display:block;font-size:12px;line-height:1.42;color:#bfb198}
  .khCraft svg,.khCraft canvas{flex:none}
  .khCraft .btn{min-height:34px;font:600 14px var(--serif);letter-spacing:0;padding:5px 10px;border-color:#715739;color:#e5cfaa;background:linear-gradient(#393128,#211e19)}
  .khCraft button.btn.big{padding:5px 18px;border-color:#e4b264;background:linear-gradient(#ac482e,#752618);color:#fff0c8;font-size:16px;box-shadow:inset 0 1px #ffdb9366,0 2px 4px #11090573}
  .khCraft .btn:disabled{opacity:.53}
  .khCraft header .btn:not([data-k=back]),.khCraft .kcFlex button,.khCraft .kcTrades button,.khCraft .kcList button{border:0;background:none;border-radius:0}
  .khCraft header .btn:not([data-k=back]){position:relative;height:100%;font-size:15px;color:#b9ab95;padding:0 13px}
  .khCraft header .btn:not([data-k=back]).on{color:#ffe3a8;background:linear-gradient(transparent,#b287462b);box-shadow:inset 0 -3px #e9ba69}
  .khCraft header .btn.on:after{content:"";position:absolute;bottom:-4px;left:calc(50% - 4px);height:8px;width:8px;background:#ffda88;transform:rotate(45deg);box-shadow:inset 0 0 0 2px #ad7437}
  .khCraft header [data-k=back]{margin-left:9px;min-width:59px}
  .khCraft .kcModes{display:flex;height:100%;margin-left:8px;border-inline:1px solid #57452e}
  .khCraft header .kcModes .btn:not([data-k=back]){color:#f4d59f;min-width:64px;font-size:16px;white-space:nowrap}
  .khCraft header .kcModes [data-k=makeTab].on{background:linear-gradient(#6e4b2a61,#81512694)}
  .khCraft header .kcModes [data-k=gather].btn:not([data-k=back]){color:#b4e0c9}
  .khCraft header .kcModes [data-k=gather].btn.on{background:linear-gradient(#2451436b,#2b6255a6);box-shadow:inset 0 -3px #8bdab6}
  .khCraft header .kcModes [data-k=gather].on:after{background:#d2ffdd;box-shadow:inset 0 0 0 2px #609e84}
  .khCraft .kcSheet{display:grid;grid-template-columns:15% 29% minmax(0,1fr);grid-template-rows:minmax(0,1fr);min-height:0;flex:1}
  .khCraft .kcTrades{display:grid;grid-template-rows:repeat(5,minmax(0,1fr));background:linear-gradient(100deg,#1a1511,#241f19);border-right:1px solid var(--line)}
  .khCraft .kcTrades .btn{display:flex;align-items:center;gap:6px;text-align:left;padding:2px 6px 2px 9px;border-bottom:1px solid #51402c;font-size:15px;color:#d6c6aa;position:relative}
  .khCraft .kcTrades .btn.on{background:linear-gradient(100deg,var(--wash),#34271b);box-shadow:inset 3px 0 var(--metal);color:#ffebbd}
  .khCraft .kcTrades .btn.on:after{content:"";position:absolute;right:0;border:5px solid transparent;border-right-color:#bba270}
  .khCraft .kcTrades .btn svg{width:39px;height:41px;filter:drop-shadow(0px 2px 1px #0a0705)}
  .khCraft .kcTrades .btn small{font:11px/1.3 "Microsoft YaHei",sans-serif;color:#b3a58e;margin-top:2px}
  .khCraft .kcTrades .btn small.ok{color:#90d5b4}
  .khCraft .kcBook{display:flex;flex-direction:column;padding:10px 8px;min-width:0;border-right:1px solid #51432e;background:#0d0b0b48}
  .khCraft .kcBar{justify-content:space-between;font-size:12px;color:#e2c590}
  .khCraft .kcLevel{margin:5px 0 8px;display:block;height:5px;border-radius:6px;background:#453725;overflow:hidden;box-shadow:inset 0 1px 3px #060303}
  .khCraft .kcLevel u{display:block;height:100%;background:linear-gradient(90deg,#418576,#a1d8b5);border-right:2px solid #d6f6c9}
  .khCraft .kcFlex{gap:1px;border:1px solid #5a4935;border-radius:3px;background:#110f0c;overflow:hidden}
  .khCraft .kcFlex button{flex:1;font:600 13px var(--serif);min-height:32px;padding:2px 0;color:#beaf96}
  .khCraft .kcFlex button.on{background:linear-gradient(#725031,#432f20);color:#ffe6b3;box-shadow:inset 0 -2px #d2a057}
  .khCraft .kcList{margin-top:6px;flex:1}
  .khCraft .kcList .btn{display:flex;width:100%;align-items:center;padding:4px 6px;gap:7px;text-align:left;min-height:51px;color:#d8cbb4;border-bottom:1px solid #413527}
  .khCraft .kcList .btn.on{background:linear-gradient(95deg,#225049,#233332);box-shadow:inset 2px 0 #8bc4a4,inset 0 1px #6d9f8959;border-color:#446953;color:#fff2cb}
  .khCraft .kcList .btn.on small{color:#b7dfc4}
  .khCraft .kcList .btn small{font:12px/1.3 "Microsoft YaHei",sans-serif;margin-top:3px}
  .khCraft .kcList .btn svg,.khCraft .kcLine>svg{width:34px;height:34px;padding:2px;box-shadow:0 2px 4px #0d080691;background:radial-gradient(#514537,#17120e);border-radius:4px;border:1px solid currentColor}
  .khCraft .kcGoal{font-size:12px;color:#baac92;text-align:center;padding-top:5px}
  .khCraft .kcDetail{display:flex;flex-direction:column;min-width:0;padding:10px 12px 5px;gap:7px;overflow-y:auto;touch-action:pan-x pan-y}
  .khCraft .kcLead{position:relative;isolation:isolate;overflow:hidden;flex:none;gap:12px;padding:9px;border:1px solid color-mix(in srgb,var(--metal) 45%,#231c15);background:linear-gradient(115deg,var(--wash),#1d201d 68%,#30261f);min-height:84px}
  .khCraft .kcScene{position:absolute;z-index:-1;inset:0;width:100%;height:100%;opacity:.48;mask-image:linear-gradient(90deg,transparent 58%,#000 99%)}
  .khCraft .kcItem{display:flex;border:1px solid var(--tier);color:var(--tier);padding:4px;border-radius:4px;background:radial-gradient(#574636,#231a12 72%);box-shadow:inset 0 0 0 2px #281f15,0 0 16px var(--wash)}
  .khCraft .kcItem svg{height:51px;width:51px;filter:drop-shadow(0 2px 2px #120b04)}
  .khCraft .kcLead b{font-size:18px;color:var(--tier);text-shadow:0 1px 2px #090806}
  .khCraft .kcLead p{margin:5px 0 0;color:#e9e0cc;text-shadow:0 1px 2px #0b0805}
  .khCraft .kcTitle{gap:9px;flex-wrap:wrap;row-gap:1px}
  .khCraft .kcTitle small{color:#d1c1a4}
  .khCraft .kcBill{gap:5px;color:#beac8d;font-size:12px}
  .khCraft .kcGuide{display:flex;align-items:center;gap:10px;margin:auto 0 5px;padding:8px 11px;border-block:1px solid #584631;background:linear-gradient(90deg,#4b382368,transparent);min-height:44px}
  .khCraft .kcGuide svg{width:33px;height:33px}
  .khCraft .kcGuide b{color:#f0cd89;font-size:14px}
  .khCraft .kcGuide small{margin-top:2px;font-size:12px}
  .khCraft .kcFew .kcPart{min-height:53px}
  .khCraft .kcFew .kcPart canvas,.khCraft .kcFew .kcPart svg{width:35px;height:35px}
  .khCraft .kcBill b{margin-right:auto;font-size:14px;color:#e1c18a}
  .khCraft .kcNeeds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
  .khCraft .kcPart{gap:6px;white-space:normal;min-width:0;font:13px/1.2 "Microsoft YaHei",sans-serif;color:#ebdfc4;padding:4px 6px;border:1px solid #4a4135;background:#110f0bb8;min-height:43px}
  .khCraft .kcPart svg,.khCraft .kcPart canvas{width:31px;height:31px}
  .khCraft .kcPart strong{margin-left:auto;flex:none;font-family:var(--num);font-weight:600;white-space:nowrap}
  .khCraft .kcPart small{font-size:12px;white-space:nowrap;margin-top:2px}
  .khCraft .kcPart.kcShort{border-color:#965441;background:#3e211a9c}
  .khCraft .bad,.khCraft .kcShort small{color:#ff987c}
  .khCraft .ok{color:#9bdfb0}
  .khCraft .kcScroll,.khCraft .kcList,.khCraft .kcDetail{scrollbar-color:#9c8255 #1e1914;scrollbar-width:thin;overscroll-behavior:contain}
  .khCraft .kcScroll{flex:1;padding:0 13px}
  .khCraft .kcLine{gap:9px;min-height:60px;border-bottom:1px solid #514330;padding:7px}
  .khCraft .kcLine:nth-child(odd){background:linear-gradient(90deg,#634f2d22,transparent)}
  .khCraft .kcLine span{flex:1;min-width:0}
  .khCraft .kcLine small{margin-top:3px}
  .khCraft .kcLine strong{color:#e3c789}
  .khCraft .kcLine>svg{width:40px;height:40px}
  .khCraft .kcEmpty{text-align:center;font-size:14px;color:#cabab0;line-height:1.9;padding:38px 0}
  .khCraft .kcEmpty svg{display:block;margin:0 auto 8px;width:47px;height:47px;opacity:.8}
  .khCraft>.kcFlex{margin:10px 15px 6px}
  .khCraft footer{gap:6px;min-height:55px;padding:7px 11px;border-top:1px solid #705536;background:linear-gradient(110deg,#30261c,#1e1b18)}
  .khCraft .kcNote{font-size:12px;flex:1;min-width:0;line-height:1.55;color:#d8c9ad}
  .khCraft .kcNote strong{font-size:14px}
  .khCraft .kcSoft{color:#c4a870;background:transparent;border-color:transparent;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#816344}
  .khCraft footer .btn{min-height:36px}
  @container craft (max-width:720px){
    .khCraft h3{font-size:17px;letter-spacing:1px}
    .khCraft header{height:44px}
    .khCraft header .btn:not([data-k=back]){padding:0 9px;font-size:14px}
    .khCraft .kcModes{margin-left:2px}
    .khCraft header .kcModes .btn:not([data-k=back]){min-width:50px;font-size:15px}
    .khCraft .kcTrades .btn{font-size:14px;padding-left:5px;gap:4px}
    .khCraft .kcTrades .btn svg{width:36px}
    .khCraft .kcBook{padding:8px 6px}
    .khCraft .kcBar{font-size:11.5px}
    .khCraft .kcDetail{padding:8px;gap:6px}
    .khCraft .kcPart{padding:4px;gap:3px;font-size:13px}
    .khCraft .kcPart svg,.khCraft .kcPart canvas{width:26px;height:26px}
    .khCraft .kcLead{gap:8px;padding:7px}
    .khCraft .kcLead b{font-size:17px}
    .khCraft .kcItem svg{width:46px;height:46px}
    .khCraft .kcLead p{font-size:13px}
    .khCraft .kcLine{gap:6px}
    .khCraft .kcList .btn{min-height:48px;gap:5px;padding:3px 4px}
    .khCraft .kcList .btn small{font-size:11.5px}
    .khCraft .kcLine .btn,.khCraft footer .btn{font-size:13px;padding:4px 7px}
    .khCraft footer .btn.big{font-size:15px;padding:5px 12px}
  }
  </style>`;
  // 五门手艺共用描边和铜色亮边，底色随当前职业变化。商品与材料直接取库存图标。
  const marks={
    forge:['#e5a35a','#6b361f','<path fill="#65798b" d="M3 21H36L29 27H24L26 31H31V35H11V31H15L16 26H10Z"/><path fill="#aa6131" d="M7 15 13 9 18 10 15 15Z"/><path fill="#c68942" d="M8 23 24 6 27 9 11 25Z"/><path fill="#92b4bc" d="M14 7 19 2 32 13 27 19Z"/><path stroke="#fff2bc" fill="none" d="M18 7 27 15M6 22H31M17 31H23M9 4 11 7M4 8 7 9"/>'],
    alchemy:['#68d5bd','#184745','<path fill="#407553" d="M12 24Q1 23 3 10Q16 12 12 24M24 21Q24 5 36 7Q38 18 24 21"/><path fill="#91c2b3" d="M15 5H24V15L33 28Q34 35 26 35H12Q3 34 6 28L15 15Z"/><path fill="#228673" d="M12 21Q19 25 26 21L31 30 28 33H10L8 29Z"/><path fill="#d19343" d="M13 3H26V9H13Z"/><path stroke="#e3fff1" fill="none" d="M17 11V16L14 20M12 27 11 29M21 28H22M26 30H27M28 14 33 10"/>'],
    leather:['#dfa665','#623722','<path fill="#bb6a38" d="M5 7 13 3Q19 10 26 3L34 8Q25 15 36 25L28 34Q19 26 10 35L3 25Q13 16 5 7Z"/><path stroke="#ffce76" stroke-dasharray="3 3" fill="none" d="M10 9 13 7Q19 14 26 7L30 9Q23 15 31 25L27 30Q19 24 11 30L8 25Q16 15 10 9Z"/><path stroke="#391b14" fill="none" d="M18 18C4 21 20 36 25 22"/><path fill="#dee4cf" d="M12 25 27 11Q32 9 30 13Z"/><path stroke="#fff2bb" d="M16 22 28 12"/>'],
    joinery:['#deb476','#594023','<path fill="#804a28" d="M4 22 24 12 34 18V27L15 36H8L3 31Z"/><path fill="#d18e46" d="M4 22 25 11 35 17 14 28Z"/><path fill="#e7b566" d="M4 22 13 24 17 30 13 35H7L2 30Z"/><path fill="#874422" d="M12 22 27 3 31 7 16 25Z"/><path fill="#8eb2bc" d="M13 7 21 3 31 14 26 20 15 17Z"/><path stroke="#fff2b6" fill="none" d="M15 9 24 17 28 14M10 29 9 27 6 29 9 32H12M19 30 32 24"/>'],
    cook:['#eb9078','#6b3025','<path fill="#deab65" d="M3 20Q18 5 35 20L27 27H12Z"/><path fill="#5a8248" d="M19 21Q22 9 32 11L28 19Z"/><path fill="#ae4730" d="M3 20H36Q30 31 25 31V35H13V31Q5 29 3 20Z"/><path fill="none" stroke="#fee1a0" d="M6 22H33M12 26Q20 30 27 26M13 32H24M12 12C16 8 9 7 12 3M20 11C24 6 17 6 21 2M27 10Q26 7 29 5"/>']
  };
  const crest=j=>'<svg viewBox="0 0 39 39" aria-hidden="true" stroke="#27190e" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+marks[j][2]+'</svg>';
  // 横梁上的小景独立于职业选择，窄屏裁掉两端，保留炉火、风箱和砧台。
  const lintel=`<svg class="kcFrieze" viewBox="0 0 270 54" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="kcSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#222f34"/><stop offset=".64" stop-color="#947250"/><stop offset="1" stop-color="#613220"/></linearGradient>
      <radialGradient id="kcFire"><stop stop-color="#ffe99b"/><stop offset=".42" stop-color="#f98137"/><stop offset="1" stop-color="#6b2313"/></radialGradient>
    </defs>
    <rect width="270" height="54" fill="url(#kcSky)"/><circle cx="45" cy="20" r="13" fill="#efb76a"/>
    <path fill="#b49361" d="M0 25 84 19 74 24H42L30 26ZM178 15 257 13 211 17Z"/>
    <path fill="#50584d" d="M0 13 24 28 33 25 45 28 62 13 68 20 73 16 100 34 140 54H0ZM164 47 184 26 197 34 220 17 223 21 233 14 258 32 270 8V54H163Z"/>
    <path fill="#192629" d="M0 33 17 27 44 42 86 29 157 45 211 35 234 40 270 28V54H0Z"/>
    <path fill="#2b211b" d="M87 17H185V51H87Z"/><path fill="#a54d23" d="M95 20H176V49H95Z"/>
    <path fill="#72432a" d="M110 15V1H121V18ZM148 18V3H158V18Z"/>
    <path fill="#141916" d="M66 9 76 14 100 11 133 1 168 11 193 14 203 9 196 20 181 24H87L73 20Z"/>
    <path fill="#43514d" d="M68 11 82 15 98 13 132 3 171 13 192 15 201 11 197 17 190 19H78L71 17Z"/>
    <path fill="none" stroke="#96734a" d="M69 12 78 18H191L200 12M89 17 103 12M103 17 111 10M118 17 122 7M134 17V4M147 17 144 7M161 17 155 10M177 17 166 13"/>
    <path fill="#191614" d="M85 20H93V51H85ZM104 20H109V46H104ZM128 23H132V51H128ZM154 21H181V45H154Z"/>
    <path fill="#38261b" d="M133 24H151L158 48H126Z"/><path fill="url(#kcFire)" d="M133 43Q133 28 141 28T150 43Z"/>
    <path fill="#ffda6e" d="M138 42 135 35 141 38 142 29 148 40 144 42Z"/>
    <path stroke="#1b1513" stroke-width="2" d="M79 20V28M188 19V28M159 21V28M167 21V31M174 21V32"/>
    <path fill="#e86b30" stroke="#532011" d="M75 27H82L84 31 82 36H75L73 31ZM185 27H192L194 31 192 36H185L183 31Z"/>
    <path fill="#ffde87" d="M78 27H80V35H78ZM188 27H190V35H188ZM96 26H101V36H96ZM112 25H124V35H112Z"/>
    <path fill="#211d18" d="M117 25H119V35H117ZM111 29H125V31H111Z"/>
    <path fill="#151512" d="M0 46 49 51 77 42 111 47 128 42 158 45 175 40 212 49 270 43V54H0ZM56 41 41 11 49 9 61 35 71 31 70 44ZM82 38H113L108 44H102L107 51H90L95 44H89ZM155 44H196V48H155Z"/>
    <path stroke="#d69c54" d="M86 38H113M155 43H189M130 44H157M177 47H201M64 47H79"/>
    <path fill="#171915" d="M211 51V27H207L215 11 226 30H221L231 39H220V51ZM238 51V24H233L241 3 251 24H246L256 35H247V51ZM27 50V30H21L30 8 41 31H36L45 43H33V50Z"/>
  </svg>`;
  const sceneArt='<svg class="kcScene" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">'+
    '<circle cx="332" cy="27" r="21" fill="#f6c17b" opacity=".5"/><path fill="#b89967" opacity=".6" d="M191 92 278 38 295 50 322 36 339 47 371 10 400 24V100H191Z"/>'+
    '<path fill="#48544a" d="M134 100 271 68 313 56 340 45 352 49 371 21 392 31 400 14V100Z"/><path fill="#e1c789" d="M293 65H373L345 68H245ZM321 17H282L302 19H380Z"/>'+
    '<path fill="#151d1c" d="M181 100 299 88 331 72 345 78 364 62 370 64 382 48 400 54V100ZM368 25 359 41H364L354 53H359L350 64H365V76H370V64H383L376 53H380L372 41H376ZM390 7 378 28H384L372 42H380L370 54H387V70H393V54H400V24Z"/></svg>';
  function open(back,opts={}){
    const ch=CH,scene=G,portable=!!opts.bag;
    if(!ch||!back||(!portable&&khTownBusy(scene)))return;
    const matches=jobsList.filter(j=>jobs[j].raw.includes(opts.raw));
    let job=opts.job||jobsList.find(j=>jobs[j].raw[0]===opts.raw)||matches[0]||'forge';
    let t=opts.t||1,key=opts.key||'',old=!!opts.legacy,tab=portable?(hasKit(ch)?'kit':'stock'):opts.gather?'gather':'make',batch=1,previous=null;
    let gatherKey=opts.skill,fromMaterial=false;
    let version=0;
    const btn=(id,name,on=false,disabled=false,main=false)=>`<button class="btn${main?' big':''}${on?' on':''}${['tutor','market','plan','previous'].includes(id)&&!main?' kcSoft':''}" data-k="${id}" ${disabled?'disabled':''}${on?' aria-pressed="true"':''}>${name}</button>`;

    const ico=k=>recipes[k]?icon(recipes[k]):`<canvas width="56" height="56" data-kc-mat="${k}"></canvas>`;
    const title=k=>recipes[k]?jobs[recipes[k].job].name+' · '+recipes[k].name:khEco.catalog[k].name;
    function draw(message='',failed=false,scroll=0){
      const v=++version,active=()=>v===version&&ch===CH&&scene===G&&SCREEN==='pop';
      const d=khEco.read(ch),w=d.gather.work,seq=w?.seq||0,at=clock(ch,w),skill=jobs[job],p=xp(w,job);
      const hasOld=legacy.some(x=>inherited(d.gather,x)||w?.stock[x.id]||d.gather.plans?.stock['plan-'+x.id]);
      if(portable&&!canBench(ch)&&tab==='make')tab='kit';
      if(portable&&t>2)t=1;
      const group=atTier(job,t,old),r=group.find(row=>row.key===key)||group[0];key=r.key;
      const rank=tier(job,p),next=skill.need[rank]||limit,cap=batchLimit(ch),max=Math.min(cap,available(d,r,ch.gold));
      const inTown=!khTownBusy(scene),learned=trained(d,job),teacher=khEco.get('profession').find(job);
      const total=d.gather.trades?.length||0,plans=khEco.get('plans');
      let content='',actions='',hint='',pageStyle='';
      if(tab==='gather'){
        ({key:gatherKey,content,actions,hint,style:pageStyle}=khEco.get('gather').panel(d,gatherKey,btn,ico,sceneArt))
      }else if(tab==='make'){
        const nav=jobsList.map(j=>{
          const known=trained(d,j),rank=tier(j,xp(w,j));
          return btn('job-'+j,crest(j)+'<span>'+jobs[j].name+'<small class="'+(known?'ok':'')+'">'+(known?grades[rank-1]:'未拜师')+'</small></span>',j===job)
        }).join('');
        const tabs=grades.slice(0,portable?2:4).map((s,i)=>btn('tier-'+(i+1),s,i+1===t)).join('');
        const list=group.map(row=>{
          const k=row.key,n=Math.min(cap,available(d,row,ch.gold));
          const book=t>1&&!d.gather.plans?.known['plan-'+row.id];
          const info=book?(plans.count(d,'plan-'+row.id)?'持有图纸':'图纸未学'):!learned?'需拜师':n?'可做 '+n+' 批':p<row.need?'需 '+row.need+' 点':stock(w,row.id)+row.out>stockLimit?'已满':workFee(row)>ch.gold?'工费不足':'缺料';
          return btn('item-'+k,icon(row)+'<span>'+row.name+'<small>'+info+' · 有 '+stock(w,row.id)+'</small></span>',k===key)
        }).join('');
        const needs=r.input.map(([k,n])=>{
          const row=recipes[k],have=row?stock(w,k):d.mats[k]||0,required=n*batch,lack=required-have;
          const more=lack>0?'缺 '+lack+' 件':row?jobs[row.job].name+'配方':'已备齐';
          const body=ico(k)+'<span>'+(row?row.name+' ›':title(k))+'<small>'+more+'</small></span><strong class="'+(lack>0?'bad':'ok')+'">'+have+' / '+required+'</strong>';
          const tag=row?'button':'div';
          return '<'+tag+' class="'+(row?'btn ':'')+'kcPart'+(lack>0?' kcShort':'')+'"'+(row?' data-k="part-'+k+'"':'')+'>'+body+'</'+tag+'>'
        }).join('');
        const goal=!learned?'已学 '+total+' / 2 门':p<r.need?'此配方需熟练度 '+r.need:rank<4?'距'+grades[rank]+'还差 '+(next-p)+' 点':'已达特级';
        const cost='<div class="kcBar"><span>'+skill.name+'　熟练度</span><span>'+p+' / '+limit+'</span></div><i class="kcLevel"><u style="width:'+p*100/limit+'%"></u></i>';
        let guide='';
        if(r.input.length<=2){
          const lesson=!learned&&teacher,need=r.input.find(([k,n])=>(recipes[k]?stock(w,k):d.mats[k]||0)<n*batch);
          const line=lesson?'向'+teacher.who+'学习'+skill.name:need?'缺少'+title(need[0]):max>0?'当前可做 '+max+' 批 · 共 '+max*r.out+' 件':!qualified(d,r)?'学习条件':'制品已满';
          const caption=lesson?teacher.area+' · 已选 '+total+' / 2 门生产职业':need?(portable?'回城购买或在野外采集':'可在拍卖行购买，或在野外采集'):max>0?'本批完成后共持有 '+(stock(w,r.id)+batch*r.out)+' 件':!qualified(d,r)?skill.name+'熟练度 '+r.need+(t>1?' · 需要对应图纸':''):'先腾出制品容量';
          guide='<div class="kcGuide">'+khMenuArt.icon(lesson?'book':need?'browse':'stash')+'<span><b>'+line+'</b><small>'+caption+'</small></span></div>'
        }
        content='<div class="kcSheet"><nav class="kcTrades">'+nav+'</nav>'+
          '<div class="kcBook">'+cost+'<div class="kcFlex">'+tabs+'</div><div class="kcList scroll">'+list+'</div><div class="kcGoal">'+goal+'</div></div>'+
          '<div class="kcDetail"><div class="kcLead">'+sceneArt+'<div class="kcItem">'+icon(r)+'</div><div>'+
          '<div class="kcTitle"><b>'+label(r)+'</b><small>'+period(r)+(workFee(r)?' · 工费 '+workFee(r)*batch+' 金':'　每批 '+r.out+' 件')+'</small></div><p>'+describe(r)+'</p></div></div>'+
          '<div class="kcBill"><b>所需材料</b><span>'+batch+' 批 · 产 '+batch*r.out+' 件　持有 / 所需</span></div>'+
          '<div class="kcNeeds'+(guide?' kcFew':'')+'">'+needs+'</div>'+guide+'</div></div>';
        const sheet=t>1?plans.inspect(ch,'plan-'+r.id):null;
        const lock=!qualified(d,r),part=r.input.find(([k,n])=>recipes[k]&&stock(w,k)<n*batch);
        const missing=part||r.input.find(([k,n])=>!recipes[k]&&(d.mats[k]||0)<n*batch);
        const external=part&&!trained(d,recipes[part[0]].job);
        hint=old&&t===1&&!inherited(d.gather,r)?'此旧配方仅原学徒保留。':!learned?(teacher?teacher.area+' · '+teacher.who+' 可传授'+skill.name:'回主城拜师后可制作'):
          sheet&&!sheet.learnedPlan?(sheet.canLearn?'图纸已持有，学习后才能制作。':sheet.learnReason+' · '+sheet.source):
          external?'缺少'+title(part[0])+'，可向其他工匠购买。':lock?'需'+skill.name+'熟练度 '+r.need:part?'还缺 '+(batch*part[1]-stock(w,part[0]))+' 件，点选「'+title(part[0])+'」制作。':
          ch.gold<workFee(r)*batch?'工费还差 '+(workFee(r)*batch-ch.gold)+' 金。':
          max<batch?(stock(w,r.id)+batch*r.out>stockLimit?'成品已达存放上限。':'原料不足，可在拍卖行补齐。'):
          (p<limit?'每批熟练度 +'+Math.min(limit-p,r.xp)+'。':'熟练度已满。')+(r.usedBy?'还可用于制作'+title(r.usedBy)+'。':'做好后存入制品包。');
        const shop=!portable&&khEco.get('market')?.open;
        actions=(previous?btn('previous','返回原配方'):'')+
          (portable?'':sheet?btn('plan',sheet.learnedPlan?'已学图纸':sheet.canLearn?'学习图纸':'查看图纸',false,false,sheet.canLearn):
            teacher?btn('tutor',learned?'导师':'前往拜师',false,false,!learned):'')+
          (shop?(!learned?btn('buy-'+r.id,'购买制品'):missing?btn('buy-'+missing[0],'买'+title(missing[0]).split(' · ').pop(),false,false,true):btn('market','拍卖行')):'')+
          (learned&&(!sheet||sheet.learnedPlan)?btn('batch',batch+' 批 ▾',false,max<2)+btn('make','制作 '+(batch*r.out)+' 件',false,lock||max<batch,true):'')
      }else if(tab==='stock'){
        const rows=all.filter(row=>stock(w,row.id)).sort((a,b)=>b.t-a.t);
        content='<div class="kcScroll scroll">'+(rows.map(row=>{
          const q=inspect(ch,row.id),packed=q.bound;
          return `<div class="kcLine">${icon(row)}<span><b style="color:${hue[row.t-1]}">${label(row)}</b>　× ${stock(w,row.id)}<small>${describe(row)} · ${period(row)}${!q.canUse&&!row.part&&!packed?' · '+q.useReason:''}${row.usedBy?' · 可制'+recipes[row.usedBy].name:''}</small></span>${!portable?btn('part-'+row.id,'配方')+btn('sell-'+row.id,'出售'):''}${row.part?'':btn('use-'+row.id,packed?'已装备':row.slot==='常备'?'安装':'使用',false,!q.canUse,q.canUse)}</div>`
        }).join('')||'<div class="kcEmpty">'+khMenuArt.icon('stash')+'还没有制品<br>在主城「工坊」的「生产」页制作第一件商品。</div>')+'</div>';
        hint='同类效果只保留一种。战场和竞技场不生效。脱战后可在背包的「生活制品」页使用。';
      }else if(tab==='kit'){
        content='<div class="kcScroll scroll">'+kitRows(ch,w,at,btn)+'</div>';
        hint='调节按钮可循环切换，关闭后不再自动消耗。';
      }else if(tab==='buff'){
        const rows=Object.values(w?.buffs||{}).filter(f=>left(f,at));
        content='<div class="kcScroll scroll">'+(rows.map(f=>{
          const row=recipes[f.id];
          return `<div class="kcLine">${icon(row)}<span><b>${label(row)}</b> · ${row.slot}<small>${describe(row)}</small></span><strong>${f.n?'余 '+f.n+' 次':left(f,at)<60000?'余 '+Math.ceil(left(f,at)/1000)+' 秒':'余 '+Math.ceil(left(f,at)/60000)+' 分钟'}</strong></div>`
        }).join('')+(w?.bag?`<div class="kcLine">${icon(recipes['pack'+w.bag])}<span>行囊扩容 · 容量 +${w.bag*2} 格</span><strong>永久</strong></div>`:'')||
          '<div class="kcEmpty">'+khMenuArt.icon('goods')+'暂无生效制品<br>使用成品后，在此查看效果和剩余时间。</div>')+'</div>';
        hint='时长按现实时间计算。重新打开可刷新剩余时间。';
      }else{
        const tabs=grades.map((s,i)=>btn('tier-'+(i+1),s,i+1===t)).join('');
        const rows=jobsList.filter(j=>trained(d,j)).map(j=>{
          const q=order(j,t,at),row=recipes[q.id],n=freeStock(ch,d,q.id),done=w?.orders[j]===q.day;
          return `<div class="kcLine">${icon(row)}<span><b>${label(row)}</b>　× 1<small>${jobs[j].buyer} · 可交付 ${n}</small></span>
            <strong>${q.pay} 金</strong>${btn('part-'+q.id,'配方')}${btn('order-'+q.id,done?'已交付':'交付',false,done||!n,!done&&!!n)}</div>`
        }).join('');
        content=`<div class="kcFlex">${tabs}</div><div class="kcScroll scroll">${rows||'<div class="kcEmpty">'+khMenuArt.icon('quest')+'向主城导师学习生产职业后，即可接取该门委托。</div>'}</div>`;
        hint='已学职业每天各一单，任选一档交付 1 件。每日零点（东八区）更换委托。'
      }
      const modes=portable?'':'<nav class="kcModes" aria-label="生活职业">'+btn('makeTab','生产',tab==='make')+btn('gather','采集',tab==='gather')+'</nav>';
      const tabs=(portable&&canBench(ch)?btn('makeTab','配方',tab==='make'):'')+
        (hasOld&&tab==='make'?btn('legacy',old?'回新版':'旧艺',old):'')+
        btn('stock','制品包',tab==='stock')+btn('buff','生效中',tab==='buff')+(hasKit(ch)?btn('kit','常备',tab==='kit'):'')+
        (portable?'':btn('orders','委托',tab==='orders'));
      const theme=tab==='gather'?'--metal:#8bdab6;--wash:#20463e;--tier:#f7e6bd':`--metal:${marks[job][0]};--wash:${marks[job][1]};--tier:${hue[t-1]}`;
      const backLabel=fromMaterial?'返回采集':opts.gather&&opts.skill?'返回导师':'返回';
      popup('',style+pageStyle+`<section class="khCraft" data-job="${tab==='gather'?gatherKey:job}" style="${theme}"><header><h3>${khMenuArt.icon('auction')}${portable?'随身工坊':'生活工坊'}</h3>${modes}${lintel}${tabs}${btn('back',backLabel)}</header>
        ${content}<footer><span class="kcNote" role="status"><span class="${message?(failed?'bad':'ok'):''}">${message||(tab==='gather'?hint:khEco.clockHint(at)||hint)}</span></span>${actions}</footer></section>`,[]);
      const root=$('#pbody'),list=root.querySelector('.kcScroll')||root.querySelector('.kcList');
      if(list)list.scrollTop=scroll;
      for(const cv of root.querySelectorAll('[data-kc-mat]'))khEco.get('art')?.icon?.(cv.getContext('2d'),cv.dataset.kcMat,28,28,54);
      for(const cv of root.querySelectorAll('[data-kc-node]'))khEco.get('art')?.node?.(cv.getContext('2d'),cv.dataset.kcNode,1,60,60,114,0);
      function submit(a,text){
        if(!active())return;
        const ok=act(ch,{...a,seq});
        batch=1;
        if(ok&&a.kind==='use'&&['常备','架台'].includes(recipes[a.id].slot))tab='kit';
        draw(ok?text:khEco.clockHint(at)||'操作未完成，请核对库存、等级和存档。',!ok,list?.scrollTop||0)
      }
      for(const b of root.querySelectorAll('.btn'))b.onclick=()=>{
        if(!active()||!b.isConnected||b.disabled)return;
        const [op,k]=b.dataset.k.split('-');
        if(op==='back'){
          if(fromMaterial){fromMaterial=false;tab='gather';previous=null;batch=1;return draw()}
          version++;return back()
        }
        if(op==='gather'||tab==='gather'){
          if(portable||khTownBusy(scene))return;
          if(op==='findTutor')return khEco.get('profession').visit(gatherKey);
          if(op==='recipe'){
            // 针对该材料寻找实际消耗它的配方，优先同档主料职业。
            const id=khEco.catalog[k],main=jobsList.find(j=>jobs[j].raw[0]===gatherKey);
            const rows=modern.filter(row=>row.input.some(([mat])=>mat===k));
            const row=rows.find(a=>a.job===main&&a.t===id.tier)||rows[0];
            if(!row)return;
            job=row.job;t=row.t;key=row.key;old=false;batch=1;previous=null;tab='make';fromMaterial=true;
            return draw()
          }
          if(op==='pick'||op==='gather'){
            if(op==='pick')gatherKey=k;
            tab='gather';fromMaterial=false;previous=null;batch=1;return draw()
          }
        }
        if(op==='legacy'){old=!old;key='';previous=null;batch=1;return draw()}
        if(op==='cfg'){
          const ok=configure(ch,seq,k,k==='beat'?null:nextSetting(w.kit,k));
          return draw(ok?k==='beat'?'全队鼓舞 12 秒。':'设置已保存。':'操作失败，请检查场景、库存和冷却。',!ok)
        }
        if(op==='bench'){tab='make';t=1;old=false;key='';batch=1;return draw()}
        if(op==='use'){
          const row=recipes[k],old=w.buffs[row.slot],replace=old&&left(old,at)?old.id:null;
          if(row.repairMode){
            const live=read(ch);
            if(seq!==live?.seq||useReason(ch,live,row,clock(ch,live)))return draw('当前无法维修。',true);
            version++;
            const top=list?.scrollTop||0;
            return khEco.get('repair').open(row.repairMode,()=>{if(CH===ch&&scene===G)draw('',false,top)})
          }
          const use=()=>submit({kind:'use',id:k,replace},label(row)+'已生效 · '+period(row));
          if(!replace)return use();
          const top=list?.scrollTop||0;
          let asked=true;
          KhPlate.page('替换'+row.slot+'效果？',{bg:khReplaceBg(row.slot),cap:row.slot,seal:'替换'},khPlateSwap(icon(recipes[replace]),icon(row))+
            '<div class="note">'+label(recipes[replace])+'的剩余效果将清除。</div><div class="plLine"><b>'+label(row)+'</b><em>'+describe(row)+' · '+period(row)+'</em></div>',[
            {t:'确认替换',big:true,fn:()=>{if(asked){asked=false;use()}}},
            {t:'取消',fn:()=>{if(active()&&asked){asked=false;draw('',false,top)}}}
          ]);
          return
        }
        if(op==='make'&&canMakeHere(ch,r)){
          const count=batch,fee=workFee(r)*count;
          const make=()=>submit({kind:op,id:r.id,count},label(r)+' × '+(count*r.out)+' 已收入制品包'+(fee?' · 工费 '+fee+' 金':''));
          if(!fee)return make();
          const top=list?.scrollTop||0;
          let asked=true;
          KhPlate.page('确认制作',{bg:'bench',cap:skill.name,seal:'制作'},khPlateOn(icon(r))+
            '<div class="note">'+label(r)+' × '+count*r.out+' · 成功才收工费</div>'+
            '<div class="plLine">工费<em>'+fee+' 金</em></div><div class="plLine">制作后余款<em>'+(ch.gold-fee)+' 金</em></div>',[
            {t:'支付并制作',big:true,fn:()=>{if(asked&&active()){asked=false;make()}}},
            {t:'取消',fn:()=>{if(asked&&active()){asked=false;draw('',false,top)}}}
          ]);return
        }
        if(!portable&&inTown){
          if(op==='tutor')return khEco.get('profession').visit(job);
          if(op==='plan'){
            batch=1;version++;
            return plans.open(ch,'plan-'+r.id,id=>{
              if(CH!==ch||G!==scene)return;
              key=recipes[plans.catalog[id].recipe].key;draw()
            })
          }
          if(['market','buy','sell'].includes(op)){
            batch=1;version++;
            const top=list?.scrollTop||0;
            return khEco.get('market').open(()=>{if(CH===ch&&G===scene)draw('',false,top)},{mat:k,sell:op==='sell'})
          }

          if(op==='order'){
            const row=recipes[k],q=order(row.job,t,at),worth=Math.round(khEco.get('market').reference(k)||row.marketPrice||0);
            const give=()=>submit({kind:'deliver',id:k,day:q.day},'已交付'+label(row)+'，获得 '+q.pay+' 金');
            // 值钱的再问一句，免得顺手点掉
            if(!(worth>=100&&worth>q.pay))return give();
            const top=list?.scrollTop||0;
            let asked=true;
            const once=fn=>()=>{if(asked&&active()){asked=false;fn()}};
            KhPlate.page('真要交付？',{bg:'bench',cap:jobs[row.job].buyer,seal:'委托'},khPlateOn(icon(row))+
              '<div class="note">'+label(row)+' × 1，交了就没了。</div>'+
              '<div class="plLine">委托给<em>'+q.pay+' 金</em></div><div class="plLine">拍卖行现价约<em>'+worth+' 金</em></div>',[
              {t:'交付',fn:once(give)},
              {t:'去拍卖行卖',big:true,fn:once(()=>{batch=1;version++;khEco.get('market').open(()=>{if(CH===ch&&G===scene)draw('',false,top)},{mat:k,sell:true})})},
              {t:'取消',fn:once(()=>draw('',false,top))}
            ]);
            return
          }
        }
        if(op==='batch'){
          batch=batch===1?Math.min(max,5):batch<max?max:1;
          return draw()
        }
        batch=1;
        if(op==='part'){
          if(tab==='make')previous={job,t,key,old};
          const row=recipes[k];
          job=row.job;t=row.t;key=row.key;old=row.legacy;tab='make'
        }else if(op==='previous'&&previous){
          ({job,t,key,old}=previous);previous=null
        }else{
          previous=null;
          if(op==='job'){job=k;key=''}
          if(op==='tier'){const i=group.indexOf(r);t=+k;key=atTier(job,t,old)[i]?.key||''}
          if(op==='item')key=k;
          if(['stock','buff','orders','kit','makeTab'].includes(op)){
            fromMaterial=false;tab=op==='makeTab'?'make':op
          }
        }
        draw('',false,op==='item'?list?.scrollTop||0:0)
      }
    }
    draw()
  }
