/* 三阶器灵。印纹在 48 码方格内用本件的四种釉色绘制，缓存按主修共享。
   核心只带一只小像，通用只在城里追加一枚小印，不把第二件也变成跟宠。 */
function khOrSpirit(c,key){
  const [base,dark,gold,light]=ITEM[khOrKeyId(key)].look.pal,ink='#171421',ivory='#fff8dc';
  const grd=(a,b,d)=>{const v=c.createLinearGradient(-4,-15,4,15);
    v.addColorStop(0,a);v.addColorStop(.58,b);v.addColorStop(1,d);return v};
  const metal=grd(ivory,gold,'#b47638'),glaze=grd(light,base,dark),fire=grd(ivory,light,base);
  const cut=(d,f=glaze,s=ink,w=1.7)=>{
    const p=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
  };
  const line=(d,s=gold,w=1.4)=>cut(d,null,s,w);
  const spark=(x,y,r,col=ivory)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
  const pair=fn=>{c.save();fn();c.scale(-1,1);fn();c.restore()};
  const jewel=(x,y,r=4)=>{c.save();c.translate(x,y);c.scale(r/4,r/4);
    cut('M0 -6L4 0L0 6L-4 0Z',light,gold,1.1);cut('M0 -5V3L-3 0Z',ivory,null);c.restore()};
  const plume=(color=fire)=>{
    pair(()=>{
      cut('M2 4Q3 -9 11 -10L22 -19L19 -7L12 -2L20 -5L15 4L8 7L14 7L7 13Z',color);
      line('M4 4Q9 -6 17 -10M6 6L13 2',ivory,1.1)
    })
  };
  const tail=()=>cut('M-5 4Q-2 13 -17 19L-5 18L0 22L4 17L12 19Q5 14 5 4Z',glaze);
  const crown=()=>{cut('M-10 -5L-14 -16L-4 -11L0 -21L4 -11L14 -16L10 -5Z',metal);jewel(0,-10,3)};
  switch(key){
    case 'warrior0': // 驮碑玄武
      cut('M-7 -9L-6 -19Q0 -23 6 -19L7 -9Z',metal);line('M0 -17V-13M-3 -16H3',dark);
      pair(()=>cut('M8 -3L20 -6L16 3L22 12L11 11L7 17L3 8Z',glaze));
      cut('M-17 3Q-15 -13 0 -13Q15 -13 17 3L11 13L0 18L-11 13Z',glaze);
      line('M0 -12V-7L8 -2L6 7H-6L-8 -2L0 -7M-8 -2L-15 -4M8 -2L15 -4M6 7L10 12M-6 7L-10 12');
      jewel(0,0);cut('M-6 10Q0 6 6 10L5 17L0 20L-5 17Z',dark);spark(-2.6,13,1.3,light);spark(2.6,13,1.3,light);break;
    case 'warrior1': case 'warrior2': { // 刑天斧冠、蚩尤牛角
      const axe=key==='warrior1';
      pair(()=>cut(axe?'M5 -5L13 -16L22 -19L20 -3L13 6L15 -5L10 -1Z':'M7 -6Q18 -8 18 -20Q27 -3 11 2L15 15L6 9Z',metal));
      cut('M-14 -6L0 -15L14 -6L12 8L0 19L-12 8Z',glaze);
      pair(()=>{cut('M0 1L-15 -6L-10 5L-5 5L-7 11L-2 8Z',dark);line('M-11 0L-4 3',ivory,2.2)});
      if(axe)cut('M0 -20L5 -9L1 7L0 15L-2 5L-5 -9Z',metal);else jewel(0,-7);
      line('M-3 11L0 14L3 11',gold,1.8);break
    }
    case 'paladin0':
      plume();cut('M-11 -7L0 -15L11 -7L9 9L0 20L-9 9Z',metal);
      cut('M-7 -5L0 -10L7 -5L6 7L0 14L-6 7Z',glaze);jewel(0,1);break;
    case 'paladin1':
      spark(0,-2,16,ink);spark(0,-2,14,metal);plume(glaze);
      cut('M-3 -6Q-5 -13 4 -13L11 -8L5 -6Q2 -5 5 0L12 5L4 4L7 13L1 10L0 19L-4 10L-10 16L-8 5L-13 1Q-1 1 -3 -6Z',dark);
      spark(2,-9,1.6);line('M-4 0L0 6L2 3',light);break;
    case 'paladin2':
      pair(()=>cut('M-5 -9L-14 -15L-21 -1L-15 -2L-18 8L-8 3Z',glaze));
      cut('M0 -20L5 -8L3 5L12 7L9 11L2 9L2 16L0 21L-2 16L-2 9L-9 11L-12 7L-3 5L-5 -8Z',metal);
      line('M0 -12V6',base);jewel(0,7,3);break;
    case 'hunter0':
      tail();plume(metal);cut('M-7 11L-8 -3L-13 -12L-5 -9Q4 -16 10 -6L16 -4L11 1L7 1L4 10Z',glaze);
      cut('M6 -4L16 -4L11 2L10 -1L5 -1Z',metal);line('M-3 -7L5 -5',ink,3.2);spark(2,-5,1.5);break;
    case 'rogue0': // 正中的短刃与两柄影刃
      pair(()=>{cut('M-7 -5L-22 -13L-16 6L-9 10L-5 7Z',glaze);line('M-18 -7L-10 5L-7 6',light)});
      cut('M0 -22L7 -1L3 6L12 5L9 11L3 10L0 20L-3 10L-9 11L-12 5L-3 6L-7 -1Z',metal);
      cut('M0 -18L5 0L0 6Z',base,null);jewel(0,8,3);break;
    case 'hunter1': case 'rogueC': {
      const wolf=key==='hunter1';
      if(!wolf)pair(()=>cut('M4 0L18 -13L22 -8L18 8L8 15L13 4Z',glaze));
      cut('M-17 -19L-6 -12L0 -14L6 -12L17 -19L14 -3L20 0L12 4L14 10L5 11L0 18L-5 11L-14 10L-12 4L-20 0L-14 -3Z',wolf?glaze:metal);
      pair(()=>{cut('M-14 -14L-8 -9L-12 -7Z M-13 -3L-4 0L-2 6L-10 3Z',dark,null);line('M-9 0L-5 2',wolf?gold:light,2)});
      cut('M-5 9L0 5L5 9L0 15Z',gold,ink,1);spark(0,11,2,ink);jewel(0,-6,3);break
    }
    case 'hunter2':
      cut('M3 3C-9 10 8 16 16 7C12 21 -14 22 -14 11Q-14 5 -4 1Q-26 -9 -10 -17Q-3 -23 7 -17Q23 -15 13 -5Z',glaze);
      cut('M-8 -6L0 -17L9 -8L5 0L0 4Z',fire);line('M-9 -11L-4 -8M4 -8L10 -11',dark,2.8);
      line('M0 4L1 9L4 10M1 9L-2 12',light);line('M-10 9Q-9 16 4 15');break;
    case 'rogue1':
      pair(()=>{cut('M-3 -3Q-15 -21 -22 -13L-18 0L-10 3Q-22 9 -11 18L-3 10Z',glaze);
        cut('M-18 -11L-9 -6L-6 0L-14 -3Z',metal,null);spark(-10,9,3,light);line('M-1 -5Q-2 -15 -10 -18',gold)});
      cut('M0 -11Q8 -7 0 16Q-8 -7 0 -11Z',metal);jewel(0,-3,3);break;
    case 'rogue2':
      tail();pair(()=>cut('M-2 -2L-12 -10L-21 -8L-13 -5L-19 10L-10 5L-6 8Z',base));
      cut('M-14 9L-10 -9L0 -20L11 -8L14 9L3 15L0 19L-4 13Z',glaze);
      cut('M-10 4L0 -9L10 4L0 13Z',dark);line('M-7 1L-2 3M2 3L7 1',ivory,2);jewel(0,-11,2.6);break;
    case 'priestC': // 白泽角，眉心第三目
      pair(()=>cut('M-5 -7Q-15 -11 -9 -21Q-22 -15 -16 -2L-22 -4L-16 6L-11 7L-12 13L-3 9Z',metal));
      cut('M-13 -4L0 -12L13 -4L10 8L0 21L-10 8Z',glaze);
      line('M-10 -1L-4 2M10 -1L4 2M-5 10L0 7L5 10',dark,2.6);
      cut('M-5 -6Q0 -12 5 -6Q0 1 -5 -6Z',ivory,ink,1.2);spark(0,-6,2,ink);line('M-4 12L0 16L4 12',ivory);break;
    case 'priest0':
      pair(()=>{cut('M0 10Q-16 17 -22 -3Q-12 -3 -7 1Q-16 -6 -12 -15Q-1 -8 0 10Z',glaze);
        cut('M0 14Q-13 16 -19 8Q-5 7 0 14Z',metal)});
      cut('M0 -20Q-15 -4 0 12Q15 -4 0 -20Z',fire);jewel(0,0);spark(0,18,2.3,gold);break;
    case 'priest1':
      spark(0,-14,6,ink);spark(0,-14,4,metal);spark(0,-14,2,ink);spark(0,14,4,gold);
      cut('M-20 11Q-11 4 -12 -4C-11 -17 12 -17 12 -4Q11 4 20 11Q0 16 -20 11Z',metal);
      line('M-11 0H11M-14 7H14',base,2);line('M6 -9L0 -3L4 1L-3 6L-1 14',ink,2.1);spark(-6,-6,2);break;
    case 'priest2':
      tail();cut('M-11 -8H11L9 10L0 14L-9 10Z',dark);cut('M-15 -6L-5 -13L0 -21L5 -13L15 -6Z',metal);
      cut('M0 9Q-8 6 -4 -2L-1 1L2 -8Q11 5 0 9Z',fire,light,1.4);
      line('M-11 9L0 14L11 9',gold,2);spark(0,5,2);break;
    case 'mage0':
      tail();plume();cut('M-6 3Q-9 -3 -4 -9L-10 -17L0 -14L3 -21L6 -13L14 -9L6 -6L3 4L-1 12Z',glaze);
      line('M-5 -3L-1 7L3 0M7 -9L12 -9',ivory);spark(3,-10,1.6,ink);break;
    case 'mage1':
      cut('M-11 0L-21 -12L-21 -2L-17 1L-22 8L-11 5Q3 19 20 5Q24 -8 6 -10L-6 -17L-3 -8Z',glaze);
      cut('M-8 4Q8 8 20 1Q19 9 5 10Z',ivory,null);
      cut('M3 3L-14 15L-9 4Z',fire);line('M-7 -3Q0 -9 12 -6',gold);spark(12,-2,2.6,ink);spark(13,-3,1);break;
    case 'mage2':
      line('M-21 12Q-11 -9 -3 6T12 -2',ink,11);line('M-21 12Q-11 -9 -3 6T12 -2',glaze,7);
      cut('M1 0L-5 -10L2 -8L-2 -20L8 -11L15 -18L14 -7L22 -4L16 2L8 -1L4 5Z',glaze);
      line('M10 0L19 2L22 -1M3 -3L-6 -7',gold);spark(11,-5,1.9);jewel(-11,1,3);break;
    case 'warriorC': case 'paladinC': case 'hunterC': case 'mageC':
      if(key==='warriorC'){crown();cut('M0 18L-15 2Q-18 -12 0 -6Q18 -12 15 2Z',glaze);line('M-13 1H-4L0 -4L3 7L6 1H12',gold,2)}
      if(key==='paladinC'){plume();spark(0,0,10,ink);spark(0,0,8,metal);jewel(0,0)}
      if(key==='hunterC'){pair(()=>cut('M0 17Q-20 4 -21 -18L-9 -6L-13 -6L-4 1L-7 -10L0 -2Z',glaze));jewel(0,8)}
      if(key==='mageC'){spark(0,0,18,ink);spark(0,0,16,glaze);spark(0,0,12,dark);line('M-9 -11L8 11H-8L9 -11Z',gold,2);jewel(0,0)}
      break
  }
}
