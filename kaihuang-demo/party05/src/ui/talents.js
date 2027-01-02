/* ================= 天赋页（60_ui.js 的天赋那一格调这里） =================
   一屏放不下每一系的六层，改成「左边一系一张牌（术士两张） + 右边点开那一系的六层」：
     左边每张牌：这一系的招牌图、名字、位置、投了几点，底下六小格是开到第几层；点一下换到这一系。
     右边从左到右是第一层到第六层，每层一两个天赋（图标圈 + 投了几点），还没开的层灰着、写「投满 10 点开」。
     点一个天赋，底下一行出说明和「加一点」。 */
let TAL_TREE = -1;      // 右边摊开的是哪一系（-1：看选中的天赋，没选就看投得最多的那一系）
const TAL_LAYER_N = ['一', '二', '三', '四', '五', '六'];
function talTreeNow() {
  const T = TAL[TAL_SEL] && TAL[TAL_SEL].cls === CH.cls ? TAL[TAL_SEL] : null; if (T) return T.tree;
  if (TAL_TREE >= 0) return TAL_TREE; const main = khSpec(CH); if (main) return main.ti; let best = 0, bn = -1; TREE[CH.cls].forEach((tr, i) => { const n = talSpent(CH, i); if (n > bn) { bn = n; best = i } }); return best;
}
// 护印的 200 是强度 1、装等加成 1 时的数，页面上换成自己现在每点实际能挡多少（combat/talents.js 的 pl_judge）
function talText(t) {
  if (t.flag !== 't_sealward') return t.d;
  const st = charStats(CH); return t.d.replace('200', Math.round(200 * st.pow));
}
// 惩戒、咒主修点副系天赋另得的那一句。正在主修那一系是绿字，别的主修看着是灰字
function talAlt(t, main) {
  if (!t.alt) return '';
  const on = main?.ti === TAL_ALT_TI[t.cls];
  return '<br><span class="' + (on ? 'ok' : 'dim') + '">' + (t.alt[0] === 't_a_shell' ? t.alt[1].replace('100', Math.round(100 * charStats(CH).pow)) : t.alt[1]) + '</span><span class="dim">　对战不算</span>'
}
// 这一系的招牌：第六层里不是强化的那一个
const talTop = tr => tr.t.find(t => t.row === 5 && !t.enh) || tr.t[tr.t.length - 1];
// 第六层的强化共用一份点数。用满以后没点满的几项都灰掉，说明里写清楚原因
const khEnhShut = t => !!t.enh && (CH.tal[t.id] || 0) < t.max && khEnhSpent(CH, t.tree) >= KH_ENH_MAX;
function khEnhNote(t) {
  if (!t.enh) return '';
  const n = khEnhSpent(CH, t.tree);
  return khEnhShut(t) ? '<br><span class="khPathWarn">三项强化一共只有 ' + KH_ENH_MAX + ' 点，已经用满，这一项加不了。想换要先洗点。</span>' :
    '<br><span class="dim">三项强化共用 ' + KH_ENH_MAX + ' 点，已用 ' + n + ' 点，最多点满两项。</span>';
}
function talPageHtml() {
  khPathOwner();
  const deep = talDeepTree(CH);
  const T = TAL[TAL_SEL] && TAL[TAL_SEL].cls === CH.cls ? TAL[TAL_SEL] : null, cur = talTreeNow(), trs = TREE[CH.cls];
  const enhN = khEnhSpent(CH, cur), enhFull = enhN >= KH_ENH_MAX, enhAll = trs[cur].t.some(t => t.enh);
  const node = t => { const n = CH.tal[t.id] || 0, can = editable && talCan(CH, t.id) && khPathRoleOK('add', t.id); return '<button class="tn' + (can ? ' can' : '') + (n ? ' has' : '') + (n >= t.max ? ' max' : '') + (T === t ? ' on' : '') + (t.enh ? ' enh' + (!n && enhFull ? ' shut' : '') : t.row === 5 ? ' cap' : '') + '" data-id="' + t.id + '"><span class="ring">' + cvs('data-ic="' + talIc(t) + '" data-col="' + (n || can ? t.col || talCol(t) : '#6a645a') + '"', 40) + '<i>' + n + '/' + t.max + '</i></span><b>' + t.n + '</b></button>' };
  const card = (tr, i) => { const n = talSpent(CH, i), cap = talTop(tr);
    return '<button class="tcard' + (i === cur ? ' on' : '') + '" data-tree="' + i + '">' + cvs('data-ic="' + talIc(cap) + '" data-col="' + (n ? cap.col || talCol(cap) : '#8a8272') + '"', 38) + '<span class="tci"><span class="tch"><b>' + tr.n + '</b>' + (tr.role ? '<i class="role r-' + tr.role + '">' + ROLE_N[tr.role] + '</i>' : '') + '<em>' + n + '</em></span><span class="seg">' + TAL_NEED.map((g,r) => '<i' + (n >= g && (r < TAL_DEEP || deep < 0 || i === deep) ? ' class="on"' : '') + '></i>').join('') + '</span>' + khPathCard(i, main) + '</span></button>' };
  const tr = trs[cur], got = talSpent(CH, cur), main = khSpec(CH), editable = canSetSkills();
  const head = khPathHead(main, editable) + '<div class="tal2 khPaths' + (skpW()<730?' narrow':'') + '"><div class="tcards">' + trs.map(card).join('') + '</div>';
  if (KH_PATH_UI.read) return head + khPathSheet(cur, main, editable);
  const layers = TAL_NEED.map((g, r) => { const ts = tr.t.filter(t => (t.row || 0) === r), locked = deep >= 0 && cur !== deep && r >= TAL_DEEP, open = !locked && got >= g;
    return (r ? '<div class="tlk' + (open ? ' on' : '') + '"></div>' : '') + '<div class="tly' + (open ? '' : ' lock') + (r === 5 ? ' top' : '') + (r === 5 && enhAll ? ' four' : '') + '"><h5>第' + TAL_LAYER_N[r] + '层' + (g ? '<i>' + g + '</i>' : '') + '</h5><div class="tns">' + ts.map(node).join('') + '</div>' + (r === 5 && enhAll && open ? '<div class="enhN' + (enhFull ? ' full' : '') + '">强化共用 ' + KH_ENH_MAX + ' 点，已用 ' + enhN + '</div>' : '') + (open ? '' : locked ? '<div class="lk">只有主修能点</div>' : '<div class="lk">这一系<br>投满 ' + g + ' 点开</div>') + '</div>' }).join('');
  const per = t => t.max > 1 && t.d.indexOf('每点') < 0 && t.d.indexOf(' / ') < 0 ? '（每点）' : '';
  return head + '<div class="tlayers"><div class="tlh"><b>' + tr.n + '</b><small>' + tr.d + '</small>' + khPathPeek(cur, main) + '</div><div class="tlr">' + layers + '</div></div></div>' +
    '<div id="idet"><div class="tx">' + (T ? '<b style="font:700 14px var(--serif);letter-spacing:1px;color:#f0e4c4">' + T.n + '</b>　' + (CH.tal[T.id] || 0) + ' / ' + T.max + '　<span class="dim">' + '第' + TAL_LAYER_N[T.row || 0] + '层' + (talRuleLock(CH,T) ? '，只有主修能点' : talNeed(T) ? '，这一系先投 ' + talNeed(T) + ' 点' : '') + '</span><br>' + talText(T) + per(T) + talAlt(T, main) + khEnhNote(T) + khPathTalentNote(T, main) : khPathHint(cur, main)) + '</div>' + (T && KH_TAL_BACK?.ch === CH && CH.tal[T.id] ? '<button class="btn" id="tcut"' + (editable && talDrop({ ...CH, ...khTalCopy(CH) }, T.id) ? '' : ' disabled') + '>减一点</button>' : '') + (T ? '<button class="big" id="tadd"' + (editable && talCan(CH, T.id) && khPathRoleOK('add', T.id) ? '' : ' disabled') + '>' + (talRuleLock(CH,T) ? '仅限主修' : !editable ? '脱战后加点' : talCan(CH,T.id) && !khPathRoleOK('add', T.id) ? '回城后加点' : khEnhShut(T) ? '强化已用满' : '加一点') + '</button>' : '') + '</div>';
}
function talPageBind(B) { for (const b of B.querySelectorAll('.tcard')) b.onclick = () => { sfx('click'); TAL_TREE = +b.dataset.tree; TAL_SEL = ''; buildMenu() } }
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', '<style id="tal2css">' +
  '.tal2{display:flex;gap:8px;flex:1;min-height:0}' +
  '.tcards{flex:0 0 172px;display:flex;flex-direction:column;gap:6px;min-height:0}' +
  '.tcard{flex:1;min-height:0;display:flex;align-items:center;gap:8px;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.4);padding:3px 8px;color:#8a8272;text-align:left;font:inherit}' +
  '.tcard.on{border-color:#b89a55;background:rgba(44,36,22,.75);color:#f0e4c4;box-shadow:inset 3px 0 0 #b89a55}' +
  '.tcard .tci{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.tcard .tch{display:flex;align-items:center;gap:6px}' +
  '.tcard b{font:700 15px var(--serif);letter-spacing:2px}.tcard .role{font-style:normal;font-size:10px;padding:0 5px;border-radius:2px}.tcard em{margin-left:auto;font:700 16px var(--num);font-style:normal;color:#ffd766}' +
  '.tcard .seg{display:flex;gap:3px}.tcard .seg i{flex:1;height:4px;border-radius:1px;background:#2a2620}.tcard .seg i.on{background:#b89a55}' +
  '.tlayers{flex:1;min-width:0;display:flex;flex-direction:column;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.4);padding:4px 6px 4px}' +
  '.tlh{display:flex;align-items:baseline;gap:8px;margin-bottom:2px}.tlh b{font:700 14px var(--serif);letter-spacing:3px;color:#e8d8ac}.tlh small{flex:1;min-width:0;font-size:10.5px;color:#8a8272;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.tlr{flex:1;min-height:0;display:flex;align-items:stretch}' +
  '.tly{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;position:relative;border-radius:3px;padding-top:2px}' +
  '.tly h5{margin:0;font:600 10.5px var(--serif);letter-spacing:1px;color:#a89a7a;white-space:nowrap}.tly h5 i{font:700 10px var(--num);font-style:normal;color:#8a8272;margin-left:3px;border:1px solid #3a342c;border-radius:6px;padding:0 3px}' +
  '.tly .tns{flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px}' +
  '.tly.top{background:radial-gradient(ellipse at 50% 55%,rgba(255,214,102,.08),transparent 70%)}' +
  '.tly.lock .tns{opacity:.38;filter:grayscale(.6)}.tly .lk{position:absolute;left:0;right:0;bottom:2px;font-size:10px;line-height:1.2;color:#a08f70;text-align:center}' +
  '.tlk{flex:0 0 8px;align-self:center;height:2px;margin-top:10px;background:#3a342c}.tlk.on{background:#b89a55}' +
  '.tly.four{flex:2.05}.tly.four .tns{display:grid;grid-template-columns:1fr 1fr;align-content:center;justify-items:center;gap:6px 2px;width:100%}.tal2 .tly.four .tn{min-width:0;padding-left:0;padding-right:0}' +
  '.tly.four .tn.cap.has .ring{border-color:#ffd766}.tn.enh .ring{border-style:dashed}.tn.enh.has .ring{border-style:solid}.tn.shut{opacity:.42;filter:grayscale(.8)}' +
  '.tly .enhN{font-size:10px;line-height:13px;color:#b7a88b;white-space:nowrap}.tly .enhN.full{color:#ffd98a}' +
  '.tal2 .tn .ring{width:44px;height:44px}.tal2 .tn b{font-size:11.5px}.tn.cap .ring{border-color:#7a6a48;box-shadow:0 0 0 2px rgba(255,214,102,.12)}.tn.cap.has .ring{box-shadow:0 0 10px rgba(255,214,102,.5)}' +
  '</style>');

