  // 32 格商品小图。品阶边色和工坊页签沿用装备面板的旧金、青玉与铁色。
  const hue=['#c7bba4','#99d491','#83c6ec','#d7a1ef'];
  const art={
    repairkit:['#9b6336','M3 10H29V26H3Z','M10 10V6H22V10M3 16H29M7 11V25M25 11V25M13 15H19V20H13Z'],
    repairbot:['#8a9994','M8 5H24L26 12L24 17L28 24L23 28H9L4 24L8 17L6 12Z','M10 10H13M19 10H22M8 16H24M8 18L3 14V10M24 18L29 14V10M12 22H20M16 19V25'],
    case:['#849989','M4 11Q4 6 10 6H22Q28 6 28 11V26Q16 29 4 26Z','M10 6V3H22V6M16 7V27M4 13H28M7 20H13M10 17V23M19 19H25M22 16V22'],
    drum:['#b25b39','M3 10C3 3 29 3 29 10L27 24Q16 31 5 24Z','M3 10C5 17 27 17 29 10M6 13 10 24 16 16 22 24 26 13M5 22Q16 29 27 22M9 9H23'],
    box:['#ba743f','M4 10 16 5 28 10V24L16 29 4 24Z','M4 10 16 15 28 10M4 17 16 22 28 17M16 15V29M9 11V6L16 3 23 6V11M7 15V18M25 15V18'],
    bench:['#b58857','M2 9 23 5 30 11 28 15 26 16 27 26 23 27 20 17 12 18 10 29 6 29 7 18 2 14Z','M3 10 10 15 29 11M8 19 28 15M11 8 17 13M12 23 21 21'],
    hook:['#b9cccf','M22 4Q25 1 28 5L27 9 24 11 18 25Q11 34 4 24L4 13 12 20 8 20Q10 30 16 21L21 9Z','M24 5 26 6 24 8 23 7ZM22 11 17 23Q10 33 6 23'],
    torch:['#dc863c','M7 27 16 13Q11 8 20 2L21 8 27 4Q32 19 20 17L11 30Z','M13 17 18 20M15 13 21 17M18 12 22 9 23 13'],
    rivet:['#d9995a','M2 12Q5 4 13 7L11 12 16 22 13 25 6 14ZM16 8Q24 2 29 11L26 13 23 26 19 25 21 12Z','M3 12 12 9M18 8 28 11M8 13 13 21M23 13 21 24'],
    hoop:['#8cabb0','M3 11C3 1 29 1 29 11V22C29 31 3 31 3 22ZM7 11C7 16 25 16 25 11C25 6 7 6 7 11Z','M3 12C3 21 29 21 29 12M3 19Q16 29 29 19M14 18V27M18 18V27'],
    frame:['#b98656','M3 4H29V28H3ZM8 9V23H24V9Z','M5 6H27L5 26H27ZM6 15H25M26 6V26'],
    cord:['#d79763','M3 16C5 3 21 1 26 9Q35 23 20 28Q4 32 3 16ZM10 15Q11 26 21 19Q25 12 16 11Z','M8 24Q21 31 26 17Q27 7 17 7Q6 8 6 19L21 28M9 14 26 25'],
    pole:['#cda265','M3 25Q15 6 29 4Q16 11 8 29Z','M27 6V24Q24 31 20 24V21M8 20 12 24M12 16 15 19M17 12 19 14'],
    stone:['#bfc9cd','M3 20 11 9 27 6 30 13 21 24 5 27Z','M3 20 19 17 27 6M19 17 21 24M8 23 14 22'],
    plate:['#adbccd','M3 8 10 5Q16 14 22 5L29 8 25 16 26 25 16 29 6 25 7 16Z','M4 9 10 15 16 18 22 15 28 9M7 20 16 24 25 20M16 18V28'],
    fitting:['#d9985f','M13 3H19L20 7 24 6 28 10 26 14 30 18 28 23 23 23 20 29 12 29 9 23 4 23 2 18 6 14 4 10 8 6 12 7Z','M16 9 23 16 16 23 9 16Z'],
    patch:['#c88959','M4 9 21 3 29 21 12 29Z','M8 11 20 7 25 20 13 25ZM9 16 13 14M17 23 15 19'],
    pack:['#b6764a','M4 11Q4 6 10 6H22Q28 6 28 11L27 27Q16 30 5 27Z','M11 6V3H21V6M4 11 16 17 28 11M9 14V26M23 14V26M14 15H18V20H14Z'],
    tack:['#c68e54','M4 8 10 4Q10 16 21 10L26 6 29 15 23 21 9 21Z','M5 10Q16 24 28 12M12 18 12 28 20 28 20 24 12 24'],
    grip:['#bc7c42','M4 23 23 4 28 9 9 28Z','M5 19 13 27M19 5 27 13M9 18 15 20M13 14 19 16M17 10 23 12'],
    tool:['#d49e57','M5 25 20 8 25 12 9 29ZM11 5Q25 2 30 18L22 13 15 10 7 11Z','M9 24 18 14M12 6 20 7 25 11'],
    camp:['#d1904d','M2 26 13 6 22 6 31 26Z','M11 3 25 26M16 3 3 26M8 25 14 16 18 25Z'],
    tonic:['#59c3b2','M12 3H20V12L27 20Q28 29 16 29T5 20L12 12Z','M10 6H22M8 17Q16 21 24 17M10 21V23L13 25'],
    flask:['#9d80d9','M12 3H20V10Q30 14 26 24L21 29H11L6 24Q2 14 12 10Z','M11 6H21M7 16Q15 20 25 16M16 13 20 20 16 25 12 20Z'],
    draught:['#d75c46','M7 10 13 4 18 9 25 8 29 14 16 28 7 27 4 21 11 14Z','M9 13 16 6M10 17 20 23M16 15 20 11'],
    // 刃油、破晓、止血散以前共用一张红药包，小圆圈里分不出来
    oil:['#e0a63a','M11 4H21V9L26 15V26Q16 31 6 26V15L11 9Z','M10 8H22M8 18Q16 22 24 18M16 11V25M11 14L21 24M21 14L11 24'],
    dawn:['#ff9440','M12 3H20V11L27 22Q27 29 16 29T5 22L12 11Z','M10 6H22M8 24H24M11 24Q16 15 21 24M16 17V13M9 19L7 17M23 19L25 17'],
    ration:['#db9a49','M4 23Q1 15 12 8Q30 0 29 16Q24 25 9 27Z','M7 14 13 19M13 9 19 14M20 6 25 11M8 23 23 18'],
    dish:['#e79959','M3 15Q16 6 29 15Q28 26 16 27Q4 26 3 15Z','M4 15Q16 22 28 15M10 13 15 10 20 14M10 8Q7 5 11 2M18 8Q15 6 18 2'],
    feast:['#d48543','M2 21H30L25 27H7ZM5 17Q5 7 17 8Q24 8 27 19H5Z','M3 22 29 22M15 8V4H19V8M11 12 9 16M21 12 23 16']
  };
  // 铜耳三足鼎，药叶与药汤在背包小图上也能和宴席的餐罩区分。
  function herbPot(){
    return '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+
      '<g stroke="#2b1a0d" stroke-width="1.6" fill="#bf8740"><path d="M7 15 5 8Q1 8 2 13L6 18M25 15 27 8Q31 8 30 13L26 18M9 22 6 29H10L13 24H19L22 29H26L23 22M14 24V30H18V24"/>'+
      '<path fill="#39776a" d="M7 12Q1 23 11 26Q16 28 21 26Q31 23 25 12Z"/>'+
      '<path fill="#1e4b45" stroke="none" d="M6 20Q16 27 24 16L26 16Q29 25 17 26Q7 26 6 20"/>'+
      '<path fill="#d7a751" d="M5 10Q16 7 27 10L26 14Q16 17 6 14Z"/>'+
      '<path fill="#213e29" stroke="#fff1a1" stroke-width="1.2" d="M6 11Q16 8 26 11Q16 14 6 11Z"/>'+
      '<path fill="#8ebe59" stroke="#23432d" stroke-width="1.3" d="M16 11Q8 12 8 4Q15 4 16 10Q16 2 24 2Q24 10 16 11Z"/></g>'+
      '<path stroke="#f4d17b" stroke-width="1.4" fill="none" d="M3 12 4 10M29 12 28 10M8 17Q6 22 11 23M24 17Q26 22 21 23M8 28 9 26M24 28 23 26"/>'+
      '<path fill="#ffe5a3" stroke="#6d4217" stroke-width=".8" d="M14.5 16H17.5V18.5H20V21.5H17.5V24H14.5V21.5H12V18.5H14.5Z"/>'+
      '<path fill="none" stroke="#e6f794" stroke-width="1.1" d="M16 11 11 7M16 11 21 5"/></svg>'
  }
  // 战斗画布用的同一张小图，只描路径，不等图片加载。
  const inkPaths=new Map();
  const ink=d=>{let p=inkPaths.get(d);if(!p)inkPaths.set(d,p=new Path2D(d));return p};
  const herb=['#bf8740','M5 10Q16 7 27 10L26 14Q31 23 21 26L22 30H19L18 26H14L13 30H10L11 26Q1 23 6 14Z','M5 10Q16 15 27 10M8 18Q16 23 24 18M16 10Q11 3 7 4M16 10Q21 2 25 3'];
  function paint(c,id,x,y,size){
    const r=recipes[id];
    if(!r)return;
    const [col,body,edge]=r.key==='pot'?herb:art[r.key]||art[r.art],k=size/32;
    c.save();c.translate(x-size/2,y-size/2);c.scale(k,k);c.lineJoin=c.lineCap='round';
    c.fillStyle=col;c.fill(ink(body));c.lineWidth=2.4;c.strokeStyle='#2b1a10';c.stroke(ink(body));
    c.lineWidth=1.7;c.strokeStyle='#ffe6aa';c.stroke(ink(edge));
    c.restore()
  }
  function icon(r){
    if(r.key==='pot')return herbPot();
    const [col,body,edge]=art[r.key]||art[r.art];
    return '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" style="color:'+hue[r.t-1]+'"><path fill="'+col+'" stroke="#372719" stroke-width="2" stroke-linejoin="round" d="'+body+'"/><path d="'+edge+'" fill="none" stroke="#543523" stroke-linejoin="round" stroke-width="2.4"/><path d="'+edge+'" fill="none" stroke="#ffe6aa" stroke-linejoin="round" stroke-width="1.1" transform="translate(0 -.65)"/></svg>'
  }
