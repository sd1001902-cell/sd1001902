// 主城工具栏只管展示和转交。实景城市暂离、回到原坐标由 Capital.service 统一处理。
const khCityBar=(()=>{
  const tabs=[['chat','聊天'],['social','社交'],['stone','集合石'],['char','角色'],['bag','背包'],['craft','工坊'],['auction','拍卖行']];
  const art={
    // 工坊已经是锤子，拍卖行用摊棚和金币，两个挨着也不会认错。
    auction:'<path fill="#8d5a31" d="M4 10h16v11H4Z"/><path fill="#c9503a" d="M2 9 5 2h14l3 7q-1 4-4 2-3 3-6 0-3 3-6 0-3 2-4-2Z"/>'+
      '<path stroke="#ffe7b0" fill="none" d="M9 3 8 9m7-6 1 6M3 21h18"/>'+
      '<circle cx="12" cy="16.5" r="4.2" fill="#f2bd4e"/><path stroke="#8a4f16" fill="none" d="M12 14.4v4.2m-1.6-2.1h3.2"/>',
    craft:'<path fill="#a85d2c" d="m4 2 5 4-3 3-5-4zM7 7l3-2 11 14-3 2z"/><path fill="#f3c780" d="m9 1 3 3-8 7-3-4z"/>'+
      '<path fill="#82bab9" d="M2 12h13v-2h8q0 5-8 6l-1 2 4 3v1H4v-2l4-2-1-2-5-2Z"/><path stroke="#ffebaa" d="M4 13h9m4-2h4M6 21h10"/>',
    chat:'<path fill="#72afaf" d="M4 3h15l2 2v10l-2 2h-8l-6 4v-4H4l-2-2V5Z"/>'+
      '<path stroke="#fff1bb" fill="none" d="M4 5h14M6 9h11M6 12h7"/>',
    social:'<path fill="#80b4ac" d="M10 18v-3q1-5 6-5t6 6v2z"/><circle cx="16" cy="7" r="4" fill="#95c4b4"/>'+
      '<path fill="#c7733d" d="M2 21v-4q1-5 7-5t7 6v3Z"/><circle cx="9" cy="9" r="4.5" fill="#edbc75"/>'+
      '<path fill="none" stroke="#ffe3a4" d="m4 16 5 4 4-4"/>',
    stone:'<path fill="#3a877d" stroke="#ffcf80" d="M12 1 20 7 18 17 12 21 6 17 4 7Z"/>'+
      '<path fill="#93e8db" stroke="#d0fff6" d="m12 5 3 6-3 5-3-5Z"/>'+
      '<path fill="#aa682c" stroke="#ffce76" d="m2 17 10 3 10-3-2 4-8 2-8-2Z"/>'
  };
  const icon=k=>art[k]?'<svg class="kaGlyph" aria-hidden="true" viewBox="0 0 24 24" stroke="#29190e" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">'+art[k]+'</svg>':khMenuArt.icon(k);
  let state=null;
  function current(s){
    return s===state&&s.ch===CH&&s.g===G&&s.keys.chat.isConnected&&
      (s.g?SCREEN==='play'&&s.g.pine?.zone===s.zone&&!s.g.pine.ui?.open():SCREEN==='city'&&!khCityArt.tour.on)
  }
  function close(){
    const s=state;
    if(!s?.panel)return;
    s.panel.remove();s.panel=null;
    s.keys.social.setAttribute('aria-expanded','false');
    document.removeEventListener('pointerdown',outside,true);
    document.removeEventListener('keydown',escape,true)
  }
  function outside(e){
    if(!current(state))return close();
    if(state.bar.contains(e.target))return;
    close();
    // 在地图上点空白只收起浮层，不把本次按下透传给点地寻路。
    if(e.target===CV){e.preventDefault();e.stopPropagation()}
  }
  function escape(e){
    if(!current(state))return close();
    if(e.key!=='Escape')return;
    e.preventDefault();e.stopPropagation();close();state.keys.social.focus()
  }
  function tick(){
    const s=state;
    if(!s||s.ch!==CH||s.g!==G||!s.keys.chat.isConnected)return close();
    const g=CH.guild,friends=!!khRelUnread(),guild=!!(khAutoUnread(g)||g?.app?.list.length&&g.app.d===socDayN(socNow()));
    s.keys.social.classList.toggle('dot',friends||guild);
    s.keys.char.classList.toggle('dot',tabDot('tal'));
    s.keys.bag.classList.toggle('dot',tabDot('bag'));
    if(s.panel){
      s.friends.classList.toggle('dot',friends);
      s.guild.classList.toggle('dot',guild)
    }
  }
  function social(s){
    if(s.panel)return close();
    if(s.g){s.g.pine.stop();khReleaseControls()}
    const box=s.panel=document.createElement('div');
    box.id='khCitySocial';box.setAttribute('role','group');box.setAttribute('aria-label','社交');
    s.keys.social.setAttribute('aria-expanded','true');
    for(const [k,title] of [['friends','好友'],['guild','公会'],['cancel','取消']]){
      const b=document.createElement('button');
      b.type='button';b.dataset.cityAction=k;
      b.innerHTML=(k==='friends'?icon('social'):k==='guild'?khMenuArt.icon('mine'):'')+title;
      b.onclick=()=>{
        if(!current(s)||s.panel!==box)return;
        close();sfx('click');
        if(k!=='cancel')s.service(k)
      };
      box.appendChild(b);
      if(k!=='cancel')s[k]=b
    }
    s.bar.appendChild(box);tick();
    document.addEventListener('pointerdown',outside,true);
    document.addEventListener('keydown',escape,true)
  }
  function town(k){
    if(k==='craft'||k==='auction')return khEco.get(k==='craft'?'craft':'market').open(()=>{buildCity();uiShow('city')});
    if(k==='stone')return openMeetStone(null,()=>{buildCity();uiShow('city')});
    if(k==='friends')return khBondsOpen();
    openSoc(k==='guild'?'g':'w')
  }
  function mount(service=town){
    close();
    const bar=$('#cbar');
    if(!bar||!CH)return;
    const s=state={bar,service,ch:CH,g:G,zone:G?.pine?.zone,keys:{}};
    bar.classList.add('khCityDock');
    bar.innerHTML=tabs.map(([k,n])=>'<button type="button" data-k="'+k+'" class="btn cb'+
      (k==='stone'?' meet-gate'+(CH.ksChest?' ks-red':''):'')+'"'+
      (k==='social'?' aria-expanded="false"':'')+'>'+icon(k)+'<span>'+n+'</span></button>').join('');
    for(const [k] of tabs){
      const b=s.keys[k]=bar.querySelector('[data-k="'+k+'"]');
      b.onclick=()=>{
        if(!current(s))return;
        sfx('click');
        if(k==='social')return social(s);
        close();
        if(k==='char'||k==='bag')openMenu(k);else service(k)
      }
    }
    const strip=$('#soc-strip');
    if(strip)strip.onclick=s.keys.chat.onclick;
    tick()
  }
  return {mount,tick}
})();
