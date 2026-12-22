  // 缩略冠、肩片和衣扣共享团本物品配色。英雄物品由 item 换回原型，旧武器和散件仍走原图。
  function showSuit4(it,pair,gem,blend){
    const slot=it.slot,cls=it.setCls,t=it.setTier;
    if(!['head','shoulder','chest','hands','legs','feet'].includes(slot))return false;
    const [a,d,g,h]=it.look.pal,w='#fff1d1',b=blend(a,w,.43),light=blend(h,w,.62),ink='#191625';
    const key=cls+t;
    function crest(x,y,r){
      T(x,y,0,r,()=>{
        if(cls==='warrior'){
          S('M-3 -2L0 -3L3 -2V.5L0 3.6L-3 .5Z',g,.77);
          F('M-2 -1L0 -.2L2 -1V0L0 2.3L-2 0Z',d);
          L('M0 -2V.7',h,.9);
        }else if(cls==='paladin'){
          burst(0,0,3.7,2,8,g,.7);E(0,0,1.8,1.8,h,.55);star4(0,0,1.5,w);
        }else if(cls==='hunter'){
          S('M-3 -2L0 -.6L3 -2L0 3.4Z',g,.7);
          S('M-2 -3L0 -2L2 -3L0 .8Z',h,.7);
        }else if(cls==='rogue'){
          S('M-3.6 0Q0 -4.7 3.6 0Q0 4.7 -3.6 0Z',g,.8);
          E(0,0,1.6,1.9,h,.6);F('M0 -1.6L.65 0L0 1.6L-.65 0Z',ink);
        }else if(cls==='priest'){
          pair(()=>S('M0 2Q-3.4 2 -3.3 -1.8Q0 -1.6 0 2Z',g,.6));
          S('M0 -3.6Q3 -.3 0 2Q-3 -.3 0 -3.6Z',h,.65);star4(0,0,1.5,w);
        }else{
          burst(0,0,3.8,1.65,4,g,.72);gem(0,0,1.32,h)
        }
      })
    }
    // 冠顶外缘直接取自各套装识别特征。左右角、羽和纱都用同一侧翻转。
    function crown(){
      switch(key){
        case 'mage1':case 'mage3':{
          if(t===3){E(0,2,12,4,null,.7,-.35);gem(10,-2,1.5,h)}
          S(t===1?'M-7 1Q-6 -4 -2 -7L-4 -12Q3 -10 4 -5L7 1Z':'M-7 2Q-6 -11 2 -10L9 -7L5 -5L7 1Z',a,1.2);
          F(t===1?'M-4 -12Q2 -9 2 -3L-2 -2L-2 -7Z':'M2 -10Q-4 -9 -4 -2L0 -3L3 -7L9 -7Z',b);
          S('M-6 3H6L7 9L0 11L-8 8Z',d,1);
          S('M-12 3Q-2 -6 12 1Q9 5 -1 5Q-9 5 -12 3Z',a,1.1);
          L('M-11 3Q-1 6 11 1M-5 -2Q0 -5 5 -3',g,1.15);
          if(t===1)pair(()=>flame(9,7,.46,h,w));else star4(7,-6,2.2,h);
          crest(0,.2,.9);return
        }
        case 'priest2':
          S('M-9 -1L-8 11L-3 8L0 -2L4 8L9 11L9 -2Z',d,1.2);
          pair(()=>{L('M6 0L7 8',g,1);gem(8,9,1.25,h)});
          S('M-12 1L0 -10L12 1Q0 4 -12 1Z',a,1.3);F('M0 -10L-2 1L-11 1Z',b);
          L('M-11 1Q0 3 11 1M-4 -6L0 -9L4 -6',g,1.05);gem(0,-5,1.75,h);return;
        case 'rogue1':case 'rogue2':case 'rogue3':{
          S(['','M-10 -11Q2 -10 6 -6L10 6L3 11L-8 8L-7 0Z','M-9 8L-7 -4L0 -9L8 -3L9 8L0 11Z','M-8 7L-8 -4L-4 -3L-7 -11L-1 -7L0 -12L6 -6L8 -1L8 8L1 11Z'][t],a,1.25);
          if(t===2)pair(()=>{LL('M6 3Q8 3 8 -4L11 -7',g,2);gem(10,-7,1.4,h)});
          if(t===3)pair(()=>S('M3 -2L11 -8L8 -2L11 -3L6 3Z',b,.9));
          S('M-6 2Q-6 -4 0 -5Q6 -4 6 2L4 7L0 10L-5 6Z',t===1?w:d,1.1);
          pair(()=>F('M1 2L5 0L4 2.6L2 3Z',t===1?ink:h));
          if(t===3)S('M-2 3L0 1L2 3L0 10Z',g,.83);
          gem(0,-4,1.45,h);return
        }
      }
      if(key==='paladin2'||key==='priest3'){
        burst(0,-1,11.8,8,12,g,.9);E(0,-1,9,9,h,1);E(0,-1,7.8,7.8,a,.68)
      }
      S(key==='warrior1'?'M-9 9L-8 -8L-3 -10H5L8 -6L9 8L4 11H-4Z':'M-8 8L-7 -2Q-6 -8 0 -8Q6 -8 7 -2L8 8L4 10H-4Z',a,1.15);
      F('M0 -7L6 -3L8 8L1 10Z',d);
      S('M-6 1L0 -1L6 1L4 9L0 11L-4 9Z',d,1.05);
      pair(()=>{
        F('M1 2L5 1L4 3L1 4Z',h);
        L('M5 5L5 8L2 9',g,.83);
        const side={
          warrior1:'M3 0L7 -1L10 1L10 6L7 7L7 2Z',
          warrior2:'M4 -2Q9 -3 10 -11L12 -6L10 -1L6 2Z',
          warrior3:'M4 0Q10 -4 12 -11L11 -3L9 -1L12 -2L7 3Z',
          paladin1:'M0 -10L4 -6L11 -5L7 -2L0 -4Z',
          paladin2:'M3 -1L8 -6L12 -5L8 -1L9 2L6 1Z',
          paladin3:'M1 -2L4 -6L8 -5L9 -9L10 -2L5 1Z',
          hunter1:'M4 -5L10 -10L10 -3L7 0Z',
          hunter2:'M3 -2L10 -11L9 -5L12 -7L9 -1L6 1Z',
          hunter3:'M2 0L11 -9L9 -3L12 -4L8 1L5 3Z',
          priest1:'M3 -3Q9 -3 11 -10Q13 -1 6 1Z',
          priest3:'M0 -2Q6 -11 10 -5Q10 0 5 1Z',
          mage2:'M3 0L8 -5L7 -11L10 -8L10 -4L12 -6L11 -1L6 2Z'
        }[key];
        S(side,key==='warrior3'||key==='priest1'?w:cls==='paladin'?g:b,1.03);
        if(key==='paladin3')flame(6,-8,.45,h,w);
        if(key==='hunter1')L('M4 -5L3 -2M7 -6L6 -3',ink,1.45);
        if(key==='warrior1')for(const y of [6,9])E(9,y,1.45,2,null,1)
      });
      if(key==='hunter2')S('M-4 -2L-9 -12L-3 -9L0 -4Z',h,.9);
      if(key==='paladin3')flame(0,-8,.54,h,w);
      if(key==='warrior1')L('M-7 -4H7M-6 0H6',g,1.1);
      else L('M-6 -2L0 1L6 -2',g,1.3);
      crest(0,-3,1)
    }
    function shoulder(){
      const cloth=it.at==='cloth',hide=it.at==='leather';
      S('M-7 0L-10 6L-6 10L4 9L10 4L8 -1Z',d,1.2);
      L('M-8 6L-5 8L3 7L8 4',g,1.2);
      if(key==='paladin1'||key==='warrior1'){
        LL('M5 -1L7 -6L9 -2L9 5',g,1.3);
        if(key==='paladin1')bell(8,6,.61,g,h);
        else for(const y of [4,7,10])E(8,y,1.26,1.82,null,.94)
      }else if(key==='hunter1'){
        S('M-6 -3L-7 -9L-2 -6L5 -9L7 -1Z',h,1);
        L('M2 -6L3 -3M-3 -6L-3 -3',ink,1.1)
      }else if(key==='paladin2'){
        burst(1,-2,9.7,6.8,12,g,.88);E(1,-2,6.6,6.6,h,.96)
      }else if(cls==='paladin'||cls==='hunter'||key==='warrior3'||key==='rogue3'){
        for(let i=0;i<3;i++)T(4+i,1+i*2,i*.24,1-i*.08,()=>{
          S('M-2 0L6 -11L7 -5L5 -1L2 2Z',i===0?light:i===1?b:a,1);
          L('M1 0L5 -6',g,.7)
        });
      }else if(cloth){
        S('M-6 4Q-12 7 -8 11L-3 9L0 11L7 9L11 11L8 0Z',a,1.05);
        L('M-7 10L-2 8L0 10L6 8L9 9',g,.9);
        if(key==='mage1')pair(()=>flame(7,-3,.75,h,light,w));
        else if(key==='mage2')S('M-4 -2Q9 -1 6 -11Q14 -3 6 1Z',h,1);
        else if(key==='mage3')burst(5,-6,5,2,4,h,.9);
        else if(key==='priest1')pair(()=>S('M1 -3Q7 -4 8 -10Q10 -3 5 -1Z',w,.9));
        else if(key==='priest2')pair(()=>drop(8,9,.51,h,w));
        else pair(()=>leaf(4,-6,.74,.88,b,h))
      }else if(cls==='warrior'){
        S(t===1?'M-7 0L-6 -7L-2 -5L2 -10L4 -6L10 -8L8 2Z':'M-7 1L-7 -7L-2 -4L1 -10L3 -3Q9 -5 10 -11L11 -4L8 2Z',b,1.1);
      }else if(key==='rogue1'){
        S('M-4 -3L-9 -10Q4 -8 7 -3Z',b,1)
      }else{
        pair(()=>{LL('M4 -2Q10 -2 10 -9',g,1.55);gem(10,-8,1.7,h)})
      }
      S(cloth?'M-11 2Q-8 -9 0 -7Q7 -6 10 3L-1 7Z':hide?'M-11 2L-6 -6L2 -7L9 1L2 8L-5 6Z':'M-11 3L-9 -4L-4 -7L4 -5L10 2L6 6L-3 7Z',a,1.2);
      F('M-9 1L-6 -4L-3 -6L4 -4L-4 -2Z',b);
      L('M-10 2L-2 6L8 2',g,1.28);crest(-1,0,1.23);
      if(key==='rogue1'){S('M-4 -2L2 -2L1 2L-1 4L-3 2Z',w,.72);L('M-3 0L-2 .5M0 .5L1 0',ink,.8)}
      if(key==='hunter1')L('M-7 -4L-6 0M-4 -5L-4 -3M4 -4L3 -1',ink,1.55);
      if(t===3)star4(-7,-4,2.2,light)
    }
    if(slot==='head')T(0,0,-.06,.92,crown);
    else if(slot==='shoulder')T(-.2,0,-.16,.9,shoulder);
    else T(0,0,-.11,.91,()=>{
      rack4(it,[a,b,d,g],{gold:0,trim:1},it.at);
      const [x,y,r]={chest:[0,-1,1.26],hands:[0,6,.94],legs:[0,-6,.94],feet:[-3,0,.86]}[slot];
      crest(x,y,r)
    });
    return true
  }
