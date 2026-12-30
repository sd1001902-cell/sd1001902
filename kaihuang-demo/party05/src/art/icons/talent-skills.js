// 天赋树。学会招式和改变现有招式的节点直接显示对应招式，其他节点用主图与强化细节表达机制。
{
  const paper='#fff9da',metal='#c0edff',gold='#ffc052',red='#ff573d',jade='#baff88';
  const same={p1b:'grove',p39:'hexflame',p29:'prayershield',p19:'sprout',l29:'holyspring',m29:'frostbolt',m19:'firering',m39:'thunderlock',r39:'windblade'};
  const rows={
    w1:['#31587d',metal,'plate fury doubleShield - buckler/edge oath/clock shock/flare wall/heart disc plate/rage -'],
    w2:['#aa4824',gold,'saber/flare quake plate/crack - wound mountain/edge helmet/crack shoe/dust sweep banner/rage -'],
    w3:['#b11d33',red,'saber/speed drop/spark heart/rage - fang/drop wave/clock - cup/drop tide drop/flare wave/crown'],
    l1:['#755430',gold,'plate/plus crown/sound flame/ground - shrine/ground shield/clock flame/crack hand/heart horn/sound plate/seal shield/return'],
    l2:['#af7722',gold,'hand/plus gem/drop hour/speed - sun/stack hand/clock cup/shine mirror/heart - heart/plus -'],
    l3:['#993624',gold,'hammer/edge saber/spark seal - seal/double hammer/speed seal/flare shield/seal shoe/fire scales/shine -'],
    h1:['#206480',metal,'eye/sight bow/speed arrow/stack - iris plate/arrow bow/double arrow/return rain/eye eagle bow/sight'],
    h2:['#356449',jade,'paw arrow/paw eye/paw - fang/speed jaw/drop horn/paw shield/paw jaw/crack heart/paw paw/crown'],
    h3:['#28765a',jade,'arrow/edge shoe/speed arrow/poison - bone/poison trap/chain trap/flare snake/speed twinArrow vial/stack -'],
    r1:['#853044','#ffb2cb','saber/drop eye/ice knife/return - shoe/return heart/knife skull/chain ghost/curl knife/crack skull/edge -'],
    r2:['#396721',jade,'vial/skull vial/clock drop/bolt - drop/stack cloud/clock heart/poison face/down shoe/poison skull/poison bug/cloud'],
    r3:['#48337b','#d3aaff','breath shoe/curl ghost/edge - ghost/double wing/clock knife/curl mask/cloud - wing/bolt mask/speed'],
    p1:['#27775b',jade,'hand/shine leaf/clock group/plus - leaf/drop flower/double flower/plus shield/leaf - cup/leaf -'],
    p2:['#375c98',metal,'shield/plus hour/shield shield/heart - heart/return bell/sound shield/stack hand/shield - oath/star bell/double'],
    p3:['#6e3386','#edabff','sun/bolt moon/spark flame/eye - skull/fire ghost/clock flame/double cup/ghost - heart/moon -'],
    m1:['#ad3216',gold,'flame/spark heart/fire beads - log/fire flame/crown arrow/fire shoe/comet - sun/crack -'],
    m2:['#1b6194',metal,'crystal/edge snow/ground crystal/crack - icefan flake/clock snow/crack plate/ice - heart/ice -'],
    m3:['#4b3593','#cfa6ff','bolt/speed orb/curl orb/bolt - bolt/stack zigzag thunder shoe/bolt - heart/bolt -'],
    // 术士两系。折磨紫底绿纹，召唤赭底金纹
    k1:['#4b2f8a','#b8f27c','heart/poison shield/ghost ghost/plus shoe/speed - fury/stack hour/chain hand/ghost vial/chain ghost/double ghost/crack fury/skull cloud/skull bone/ghost'],
    k2:['#a4531b','#ffd27c','fang/star heart/shield banner/spark plate/paw - paw/edge hour/paw paw/double jaw/eye seal/crown wing/crown jaw/flare heart/paw horn/sound']
  };
  // 独立的轮廓。强化符画在左右留白处，避免与天赋层数、点数覆盖。
  const motifs={
    plate:'M-3 -9L-4 -6H4L3 -9L9 -6L7 -2L5 -3L6 6L0 9L-6 6L-5 -3L-7 -2L-9 -6Z',
    helmet:'M-8 6V-3Q0 -14 8 -3V6L3 9L5 0L1 1V7H-1V1L-5 0L-3 9Z',
    oath:'M-6 9V-1H-9L-4 -6L0 -10L4 -6L9 -1H6V9L0 4Z',
    wall:'M-9 7V-7H-5V-3H-2V-8H2V-3H5V-7H9V7H3V1H-3V7Z',
    saber:'M-8 4L-3 2Q2 -8 9 -9Q10 2 0 5L2 9L-4 6L-8 9Z',
    hammer:'M-8 7L0 -2L-6 -7L-1 -10L9 0L6 5L2 1L-5 10Z',
    banner:'M-6 9V-10Q-2 -7 9 -8L6 -4L9 0Q-1 -2 -4 2V9Z',
    mountain:'M-11 6L-6 -4L-4 -1L1 -10L6 0L8 -3L11 6Z',
    wave:'M-10 6C-4 5 -7 -8 4 -8Q10 -8 10 -2Q3 -6 3 1Q2 7 10 6Q5 12 -10 6Z',
    cup:'M-8 -7H8Q7 2 2 3V6L6 9H-6L-2 6V3Q-7 2 -8 -7Z',
    shrine:'M-9 -3L-5 -7L0 -10L5 -7L9 -3H5V4H8V7H-8V4H-5V-3ZM-2 -2V4H2V-2Z',
    crown:'M-9 -6L-4 -1L0 -9L4 -1L9 -6L6 7H-6Z',
    hand:'M-8 3L-9 -1L-6 -2L-5 -7L-3 -7V-2L-2 -9H0L1 -3L2 -8H4V-2L6 -5L8 -3L6 5L3 9H-4Z',
    horn:'M-9 4L-4 1Q-2 -5 4 -9L10 4Q4 2 -2 5L-1 9H-5L-6 6L-9 7Z',
    scales:'M0 -9L3 -6H8V-4H2V6L6 8H-6L-2 6V-4H-8V-6H-3ZM-7 -3L-10 3Q-7 8 -4 3ZM7 -3L4 3Q7 8 10 3Z',
    wing:'M-7 9Q-9 -7 10 -9L6 -3H9L2 2L6 3L-1 6L-2 9Z',
    eagle:'M-9 6L-6 1H-9Q-2 -11 5 -6L10 1L5 0L5 4L1 2L0 9Z',
    fang:'M-8 -7L5 -8Q8 1 -6 10Q-1 0 -8 -7Z',
    jaw:'M-9 -5Q0 -11 9 -5L6 4L3 -2H-3L-6 4ZM-7 7L-4 2L-1 5H2L4 2L7 7Q0 11 -7 7Z',
    bone:'M-7 3L3 -6Q3 -12 7 -8Q12 -5 7 -3L-3 6Q-2 12 -7 8Q-12 5 -7 3Z',
    trap:'M-9 -4L-6 1L-4 -5L0 2L4 -5L6 1L9 -4L8 5L0 8L-8 5Z',
    snake:'M-5 10Q8 4 -1 2C-13 0 -5 -7 -1 -7L2 -10L8 -5L2 -2L-1 -4Q-5 -2 1 -1C14 0 6 10 -5 10Z',
    vial:'M-3 -9H3V-6H2V-3Q11 2 6 7Q0 11 -6 7Q-11 2 -2 -3V-6H-3Z',
    ghost:'M-8 8V-1Q-8 -10 0 -10Q8 -10 8 -1V8L4 5L0 9L-4 5Z',
    face:'M-8 -5Q0 -12 8 -5L6 5L0 9L-6 5Z',
    mask:'M-9 -6L-2 -8L0 -4L3 -8L9 -6L7 5L0 9L-7 5Z',
    knife:'M-6 9L-3 4L-7 0L-2 1L6 -10L7 -3L1 4L4 8L-1 6Z',
    arrow:'M-9 8L-7 2L-5 3L2 -4L-1 -6L9 -9L6 1L4 -2L-3 5L-2 7Z',
    bolt:'M-1 -10H8L2 -2H7L-6 11L-2 2H-8Z',
    leaf:'M-8 7Q-11 -4 2 -6L8 -10Q13 6 -5 7L-8 10L-3 2L3 -4Z',
    crystal:'M0 -11L6 -3L4 6L0 10L-5 5L-6 -3Z',
    bell:'M-9 5L-6 1Q-6 -7 -2 -7L0 -10L2 -7Q6 -7 6 1L9 5ZM-3 6H3Q0 12 -3 6Z',
    log:'M-8 8L-10 3L6 -8L10 -4ZM-9 -3L-6 -7L9 3L5 8Z',
    gem:'M-9 -3L-5 -8H5L9 -3L0 9Z',
    hour:'M-7 -8H7L5 -4L2 0L6 5L7 8H-7L-6 5L-2 0L-5 -4Z'
  };
  function glyph(id,a,b){
    if(motifs[id]){
      S(motifs[id],a,1.2);
      if(['ghost','mask','face'].includes(id))F('M-6 -3L-1 -1V1L-5 0ZM6 -3L1 -1V1L5 0Z',K);
      else if(id==='eagle')F('M-3 -4L3 -3L2 -1Z',K);
      else if(id==='vial')F('M-5 2H5Q6 8 0 8Q-6 8 -5 2','#369026');
      else if(id==='crystal'||id==='gem')F('M-5 -3H0V8ZM0 -9V-3H5Z',paper);
      else if(['plate','helmet','cup','hand','hour','shield','bell','crown'].includes(id))L('M-4 -2L0 0L4 -2M-3 3L0 4L3 3',b,1.6);
      else star4(-2,0,3,whiteInk);
      return
    }
    switch(id){
      case 'drop':drop(0,0,1.55,a,paper);break;
      case 'heart':heart(0,1,1.95,a,paper);break;
      case 'flame':flame(0,3,1.42,a,paper,red);break;
      case 'shield':shield(0,0,1.22,0,a,b,gold);break;
      case 'doubleShield':for(const i of [-1,1])shield(i*4,i*2,.92,i*.27,a,b,gold);break;
      case 'buckler':case 'disc':case 'seal':case 'mirror':case 'orb':case 'sun':case 'iris':
        if(id==='sun')burst(0,0,11,6,10,gold,.8);
        if(id==='seal')burst(0,0,10,8,6,a,.9);
        E(0,0,8,id==='mirror'?10:8,id==='iris'?metal:a,1.1);
        E(0,0,6,id==='mirror'?8:6,b,1);
        if(id==='iris'){E(0,0,2,6,K,0);E(-2,-3,2,2,paper,0)}
        else if(id==='buckler'||id==='disc'){L('M0 -7V7M-7 0H7',a,1.6);E(0,0,3,3,gold,1)}
        else if(id==='mirror')L('M-4 2L2 -5M-2 5L4 -2',paper,1.8);
        else star4(0,0,id==='sun'?8:6,paper);
        break;
      case 'paw':E(0,4,6,4,a,1);for(let i=0;i<4;i++)E((i-1.5)*4.6,Math.abs(i-1.5)*3-7,2.4,3.7,a,1,(i-1.5)*.31);break;
      case 'bow':LL('M-6 -9Q12 0 -6 9',a,2.8);L('M-6 -9V9',paper,1);LL('M-9 0H8',gold,1);break;
      case 'eye':S('M-11 0Q0 -13 11 0Q0 13 -11 0Z',paper,1);E(0,0,5,5,a,1);E(0,0,2,4,K,0);break;
      case 'snow':case 'flake':for(let i=0;i<6;i++)T(0,0,i*PI/3,1,()=>{L('M0 0V-10M-3 -7L0 -4L3 -7',a,1.9);if(id==='flake')E(0,-8,1.5,1.5,paper,0)});break;
      case 'flower':for(let i=0;i<6;i++)T(0,0,i*PI/3,1,()=>E(0,-5,3.6,4.8,a,1));E(0,0,3,3,gold,.9);break;
      case 'skull':skull(0,1,1.4);break;
      case 'group':for(const i of [-1,1,0])fig(i*6,i===0?1:-2,i===0?1.16:.75,i===0?paper:a);break;
      case 'bug':E(0,1,5,8,a,1);LL('M0 -7V8M-4 -3L-8 -6M4 -3L8 -6M-5 2H-9M5 2H9M-4 5L-7 8M4 5L7 8',b,1.2);break;
      case 'cloud':for(const i of [-1,1,0])E(i*5,i===0?-2:2,5,5,a,.8);break;
      case 'moon':S('M0 -10Q-6 5 9 3C3 16 -16 5 -8 -6Z',a,1);break;
      case 'shoe':boot(-1,-1,-.35,1.16,a,b);break;
      case 'twinArrow':case 'rain':case 'icefan':case 'beads':
        for(const i of (id==='twinArrow'?[-1,1]:[-1,0,1]))T(i*5,0,id==='rain'?2.92:i*.34,id==='beads'?.66:.78,()=>{
          if(id==='icefan'||id==='twinArrow')glyph(id==='icefan'?'crystal':'arrow',a,b);
          else if(id==='rain')arrow(13,a);else E(0,-i*6,4,4,i?gold:red,1)
        });break;
      case 'fury':case 'shock':case 'quake':case 'wound':case 'zigzag':case 'thunder':
        if(id==='fury'||id==='shock')burst(0,0,11,5,id==='fury'?7:5,id==='fury'?red:gold,1);
        if(id==='wound'){for(let i=-1;i<=1;i++)T(i*4,0,.4,1,()=>F('M-1 -5L2 -10V6L-1 10Z',red));break}
        LL(id==='zigzag'?'M-9 -4L-4 4L1 -6L5 4L10 -5':id==='quake'?'M-10 3H-5L-2 -7L1 7L4 0H10':'M4 -10L-3 -2H4L-5 10',id==='fury'?paper:a,2.6);break;
      case 'breath':case 'tide':for(let i=-1;i<=1;i++)T(0,i*5,0,1,()=>LL(id==='tide'?'M-7 0Q-3 -5 0 0T8 0':'M-8 1H4Q10 0 5 -3',a,1.5));break;
      default:throw Error('缺失天赋图 '+id)
    }
  }
  const whiteInk='#fffdf1';
  const details={edge:'knife',poison:'drop',rage:'flame',ice:'crystal',seal:'seal',fire:'flame',leaf:'leaf',shield:'shield',paw:'paw',bolt:'bolt',heart:'heart',eye:'eye',ghost:'ghost',drop:'drop',skull:'skull',knife:'knife',crown:'crown',moon:'moon',cloud:'cloud'};
  const trails={
    speed:'M-12 1L-4 -8M-9 6L-4 0M-6 8L1 0',clock:'M5 0V6L9 7',stack:'M-9 2L-6 0L-3 2M-9 6L-6 4L-3 6M-9 10L-6 8L-3 10',
    sound:'M6 -6Q11 -1 6 5M9 -8Q15 -1 9 7',plus:'M5 1V10M1 5H9',down:'M5 -1V8M1 5L5 9L9 5',
    ground:'M-10 4Q-4 10 9 4M-6 9H6',crack:'M-1 -10L2 -4L-2 -1L2 2L-3 9',chain:'M-9 7L-4 2M-3 8L6 -1M5 5L10 0',
    curl:'M-9 -1Q-11 9 0 8Q10 8 9 2Q8 -1 5 1',return:'M-8 6C8 14 15 -4 3 -5M6 -9L2 -5L6 -2',
    dust:'M-10 4L-8 4M-7 7L-3 7M-9 1H-1',comet:'M-12 2L-2 -5L-6 2L-1 1L-7 9',
    arrow:'M-9 8L8 -6M4 -7H9L7 -2',sight:'M0 -10V-4M0 4V10M-10 0H-4M4 0H10'
  };
  for(const [prefix,[bg,col,spec]] of Object.entries(rows)){
    const slots=spec.split(' ');
    slots.forEach((r,i)=>{
      if(r==='-')return;
      const id=prefix+(i+1).toString(16),[main,effect]=r.split('/');
      skillArt('tx_'+id,bg,mix(bg,.26),()=>{
        const detail=details[effect],pair=effect==='double',side=effect==='speed'||effect==='stack'||effect==='sound';
        if(pair)T(-3,-3,-.34,.8,()=>glyph(main,col,bg));
        T(pair?3:detail?-1.6:side?1.5:0,pair?3:detail?-1.4:0,pair?.28:0,pair?.76:detail?.87:side?.88:1,()=>glyph(main,col,bg));
        if(detail)T(5,4,.11,.59,()=>glyph(detail,['fire','drop','heart','rage'].includes(effect)?red:effect==='poison'?jade:effect==='ice'?metal:gold,bg));
        else if(trails[effect]){
          if(effect==='clock')E(5.3,5,5.3,5.3,'#30223b',.9);
          LL(trails[effect],effect==='crack'?red:paper,1.55)
        }else if(effect==='spark'||effect==='star'||effect==='shine'||effect==='flare'){
          const x=effect==='shine'?-5:5,y=effect==='star'?4:-4;
          if(effect==='flare')T(x,y,0,.6,()=>burst(0,0,9,4,7,gold,1));
          star4(x,y,5,paper);star4(-x,-y,2,paper)
        }
      })
    })
  }
  // 两个替换招式需要在技能轮盘上读出运动方向。
  skillArt('tx_w19','#995b27','#281524',()=>{
    F('M-12 -1Q-3 -15 9 -4Q0 -10 -12 2M11 1Q5 12 -10 6Q1 16 11 1',gold);
    T(1,-1,-.68,.94,()=>{c.scale(.75,1);glyph('disc',metal,'#375c9c')});
    L('M-10 4L-5 2M-9 0L-4 -2',paper,1.2);star4(6,0,3)
  });
  skillArt('tx_w29','#a83211','#2a0910',()=>{
    F('M-11 5L-6 -3L-2 1L2 -8L9 5Z','#733629');
    S('M-10 -3Q-6 5 11 -1Q6 10 -11 5L-6 2Z',gold,1);F('M-10 5Q3 6 11 -1Q4 9 -10 5Z',paper);
    star4(3,1,4);L('M-5 -8L-1 -3M6 -6L5 -3',red,1.7)
  });
  for(const [id,ic] of Object.entries(same))if(SKP[ic])SKP['tx_'+id]=SKP[ic];
}
