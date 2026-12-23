'use strict';
// node tests/legend-ui-test.cjs [index.html]。模拟角色与存档仅存在于进程内。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function trial(){
  loadGame();SND_ON=false;
  const defs={
    warrior:[['不周山·镇天','block vers','kite'],['盘古·开天','crit pen'],['蚩尤·双煞','crit haste','dagger']],
    paladin:[['昊天·神御','block mastery','sun'],['扶桑·曙光','haste mastery'],['帝俊·天罚','crit mastery']],
    priest:[['女娲·补天','mastery mana'],['伏羲·八卦','haste mastery'],['冥河·噬魂','crit haste']]
  };
  let seq=0;
  function make(cls,ti){
    const c=newChar('seal','human',cls,'QA'+(++seq));
    c.lv=40;lvLearn(c);
    // 浅层三修用来验证同一件装备即时变形，实战用完整的主、副修天赋。
    for(const branch of (ti==null?[0,1,2]:botTrees(cls,ti))){
      for(const t of TREE[cls][branch].t)while((ti!=null||talSpent(c,branch)<5)&&talAdd(c,t.id)){}
    }
    if(ti!=null)check.ok(khMainSet(c,ti));
    c.eq={weapon:khHeroItemId(KH_LEGEND[cls]+'_57')};
    return c;
  }
  let html='';
  const list={querySelector:()=>null},root={isConnected:true,querySelectorAll:()=>[],querySelector:s=>s==='.jList'?list:null};
  document.querySelector=s=>s==='#pbody .khJ'?root:null;
  popup=(_,body)=>{html=body};
  const click=dataset=>root.onclick({target:{closest:()=>({dataset})}});
  for(const cls in defs){
    CH=make(cls,2);
    const id=CH.eq.weapon,it=ITEM[id],before=JSON.stringify(CH);
    khLegendBook(()=>{});
    check.ok(html.includes('data-form-ti="2"'),cls+' 默认显示当前主修');
    for(const i of [0,1,2,0]){
      click({jform:String(i)});
      const view=khLegendFormView(it,i);
      check.ok(html.includes('data-form-ti="'+i+'"'));
      check.ok(html.includes(view.n)&&html.includes(view.legendText)&&html.includes(view.shape));
      check.ok(html.includes('data-jform="'+i+'" aria-pressed="true"'));
      check.equal(JSON.stringify(CH),before,'图鉴预览不换装也不改天赋');
    }
    check.ok(itName(id).includes(defs[cls][2][0]));
    check.ok(khGearInfo(CH,it).includes(defs[cls][2][0]));
  }
  // 在真实玩家单位上重放武器事件，检查计数、持续时间、冷却及图层清理。
  const canvas=new Proxy({depth:0,save(){this.depth++},restore(){this.depth--}},{get:(obj,k)=>obj[k]??(()=>{})});
  const modes={warrior:['ward','rift','frenzy'],paladin:['bastion','dawn','verdict'],priest:['spring','trigram','devour']};
  for(const cls in modes)for(const [ti,kind] of modes[cls].entries()){
    const ch=make(cls,ti),g=baseG('field',45119,{auto:false}),p=mkHero(g,charStats(ch),0,0,true);
    const s=khLegendState(p),key=cls+ti;
    const statuses=()=>{const out=[];stCollectMe(g,p,x=>{if(x.k==='khWeapon:'+key)out.push(x)});return out};
    const badge=({warrior0:'2/3',warrior2:'2/3',priest2:'2/8',paladin0:'2%',priest1:'2%'})[key];
    if(badge){
      s.last=g.t;s.points=2;
      check.equal(statuses()[0]?.badge,badge);
      khLegendFX(g,{k:'khLegend',key,kind:'charge',t:p.id,x:p.x,y:p.y,pts:2});
      s.points=0
    }
    const cd=({warrior2:14,paladin0:18,paladin1:12,priest0:12,priest1:12})[key];
    if(cd){
      s.cd=g.t+cd;s.x=p.x;s.y=p.y;
      if(kind!=='dawn'){s.until=g.t+6;check.equal(statuses()[0].t,6)}
    }
    for(const low of [true,false]){
      FX.low=low;khLegendFX(g,{k:'khLegend',key,kind,t:p.id,x:p.x,y:p.y,pts:20});
      khWeaponGround(canvas,g,.9);check.equal(canvas.depth,0)
    }
    g.t+=7;
    if(cd){check.equal(statuses()[0]?.T,cd);check.equal(statuses()[0]?.t,cd-7)}
    khLegendReset(g);
    check.equal(statuses().length,0);check.ok(!g.khWeaponCrack&&!p.khSoul)
  }
  CH=null;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:12000});
console.log('通过 · 九种传说武器形态的山海志预览、图标、计数、持续时间、冷却和战斗显示');
