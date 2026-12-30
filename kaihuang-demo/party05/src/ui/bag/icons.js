  const rawIcon=id=>cvs('data-braw="'+id+'"',32);
  // 工坊图标尚未导出时，使用小格专用图案，角标另绘以免盖住物品。
  const designs={
    stone:['#8a939e','M3 19 12 8 28 7 30 13 21 24 5 26Z','M3 19 19 18 28 7M19 18 21 24M10 15 15 10'],
    plate:['#b5c3cd','M4 8 11 4Q16 11 21 4L28 8 25 23 16 29 7 23Z','M6 10 16 15 26 10M8 18 16 22 24 18M16 15V28'],
    fitting:['#d5a55b','M13 3H19L21 7 26 6 30 13 26 16 30 20 26 26 21 25 19 29H13L11 25 6 26 2 20 6 16 2 13 6 6 11 7Z','M16 9 23 16 16 23 9 16Z'],
    tonic:['#62b89e','M12 3H20V11Q31 17 24 27H8Q1 17 12 11Z','M12 7H20M7 17H25M11 19 12 24'],
    flask:['#9594e2','M12 3H20V13L28 26Q28 29 25 29H7Q4 29 4 26L12 13Z','M11 7H21M10 18H22M13 20 11 25'],
    draught:['#dc6257','M11 3H21V9L26 13V23L19 29H13L6 23V13L11 9Z','M11 7H21M6 14H26M16 16 13 21H18L15 25'],
    patch:['#bf8057','M3 11 19 3 29 21 13 29Z','M8 12 18 7 24 20 14 25ZM11 13 17 10M16 20 20 18'],
    pack:['#c58b51','M6 8H26L29 26Q16 30 3 26ZM11 8V4H21V8Z','M5 11Q16 23 27 11M13 15H19V21H13ZM8 19V25M24 19V25'],
    tack:['#b06e43','M5 5 12 9H21L26 4 29 18 24 25H8L3 18Z','M6 10Q16 20 26 10M10 14V27H15V18M19 17V24'],
    grip:['#b88549','M3 23 21 5 27 11 9 29ZM15 5 18 2 30 14 27 17Z','M8 20 13 25M12 16 17 21M16 12 21 17'],
    tool:['#a2b3c0','M6 8 12 2 28 12 24 20 18 16 9 30 4 26 14 13Z','M9 7 24 16M14 15 17 17'],
    camp:['#cd9d63','M5 12Q2 4 10 5H25Q30 5 29 12V24H8Q3 23 5 12Z','M5 12H29M11 5V24M23 5V24M8 26H26'],
    ration:['#e2a861','M4 20Q5 5 21 6Q31 6 28 17Q25 28 9 27Q2 27 4 20Z','M10 11 13 16M15 8 19 14M21 8 24 13M6 22Q18 25 26 16'],
    dish:['#da9056','M3 15Q16 5 29 15Q27 27 16 27Q5 27 3 15Z','M3 15Q16 21 29 15M12 10Q8 6 12 3M20 10Q16 6 20 3'],
    feast:['#db8761','M2 21H30L26 27H6ZM5 20Q6 3 22 10L26 6 30 10 25 14V20Z','M8 16Q11 9 18 11M8 24H24']
  };
  // 局部高光与材质。图纸的小图沿用配方成品，便于区分同品阶的图纸。
  const inlay={
    stone:['#c7deeb','M5 18 13 9 25 8 19 17Z','#597590','M20 19 28 10 29 13 22 22Z'],
    plate:['#ecf6ff','M6 9 11 6 15 9V13Z M8 12 15 16V20L9 17Z','#698199','M17 16 25 12 24 17 17 20Z M17 23 24 20 17 27Z'],
    fitting:['#5a4337','M16 10 22 16 16 22 10 16Z','#f6ca64','M16 13 19 16 16 19 13 16Z'],
    tonic:['#caead5','M13 8H19V12L23 16H9L13 12Z','#226f63','M15 26Q22 23 23 18L25 19 23 26Z'],
    flask:['#e1ddff','M13 8H19V14L21 17H11L13 14Z','#584c9f','M15 28 21 23 21 19 26 28Z'],
    draught:['#ffcbac','M12 8H20V10L24 13H8L12 10Z','#91282a','M18 28Q24 21 23 16H25V22Z'],
    patch:['#eaca98','M3 11 19 3 18 6 7 12Z','#7e432b','M15 13 18 11 21 17 16 19Z'],
    pack:['#f0b36c','M7 10H25Q16 19 7 10Z','#703e22','M9 19 12 20V23H20V20L23 19V26H9Z'],
    tack:['#eaa15b','M7 8 12 10H21L25 7Q18 18 7 8Z','#743921','M21 15 26 12V20L22 24Z'],
    grip:['#783b23','M10 19 12 18 16 22 14 24Z M14 15 16 14 20 18 18 20Z','#ffd57e','M17 5 18 4 29 14 27 15Z'],
    tool:['#deecfa','M10 6 12 3 26 12 24 15Z','#c88a4e','M14 16 16 18 8 28 6 26Z'],
    camp:['#965431','M12 14H21V22H12Z','#f2c185','M12 6H21V10H12Z'],
    ration:['#ffda8c','M8 14Q14 5 24 8L27 10Q15 10 8 14Z','#ac5c2d','M8 24Q19 29 26 18Q24 26 10 26Z'],
    dish:['#ffc566','M5 15Q14 7 27 15Q17 19 5 15Z','#994924','M11 24Q20 25 26 18Q23 29 11 24Z'],
    feast:['#fff1ca','M22 11 26 7 29 10 25 13Z','#9f431c','M9 19Q21 19 21 12L24 15V19Z']
  };
  function icon(r){
    const api=khEco.get('craft');
    if(api.icon)return api.icon(r);
    const [fill,path,lines]=designs[r.key]||designs.pack;
    const [light,lit,shade,dark]=inlay[r.key]||inlay.pack;
    return '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path stroke-width="2" stroke="#26170d" stroke-linejoin="round" fill="'+fill+'" d="'+path+'"/>'+
      '<path fill="'+light+'" d="'+lit+'"/><path fill="'+shade+'" d="'+dark+'"/>'+
      '<path stroke="#613712" stroke-width="2.6" fill="none" d="'+lines+'"/><path transform="translate(0 -.7)" fill="none" stroke="#ffecbb" stroke-width="1.1" d="'+lines+'"/></svg>'
  }
  function scrollIcon(plan,r){
    return '<i class="kaScroll">'+plan.icon()+icon(r)+'</i>'
  }