/* 用同一份触发状态驱动角色身边的特效、技能键描边与可点击状态。 */
function khProcHalo(c,b,p,t){
  const {x,y,r}=b, a=t*2.8, pulse=.5+.5*Math.sin(t*7.4);
  c.save(); c.translate(x,y); c.lineCap='round';
  c.strokeStyle=p.color; c.globalAlpha=.22+pulse*.11;
  c.lineWidth=5; c.beginPath();c.arc(0,0,r+4,0,TAU);c.stroke();
  c.globalAlpha=.92;c.lineWidth=2;
  c.beginPath();c.arc(0,0,r+2,-PI/2,-PI/2+TAU*Math.min(1,p.left/p.dur));c.stroke();
  for(let side=0;side<2;side++){
    const th=side*PI+a;
    c.globalAlpha=.74+pulse*.22;c.lineWidth=1.4;
    c.strokeStyle=p.color;
    c.beginPath();c.arc(0,0,r+5,th-1.2,th);c.stroke();
    const xx=(r+5)*Math.cos(th), yy=(r+5)*Math.sin(th);
    c.globalAlpha=.95;c.fillStyle='#fff7ca';c.beginPath();c.moveTo(xx-4,yy);
    c.lineTo(xx-.8,yy-.9);c.lineTo(xx,yy-5);c.lineTo(xx+.9,yy-.9);c.lineTo(xx+4,yy);c.lineTo(xx+.8,yy+1);c.lineTo(xx,yy+5);c.lineTo(xx-.8,yy+1);c.closePath();c.fill();
  }
  c.restore();
}
function khHeroFlare(c,g,u,al,t){
  const a=khProcCurrent(g);
  if(!a || !khImpactOn())return;
  const d=a.info, ti=g.khPathState?.ti, fire=u.cls==='mage' && !ti, heal=u.cls==='priest'||u.cls==='paladin';
  const pulse=Math.sin(8*t)*.5+.5, rem=a.until-g.t;
  // 与同一帧的人物世界坐标一致，包含相机偏移、震屏和上下马。
  const [wx,wy,h]=khFxAnchor(u,al),[x,y]=W2S(wx,wy);
  const scale=VIEW.z*khFxBodyScale(rs(u),heroLook(u));
  c.save();c.translate(x,y-h*VIEW.z);c.scale(scale,scale);
  if(g.khGlint)khProcPulse(c,g,a.info.id);
  c.translate(0,34);
  const alpha=Math.min(1,rem*4);
  c.globalAlpha=alpha;c.lineCap='round';
  for(const sign of [-1,1]){
    c.save();c.translate(sign*(21+2*Math.sin(4*t)), -27+Math.sin(t*4+sign)*2);
    c.rotate(sign*.17);
    if(!FX.low){
      const radial=c.createRadialGradient(0,0,1,0,0,17);
      radial.addColorStop(0,d.color+'c8');radial.addColorStop(1,d.color+'00');c.fillStyle=radial;
      c.fillRect(-17,-17,34,34);
    }
    c.lineWidth=1.2;
    if(fire){
      const h=17+pulse*7,dx=3*Math.sin(t*9+sign);
      for(let i=0;i<3;i++){
        c.fillStyle=['#fa5420','#ffb331','#fff6b3'][i];c.globalAlpha=alpha*(.84+.06*i);
        c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-13,4,-5,-7,-7,-11);c.lineTo(-3,-7);
        c.quadraticCurveTo(2,-14,dx,-h);c.bezierCurveTo(5,-16,4,-7,7,-10);
        c.bezierCurveTo(6,-5,11,3,0,6);c.fill();
        c.scale(.66,.68);c.translate(0,2);
      }
    }else if(ti!==undefined){
      khSeal(c,u.cls,ti,d.color,sign,pulse);
    }else{
      c.strokeStyle=d.color;c.fillStyle=d.color;c.rotate(.45*sign*Math.sin(3*t));
      c.globalAlpha=.9*alpha;
      c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(sign*13,-1,0,9);c.quadraticCurveTo(-sign*10,0,0,-13);c.stroke();
      c.fillStyle='#fff6cd';c.beginPath();c.moveTo(0,-7);c.lineTo(3,0);c.lineTo(0,5);c.lineTo(-3,0);c.fill();
      if(heal){c.strokeStyle='#fff6cd';c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.stroke()}
      else{c.beginPath();c.moveTo(-sign*3,7);c.lineTo(-sign*12,14);c.stroke()}
    }
    c.restore();
    if(!FX.low)for(let j=0;j<5;j++){
      const ph=(t*1.23+j*.233+sign*.1+1)%1;
      c.globalAlpha=alpha*(1-ph);c.fillStyle=j%2?'#fff5a5':d.color;
      c.beginPath();c.arc(sign*(21+Math.sin(ph*6+j)*6+ph*9),-26-ph*32,1.65-ph,0,TAU);c.fill();
    }
  }
  c.restore();
}
// 符纹以角色为中心。只画形状与短促的光，不向全场粒子池写入常驻对象。
function khSeal(c,cls,i,col,sign,pulse){
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.65;c.lineJoin='round';
  c.save();c.scale(sign,1);
  const edge=(xy,closed=false,fill=false)=>{
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1]);
    if(closed)c.closePath();
    if(fill)c.fill();else c.stroke();
  };
  if(cls==='mage'){
    if(i===1){
      c.rotate(pulse*.24);edge([0,-17,6,-5,0,11,-6,-5],true);
      edge([-8,-8,0,-4,8,-8]);edge([0,-16,0,10]);
    }else edge([4,-16,-6,-1,-1,-2,-4,11,7,-7,1,-5],true,true);
  }else if(cls==='paladin'||(cls==='warrior'&&i===0)){
    if(i===0){edge([0,-12,8,-9,7,1,0,10,-7,1,-8,-9],true);edge([0,-8,0,6]);edge([-4,-4,4,-4])}
    if(i===1){for(let j=0;j<3;j++)edge([-4,-2+j*4,9,-13+j*5,3,-2+j*4,-3,2+j*4],true,true)}
    if(i===2){edge([0,-16,4,-4,9,-2,2,0,0,10,-2,0,-9,-2,-4,-4],true,true)}
  }else if(cls==='priest'){
    if(i===0){edge([-2,-11,2,-11,2,-5,7,-5,7,-1,2,-1,2,8,-2,8,-2,-1,-7,-1,-7,-5,-2,-5],true,true)}
    else if(i===1){edge([-8,-4,0,-13,8,-4,0,7],true);edge([-7,2,0,12,7,2])}
    else {c.beginPath();c.arc(0,-3,9,-2,2);c.arc(0,-3,5,2,-2,true);c.fill();edge([-4,-13,-4,9])}
  }else if(cls==='hunter'){
    if(i===0){c.beginPath();c.arc(0,-3,7,0,TAU);c.stroke();edge([0,-15,0,-7]);edge([0,2,0,7]);edge([-10,-3,10,-3])}
    if(i===1){for(let j=-1;j<2;j++){c.beginPath();c.arc(j*6,-9+3*Math.abs(j),2.6,0,TAU);c.fill()}edge([-7,5,0,-4,7,5,0,3],true,true)}
    if(i===2){edge([-5,-9,4,-4,-5,1]);edge([-5,-1,4,4,-5,9])}
  }else if(cls==='warlock'&&i===0){
    c.beginPath();c.arc(0,-6,7,Math.PI,0);c.lineTo(7,8);c.lineTo(3,3);c.lineTo(0,9);c.lineTo(-3,3);c.lineTo(-7,8);c.closePath();c.fill();
  }else if(cls==='rogue'&&i===1){c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(-1,-8,-15,6,0,9);c.bezierCurveTo(15,6,1,-8,0,-14);c.fill()}
  else if(cls==='rogue'&&i===2){edge([-5,-14,7,-5,-2,6,2,-4],true,true);edge([-8,-8,-4,0,-7,10])}
  else {for(let j=0;j<(i===2?3:2);j++)edge([2+j*4,-15+j*3,-6+j*4,6,-8+j*4,10,-4+j*4,-2],true,true)}
  c.fillStyle='#fffbed';c.beginPath();c.arc(0,-3,1.7,0,TAU);c.fill();
  c.restore();
}
function khDrawShade(c,g,t){
  const a=khShade(g);if(!a)return;
  const [x,y]=W2S(a.x,a.y),z=VIEW.z;
  c.save();c.translate(x,y);c.scale(z,z);
  c.globalAlpha=Math.min(1,(a.until-g.t)*3)*(a.ready?.8:.43);
  c.strokeStyle=a.ready?'#f6d7ff':'#b491eb';c.lineWidth=1.8;
  c.beginPath();c.ellipse(0,0,16,6,0,-PI/2,-PI/2+TAU*(a.until-g.t)/6);c.stroke();
  c.translate(0,1.8*Math.sin(t*4));c.fillStyle='#452878';
  c.beginPath();c.moveTo(-10,-1);c.quadraticCurveTo(-10,-13,-5,-23);
  c.quadraticCurveTo(-13,-36,1,-42);c.quadraticCurveTo(12,-35,5,-23);c.lineTo(12,-8);
  c.lineTo(4,-13);c.lineTo(2,-2);c.lineTo(-4,-6);c.closePath();c.fill();c.stroke();
  c.fillStyle='#efdeff';c.beginPath();c.moveTo(-5,-32);c.lineTo(-1,-31);c.lineTo(-3,-29);c.moveTo(5,-32);c.lineTo(1,-31);c.lineTo(3,-29);c.fill();c.strokeStyle='#aa82ee';c.lineWidth=2.6;c.beginPath();c.moveTo(-5,-23);c.quadraticCurveTo(-13,-26,-21,-19);c.lineTo(-15,-20);c.stroke();c.restore();
}
function khProcPulse(c,g,id){
  const a=g.khGlint;
  if(!a||a.id!==id||FX.low||g.t<a.t||g.t-a.t>.55)return;
  const age=(g.t-a.t)/.55,r=43;
  c.save();
  c.strokeStyle=a.color;c.lineCap='round';
  for(let i=0;i<2;i++){
    c.rotate(PI);c.globalAlpha=.65*(1-age);c.lineWidth=2.4;
    c.beginPath();c.arc(0,0,r*(1+age*.18),-.34,.34);c.stroke();
    c.globalAlpha=.35*(1-age);c.lineWidth=1.5;
    c.beginPath();c.arc(0,0,r*(1+age*.18)+5,-.21,.21);c.stroke();
  }
  c.restore();
}

function khProcLearn(id,cls){
  if(cls==='warlock'){
    const w=khPathDef(cls,khWlTi(CH));      // 两系的招牌都不用触发，学会就能用
    return id===w.id?'<br><span style="color:'+w.color+'">'+w.name+' · '+w.steps[0]+'</span>':'';
  }
  const d=khProcInfo(cls);
  if(!d || (d.id!==id && ({mage:'m_bolt',warrior:'w_slash',hunter:'h_aim',paladin:'pl_strike',priest:'p_mend',rogue:'r_cut'})[cls]!==id))return '';
  return '<br><span style="color:'+d.color+'">'+d.name+' · '+d.desc+'</span> 装备两招，在手动战斗中触发。基础自动不影响触发，强化技能需自己按。';
}

