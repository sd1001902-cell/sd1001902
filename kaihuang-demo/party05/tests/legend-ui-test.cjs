'use strict';
// node tests/legend-ui-test.cjs [index.html]。模拟角色与存档仅存在于进程内。
// 按打开橙武开关的状态验证，封存状态见 legend-seal-test.cjs。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function trial(){
  loadGame();SND_ON=false;
  const defs={
    mage:[['祝融·焚天','crit mastery'],['共工·覆海','haste mastery'],['雷公·列缺','crit haste']],
    hunter:[['后羿·落日','crit haste'],['白泽·同狩','crit mastery'],['毕方·流翎','haste pen']],
    rogue:[['九尾·无相','crit pen','dagger'],['相柳·蚀骨','mastery haste','dagger'],['烛阴·隙影','crit haste','dagger']],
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
    check.equal((html.match(/data-jform=/g)||[]).length,3,cls+' 三个主修标签');
    check.ok(html.includes('data-form-ti="2"'),cls+' 默认显示当前主修');
    for(const i of [0,1,2,0]){
      click({jform:String(i)});
      const view=khLegendFormView(it,i);
      check.ok(html.includes('data-it="'+id+'" data-form-ti="'+i+'"'),cls+' 预览图标绑定形态');
      check.ok(view.n.includes(defs[cls][i][0]));
      check.equal(view.affix.join(' '),defs[cls][i][1]);
      check.equal((html.match(/data-jform="[012]" aria-pressed="true"/g)||[]).length,1);
      check.ok(html.includes(view.n)&&html.includes(view.legendText)&&html.includes(view.shape));
      check.ok(html.includes('data-jform="'+i+'" aria-pressed="true"'));
      check.equal(JSON.stringify(CH),before,'图鉴预览不换装也不改天赋');
    }
    check.ok(itName(id).includes(defs[cls][2][0]));
    check.ok(khGearInfo(CH,it).includes(defs[cls][2][0]));
  }
  // 在真实玩家单位上重放武器事件，检查计数、持续时间、冷却及图层清理。
  // 保留路径坐标，防止空画面、不合法坐标或少一层 restore 被空画布吞掉。
  let ops=[];
  const canvas=new Proxy({
    depth:0,save(){this.depth++},restore(){check.ok(this.depth>0);this.depth--}
  },{get:(obj,k)=>obj[k]??((...args)=>{
    check.ok(args.every(Number.isFinite),'错误绘图坐标 '+k);
    ops.push([k,...args]);
  })});
  const modes={warrior:['ward','rift','frenzy'],paladin:['bastion','dawn','verdict'],priest:['spring','trigram','devour'],
    mage:['firebird','sea','thunder'],hunter:['sun','fang','feathers'],rogue:['shade','viper','eclipse']};
  const allPaths=[new Set(),new Set()];
  const badges={warrior0:'2/3',warrior2:'2/3',priest2:'2/8',paladin0:'2%',priest1:'2%',
    mage0:'2/5',mage1:'2/5',hunter0:'2/4',hunter1:'2/4',hunter2:'2/4',rogue1:'2/6'};
  const cooldowns={warrior2:14,paladin0:18,paladin1:12,priest0:12,priest1:12,rogue2:8};
  for(const cls in modes)for(const [ti,kind] of modes[cls].entries()){
    const ch=make(cls,ti),g=baseG('field',45119,{auto:false}),p=mkHero(g,charStats(ch),0,0,true);
    const s=khLegendState(p),key=cls+ti;
    const statuses=()=>{const out=[];stCollectMe(g,p,x=>{if(x.k==='khWeapon:'+key)out.push(x)});return out};
    const badge=badges[key],view=khLegendView(ITEM[ch.eq.weapon],ch);
    check.equal(key,p.flags.khForm);
    check.ok(ICO.has(KH_WEAPON_FX[key][1]),key+' 图示存在');
    check.equal(statuses().length,0);
    if(badge){
      s.last=g.t;s.points=2;
      const bar=statuses();
      check.equal(bar.length,1);
      check.equal(bar[0].badge,badge);
      check.ok(bar[0].n.includes(view.n));check.equal(bar[0].d,view.legendText);
      check.equal(bar[0].T,key==='mage1'||key==='warrior2'?5:0);
      khLegendFX(g,{k:'khLegend',key,kind:'charge',t:p.id,x:p.x,y:p.y,pts:2});
      s.points=0
    }
    const cd=cooldowns[key];
    if(cd){
      s.cd=g.t+cd;s.x=p.x;s.y=p.y;
      if(kind!=='dawn'){
        const dur=kind==='eclipse'?4:6;
        s.until=g.t+dur;
        const bar=statuses()[0];
        check.equal(bar.t,dur);check.equal(bar.T,dur);
        check.ok(bar.n.includes(view.n));check.equal(bar.d,view.legendText)
      }
    }
    for(const low of [true,false]){
      FX.low=low;
      const play=(kind,pts,form=key)=>khLegendFX(g,{k:'khLegend',key:form,kind,t:p.id,x:130,y:44,pts});
      const paint=()=>{ops=[];khWeaponGround(canvas,g,.9);check.equal(canvas.depth,0)};
      if(!khWildWeapon(key)){play(kind,20);paint();continue}
      // 旧主修延迟到达的事件不能混入当前主修。每个新形态都要有独立路径。
      play(kind,1,cls+((ti+1)%3));check.ok(!g.khWeaponTrails?.length);
      for(const action of [kind,...(key==='mage1'?['icebreak']:key==='rogue2'?['wheel']:[])]){
        const start=g.t;
        const pts=action==='thunder'?2:1;
        play(action,pts);
        const trail=g.khWeaponTrails.at(-1);
        check.equal(trail.key,key);check.equal(trail.k,action);check.equal(trail.n,pts);
        check.equal(trail.x,130);check.equal(trail.y,44);check.equal(trail.ax,p.x);check.equal(trail.ay,p.y);
        check.ok(trail.life>0&&trail.life<1);
        g.t=start+trail.life*.37;paint();
        check.ok(ops.some(op=>op[0]==='fill'||op[0]==='stroke'),action+' 绘制为空');
        const signature=JSON.stringify(ops);
        g.t=start+trail.life*.71;paint();check.notEqual(JSON.stringify(ops),signature,action+' 应产生动画');
        if(action===kind)allPaths[Number(low)].add(signature);
        g.t=start+trail.life+.001;paint();check.equal(g.khWeaponTrails.length,0,action+' 到期清理');
        g.t=start;
      }
      // 同一帧多次触发有上限。降低画质后不会把七条残像带进下一次测试。
      for(let i=0;i<10;i++)play(kind,i%2?1:2);
      check.equal(g.khWeaponTrails.length,low?3:7);
      const start=g.t;g.t+=1;paint();check.equal(g.khWeaponTrails.length,0);g.t=start;
      if(!low)play(kind,1);
    }
    g.t+=7;
    if(cd){
      check.equal(statuses()[0]?.T,cd);check.equal(statuses()[0]?.t,cd-7);
      check.ok(statuses()[0].n.includes('冷却'));
      g.t=cd;check.equal(statuses().length,0);
    }
    khLegendReset(g);
    check.equal(statuses().length,0);check.ok(!g.khWeaponCrack&&!g.khWeaponTrails&&!p.khSoul);
    if(khWildWeapon(key)){
      const pulse=()=>khLegendFX(g,{k:'khLegend',key,kind,t:p.id,x:74,y:32,pts:1});
      pulse();check.ok(g.khWeaponTrails?.length);
      ev(g,{k:'wipe'});check.ok(!g.khWeaponTrails,'团灭清理');
      pulse();refreshHero(g,charStats(make(cls,(ti+1)%3)));
      check.ok(!g.khWeaponTrails&&!p.khSoul,'切主修清理');pulse();check.ok(!g.khWeaponTrails);
    }
  }
  for(const paths of allPaths)check.equal(paths.size,9,'九种形态不能只换颜色');
  CH=null;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(legend(js,true).replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:12000});
console.log('通过 · 六职业十八种传说武器形态的山海志预览、图标、计数、持续时间、冷却和战斗显示');
