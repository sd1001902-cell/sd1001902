// 药瓶上方的三格只引用现有库存。普通红药由战斗步进结算，生活制品沿用原事务和脱战条件。
const khQuickUse=(()=>{
  const choices=['banquet4','sun4','cold4','roast3','steam3','sashimi2','soup4','guard4','scale4','pot4','aid4','dawn4','drum4','heal1','wake2','edge1','calm3'];
  // 只摆这个位置用得上的：远程吃冷盘，近战吃烤鱼，治疗吃泽鲈，坦克才要护具。已经放进格子的照样留着。
  const fits=()=>{
    const role=roleOfChar(CH),near=!!CLS[CH.cls].auto?.melee,out={calm3:1,edge1:role==='heal'||CH.lv>=LV_CAP,sun4:role==='heal',
      cold4:near||role!=='dps',roast3:!near||role!=='dps',steam3:role!=='heal',guard4:role!=='tank',scale4:role!=='tank'};
    return choices.filter(id=>!out[id]||equipped().includes(id))
  };
  const defaults=['banquet4','sun4'],cdKey={dawn4:'dawn',heal1:'heal',wake2:'wake'};
  const valid=a=>Array.isArray(a)&&a.length===2&&a[0]!==a[1]&&choices.includes(a[0])&&choices.includes(a[1]);
  const equipped=()=>valid(CH?.khQuick)?CH.khQuick:defaults;
  const craft=()=>khEco.get('craft'),work=()=>CH?.khEco?.gather?.work;
  let panel=null;
  function close(){panel=null}
  function allowed(){
    return !!(live()&&CH&&G.player?.alive&&!HUD.mapBig&&!khTownField(G)&&
      (G.kind==='field'||G.kind==='dungeon')&&G.state==='play'&&!G.pine?.voyage&&!G.pine?.loadingHollow)
  }
  function isOpen(){
    if(panel&&(panel.g!==G||panel.ch!==CH||!allowed()||performance.now()>panel.until))close();
    return !!panel
  }
  function layout(){
    const b=HUD.pot,s=b.r/19,x=b.x-94*s,w=109*s,y=b.y-30*s;
    const rows=[0,1,2].map(i=>({x,y:y-(i+1)*46*s,w,h:44*s}));
    return {rows,edit:{x,y:y-174*s,w,h:34*s},s}
  }
  // 点击编辑或明确确认安装、替换时才打开暂停页。普通展开不暂停，不改变摇杆状态。
  function modal(title,body,buttons){
    const g=G,ch=CH;
    PAUSED=true;
    let done=false;
    popup(title,body,buttons.map(b=>({...b,fn:()=>{
      if(done||G!==g||CH!==ch||SCREEN!=='pop')return;
      done=true;PAUSED=false;ACC=0;uiShow('');
      b.fn?.()
    }})))
  }
  function edit(){
    if(khGearLocked(CH))return toast('脱战后可调整快捷栏','pot');
    const c=craft(),w=work(),slots=equipped().slice();
    let index=0;
    const tile=id=>{
      const r=c.recipes[id],installed=id==='drum4'&&w?.kit?.drum4;
      return '<button data-qitem="'+id+'">'+c.icon(r)+'<span>'+r.name+'</span><small>'+
        (installed?'已装':'×'+(w?.stock?.[id]||0))+'</small></button>'
    };
    modal('随身快捷栏','<div class="khQuickEdit"><div class="kqSlots"><span>① 红药 · 固定</span>'+
      '<button data-qslot="0"></button><button data-qslot="1"></button></div>'+
      '<div class="kqGoods">'+fits().map(tile).join('')+'</div>'+
      '<div class="kqNote">先选第 ② 或 ③ 格，再点要放的东西。除了红药和战鼓，都要脱战才能用。</div></div>',
      [{t:'取消'},{t:'保存',big:1,fn:()=>{
        if(khGearLocked(CH)||!valid(slots))return;
        const prev=CH.khQuick;CH.khQuick=slots;
        if(saveGame())toast('已保存快捷栏','pot');
        else{if(prev)CH.khQuick=prev;else delete CH.khQuick;toast('保存失败，快捷栏未更改','pot')}
      }}]);
    const root=$('#pbody .khQuickEdit');
    function paint(){
      for(const b of root.querySelectorAll('[data-qslot]')){
        const i=+b.dataset.qslot;
        b.textContent=(i?'③ ':'② ')+c.recipes[slots[i]].name;
        b.setAttribute('aria-pressed',String(i===index))
      }
      for(const b of root.querySelectorAll('[data-qitem]')){
        b.setAttribute('aria-pressed',String(b.dataset.qitem===slots[index]));
        b.classList.toggle('other',b.dataset.qitem===slots[1-index])
      }
    }
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b||!root.isConnected)return;
      const id=b.dataset.qitem;
      if(id){
        if(!choices.includes(id))return;
        if(slots[1-index]===id)slots[1-index]=slots[index];
        slots[index]=id
      }else index=+b.dataset.qslot;
      sfx('click');paint()
    };
    paint()
  }
  function use(id){
    const p=G.player,notify=msg=>toast(msg,'pot');
    if(id==='red'){
      if(!p.pot)return notify('红药用完了，请找杂货商补给');
      if(p.potCd>0)return notify('红药还在冷却');
      if(p.hp>=p.hpMax)return notify('生命已满');
      G.input.pot=1;return
    }
    const c=craft(),w=work(),k=w?.kit;
    if(id==='drum4'&&k?.drum4&&c.drumSkins(CH))return khDrumTap();
    if(khGearLocked(CH))return notify('脱战后才能使用'+c.recipes[id].name);
    const refill=id==='drum4'&&k?.drum4;
    if(refill)id='membrane4';
    const q=c.inspect(CH,id);
    if(!q.canUse)return notify(!q.count?(refill?'鼓面用尽，需要战鼓蒙皮':q.name+'已用完'):q.useReason);
    const apply=()=>notify(c.act(CH,{kind:'use',id,seq:q.seq,replace:q.replace})?'已使用'+q.name:'使用失败，请核对库存与冷却');
    const ask=refill?'消耗一份'+q.name+'，补充一面。':id==='drum4'?'安装夔牛战鼓，附一面鼓面。装好以后红药左边多一个鼓键，打着的时候点一下就响。':
      q.replace?'使用'+q.name+'会替换现有的'+c.recipes[q.replace].name+'效果。':'';
    if(!ask)return apply();
    modal(q.name,'<div class="note">'+ask+'</div>',[{t:'取消'},{t:refill?'补鼓面':id==='drum4'?'安装':'确认替换',big:1,fn:apply}])
  }
  function hit(p){
    const {rows,edit}=layout(),inside=b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
    return inside(edit)?3:rows.findIndex(inside)
  }
  function begin(e,slot=-1){
    if(!allowed())return;
    PT.set(e.pointerId,{role:'quick',g:G,ch:CH,x:e.clientX,y:e.clientY,slot,panel});
    try{CV.setPointerCapture(e.pointerId)}catch{}
  }
  function down(e,p){
    if(!isOpen())return false;
    const index=hit(p);
    if(index>=0){begin(e,index);return true}
    close();
    // 让原有方向、技能和切目标键直接响应，点空地只收起。
    return !(khJoyZone(p)||[...HUD.btn,HUD.buff,HUD.cyc].some(b=>Math.hypot(p.x-b.x,p.y-b.y)<=b.r+5))
  }
  function move(r,e){if(Math.hypot(e.clientX-r.x,e.clientY-r.y)>=7)r.drag=true}
  function up(r,e){
    if(e.type!=='pointerup'||r.g!==G||r.ch!==CH||!allowed())return;
    move(r,e);
    if(r.drag||r.panel!==panel)return;
    if(r.slot<0){
      panel={g:G,ch:CH,ids:['red',...equipped()],until:performance.now()+7000};
      sfx('click',.55);return
    }
    if(!isOpen()||hit(toLog(e))!==r.slot)return;
    const id=panel.ids[r.slot];close();
    if(r.slot===3)edit();else use(id)
  }
  // 战斗画布不装 DOM 控件。小鼓的铜箍、绷绳和不同药液颜色用于快速区分。
  function glyph(c,id,x,y){
    if(id==='red')return drawIcon(c,'potion',x,y,1,'#ef7060');
    c.save();c.translate(x,y);c.lineWidth=1.3;
    if(id==='drum4'){
      rr(c,-12,-7,24,18,4);c.fillStyle='#87301e';c.fill();c.strokeStyle='#eeab56';c.stroke();
      c.beginPath();c.moveTo(-11,-4);for(let i=1;i<=4;i++)c.lineTo(-11+5.5*i,i%2?9:-4);
      c.strokeStyle='#ffd18a';c.stroke();
      c.beginPath();c.ellipse(0,-6,12,5,0,0,TAU);c.fillStyle='#f5cf8f';c.fill();c.strokeStyle='#e58a46';c.stroke();
      c.beginPath();c.moveTo(-12,-14);c.lineTo(3,-5);c.moveTo(12,-14);c.lineTo(-2,-5);c.strokeStyle='#814023';c.lineWidth=2.3;c.stroke()
    }else if(!['dawn4','heal1','wake2','calm3','aid4'].includes(id))craft().paint(c,id,0,0,27);
    else{
      const col={dawn4:'#ffad3c',heal1:'#f06d71',wake2:'#54bafb',calm3:'#ba9cfb',aid4:'#5dd7af'}[id];
      rr(c,-4,-13,8,9,1.5);c.fillStyle='#a27544';c.fill();c.strokeStyle='#fbda99';c.stroke();
      c.beginPath();c.moveTo(-5,-8);c.lineTo(-5,-5);c.lineTo(-10,2);c.lineTo(-8,10);c.lineTo(0,13);c.lineTo(8,10);c.lineTo(10,2);c.lineTo(5,-5);c.lineTo(5,-8);c.closePath();
      c.fillStyle='#352b2a';c.fill();c.stroke();c.clip();c.fillStyle=col;c.fillRect(-9,0,18,12);c.fillStyle='#fff6d5';c.fillRect(-6,-1,2,6);c.fillRect(-4,-3,2,2)
    }
    c.restore()
  }
  function paint(c){
    if(!isOpen())return;
    const {rows,edit,s}=layout(),p=G.player,w=work(),k=w?.kit;
    const at=khEco.now(),locked=khGearLocked(CH);
    c.save();c.translate(edit.x,edit.y);c.scale(s,s);c.textBaseline='alphabetic';
    rr(c,-3,-3,115,180,8);c.fillStyle='rgba(18,14,11,.96)';c.fill();c.strokeStyle='#b89861';c.lineWidth=1;c.stroke();
    txt(c,'随身',9,22,'bold 14px '+FONTS,'#f4d89e');
    rr(c,52,3,54,27,4);c.fillStyle='#493824';c.fill();c.strokeStyle='#967348';c.stroke();
    txt(c,'调整',79,21,'bold 13px '+FONT,'#ffdf9d','center');
    rows.forEach((r,i)=>{
      const id=panel.ids[i],red=id==='red',drum=id==='drum4',mounted=drum&&k?.drum4;
      const count=red?p.pot:mounted?craft().drumSkins(CH):w?.stock?.[id]||0;
      const cd=Math.ceil(red?p.potCd:mounted?craft().drumWait(CH)/1000:((k?.[cdKey[id]]||0)-at)/1000);
      const live=w?.buffs?.[craft().recipes[id]?.slot]?.id===id&&craft().badges(G,p).some(e=>e.id===id);
      const state=cd>0?cd>99?Math.ceil(cd/60)+'分':cd+'秒':!count?(mounted?'补鼓面':'用尽'):red?p.hp>=p.hpMax?'满血':'恢复':mounted?'敲鼓':live?'生效中':locked?'脱战':drum?'安装':'使用';
      const y=(r.y-edit.y)/s,dim=cd>0||!count||(!red&&!mounted&&locked);
      rr(c,0,y,109,44,4);c.fillStyle=dim?'#24211f':red?'#512620':'#1d3934';c.fill();c.strokeStyle=dim?'#585043':red?'#af6841':'#668c76';c.stroke();
      c.globalAlpha=dim?.6:1;glyph(c,id,18,y+22);c.globalAlpha=1;
      txt(c,red?'治疗药水':craft().recipes[id].name,37,y+18,'bold 14px '+FONTS,dim?'#cec1af':'#fff0c7');
      txt(c,'×'+count,37,y+35,'bold 12px '+FONTN,'#e1c595');
      txt(c,state,103,y+35,'12px '+FONT,dim?'#e7b083':'#abedce','right')
    });
    c.restore()
  }
  function arrow(c,b){
    const open=isOpen(),y=b.y-b.r-4;
    c.beginPath();c.moveTo(b.x-5,y);c.lineTo(b.x,y+(open?4:-4));c.lineTo(b.x+5,y);
    c.lineWidth=4;c.strokeStyle='#241608';c.stroke();c.lineWidth=2;c.strokeStyle='#f6d89a';c.stroke()
  }
  return {begin,down,move,up,close,isOpen,layout,paint,arrow,valid,glyph}
})();
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
.khQuickEdit{display:grid;gap:7px;width:min(640px,100%);margin:auto}
.khQuickEdit button,.kqSlots span{background:linear-gradient(#392d20,#211a14);color:#f5ddaf;border:1px solid #745a3c;border-radius:4px;min-height:40px;padding:5px;display:flex;align-items:center;justify-content:center;font:600 14px var(--serif);touch-action:pan-x pan-y}
.kqSlots,.kqGoods{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.kqSlots span{color:#cda381;background:#241c16}
.kqGoods{grid-template-columns:repeat(4,minmax(0,1fr))}
.kqGoods button{justify-content:flex-start;gap:6px;min-height:42px;padding:4px 6px;white-space:nowrap}
.kqGoods svg{width:26px;height:26px;flex:none}
.kqGoods small{margin-left:auto;font:13px sans-serif;color:#d7c199}
.kqGoods .other{border-color:#ca9d58}
.khQuickEdit button[aria-pressed=true]{background:linear-gradient(#2c5145,#142b23);border-color:#87c8af;color:#bafbd8}
.kqNote{font:13px/1.4 sans-serif;color:#cbb58f;text-align:center}
</style>`);
