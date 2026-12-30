// 两座主城各有十位师傅。脚点与身前的落脚点均按实际地形验证。
khEco.add('profession',(()=>{
  const data={
    mine:['采矿','东城南街','东渡口','warrior','dwarf','kuafu','铁肩','石岳',1268,741,-1,1264,740,-1,'循着岩层找矿。锻造和木工都离不开矿石。'],
    herb:['采药','星钟塔东','扶桑神木东','priest','elf','qingqiu','露茵','青芷',881,345,-1,1044,309,-1,'草药贴着路边长，炼金、制皮、烹饪都用得上。'],
    skin:['剥皮','东门外街','西桥','hunter','human','zhong','白刃','桑九',1349,585,-1,158,509,-1,'先拾完野兽身上的战利品，再取皮。制皮师需要好皮子。'],
    wood:['伐木','西城林边','演武台西','warrior','human','kuafu','山榆','老樟',222,649,1,371,419,1,'留意林缘的树木，锻造和木工都要木料。'],
    fish:['钓鱼','西港船务','东渡口','hunter','elf','zhong','灰帆','江叟',777,855,1,1166,821,-1,'点鱼群抛竿。听到水花、看到浮漂下沉，3 秒内点漂或按提竿。'],
    forge:['锻造','西港工坊','战鼓营西','warrior','dwarf','zhong','铸铁匠','炉生',901,832,1,740,768,1,'带矿石和木材来。铜铆钉能做背包，开刃石能强化普攻。'],
    alchemy:['炼金','城西北塔','扶桑神木西','mage','elf','qingqiu','月桂','丹砂',271,200,-1,727,313,-1,'草药配鱼能制成凝露。做药匣还需要柳木架和韧皮带。'],
    leather:['制皮','蓝帆西街','灯市','rogue','human','qingqiu','红线','绣娘',308,498,1,521,633,1,'兽皮配草药做皮绳。做战鼓还要青铁箍和柳木架。'],
    joinery:['木工','西港木坊','灯市东','hunter','dwarf','kuafu','橡果','鲁青',318,836,1,646,687,1,'木材配矿石做松木柄。给随行工台备榫钉别忘了铜铆钉。'],
    cook:['烹饪','西港食铺','南街食铺','priest','human','zhong','麦叔','禾娘',451,826,1,379,828,1,'带鱼和草药来烧菜。要摆一桌团队宴席，先买炼金师的草本凝露。']
  };
  const cache={},day=86400000;
  function tutors(z){
    if(z!=='bell'&&z!=='sun')return [];
    const w=z==='bell';
    return cache[z]??=Object.entries(data).map(([key,row])=>{
      const [name,west,east,cls,wr,er,wn,en,wx,wy,wf,ex,ey,ef,line]=row;
      const kind='tutor-'+key,x=w?wx:ex,y=w?wy:ey;
      const dx=40*(w?wf:ef),dy=17;
      return Object.freeze({key,id:kind,kind,cls,x,y,dx,dy,race:w?wr:er,who:w?wn:en,name:name+'导师',
        area:w?west:east,face:Math.sign(dx),line,station:true})
    })
  }
  const find=(key,g=G)=>tutors(g?.pine?.zone).find(a=>a.key===key);
  const nearby=(n,g)=>!!n&&khTownField(g)&&!khTownBusy(g)&&dDist(g.pine.p,n)<=45&&DT.clear(g.pine.zone,g.pine.p,n);
  const remaining=b=>b.changed?Math.max(0,b.changed+day-khEco.now()):0;
  const label=k=>data[k][0];
  const field=k=>Object.hasOwn(khEco.get('craft').jobs,k)?'trades':'skills';
  function study(ch,n,leave){
    if(!ch||ch!==CH||!n||find(n.key)!==n||!nearby(n,G))return false;
    return khEco.tx(ch,d=>{
      const b=d.gather,k=field(n.key),list=b[k]??=[];
      if(k==='trades')b.oldTrades??=khEco.get('craft').priorTrades(b);
      if(leave){
        if(!list.includes(n.key))return false;
        if(k==='trades'){
          if(remaining(b))return false;
          b.changed=khEco.now()
        }
        b[k]=list.filter(key=>key!==n.key)
      }else{
        if(list.length>=2||list.includes(n.key))return false;
        list.push(n.key)
      }
      return true
    })
  }
  function resume(){
    NPC_ON=null;PAUSED=false;ACC=0;uiShow('')
  }
  function visit(key){
    const n=find(key);
    if(!n||khTownBusy(G))return;
    const d=G.pine;
    if(SCREEN==='pop'||SCREEN==='npc')resume();
    d.stop();khReleaseControls();
    if(!nearby(n,G)){
      if(d.walk(d.zone,Capital.approach(n.kind))){
        Object.assign(d.trip,{cityService:n.name,desk:n.kind});
        d.toast('前往'+n.area+' · '+n.name+'，推摇杆取消')
      }
      return
    }
    const ch=CH,g=G,group=field(key),production=group==='trades',title=label(key);
    const active=()=>G===g&&CH===ch&&SCREEN==='pop';
    PAUSED=true;
    let revision=0;
    function show(message=''){
      const version=++revision,b=khEco.read(ch).gather,learned=b[group]||[],have=learned.includes(key);
      const locked=production&&remaining(b),full=learned.length===2;
      const choice=(name,fn,big=false)=>({t:name,big,fn:()=>{if(active()&&revision===version)fn()}});
      const buttons=[choice('告辞',()=>{revision++;resume()})];
      const submit=leave=>show(study(ch,n,leave)?(leave?'已放弃':'已学会')+title+
        (production&&!leave?'，导师已传授两种初级配方。':''):'未能保存，请检查后重试');
      const remark=production?'转行后 24 小时内不能再次放弃生产职业。':'重新学习时保留采集进度。';
      const giveUp=()=>{
        KhPlate.page('放弃'+title+'？',{bg:({forge:'forge',cook:'feast',fish:'boat',alchemy:'bench'})[key]||'arch',cap:n.name,seal:'转行'},
          khPlateOn('<span class="khEffigy"><canvas width="352" height="368" aria-hidden="true"></canvas></span>','plHost')+
          '<div class="note">放弃后腾出一门名额，熟练度和物品保留。</div><div class="note plWhy">'+remark+'</div>',[
          choice('确认放弃',()=>submit(true),true),choice('取消',()=>show())
        ]);
        khHostPaint($('#pbody'),n)
      };
      if(have&&!locked)buttons.push(choice('放弃'+title,giveUp));
      if(!have&&!full)buttons.push(choice('学习'+title,()=>submit(false),true));
      if(production&&have)buttons.push(choice('图纸与任务',()=>{
        revision++;
        const craft=khEco.get('craft');
        khEco.get('plans').open(ch,'plan-'+craft.atTier(key,2)[0].id,()=>show())
      }));
      buttons.push(choice(production?'查看配方':'材料包',()=>{
        if(production)khEco.get('craft').open(()=>show(),{job:key});
        else khEco.get('gather').open(()=>show(),key)
      },have));
      const xp=production?b.work?.xp[key]:b.xp?.[key];
      const craft=khEco.get('craft'),category=production?'生产':'采集';
      const info=have?title+'熟练度 '+(xp||0)+' / 200':full?'已学满两门，请先找原导师转行。':category+'名额还剩 '+(2-learned.length)+' 个';
      const teach=production?'<div class="khLessons">'+craft.atTier(key,1).map(r=>'<span>'+craft.icon(r)+esc(r.name)+'</span>').join('')+'</div>':
        '<p class="khSay">'+esc(n.line)+'</p>';
      const tip=message||(have&&locked?'还需 '+Math.ceil(locked/60000)+' 分钟才可再次转行。':'');
      const more='<details><summary>拜师说明</summary><p>'+(production?esc(n.line)+' ':'')+
        '采集和生产各能学两门。'+remark+'</p></details>';
      const text='<div class="khSummary">'+info+'</div>'+teach+
        (tip?'<div class="khSay '+(message.startsWith('未能')?'bad':'ok')+'">'+esc(tip)+'</div>':'')+more;
      popup(n.name,khHostCard(n,text),buttons,'khTutorLabel');
      khHostPaint($('#pbody'),n)
    }
    show()
  }
  return {tutors,visit,find,nearby}
})());
