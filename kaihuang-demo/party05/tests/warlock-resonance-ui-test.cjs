'use strict';
// node tests/warlock-resonance-ui-test.cjs [index.html]。临时角色，轮盘只读测试。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html',raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert,z='wl_zheng',b='wl_bifang',q='wl_pounce';
  let chimes=0;
  sfx=()=>chimes++;
  for(const [w,h] of [[568,320],[844,390]]){
    CSSW=LW=w;CSSH=LH=h;
    CH=newChar('seal','human','warlock','试共鸣');CH.lv=40;khTalTop(CH,1);
    ok(khSkillHow(CH).includes('单体')&&khSkillHow(CH).includes('群怪'));
    ok(!khSkillHow(CH,0).includes('共鸣'));
    const g=G=newDungeon(charStats(CH),'ruins',53,{}),p=g.player,e=g.units.find(u=>u.team===1);
    e.combat=true;p.target=e.id;
    g.bar=CH.bar.slice();hudLayout();
    khWlSummon(g,p,'zheng',null);khWlSummon(g,p,'bi',null);
    p.cds[z]=26;p.cds[b]=24;p.res=0;p.gcd=.56;
    const draw=id=>{
      const {x,y,r}=HUD.btn[g.bar.indexOf(id)],rows=[];
      let shaded=0;
      const c={save(){},restore(){},beginPath(){},moveTo(){},arc(){},closePath(){},fill(){shaded++},stroke(){},lineTo(){},arcTo(){},quadraticCurveTo(){},measureText(s){return {width:String(s).length*10}}};
      khWlKey(c,g,p,id,x,y,r,g.t,true,(_,s,X,Y)=>{
        rows.push(s);ok(X>0&&X<w&&Y>0&&Y<h,'读数越界');
        for(const btn of HUD.btn)if(btn.x!==x||btn.y!==y)ok(Math.hypot(btn.x-X,btn.y-Y)>btn.r,'读数压在邻键上');
      });
      const gcd=shaded;khWlTop(c);eq(WL_TOP.length,0);
      return {rows,gcd}
    };
    eq(khOrKeys(g,p).swap[z],undefined);
    khWlResonate(g,p,{}); // 爆发首轮必亮
    const keys=khOrKeys(g,p);khOrKeyBorn(keys,1);khOrKeyBorn(keys,1.1);
    eq(keys.swap[z].n,'撕天裂地');eq(keys.swap[b].n,'焚天之翼');eq(chimes,0);
    eq(draw(z).gcd,1,'共鸣仍显示公共冷却');p.gcd=0;
    eq(draw(z).gcd,0);eq(draw(z).rows.join('/'),'单体 8/20');eq(draw(b).rows.join('/'),'群攻 8/20');
    g.t+=6.25;eq(draw(z).rows[0],'单体 2');
    eq(p.cds[z],26);eq(p.cds[b],24);eq(p.res,0);
    khProcTake(g,p,khReady(g,z,p));khWlEchoStart(g,p,e,z);
    const next=khOrKeys(g,p);khOrKeyBorn(next,2);
    eq(next.swap[z],undefined);eq(next.swap[b],undefined);eq(next.swap[q].n,'凶神降临');
    eq(draw(q).rows.join(),'追击 8');eq(draw(z).rows.join(),'20');eq(chimes,0);
    g.t+=8;eq(khOrKeys(g,p).swap[q],undefined);eq(draw(q).rows.length,0);
  }
  console.log('共鸣轮盘通过，568×320、844×390，两键替换、公共冷却、在场时间、无重复提示音、追击与到期复原。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});
