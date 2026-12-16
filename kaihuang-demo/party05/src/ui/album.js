// 只读画册。旧事取自角色的共同经历，人物按当前装束重绘。仅当玩家翻页时绘制一幅。
function khAlbumPage(host,ch,W,target,close){
  const kinds={
    meet:['初识',1],team:['初次同行',2],first:['并肩首杀',2],win:['携手得胜',2],wipe:['共渡难关',2],
    met:['如约而至',2],promise:['相约同行',3],cancel:['行程有变',3],stage:['交情渐深',3],
    gift:['一份心意',3],yield:['相让',3],guild:['同入公会',3],home:['归来',3],
    mentor:['传习',4],graduate:['出师',4],kick:['离队',2]
  };
  const names=['全部','初识','并肩','交情','师徒'], entries=[];
  for(const r of Object.values(khRel(ch)?.people||{})){
    const p=W.P[r.i];
    if(!p||p.f!==ch.fac||p.i!==r.i)continue;
    for(const e of r.mem||[]){
      if(!e.x)continue;
      const [title,group]=Object.hasOwn(kinds,e.k)?kinds[e.k]:['旧事',3];
      entries.push({r,p,e,title,group})
    }
    // 早期只有计数的记录显示总数，不推测发生的日期、地点和战果。
    if(!r.mem?.length&&r.teams>0)entries.push({r,p,e:{x:'你们一共组队 '+r.teams+' 次。'},title:'一路同行',group:2})
  }
  entries.sort((a,b)=>(b.e.t||0)-(a.e.t||0));
  const book=document.createElement('div');
  book.className='pop wide ka-book';host.appendChild(book);
  let group=0,page=0,person=target,rows=[],start=null;
  const valid=()=>CH===ch&&SAVE.soc===W&&book.isConnected&&SCREEN==='bonds';
  function render(){
    const pool=person?entries.filter(o=>o.p===person):entries;
    rows=group?pool.filter(o=>o.group===group):pool;
    page=Math.min(Math.max(0,page),Math.max(0,rows.length-1));
    const entry=rows[page],counts=[pool.length,0,0,0,0];
    for(const o of pool)counts[o.group]++;
    const tabs=names.map((name,i)=>'<button class="tab'+(group===i?' on':'')+'" data-ka="filter" data-group="'+i+'" aria-pressed="'+(group===i)+'"'+(counts[i]?'':' disabled')+'>'+name+'</button>').join('');
    const top='<header><strong>共同回忆</strong>'+tabs+'<button class="kb-back" data-ka="back">返回</button></header>';
    const button=(k,label,off=false)=>'<button class="btn" data-ka="'+k+'"'+(off?' disabled':'')+'>'+label+'</button>';
    let text='',foot='';
    if(entry){
      const {p,r,e,title}=entry,d=new Date(e.t);
      const date=e.t?d.getFullYear()+' 年 '+(d.getMonth()+1)+' 月 '+d.getDate()+' 日':'同行纪要';
      const stats=[['组队',r.teams],['击杀',r.wins],['首杀',r.first],['赠礼',r.gifts]].filter(x=>x[1]>0).slice(0,3);
      text='<div class="ka-date"><time>'+date+'</time><b>如今 · '+esc(khRelProfile(p,ch).stage)+'</b></div>'+
        '<h4>'+title+'</h4><p>'+esc(e.x)+'</p>'+
        (stats.length?'<div class="ka-stats">至今　'+stats.map(([k,n])=>k+' '+n+' 次').join('　')+'</div>':'');
      foot=button('scope',person?'全部故交':'只看此人')+
        '<div>'+button('prev','‹ 上一页',page===0)+'<span>'+(page+1)+' / '+rows.length+'</span>'+button('next','下一页 ›',page===rows.length-1)+'</div>';
    }else{
      text='<h4>留一页给初遇</h4><p>'+(person?'还没有和 '+esc(person.n)+' 的共同记录。':'这里还没有合影。')+'下次一起进副本，初识和并肩作战的经历会记在这里。</p>';
      foot=person?button('scope','全部故交'):button('back','回到故交录')
    }
    const partner=entry?.p||person;
    book.innerHTML=top+'<div class="ka-spread"><div class="ka-frame"><canvas width="840" height="560" aria-hidden="true"></canvas>'+
      (entry?'<div><span>'+esc(ch.name)+'</span><span>'+esc(partner.n)+'</span></div>':'')+
      '</div><div class="ka-story scroll" aria-live="polite">'+text+'</div></div>'+
      '<footer>'+foot+'</footer>';
    khAlbumScene(book.querySelector('canvas'),ch,W,entry);
  }
  function turn(n){
    if(page+n<0||page+n>=rows.length)return;
    page+=n;render()
  }
  book.onclick=e=>{
    if(!valid())return;
    const b=e.target.closest('[data-ka]');
    if(!b||b.disabled)return;
    sfx('click');
    switch(b.dataset.ka){
      case 'back':close();return;
      case 'prev':turn(-1);return;
      case 'next':turn(1);return;
      case 'filter':group=+b.dataset.group;page=0;break;
      case 'scope':{
        const current=rows[page];
        person=person?null:current.p;
        const pool=entries.filter(o=>(!person||person===o.p)&&(!group||o.group===group));
        page=Math.max(0,pool.indexOf(current));break
      }
    }
    render()
  };
  book.onpointerdown=e=>{start=e.target.closest('.ka-frame')?{x:e.clientX,y:e.clientY,id:e.pointerId}:null};
  book.onpointercancel=()=>{start=null};
  book.onpointerup=e=>{
    if(!valid()||!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
    const d=ROT?dy:dx;
    if(Math.abs(d)>32&&Math.abs(d)>Math.abs(ROT?dx:dy)*1.4)turn(d<0?1:-1)
  };
  render()
}

// 山峦、松影与灯火是画册的装饰，文字保留原始经历。两位角色用故交录同一套画笔。
function khAlbumScene(cv,ch,W,entry){
  const c=cv.getContext('2d'),k=entry?.e.k;
  const night=k==='wipe'||k==='home'||entry?.group===4;
  const red=k==='first'||k==='win'||k==='graduate';
  const blue=entry?.group===2&&!red;
  const palette=night?['#202641','#62668a','#e2a682','#494968','#2a354d','#1b243c']:
    red?['#894839','#ef9861','#ffe5a9','#c97451','#774449','#40313b']:
    blue?['#49657a','#aabfbc','#f8dfad','#80959a','#446272','#263c4c']:
    ['#698e89','#dfc79a','#fff1bc','#bd966c','#686e59','#394746'];
  const [sky,haze,sun,far,mid,near]=palette;
  c.scale(2,2);c.lineJoin='round';c.lineCap='round';
  const grad=(a,b,...colors)=>{
    const g=c.createLinearGradient(0,a,0,b);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  };
  function shape(d,f,s,w=1){
    const path=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(path)}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(path)}
  }
  function spot(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  c.fillStyle=grad(0,184,sky,haze,sun);c.fillRect(0,0,420,280);
  const light=c.createRadialGradient(210,77,12,210,77,108);
  light.addColorStop(0,'#ffecaa87');light.addColorStop(1,'#ffe8a000');spot(210,77,108,light);
  spot(210,76,32,night?'#f8f3cf':'#fff0bd');
  if(night)for(let i=1;i<=28;i++)spot(i*83%414,6+i*37%88,i%4*.37,'#ffedccbd');
  shape('M0 104L31 74L63 98L112 60L129 87L145 76L189 113L205 105L222 115L265 79L291 92L334 53L350 78L371 62L420 87V188H0Z',far);
  shape('M44 106L112 60L99 82L101 88L90 87L87 98ZM283 100L334 53L314 87L305 81Z','#fff7da42');
  shape('M0 87Q41 68 106 119L141 112L210 152L281 114L298 118L420 56V188H0Z',mid);
  shape('M0 119Q53 101 145 145L192 155L135 163L95 172H0ZM420 92L381 100L353 126L325 122L277 151L243 157L366 175H420Z',near);
  c.fillStyle=grad(158,214,haze,mid);c.fillRect(0,158,420,60);
  for(let i=0;i<15;i++){c.fillStyle=i%3?'#fff5d666':'#fffedcac';c.fillRect(170+i*37%66,161+i*3,12+i*7%26,1.3)}
  // 山门及飞檐。墨色稍淡，让开两人之间的夕照。
  c.save();c.translate(325,81);c.fillStyle=near;c.fillRect(-8,-11,16,31);
  for(const y of [0,10,20]){
    c.save();c.translate(0,y);c.scale(1+y*.024,1);
    shape('M0-10Q6-1 15-3L9 1L-9 1L-15-3Q-6-1 0-10Z',near);c.restore()
  }
  shape('M0-10V-19',null,near,2);c.restore();
  shape('M154 50Q159 48 164 54Q168 48 175 49M174 39Q179 38 181 43Q184 39 189 39',null,near,1.5);
  shape('M0 180L65 195Q122 193 171 212Q237 223 292 197L329 201L420 175V280H0Z',grad(190,277,mid,near,'#242021'));
  shape('M0 214L55 196L78 204L86 200L128 210L115 211L44 211L3 227ZM380 217L290 207L322 202L335 205L391 188Z','#fed79353');
  function pine(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    shape('M-2 4L0-83L3 4Z M0-85L-12-62L-5-65L-20-41L-8-45L-24-16L-14-20L-31-2L2-12L28-6L13-21L25-18L9-45L18-41L6-65L12-62Z',near);
    c.restore()
  }
  pine(5,197,1.63);pine(38,195,.67);pine(410,189,1.46);pine(383,193,.68);
  if(entry){
    const p=entry.p;
    for(const [look,x,dir] of [[heroLook(ch),111,1],[socLook(p,socLv(W,p,socNow())),309,-1]]){
      const {s}=KH_FUSION.frame(look,200,218,false);
      FIG.draw(c,x,244,look,{t:1.2,s,dir,portrait:true})
    }
  }
  c.fillStyle=grad(225,280,'#0c101200','#110f10e8');c.fillRect(0,225,420,55)
}

