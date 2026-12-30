// 两座主城各有十位师傅。脚点与身前的落脚点均按实际地形验证。
khEco.add('profession',(()=>{
  const data={
    mine:['采矿','stone','stone','warrior','dwarf','kuafu','铁肩','石岳',1133,510,1426,375,'循着岩层找矿。锻造和木工都离不开矿石。'],
    herb:['采药','tower','tree','priest','elf','qingqiu','露茵','青芷',832,355,950,291,'草药贴着路边长，炼金、制皮、烹饪都用得上。'],
    skin:['剥皮','gate','gate','hunter','human','zhong','白刃','桑九',1184,526,287,617,'先拾完野兽身上的战利品，再取皮。制皮师需要好皮子。'],
    wood:['伐木','arena','arena','warrior','human','kuafu','山榆','老樟',310,354,404,397,'留意林缘的树木，锻造和木工都要木料。'],
    fish:['钓鱼','port','port','hunter','elf','zhong','灰帆','江叟',771,822,1196,794,'点鱼群抛竿。听到水花、看到浮漂下沉，3 秒内点漂或按提竿。'],
    forge:['锻造','battle','battle','warrior','dwarf','zhong','铸铁匠','炉生',1034,631,831,835,'带矿石和木材来。铜铆钉能做背包，开刃石能强化普攻。'],
    alchemy:['炼金','tower','tree','mage','elf','qingqiu','月桂','丹砂',688,387,806,323,'草药配鱼能制成凝露。做药匣还需要柳木架和韧皮带。'],
    leather:['制皮','arena','arena','rogue','human','qingqiu','红线','绣娘',442,414,536,453,'兽皮配草药做皮绳。做战鼓还要青铁箍和柳木架。'],
    joinery:['木工','market','market','hunter','dwarf','kuafu','橡果','鲁青',329,561,335,642,'木材配矿石做松木柄。给随行工台备榫钉别忘了铜铆钉。'],
    cook:['烹饪','market','market','priest','human','zhong','麦叔','禾娘',469,541,483,618,'带鱼和草药来烧菜。要摆一桌团队宴席，先买炼金师的草本凝露。']
  };
  const cache={},day=86400000;
  function tutors(z){
    if(z!=='bell'&&z!=='sun')return [];
    const w=z==='bell';
    return cache[z]??=Object.entries(data).map(([key,row])=>{
      const [name,west,east,cls,wr,er,wn,en,wx,wy,ex,ey,line]=row;
      const kind='tutor-'+key,x=w?wx:ex,y=w?wy:ey;
      // 从侧面靠近，玩家和坐骑不会正好盖住导师。个别路口避开水沿和石阶。
      const [dx,dy]=w&&key==='herb'?[-16,14]:!w&&key==='skin'?[23,-10]:
        key==='fish'?[w?-24:24,9]:[x<DT.maps[z].points.plaza.x?24:-24,9];
      return Object.freeze({key,id:kind,kind,cls,x,y,dx,dy,race:w?wr:er,who:w?wn:en,name:name+'导师',
        area:DT.maps[z].points[w?west:east].n,face:Math.sign(dx),line,station:true})
    })
  }
  const find=(key,g=G)=>tutors(g?.pine?.zone).find(a=>a.key===key);
  const nearby=(n,g)=>!!n&&khTownField(g)&&!khTownBusy(g)&&dDist(g.pine.p,n)<=29&&DT.clear(g.pine.zone,g.pine.p,n);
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
      if(d.walk(d.zone,Capital.approach(n.kind)))d.toast('前往'+n.area+' · '+n.name+'，推摇杆取消');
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
        popup('放弃'+title+'？','<div class="note">放弃后腾出一门名额，熟练度和物品保留。<br>'+remark+'</div>',[
          choice('取消',()=>show()),choice('确认放弃',()=>submit(true),true)
        ])
      };
      const note=message||(have?(locked?'还需 '+Math.ceil(locked/60000)+' 分钟才可再次转行。':'已拜师。'+remark):
        full?'已学满两门。转行请先到原导师处放弃一门。':production?'生产和采集各有两个名额，制品可用于拍卖。':'升级并沿路采集，可逐步掌握更高阶的材料。');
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
      popup(n.who+' · '+n.name,'<div style="max-width:450px;text-align:left;padding:8px 14px;line-height:1.65">'+
        '<div class="gold">'+n.area+'　'+(production?'生产':'采集')+' '+learned.length+' / 2　'+(learned.map(label).join('、')||'尚未拜师')+'</div>'+
        '<p>'+n.line+'</p><div class="dim">'+title+'熟练度 '+(xp||0)+'</div><div class="'+(message.startsWith('未能')?'bad':message?'ok':'note')+'">'+note+'</div></div>',buttons)
    }
    show()
  }
  return {tutors,visit,find,nearby}
})());
