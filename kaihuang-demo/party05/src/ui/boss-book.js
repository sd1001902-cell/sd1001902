// 首领手册（用户 2027-01-01：打了几次打不过，玩家会点地图看技能，不能一句话带过，像猜谜一样）。
// 一个首领一份，字段：
//   key 整场最要紧的一两句。lose 总是打不过先查什么，按最常见的死因排。
//   tank heal dps 各职责做什么，tankH healH dpsH 是英雄多出来的。
//   moves 技能，按打的时候遇到的先后或要紧程度排：
//     n 名字，和游戏里弹的字一致。who 谁要动。at 什么时候来。only:'hero' 只有英雄有。
//     see 画面上长什么样。act 一步一步怎么做。good 做对了有什么好处。bad 做错了会怎样。
//     nx 只在普通难度显示的补充，hx 只在英雄显示的补充。
// 文字里 {白圈} {红线} 这样写，会在字前面画一个同色的小记号，颜色要和画面上一样。
const KH_BOSS_BOOK=Object.create(null);
const KH_BOOK_INK={白:'#e8ffff',红:'#ff5654',金:'#ffcf54',黄:'#ffe27a',橙:'#ff9a5c',蓝:'#6fb9ff',绿:'#7dffd1',青:'#7feee0',紫:'#c08cff',黑:'#20242c',灰:'#a9b2bd',粉:'#ff9ecb'};
/* @include data/book/night.js */
/* @include data/book/night-rest.js */
/* @include data/book/youdu.js */
/* @include data/book/tianqing.js */
/* @include data/book/five.js */
function khBookText(s){
  return esc(s).replace(/\{(.)([^{}]*)\}/g,(_,c,rest)=>{
    const ink=KH_BOOK_INK[c];if(!ink)return c+rest;
    const kind=/线|索|链|光束/.test(rest)?'line':/圈|环|印/.test(rest)?'ring':'spot';
    return '<span class="kbk-ink"><i class="kbk-'+kind+'" style="--k:'+ink+'"></i>'+c+rest+'</span>'
  })
}
const khBookMoves=(q,hero)=>q.moves.filter(m=>!m.only||(m.only==='hero')===hero);
function khBossBook(id,hero){
  const q=KH_BOSS_BOOK[id];if(!q)return null;
  const both=k=>q[k]+(hero&&q[k+'H']||'');
  return {key:q.key,lose:q.lose,tank:both('tank'),heal:both('heal'),dps:both('dps'),moves:khBookMoves(q,hero),hero,extra:''}
}
// 站位写了多少码的首领，页尾交代一句有多远
const khBookYard=s=>/\d 码/.test(s)?'<div class="kbk-yard">100 码不到手机屏幕宽的十分之一。</div>':'';
function khBookMovesHtml(info){
  const row=(k,v,cls='')=>v?'<div class="kbk-row '+cls+'"><b>'+k+'</b><div>'+v+'</div></div>':'';
  const h='<div class="kbk-jump">'+info.moves.map((m,i)=>'<button data-move="'+i+'">'+esc(m.n)+'</button>').join('')+'</div>'+
    info.moves.map((m,i)=>'<section class="kbk-move" data-at="'+i+'"><h3>'+esc(m.n)+'<em>'+esc(m.who)+'</em>'+(m.only==='hero'?'<em class="hero">英雄才有</em>':'')+'</h3>'+
      '<div class="kbk-time">'+esc(m.at)+'</div>'+
      row('看到',khBookText(m.see))+
      row('怎么做',m.act.length>1?'<ol>'+m.act.map(s=>'<li>'+khBookText(s)+'</li>').join('')+'</ol>':khBookText(m.act[0]),'act')+
      row('做对了',m.good&&khBookText(m.good),'good')+
      row('做错了',m.bad&&khBookText(m.bad),'bad')+
      row(info.hero&&m.hx?'英雄':'注意',(info.hero?m.hx:m.nx)&&khBookText(info.hero?m.hx:m.nx),'more')+'</section>').join('');
  return h+khBookYard(h)
}
function khBookLoseHtml(info){
  return info.lose?.length?'<div class="kbk-lose"><b>总是打不过，先查这几条</b><ol>'+info.lose.map(s=>'<li>'+khBookText(s)+'</li>').join('')+'</ol></div>':''
}