if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#s-bonds .ka-link{padding:6px 3px;color:#ebc278;letter-spacing:1px}
#s-bonds .ka-book .tab:disabled,.ka-book .btn:disabled{opacity:.4}
#s-bonds .ka-book header{flex:none}
.ka-spread{flex:1;min-height:0;display:grid;grid-template-columns:54% 46%;grid-template-rows:minmax(0,1fr);align-items:center;padding:10px;background:linear-gradient(105deg,#392e22,#181514 54%,#30281e 57%,#211d18 82%)}
.ka-frame{position:relative;justify-self:center;min-width:0;max-width:100%;aspect-ratio:3/2;max-height:100%;width:auto;height:auto;border:1px solid #c7a56b;box-shadow:0 0 0 3px #302416,0 0 0 4px #856843,0 3px 7px #120e0c;touch-action:none}
.ka-frame canvas{display:block;width:100%;height:100%;aspect-ratio:3/2}
.ka-frame>div{position:absolute;bottom:3%;left:2%;width:96%;display:grid;grid-template-columns:1fr 1fr;color:#ffebbd;text-shadow:0 1px 3px #000;text-align:center;font:600 15px var(--serif)}
.ka-frame span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 6px}
.ka-story{align-self:stretch;min-height:0;margin:4px 0 4px 18px;padding:11px 9px 9px 14px;border-left:1px solid #81684b;overflow-wrap:anywhere}
.ka-date{display:flex;align-items:center;justify-content:space-between;gap:4px;color:#d4be95;font:12px var(--serif)}
.ka-date b{border:1px solid #b65f45;border-radius:3px;padding:2px 5px;color:#f0b8a1;font:12px var(--serif);background:#692f23a6}
#s-bonds .ka-story h4{font-size:24px;letter-spacing:3px;margin:20px 0 8px}
.ka-story p{margin:0;font:16px/1.7 var(--serif);color:#eee1c6}
.ka-stats{margin-top:18px;padding-top:10px;border-top:1px solid #725b3d;color:#c0b097;font-size:12px}
#s-bonds .ka-book footer{align-items:center;justify-content:space-between;gap:5px}
.ka-book footer>div{display:flex;align-items:center;gap:6px}
.ka-book footer span{min-width:62px;text-align:center;color:#dfc596}
.ka-book footer .btn{min-height:37px}
</style>`);
