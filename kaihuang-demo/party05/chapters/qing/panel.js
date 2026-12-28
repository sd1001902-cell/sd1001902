function QPanel(tab,id,s,go){
 const el=$('#s-ql'),book=QStory,sub=G.ql.sub,blocked=QL.locked();
 const btn=(op,v,txt,cl='',disabled=false)=>'<button class="'+cl+'" data-action="'+op+'" data-v="'+v+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
 const group=[['journal','行记'],['tasks','见闻'],['mates','同伴'],['water','潜水'],['map','区域地图']];
 const bar='<header><strong>青岚泽</strong>'+group.map(([k,n])=>btn('tab',k,n,k===tab?'chosen':'')).join('')+btn('world','','世界地图','qworld')+'<span></span>'+(blocked?btn('retreat','','撤回','danger'):'')+btn('close','','返回')+'</header>';
 const stage=Math.min(4,Math.floor(s.main/4)), lights=Object.keys(s.depths).length;
 const temp=['第一章','第二章','第三章','第四章','第五章'];
 const at=book.current(),here=sub?QDeep.names[book.room()]:QPts[G.ql.id].n;
 const deepArt=i=>'art/'+(i===2?'sub':'deep/'+i)+'.webp';
 let page='';
 if(tab==='map'){
   page=QAtlas.page(sub);
 }else if(tab==='water'){
   const desc=['沿绳索救人','沉船与家书','双环门与旧街','追逐钟影','护送掌灯人','闸下决战'];
   page='<div class="qwater">'+QDeep.names.map((n,i)=>btn('well',i,'<img src="'+deepArt(i)+'"><span><small>'+(s.depths[i]?'◆ 灯井已亮':sub?'沿水路游去':'前往潜口')+'</small><strong>'+n+'</strong>'+desc[i]+'</span>','qdeep '+(sub&&book.room()===i?'focus':''),blocked)).join('')+'</div><footer>'+btn('rise','',sub?'浮出 · '+book.wells[book.room()]:'水面探索中','wet',!sub||blocked)+'　灯井 '+lights+' / 6　·　'+(blocked?'交战中可撤回，当前战斗会重置':'已点亮的灯井可以直达')+'</footer>'
 }else if(tab==='mates'){
   const ally=s.mates?s.mateClass||(['warrior','paladin'].includes(CH.cls)?'hunter':'warrior'):'';
   const crew=[['','独行','独自探索'],['warrior','战士','近战牵制'],['hunter','猎人','远程射击'],['priest','牧师','治疗支援']];
   const hereWith=ally?QL.mateName(ally)+' · '+QClasses[ally]+' 同行中':'独行中';
   page='<div class="qcrew">'+crew.map(([k,n,role])=>{
     const selected=k===ally,name=k?QL.mateName(k):CH.name;
     const body=k?k+'|'+(CH.fac==='seal'?'human':'zhong')+'|'+CH.fac+'|b'+CH.lv+':'+name:CH.cls+'|'+CH.race+'|'+CH.fac+'|me';
     return btn('mate',k,cvs('data-look="'+body+'"',98,114)+'<strong>'+esc(name)+'</strong><small>'+n+' · '+role+'</small><span>'+(selected?'已选择':k?'邀请同行':'独自出发')+'</span>','qmate'+(selected?' selected':''),blocked||selected)
   }).join('')+'</div><footer>'+esc(here)+'　·　'+hereWith+'　·　'+(blocked?'脱战后可更换同伴':'青岚泽可邀请一名同伴协助战斗')+'</footer>'
 }else if(tab==='tasks'){
   const cats=['支线','事件','精英','秘藏'],all=book.more(),key=cats.includes(id)?id:all.find(a=>a.key===s.track)?.kind||'支线';
   const items=all.filter(a=>a.kind===key).sort((a,b)=>Number(a.done)-Number(b.done)||Number(b.key===s.track)-Number(a.key===s.track)||Math.abs(stage-a.chapter)-Math.abs(stage-b.chapter));
   page='<div class="qtabrow">'+cats.map(k=>btn('filter',k,k+'　'+all.filter(a=>a.kind===k&&a.done).length+'/'+all.filter(a=>a.kind===k).length,k===key?'wet':'')).join('')+'</div><div class="qitems scroll">'+items.map(it=>{
    const where=it.area==='sub'?QDeep.names[it.room]:QPts[it.area].n;
    return '<section class="'+(it.done?'finished':'')+'"><div><b>'+it.n+'</b>　<small>'+where+' · '+(10+2*it.chapter)+' 级起</small><p>'+esc(it.desc)+'</p></div>'+(it.done?'<span>已完成</span>':btn('track',it.key,s.track===it.key?'继续':'追踪',s.track===it.key?'chosen':'wet',!!QTide.active(G)))+'</section>'
   }).join('')+'</div><footer>'+(s.track?btn('track','','回到主线','chosen',!!QTide.active(G)):'')+'　'+(key==='秘藏'?'集齐六件旧物后，回听雨村领取随身船灯。':'每章任选两项补足经验，完成后可继续主线。')+'</footer>'
 }else{
   const i=/^[0-4]$/.test(id)?Number(id):stage,active=i===stage,thumb=['reed','shoal','sub','bamboo','altar'][i];
   const subtask=book.more().find(a=>s.track===a.key),t=book.target();
   const task=active?(t?(subtask?subtask.n+' · ':'')+t.label:'小满已平安回家'):i<stage?'这一章的灯已点亮':'随主线推进，寻找下一盏灯';
   const line=book.names.slice(i*4,i*4+4).map((n,j)=>'<li class="'+(i*4+j<s.main?'ok':i*4+j===s.main?'now':'')+'"><span>'+((i*4+j)<s.main?'✓':('0'+(i*4+j+1)).slice(-2))+'</span>'+n+'</li>').join('');
   const time=Math.floor(s.clock/60);
   page='<div class="qjournal"><div class="qstorycover" style="background-image:linear-gradient(0deg,#041d24 0%,#07272ed9 34%,#06191830 78%),url(art/'+thumb+'.webp)"><small>青岚泽　 /　'+CH.lv+' 级　 ·　'+here+'</small><div><small>'+s.main+' / 20　主线　　'+lights+' / 6　灯井</small><h2>第十三盏灯</h2><p>'+ (s.main===20?'湖面上，每盏灯都有了回音。':'十二个人都上岸了，谁还在水下求救？')+'</p></div></div><div class="qjournalbody"><nav>'+temp.map((n,j)=>btn('log',j,n,i===j?'chosen':'')).join('')+'</nav><div><h2>'+book.chapters[i]+'</h2><ol>'+line+'</ol></div><div><p><b>'+esc(task)+'</b></p><div class="qroute">'+(active&&at?btn('track','','追踪主线','chosen',!!QTide.active(G)):btn('log',stage,'当前进度','chosen'))+btn('tab','tasks','探索见闻','wet')+(sub?btn('rise','','上浮','',blocked):CH.lv>=18?btn('xiong','','凶水泽','',blocked):'')+'</div></div></div></div><footer>'+ (CH.lv>=20?'打开世界地图可前往幽都山':num(CH.xp)+' / '+num(xpNeed(CH.lv))+' 经验')+'　 ·　野外 '+time+' 分钟　 ·　选做奖励 '+s.xpSlots.filter(Boolean).length+' / 10</footer>'
 }
 el.innerHTML=bar+page;
 el.onclick=e=>{const d=e.target.closest('[data-action]')?.dataset;if(d)go(d.action,d.v)};
 if(tab==='mates')paintIcons(el);
 if(tab==='map')QAtlas.mount(el,id,s,go,btn);
}
