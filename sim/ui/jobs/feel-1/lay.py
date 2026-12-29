# 键位尺寸、触摸归属图、互相压住、文字太小。参数：宽 高 场景…
import sys
from fk import *
W,H=int(sys.argv[1]),int(sys.argv[2]);SC=sys.argv[3:]
PPMM={844:460/3/25.4,932:460/3/25.4,667:326/2/25.4,1180:264/2/25.4}.get(W,6)    # 1 毫米等于几个 CSS 像素（按真机屏幕密度）
RECTS=r"""(()=>{const k=CSSH/LH,L=[];const C=(n,b,m=0)=>b&&L.push([n,'c',b.x,b.y,b.r,m]),R=(n,b,m=0)=>b&&L.push([n,'r',b.x,b.y,b.w,b.h,m]);
const town=khTownField(G);
if(!town){HUD.btn.forEach((b,i)=>C('技能'+(i+1),b,5));C('换目标',HUD.cyc,6);C('药水',HUD.pot,6);C('爆发',HUD.buff,5);R('模式',HUD.basic,2);
 for(let i=0;i<G.party.length;i++)R('队伍框'+(i+1),HUD.frames[i],2)}
C('菜单',HUD.menu,10);if(G.kind==='field'||G.big||G.five||G.kind==='bg')R('小地图',HUD.map,4);C('摇杆圈',HUD.joy,0);if(typeof khMountAvailable==='function'&&khMountAvailable(G))C('坐骑',HUD.mount,5);
if(HUD.ctxOn)R('场景按钮',HUD.ctx,6);if(G.kind==='dungeon'){if(khCanRetreat(G))R('放弃/撤退',HUD.retreat,0);R('统计',HUD.meterToggle,0)}
if(typeof SOCU!=='undefined'&&SOCU.hud&&!town)C('聊天',SOCU.hud,9);
if(G.raid&&khOrderReady(G)){const l=khWheelLayout(G);R('指挥',{x:l.btn.x-38,y:l.btn.y-17,w:76,h:34},3);}
if(G.kind==='arena'||G.kind==='bg'){}
return [k,L.map(a=>a.map(v=>typeof v==='number'?+v.toFixed(1):v)),LW,LH,SAFE,khJoyZone?HUD.joyPad:0]})()"""
MAPJS=r"""(()=>{window.__owner=(step)=>{const save={};const names=['khMountToggle','khRetreatPrompt','openMenu','openSoc','khCycleMode','sfx','statusTap'];let hit='';
const o={khMountToggle,khRetreatPrompt,openMenu,openSoc,khCycleMode};const st=statusTap;
khMountToggle=()=>{hit='坐骑'};khRetreatPrompt=()=>{hit='放弃'};openMenu=t=>{hit=t==='skill'?'空位':'菜单'};openSoc=()=>{hit='聊天'};khCycleMode=()=>{hit='模式'};
const J0=typeof Journey!=='undefined'?Journey.localMap:null;let jl=0;try{if(J0){Journey.localMap=()=>{hit='小地图'};jl=1}}catch(e){}
const nt=typeof ntAtlasOpen==='function'?ntAtlasOpen:null;if(nt)ntAtlasOpen=()=>{hit='小地图'};
const ctx=HUD.ctxOn,cf=ctx&&ctx.fn;if(ctx)ctx.fn=()=>{hit='场景按钮'};
const I=G.input,out=[];let id=900;const rows=[];const tgt=G.player.target,ft=G.player.ftarget;
for(let y=step/2;y<LH;y+=step){const row=[];for(let x=step/2;x<LW;x+=step){hit='';id++;const m0=HUD.mapBig,met=MET.open,tip=HUD.stTip,w0=G.khWheel;
 const p0=I.press.length;try{__pt('down',id,x,y)}catch(e){hit='错 '+e.message}
 let k=hit;const r=PT.get(id);
 if(!k){if(SCREEN!=='play'){k='页面:'+SCREEN;uiShow('');PAUSED=false}
  else if(HUD.mapBig!==m0){k='小地图';HUD.mapBig=m0}
  else if(MET.open!==met){k='统计';khMeterClose(false);MET.open=met}
  else if(HUD.stTip!==tip){k='状态图标';HUD.stTip=tip}
  else if(khAim){k=khAim.i<0?'换目标':'技能'+(khAim.i+1)}
  else if(I.press.length>p0)k=I.press[I.press.length-1]===SK_SLOTS?'爆发':'技能'+(I.press[I.press.length-1]+1);
  else if(I.cycle)k='换目标';else if(I.pot)k='药水';else if(I.ftarget>=0)k='队伍框'+(G.party.findIndex(u=>u.id===I.ftarget)+1);
  else if(r&&r.role==='orders')k='指挥';else if(r&&r.role==='tactic')k='战术';
  else if(JOY.on&&JOY.id===id)k='摇杆';else if(I.target)k=khJoyZone({x,y})?'怪(摇杆区)':'怪';else if(r)k='其他:'+r.role;else k=''}
 khAim=null;JOY.on=false;PT.delete(id);I.press.length=0;I.cycle=I.pot=I.target=0;I.ftarget=-1;I.mx=I.my=0;I.hold.fill(0);G.khWheel=w0;G.player.target=tgt;G.player.ftarget=ft;FX.toast=null;HUD.down.fill(0);if(typeof SOCU!=='undefined')SOCU.arOpen=false;
 row.push(k)}rows.push(row)}
khMountToggle=o.khMountToggle;khRetreatPrompt=o.khRetreatPrompt;openMenu=o.openMenu;openSoc=o.openSoc;khCycleMode=o.khCycleMode;if(jl)Journey.localMap=J0;if(nt)ntAtlasOpen=nt;if(ctx)ctx.fn=cf;
khReleaseControls(true);return rows};return 1})()"""
# 画面上每一段字：字号、位置（换成 CSS 像素）。记两帧
TEXTJS=r"""(()=>{const c=CX;window.__tx=[];const f0=c.fillText.bind(c);window.__ft=on=>{if(on)c.fillText=function(s,x,y,m){const mt=c.getTransform(),w=Math.min(m||1e9,c.measureText(s).width),px=parseFloat((c.font.match(/([\d.]+)px/)||[0,0])[1]),a=c.textAlign,l=a==='center'?x-w/2:a==='right'||a==='end'?x-w:x,dpr=CV.width/CSSW,sc=Math.hypot(mt.a,mt.b)/dpr;const X=(mt.a*l+mt.c*y+mt.e)/dpr,Y=(mt.b*l+mt.d*y+mt.f)/dpr,mid=c.textBaseline==='middle';if(String(s).trim()&&c.globalAlpha>.25)window.__tx.push([String(s),+X.toFixed(1),+(Y-(mid?px*.5:px*.82)*sc).toFixed(1),+(w*sc).toFixed(1),+(px*sc).toFixed(1),c.fillStyle]);return m===undefined?f0(s,x,y):f0(s,x,y,m)};else{delete c.fillText}return 1};return 1})()"""
COL={'技能':'#ff9040','换目标':'#40c0ff','药水':'#ff5070','爆发':'#ffd040','模式':'#60e0a0','队伍框':'#80a0ff','菜单':'#c080ff','小地图':'#a0a0ff','摇杆':'#50ff70','坐骑':'#ff60ff','场景按钮':'#ff3030','统计':'#c0c000','聊天':'#00e0e0','指挥':'#ffffff','战术':'#e0e0e0','怪':'#904020','怪(摇杆区)':'#c06030','状态图标':'#ffb0b0','放弃':'#b04040'}
def col(k):
    for a,b in COL.items():
        if k==a or (a in('技能','队伍框') and k.startswith(a)):return b
    return '#808080' if k else None
