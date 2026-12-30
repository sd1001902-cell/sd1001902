// 菜单小像沿用装备的深色外轮廓。共用 24 格造型，不参与角色或商品状态。
const khMenuArt=(()=>{
  const p=(d,fill='none',stroke='#291a13',w=1.4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const line=(d,c='#ffdf9b',w=1.45)=>p(d,'none',c,w);
  const art={
    char:p('M3 21V17L9 13H15L21 17V21Z','#55797c')+p('M8 9L9 14L12 17L15 14L16 8Z','#e3a465')+
      p('M6 10Q5 3 11 3L13 1L14 4Q19 5 18 10L14 8L12 11L10 8Z','#c58c48')+line('M6 9L10 7L12 9L14 7L18 9M4 17L9 15L12 19L16 15L20 17'),
    bag:p('M8 6Q12 -2 16 6M4 9Q3 4 8 5H16Q21 4 20 9L21 19Q19 22 4 20Z','#b46a3a')+
      p('M3 8L5 6H19L21 8L12 15Z','#d99d54')+line('M5 8L12 13L19 8M7 12V18M17 12V18')+p('M9 13L12 10L15 13L12 16Z','#68d0b6'),
    skill:p('M6 15L10 19L21 7L22 2L17 3Z','#9cbfce')+line('M10 14L20 4','#fff7dc')+
      p('M4 11L12 19L10 20L7 18L4 22L2 20L6 16L3 13Z','#dca752')+line('M2 7H9M6 3V10'),
    tal:line('M12 21V8M12 16L5 10M12 16L19 10M8 21H16')+p('M12 1L16 6L12 10L8 6Z M2 7H7V12H2Z M17 7H22V12H17Z','#75c4a9','#e2b774',1.1),
    quest:p('M4 4H18L17 19H5Z','#dbad69')+p('M3 2H20V6H3Z M3 17H19V21H3Z','#9c5932')+
      line('M7 9H14M7 12H12','#754122')+p('M16 14L20 12L22 16L19 20L15 19Z','#b73e20','#f8c371',1.1),
    set:p('M10 2H14L15 5L18 4L21 7L19 10L22 12L21 15L18 16L18 20L14 21L12 19L9 22L6 20L6 17L3 16L2 12L5 10L3 7L6 4L9 5Z','#be9b68')+
      '<circle cx="12" cy="12" r="5" fill="#233b40" stroke="#ffe1a4" stroke-width="1.5"/>'+line('M10 12L12 10L14 12L12 14Z'),
    gear:p('M3 6L12 2L21 6L19 16L12 22L5 16Z','#6d929c','#e6b974')+p('M6 8L12 5L18 8L12 18Z','#293b48','#fff2bf',1)+line('M12 6V17'),
    raw:p('M2 17L6 8L9 10L12 2L17 5L16 12L21 8L22 16L13 22Z','#529e89','#d6d9a1')+line('M6 9L11 19L13 4M13 20L21 10','#b1fae7'),
    goods:p('M8 3H16V6H14V10Q24 16 16 21H8Q0 16 10 10V6H8Z','#dab476')+
      p('M6 14Q12 16 18 14L16 20H8Z','#a23f2d','none')+line('M10 4H14M8 15L10 12'),
    book:p('M2 5Q8 3 12 7Q17 3 22 5V18L12 21L2 18Z','#aa6a3a','#d59c5b')+
      p('M3 4L11 6V18L3 16Z M13 6L21 4V16L13 18Z','#f9d393')+line('M5 8L9 9M5 11L9 12M15 9L19 8M15 12L19 11','#93572f',1),
    stash:p('M2 10L4 5H20L22 10V20H2Z','#a45530','#e7b368')+line('M3 11H21M6 7V18M18 7V18')+p('M10 10H14V15H10Z','#f4cb75'),
    auction:p('M6 6L10 2L20 12L16 16ZM3 20L11 10L14 13L5 22Z','#d19a52')+line('M7 6L10 3M16 14L19 11M13 20H22'),
    browse:p('M4 7H20V20H4Z','#965c32')+line('M6 11V18H18V11M3 20H21')+
      p('M2 9L5 3H19L22 9Q21 13 17 10Q15 13 12 10Q9 13 7 10Q3 13 2 9Z','#438b79','#f7d093')+line('M8 4L7 9M16 4L17 9M12 4V9'),
    sell:p('M2 10L4 5L9 3H13L18 6L20 12L17 18L11 21L5 19L2 14Z','#b87524','#ffd885')+
      p('M8 9H14V15H8Z','#4d2c17','#ffda86')+line('M5 9L7 6L12 5M13 19L17 16M17 5L20 2L23 5M20 3V12','#ffeb97'),
    mine:p('M4 2H20V22L12 18L4 22Z','#ac4731','#e3b965')+line('M2 4H22M8 8H16M8 12H16M8 16H12')
  };
  const icon=key=>'<svg class="kaGlyph" aria-hidden="true" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round">'+art[key]+'</svg>';
  return {icon}
})();
