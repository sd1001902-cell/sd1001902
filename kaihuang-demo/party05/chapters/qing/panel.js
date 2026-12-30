function QPanel(tab,id,s,go){
 const el=$('#s-ql'),sub=G.ql.sub,blocked=QL.locked();
 const btn=(op,v,txt,cl='',disabled=false)=>'<button class="'+cl+'" data-action="'+op+'" data-v="'+v+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
 const group=[['water','潜水'],['mates','同伴'],['map','区域地图']];
 const bar='<header><strong>青岚泽</strong>'+group.map(([k,n])=>btn('tab',k,n,k===tab?'chosen':'')).join('')+btn('world','','世界地图','qworld')+'<span></span>'+(blocked?btn('retreat','','撤回','danger'):'')+btn('close','','返回')+'</header>';
 const here=sub?QDeep.names[QDive.room()]:QPts[G.ql.id].n;
 let page='';
 if(tab==='mates'){
   const ally=s.mates?s.mateClass||(['warrior','paladin'].includes(CH.cls)?'hunter':'warrior'):'';
   const crew=[['','独行','独自探索'],['warrior','战士','近战牵制'],['hunter','猎人','远程射击'],['priest','牧师','治疗支援']];
   const hereWith=ally?QL.mateName(ally)+' · '+QClasses[ally]+' 同行中':'独行中';
   page='<div class="qcrew">'+crew.map(([k,n,role])=>{
     const selected=k===ally,name=k?QL.mateName(k):CH.name;
     const body=k?k+'|'+(CH.fac==='seal'?'human':'zhong')+'|'+CH.fac+'|b'+CH.lv+':'+name:CH.cls+'|'+CH.race+'|'+CH.fac+'|me';
     return btn('mate',k,cvs('data-look="'+body+'"',98,114)+'<strong>'+esc(name)+'</strong><small>'+n+' · '+role+'</small><span>'+(selected?'已选择':k?'邀请同行':'独自出发')+'</span>','qmate'+(selected?' selected':''),blocked||selected)
   }).join('')+'</div><footer>'+esc(here)+'　·　'+hereWith+'　·　'+(blocked?'脱战后可更换同伴':'青岚泽可邀请一名同伴协助战斗')+'</footer>'
 }else{
   const art=i=>ChapterArt.url('art/'+(i===2?'sub':'deep/'+i)+'.webp'),room=sub?QDive.room():-1;
   page='<div class="qwater">'+QDeep.names.map((n,i)=>btn('well',i,'<img src="'+art(i)+'"><span><small>'+(s.depths[i]?'◆ 去过，可直达':sub?'沿水路游去':'从'+QPts[QDive.doors[i][0]].n+'一带下水')+'</small><strong>'+n+'</strong>'+QDive.note(i)+'</span>','qdeep '+(room===i?'focus':''),blocked)).join('')+'</div><footer>'+
     (sub?btn('rise','','浮出 · '+QDive.wells[room],'wet',blocked):'')+'　'+(blocked?'交战中可撤回，眼前这只要重新打':'想去就去，头一回有小礼。六件旧物集齐，去听雨村挂一盏船灯')+'</footer>'
 }
 el.innerHTML=bar+page;
 el.onclick=e=>{const d=e.target.closest('[data-action]')?.dataset;if(d)go(d.action,d.v)};
 if(tab==='mates')paintIcons(el);
}