async def main():
    out={}
    g=await boot('mage',0,'T3',w=W,h=H)
    try:
        await g.ev(REC);await g.ev(MAPJS);await g.ev(TEXTJS)
        for s in SC:
            try:
                await go(g,s);await asyncio.sleep(1.2)
                if s in('five','ks','raid','tq','night'):       # 打起来再量：战斗中才有放弃键
                    await g.ev(E("setAuto(true);G.khBasic=true;let n=0;while(n++<2400&&live()&&!(G.units.some(u=>u.team===1&&u.combat&&u.alive)&&n>60))tickG(G);G.ev.length=0;return n"));await asyncio.sleep(.6)
                await g.ev('__ft(1)');await asyncio.sleep(.25);await g.ev('__tx.length=0');await asyncio.sleep(.2);tx=await g.ev('__tx.slice(0,900)');await g.ev('__ft(0)')
                shot=await g.shot('%dx%d_%s'%(W,H,s.replace(':','_')))
                await g.ev('PAUSED=false')
                r=await g.ev(RECTS)
                if isinstance(r,dict):P(s,'取键位出错',r);continue
                k,L,lw,lh,safe,pad=r;step=5 if W<1000 else 8;m=await g.ev('__owner(%f)'%(step/k))
                if isinstance(m,dict):P(s,'触摸图出错',m);m=[]
                P('== %s %dx%d 比例 %.3f 画布 %.0fx%.0f 安全边 %s 摇杆外扩 %.0f'%(SN.get(s,s),W,H,k,lw,lh,safe,pad))
                cnt=collections.Counter(v for row in m for v in row);tot=sum(cnt.values()) or 1;P('  占屏幕',{a or '空':round(100*b/tot,1) for a,b in cnt.most_common(40)})
                for a in L:
                    if a[1]=='c':x,y,r0,mg=a[2:6];w=h=2*r0;cx,cy=x,y;hw=hh=2*(r0+mg)
                    else:x,y,w,h,mg=a[2:7];cx,cy=x+w/2,y+h/2;hw,hh=w+2*mg,h+2*mg
                    got=sum(1 for row in m for v in row if v==a[0] or (a[0]=='放弃/撤退' and v=='放弃') or (a[0]=='摇杆圈' and v=='摇杆'))*step*step
                    dx=(lw-cx)*k;dy=(lh-cy)*k
                    if cx<lw/2:dx=cx*k
                    P('  %-10s 看得见 %3.0f×%3.0f 像素=%4.1f×%4.1f 毫米  能按 %3.0f×%3.0f 像素=%4.1f×%4.1f 毫米  实到 %5.0f 平方像素(应 %5.0f)  离近侧屏角 %3.0f 像素=%3.0f 毫米'%(a[0],w*k,h*k,w*k/PPMM,h*k/PPMM,hw*k,hh*k,hw*k/PPMM,hh*k/PPMM,got,(3.1416*hw*hh/4 if a[1]=='c' else hw*hh)*k*k,math.hypot(dx,dy),math.hypot(dx,dy)/PPMM))
                # 字号
                seen={};
                for t in tx if isinstance(tx,list) else []:seen.setdefault((t[0],round(t[1]/4),round(t[2]/4)),t)
                T=list(seen.values());small=sorted([t for t in T if t[4]<9.5],key=lambda t:t[4])
                P('  小于 9.5 像素的字 %d 段：'%len(small),' '.join('%s(%.1f)'%(t[0][:12],t[4]) for t in small[:40]))
                bad=[]
                for i,a in enumerate(T):
                    if a[1]<0 or a[1]+a[3]>W or a[2]<0 or a[2]+a[4]>H:bad.append('出屏 %s @%d,%d 宽%d'%(a[0][:14],a[1],a[2],a[3]))
                    for b in T[i+1:]:
                        ox=min(a[1]+a[3],b[1]+b[3])-max(a[1],b[1]);oy=min(a[2]+a[4],b[2]+b[4])-max(a[2],b[2])
                        if ox>3 and oy>min(a[4],b[4])*.35:bad.append('压字「%s」×「%s」@%d,%d 盖 %d×%d'%(a[0][:12],b[0][:12],max(a[1],b[1]),max(a[2],b[2]),ox,oy))
                P('  字互相压或出屏 %d 处'%len(bad),*['\n     '+x for x in bad[:24]])
                # 叠图
                im=Image.open(shot).convert('RGB').resize((W,H));ov=Image.new('RGB',(W,H),'#000');d=ImageDraw.Draw(ov);mask=Image.new('L',(W,H),0);dm=ImageDraw.Draw(mask)
                for j,row in enumerate(m):
                    for i,v in enumerate(row):
                        cc=col(v)
                        if cc:d.rectangle((i*step,j*step,(i+1)*step-1,(j+1)*step-1),fill=cc);dm.rectangle((i*step,j*step,(i+1)*step-1,(j+1)*step-1),fill=110)
                im=Image.composite(ov,im,mask);im.save(os.path.join(OUT,'map_%dx%d_%s.jpg'%(W,H,s.replace(':','_'))),quality=84)
                out[s]=dict(k=k,L=L,LW=lw,LH=lh,SAFE=safe,own=dict(cnt))
            except Exception as e:P(s,'出错',repr(e)[:300])
        P('报错',g.errors[:5]);json.dump(out,open(os.path.join(OUT,'lay_%dx%d.json'%(W,H)),'w'),ensure_ascii=False)
    finally:await bye(g)
asyncio.run(main())
