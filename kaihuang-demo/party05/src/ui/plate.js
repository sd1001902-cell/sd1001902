/* 一页纸小窗。左边一幅画，右边旧纸写事，下面是按钮。底图在 art/plates/，样式在 styles/plate.css。
   KhPlate.page(标题, {bg, cap, seal, …画上摆什么}, 正文, 按钮)
   bg    底图名。forge arch stone hall 按阵营自动换东西两座城的样子
   画上  it:[装备编号] | look:'职业|种族|阵营|me' | mob:'怪物编号' | sk:'技能编号' | ui:'图标名' | coin:1 | view:1 眼前的实景
   seal  朱印两个字，cap 画下面的题字 */
const KhPlate=(()=>{
  const TWO=new Set(['forge','arch','stone','hall']);
  const side=k=>TWO.has(k)?k+(CH?.fac==='star'?'-star':'-seal'):k;
  const GLOW_Q=['#d8d0c0','#8fe08a','#7fb4ff','#d79cff','#ffb45c','#8ff5e6'];
  const coins='<svg viewBox="0 0 128 78" aria-hidden="true"><defs><linearGradient id="plG" x2="1" y2="1"><stop stop-color="#ffe9a0"/><stop offset=".5" stop-color="#e9ae3c"/><stop offset="1" stop-color="#a2631a"/></linearGradient></defs>'+
    [[30,62,17],[62,66,18],[95,62,17],[46,52,17],[80,52,17],[62,40,17],[108,70,13],[16,71,12]].map(([x,y,r])=>
      '<g transform="translate('+x+' '+y+')"><ellipse cy="4" rx="'+r+'" ry="'+r*.52+'" fill="#7a4512"/><ellipse rx="'+r+'" ry="'+r*.52+'" fill="url(#plG)" stroke="#6b3d10" stroke-width="1.4"/><ellipse rx="'+r*.72+'" ry="'+r*.36+'" fill="none" stroke="#b97a22" stroke-width="1.2"/><path d="M'+-r*.24+' '+-r*.13+'h'+r*.48+'v'+r*.26+'h'+-r*.48+'z" fill="#6b3d10"/></g>').join('')+'</svg>';
  function on(p){
    if(p.it){
      const ids=[p.it].flat().filter(id=>ITEM[id]).slice(0,5);
      if(!ids.length)return '';
      const one=ids.length===1;
      return '<span class="plOn'+(one?' plOne" style="--glow:'+(GLOW_Q[ITEM[ids[0]].q]||GLOW_Q[0]):' plMany')+'">'+ids.map(id=>cvs('data-it="'+id+'"',one?96:54)).join('')+'</span>'
    }
    if(p.look)return '<span class="plOn plHero">'+cvs('data-look="'+p.look+'"',150,186)+'</span>';
    if(p.mob)return '<span class="plOn plHero">'+cvs('data-mob="'+p.mob+'"',160,150)+'</span>';
    if(p.sk)return '<span class="plOn plOne">'+cvs('data-sk="'+p.sk+'"',88)+'</span>';
    if(p.ui)return '<span class="plOn plOne">'+cvs('data-ui="'+p.ui+'" data-col="'+(p.col||'#ffe2a0')+'"',84)+'</span>';
    if(p.coin)return '<span class="plOn plCoin">'+coins+'</span>';
    return ''
  }
  const pic=p=>'<figure class="ktPic plPic'+(p.bg?' pl-'+side(p.bg):'')+(p.dim?' plDim':'')+'">'+on(p)+(p.cap?'<figcaption>'+esc(p.cap)+'</figcaption>':'')+'</figure>';
  const seal=s=>s?'<i class="ktSeal">'+[...s].map(esc).join('\n')+'</i>':'';
  const me=()=>CH?CH.cls+'|'+CH.race+'|'+CH.fac+'|me':'';
  // 正文没有自己的版式时按一段话处理。
  function page(title,p,html,btns,cls=''){
    const shot=p.view&&typeof Tale!=='undefined'?Tale.view(G):null;
    popup(title,pic(p)+seal(p.seal)+(/^\s*</.test(html)?html:'<div class="note">'+html+'</div>'),btns,('ktPage '+cls).trim());
    if(shot)Tale.hang($('#pbody'),shot)
  }
  return {page,pic,seal,me,side}
})();
/* —— 城里和养成 ——
   khPlateOn 在一页纸的画上摆 svg 图标或自己画的画布，写在正文最前面。
   khPlateBeside 是乌木窗的左右两栏：左边一幅画，右边放内容。 */
const khPlateOn=(inner,cls='')=>'<span class="plGood'+(cls?' '+cls:'')+'">'+inner+'</span>';
const khPlateSwap=(from,to)=>khPlateOn('<i>'+from+'</i><b>'+to+'</b>','plSwap');
// 画里要放自画的画布时用 khPlateFig，别的直接给 KhPlate.pic 的那组参数。
const khPlateFig=(bg,inner,cap='')=>'<figure class="ktPic plPic pl-'+KhPlate.side(bg)+'"><span class="plOn plHero">'+inner+'</span>'+(cap?'<figcaption>'+esc(cap)+'</figcaption>':'')+'</figure>';
const khPlateBeside=(p,body,cls='')=>'<div class="plBeside'+(cls?' '+cls:'')+'">'+(typeof p==='string'?p:KhPlate.pic(p))+'<div class="plMain">'+body+'</div></div>';
// 替换效果的底图：吃的摆宴席，别的摆工台。
const khReplaceBg=slot=>/餐|食|宴/.test(slot)?'feast':'bench';
