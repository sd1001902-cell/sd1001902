'use strict';
// node tests/warlock-ui-test.cjs [index.html]。术士的天赋页、技能页、战斗读数、战报名字和引魂灯。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert,count=(s,q)=>s.split(q).length-1;
  const hero=(ti,lv=40)=>{const c=newChar('seal','human','warlock','试魂');c.lv=lv;c.gold=9999;if(ti>=0)khTalTop(c,ti);CH=c;TAL_SEL='';TAL_TREE=-1;KH_PATH_UI.ch=null;SKP.sel=null;SKP.last=-1;return c};
  G=null;LW=568;LH=320;
  for(const ti of [0,1]){
    const c=hero(ti);let h=talPageHtml();
    eq(count(h,'data-tree="'),2,'只有两张系的牌');eq(count(h,' enh'),3,'三项强化');
    ok(h.includes('强化共用 8 点，已用 8'));ok(!/三系|其他两系|undefined/.test(h));
    const top=TREE.warlock[ti].t.find(t=>t.row===5&&!t.enh);eq(talTop(TREE.warlock[ti]),top);
    for(const id in CLS)if(id!=='warlock')for(const tr of TREE[id])eq(talTop(tr),tr.t[tr.t.length-1]);      // 老职业系牌的图标不变
    const left=TREE.warlock[ti].t.find(t=>t.enh&&!c.tal[t.id]);TAL_SEL=left.id;h=talPageHtml();
    ok(h.includes('已经用满')&&h.includes(' shut'));ok(!talAdd(c,left.id));
    KH_PATH_UI.read=true;h=talPageHtml();KH_PATH_UI.read=false;ok(h.includes('另一系最多点到第二层')&&h.includes(khSkillHow(c,ti)));ok(!/其他两系|undefined/.test(h));
    // 技能页：这一系七格齐，隐藏的两招不出现，另一系五招写明要换主修
    const L=skpLists();eq(L.onBar.join(),KH_SKILL_USE.warlock[ti].split(' ').join());eq(L.no.join(),KH_WL_KIT[1-ti].join());
    h=skPageHtml(charStats(c));ok(!/wl_husk|wl_beast|wl_cry|wl_devour|wl_agony|undefined/.test(h.replace(/data-(ic|art)="[^"]*"/g,'')));ok(h.includes('主修'+TREE.warlock[1-ti].n));
    // 换过格子以后，按常用排回推荐位置
    barSwap(c,0,c.bar[3]);ok(khBarOrder(c).join()!==c.bar.join());eq(khBarOrder(c).join(),KH_SKILL_USE.warlock[ti].split(' ').join());
  }
  // 5 点以前写的是投满能当主修
  hero(-1,4);ok(talPageHtml().includes('投满 5 点就能设为主修'));eq(khPathName(null),'折磨 · 未定主修');
  // 战报里每个来源都有名字和图标
  for(const k of ['wl_rot','wl_pain','wl_soul','wl_drain','wl_husk','wl_cry','wl_devour','wl_agony','wl_beast','wl_order','wl_pounce','wl_bolt','wl_zheng','wl_bifang'])ok(SK[k].n&&SK[k].ic&&!/[a-z]/i.test(SK[k].n),k);
  // 战斗读数
  const field=(ti)=>{const g=G=newDungeon(charStats(hero(ti)),'ruins',37,{}),p=g.player,e=g.units.find(u=>u.team===1);e.hp=e.hpMax=1e9;e.combat=true;e.x=p.x;e.y=p.y-150;p.target=e.id;g.rnd=()=>.99;return {g,p,e}};
  {
    const {g,p,e}=field(0);p.gcd=0;eq(castSk(g,p,'wl_rot',true),'ok');khWlPeel(g,p,e);khWlPeel(g,p,e);
    const m=khMainStatus(g,p);eq(m.label,'生魂');eq(m.value,'2/3');ok(m.t>7&&m.t<=8);
    addBuff(e,'wl_pain',9,{by:g.party.find(u=>u!==p).id,dur:15,g:4,acc:0,cnt:0});
    const L=stCollect(g,e,'tg'),mine=L.find(x=>x.k==='wl_rot:'+p.id),other=L.find(x=>x.k.startsWith('wl_pain:'));
    ok(mine.own&&mine.n==='蚀骨咒');ok(!other.own&&other.n.endsWith('的苦痛咒')&&other.d.includes('+16%'));ok(L.some(x=>x.n==='生魂'&&x.st===2));
    eq(khCastFrac({chan:true,t:.1,dur:1}),1);eq(khCastFrac({t:.5,dur:2}),.25);
    // 引魂灯：队里的人受治疗多 3%，关掉就没有
    const u=g.party[0],heal=()=>{u.hp=1;return healU(g,null,u,100,1)};g.pb.wl_lamp=0;const a=heal();g.pb.wl_lamp=60;eq(a,100);eq(heal(),103);
  }
  {
    const {g,p}=field(1),m=khMainStatus(g,p);eq(m.label,'异兽');eq(m.value,'1/3');
    khWlSummon(g,p,'zheng',null);khWlSummon(g,p,'bi',null);ok(khMainStatus(g,p).hot);
  }
  console.log('术士界面专项通过：两张系牌、强化上限、两套技能栏、战斗读数、减益归属、战报名字和引魂灯。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});
