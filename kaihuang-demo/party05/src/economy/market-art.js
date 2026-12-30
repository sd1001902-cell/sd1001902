// 画布沿用 paintIcons 的双倍分辨率。框纹浮在画布边缘，不挤占物品尺寸。
const khMarketArtCSS=`
.khMarketPiece{
  display:inline-block;position:relative;flex:none;vertical-align:middle;box-sizing:border-box;
  overflow:hidden;isolation:isolate;border-radius:12%;pointer-events:none;
  background:radial-gradient(ellipse at 48% 44%,var(--mp-light),transparent 72%),
    repeating-linear-gradient(138deg,#fff4cc07 0 1px,transparent 1px 4px),
    linear-gradient(155deg,#2d2922,#100e0d 78%);
}
.khMarketPiece>canvas{
  position:absolute;inset:0;display:block;margin:0;padding:0;max-width:none;max-height:none;
  border:0;border-radius:0;box-shadow:none;background:none;
}
.khMarketPiece::before,.khMarketPiece::after{
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
}
.khMarketPiece::before{box-shadow:inset 0 0 0 2px #15100d,inset 0 0 7px var(--mp-light)}
.khMarketPiece::after{
  box-shadow:inset 0 0 0 1.5px var(--mp-edge);
  --mp-knot:linear-gradient(135deg,#ffedbb 0 16%,#946b36 16% 24%,#ffe2a1 24% 36%,transparent 36%);
  background:var(--mp-knot) left top,
    linear-gradient(225deg,#ffedbb 0 16%,#946b36 16% 24%,#ffe2a1 24% 36%,transparent 36%) right top,
    linear-gradient(45deg,#ffedbb 0 16%,#946b36 16% 24%,#ffe2a1 24% 36%,transparent 36%) left bottom,
    linear-gradient(315deg,#ffedbb 0 16%,#946b36 16% 24%,#ffe2a1 24% 36%,transparent 36%) right bottom;
  background-size:24% 24%;background-repeat:no-repeat;
}`;
function khMarketPieceArt(id,size){
  if(!Object.hasOwn(ITEM,id))return '';
  const edge=QCOL[ITEM[id].q]||QCOL[0];
  return '<span class="khMarketPiece" aria-hidden="true" style="width:'+size+'px;height:'+size+
    'px;--mp-edge:'+edge+';--mp-light:'+edge+'65">'+cvs('data-it="'+esc(id)+'"',size)+'</span>'
}
