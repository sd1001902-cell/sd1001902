# eco30-art · 生活物料与战利品画笔

## 2026-12-30 · 追加交付 · 人物采集和死亡末帧

用户确认五门采集时人物随工具发力，每只怪物倒地后延续自己的死亡姿态。沿用 `eco30-art` 和 `codex/kh-eco30-art`。登记的 `afacce65` 是初版，追加提交从该分支读取。原登记处于待整合，按登记工具规则不重开、不覆盖。检查过四档，交由总控统一汇总。仅本地验证，未推送、未发布。

**交付边界**　本组在 05 内只提交 `src/economy/art.js`、其同名目录、`tests/eco-art-test.cjs` 和对应生成物。人物、战斗、采集、战利品共八个调用文件只在隔离副本接入，完整增量见下文。原分支的采集、战利品还是空模块，单取本组画笔无法触发画面。总控合入时请一起接入调用点，重建整合入口，避免直接采用分组生成物。

### 表现与兼容

- `art.action(c,skill,x,y,size,t,target)` 仍兼容六参的工具绘制。传入逻辑屏幕目标 `{x,y,total}` 时返回当帧动作数据，由 `gather.motion(g)` 交给当前玩家。物品、人物、动作和计时共用同一条进度。移动、战斗和换图沿用原判定。剥皮成功后用 0.94 秒表现按皮、刮取与收刀，结算时点、次数和行动自由保持原样。
- `worker.js` 以髋为支点带动头部与上身，脚底反算落点。双手随镐抡落、横向劈木、俯身割草、收放鱼线、压皮刮取。采集时临时换下画面中的武器和骑乘姿势，沿用人物脸、衣甲及染色。限定桃夭保留整身图集，使用其自身施法动作配工具。低画质保留动作，精简飞屑、涟漪和闪烁。
- `art.fall(e,g)` 在现场击杀时按物种和坐标对应实体，保存朝向、步战、石像及破损部位，状态只在内存中存在。`art.falling(u,r)` 在前景记录死亡进度，地面实际接手后返回 `ground`，阻止前景重复描画。离屏或单位提前移除时用短时限衔接。`corpse` 第八参传这次的姿态，地面按原脚点和倍率延续死亡末帧，保留普通青星、精英蓝晶、首领双翼金印。战利品亮灭和尸体存续归原模块控制。没有为召唤物、机制物或任务结算额外造掉落。未改奖励、存档、技能预警、首领尺寸或点选范围。

### 验证记录

- 本组模板 `c23192ca2334`，入口 SHA-256 前缀 `321833901743`。构建后 `node build.cjs --check` 和美术、角色步态、怪物、预警、视图预算、镜头六个专项通过。正式人物联绘在下面的独立组合中验证。
- 录像组合以 `448342c7` 的采集生产及整合版为底，叠加 `956cf94e` 的战利品改动、本组画笔和下方调用。版本 `bf5550b63f36`，入口 SHA-256 前缀 `e938eb9739ca`。Edge 隔离临时角色，固定种子和初始站位，使用本地入口与贴图，按游戏帧推进战斗和触控，画面附同帧局部放大与慢放。五种采集入包及熟练度、野外猲狙与狌狌击杀后手动摸尸及两次剥皮、星陨遗迹五人队朱厌倒地后掷点。录像 52 秒，1920×1080、30 帧，复核播放及 16 处跳转。未使用真实存档或线上请求。
- 将战利品更新至 `6318d98a`（含 `cf1130e7` 独立自动拾取开关）后再在空白副本应用包含本组源码、测试和下方差异的 14 文件补丁，版本 `5a50a8733266`，入口 SHA-256 前缀 `6f2396548eee`。执行 `node build.cjs --check` 和 `node tests/<名称>.cjs index.html`，`eco-art-test`、`eco-gather-test`、`eco-loot-test`、`eco-integration-test`、`class-gait-test`、`beast-visual-test`、`visual-warning-test`、`view-budget-test`、`field-view-test` 均通过。旧采集专项曾检出绕过原动作入口，已恢复从 `art.action` 统一传递目标。补测地面交接时前景重复绘制的情形，修复后通过。
- 原生 Canvas 验证 20 个物料、20 种节点外观、600 帧工具、206 个正式死亡形态，逐个绘制 199 个图册编号和 24 个沿用原画笔的编号，检查裁切、朝向、特殊部位、滞后和交接。另 6 个机关或部件不按独立怪物计。计数按怪物编号，部分共享画稿。五种动作双方向、两种时长共 1,200 帧，双脚最大偏移约 0.000003。两阵营、男女、六职业的五种动作共 1,440 帧，检查画面和装备不回写。
- 在隔离浏览器画布追加女法师、女射手的三套常规时装、桃夭、水面、水下、低画质共 630 帧。其中桃夭专属图集 90 帧、水面与水下姿势 180 帧、低画质 90 帧。检查图集调用、空帧、画布还原和外观保持。
- 需总控在最终组合复核地图、技能遮挡、真机负载和完整回归。录像展示三场实战，未逐一实战 223 个编号。限定桃夭、游泳和坐骑切换待实际地图与操作验收。

### 总控合入

1. 在采集生产、战利品与初版美术就绪的整合分支取本组 `afacce65` 之后的源码和专项测试。基于后续版本时先检查同文件变化。
2. 将下方 diff 块原样保存至仓库外，根目录执行 `git -c core.autocrlf=false apply --check <补丁路径>` 后再 `git -c core.autocrlf=false apply <补丁路径>`。保留 LF 行尾，临时选项不改变本机 Git 配置。在仓库外用默认 Windows 设置应用时，CRLF 会使 `field-view-test` 第 8 行的源码定位失败。若有并发变动，按调用关系手工合并，不覆盖他组版本。
3. 在 05 重新 `node build.cjs`、`node build.cjs --check`，跑以上专项及总控完整回归。美术专项应出现 1,440 帧联绘提示。

<details>
<summary>八个调用文件的本地验证差异</summary>

```diff
diff --git a/kaihuang-demo/party05/src/art/fusion.js b/kaihuang-demo/party05/src/art/fusion.js
--- a/kaihuang-demo/party05/src/art/fusion.js
+++ b/kaihuang-demo/party05/src/art/fusion.js
@@ -52,7 +52,11 @@ const KH_FUSION=(()=>{
       c.translate(x,y);c.scale((o.dir||1)*s,s);
       if(!o.noShadow)A.E(0,.85,66*sx,16*sy,'rgba(0,0,0,.40)');
       if(ring>.02)h.castRing(fx,ring,t,look.B.sw,o.riding);
-      gesture(A,o.hit);
+      if(o.work){
+        A.work=o.work;
+        if(A.wet){A.wet.lean+=o.work.lean*.55;gesture(A,o.hit)}
+        else o.work.spine(A)
+      }else gesture(A,o.hit);
       if(M.race==='qingqiu')foxTails(A,t);
       // 染色会复制一份外观，只有换成另一件披风才收起套装背饰。
       A.specialCape=look.ksCape||A.mantle&&!(gear?.real&&gear.real.back?.id!==gear.back?.id);
@@ -69,9 +73,11 @@ const KH_FUSION=(()=>{
         if(A.silkDress){panel(A);collar(A,hx,hy)}
         else if(A.form.shoulder)suitPauldrons(A,hx,hy);
         else if(A.rank)regalia(A,hx,hy);
+        if(A.work)rot+=A.work.nod;
         A.X(hx,hy,rot,()=>portrait(A,M.rich('head'),t,p));
         A.part('')
       });
+      if(A.work)A.work.workHands(A);
       if(act){
         A.part('');followThrough(A)
       }
diff --git a/kaihuang-demo/party05/src/art/fusion/plate.js b/kaihuang-demo/party05/src/art/fusion/plate.js
--- a/kaihuang-demo/party05/src/art/fusion/plate.js
+++ b/kaihuang-demo/party05/src/art/fusion/plate.js
@@ -288,6 +288,7 @@ function warrior(A,T,t,a,head){
     offY+=-3*sway-(pal?5:10)*rest-(A.gait?6+4*A.gait.run:pal?8:13)*move+(A.gait?2:4)*pose.swing+3*settle-(bash?5:0)*land+6*offer;
   }
   function limb(ux,uy,vx,vy,fore){
+    if(A.work)return;
     const x=vx-ux,y=vy-uy;
     at(ux,uy,Math.atan2(-x,y),1,Math.hypot(x,y)/35);
     A.part(fore?'hands':'chest');
@@ -365,6 +366,7 @@ function warrior(A,T,t,a,head){
   pop();
   A.part('');
   head(4+dx,-204+.35*sway+breath,-.024+.012*ruffle-.05*salute+.03*hit+.12*pray+.08*slam-.04*draw+(pose?-.036*sway-.035*pose.swing-.05*charge+.04*settle-.08*offer:0));
+  if(A.work)return;
   at(dx,breath);
   A.part('weapon');
   const special=!bare&&A.specialWeapon(wx,wy,swingAngle,1);
diff --git a/kaihuang-demo/party05/src/art/fusion/cloth.js b/kaihuang-demo/party05/src/art/fusion/cloth.js
--- a/kaihuang-demo/party05/src/art/fusion/cloth.js
+++ b/kaihuang-demo/party05/src/art/fusion/cloth.js
@@ -321,6 +321,7 @@ function mage(A,T,t,a,head){
  X(0,bob,0,()=>{
    if(twist){c.translate(0,-111);c.rotate(twist);c.translate(0,111)}
    A.part('chest');
+   if(!A.work){
    draw('M14 -155 Q32 -169 39 -151 L50 -121 47 -104 26 -103 17 -127Z',night);
    // 图中 (33,-18) 是掌心。先绕肘抬前臂，再绕掌心转杖，所有杖形都沿用同一握点。
    const arm=pose?(priest?-.16:-.07)-.065*breath+(A.gait?.13:.18)*stride
@@ -344,6 +345,7 @@ function mage(A,T,t,a,head){
    // 游泳章在原手肘支点注入划水转角，陆上玩家另算送杖距离。
    if(pose)X(42-3*drawIn+7*reach*send-2*stride,-112+2*stride-5*mv-3*send,arm,staffSleeve);
    else X(42,-112,-lift+.035*flow+.12*stride+point,staffSleeve);
+   }
    X(0,0,0,()=>{
    A.part('chest');
    // 交叠领口，贴身腰封。
@@ -389,9 +391,11 @@ function mage(A,T,t,a,head){
      else if(chest===2)L('M-10 -144 5 -134 19 -142',brass,2.05);
      else L(chest===3?'M-14 -144 -2 -129 4 -134 11 -130 20 -143':'M-13 -143 Q7 -121 19 -144 Q12 -124 1 -120',light,1.8)
    }
+   if(!A.work){
    draw('M-18 -178 Q-28 -190 -37 -170 Q-44 -145 -53 -129 L-42 -111 Q-25 -127 -19 -149Z',cloth);
    flat('M-30 -167 Q-37 -140 -43 -136 L-31 -142 -26 -158Z',sun);
    flat('M-20 -161 -35 -132 -44 -126 -44 -118 -26 -133Z',night);
+   }
    },1.10,.87);

    if(east){
@@ -403,6 +407,7 @@ function mage(A,T,t,a,head){
      })
    }
    // 牧师举掌祝祷，法师掌心托起一星明火。抬掌从手肘展开。
+   if(!A.work){
    const turnPalm=pose?.057*breath-.29*stride+.14*drawIn+(bless?.48:sky?.37:.13)*send-.10*settle:0;
    if(pose){c.save();c.translate(4*drawIn-(bless?6:4)*send+5*stride,(priest?-4:-3)*send)}
    if(priest)X(-55,-111,.05*flow+(pose?turnPalm:(prayer?.37:guard?.08:strike?-.20:.29)*cast-.16*stride),()=>{
@@ -486,6 +491,7 @@ function mage(A,T,t,a,head){
      })
    });
    if(pose)c.restore();
+   }
    X(0,0,0,()=>{
    A.part('shoulder');
    const T=trim;
diff --git a/kaihuang-demo/party05/src/art/fusion/leather.js b/kaihuang-demo/party05/src/art/fusion/leather.js
--- a/kaihuang-demo/party05/src/art/fusion/leather.js
+++ b/kaihuang-demo/party05/src/art/fusion/leather.js
@@ -418,6 +418,7 @@ function rogue(A,T,t,a,head) {
  const elbow=-48+49*up-49*draw*up+stride*9*(1-up);
  const ready=pose&&hunter?ease(action/(snap?.1:.15))*(1-ease((action-(snap?.58:.72))/.28)):up;
  X(x,y,0,()=>{
+   if(!A.work){
    if(hunter){
      huntBow();
      const anchor=stringX()*(1-draw)-drawLength*draw;
@@ -446,6 +447,7 @@ function rogue(A,T,t,a,head) {
    p('M57-112L62-114 68-99 63-97Z',armElite?mail(55,-111,66,-98):'#b49875',1.3);
    line('M47-104L54-107M58-111L61-112',edge);

+   }
    }
    A.part('shoulder');
    if(shoulder){
@@ -511,6 +513,7 @@ function rogue(A,T,t,a,head) {
      E(2,3,1.6,1.6,steel,ink,.88);
    });

+   if(!A.work){
    if(hunter){
      if(pose)sleeve(-28,-134,(-59-12*swing)*(1-ready)+(1-(crossbow?33:62)*draw)*ready,-109-(rain?3:aim?30:25)*ready-10*run,nearX,nearY,false);
      else sleeve(-28,-134,elbow,-105-(rain?10:aim?33:26)*up,nearX,nearY,false);
@@ -541,6 +544,7 @@ function rogue(A,T,t,a,head) {
    }
    crest(bracer,-48,-94,.68,.15);
    }
+   }
    A.part('shoulder');
    if(hunter){
      p('M-14-146Q-34-159-52-143L-61-127-40-120-20-128Z',silk(-37,-149,-43,-122));
@@ -618,6 +622,7 @@ function rogue(A,T,t,a,head) {
  }

  function dagger(u,v,r,near){
+   if(A.work)return;
    if(armed){
      A.part('weapon');
      if(!A.specialWeapon(u,v,r+(near?-pi/2:pi/2),1,near)){
diff --git a/kaihuang-demo/party05/src/economy/gather/field.js b/kaihuang-demo/party05/src/economy/gather/field.js
--- a/kaihuang-demo/party05/src/economy/gather/field.js
+++ b/kaihuang-demo/party05/src/economy/gather/field.js
@@ -51,7 +51,8 @@
       (moving(g)?'停下脚步再采集':'');
     if(why){toast(why);return}
     clearContext();
-    job={g,ch:CH,id:n.id,x:n.x,y:n.y,tier:n.tier,skill:n.skill,px:p.x,py:p.y,
+    skinFX=null;
+    job={g,ch:CH,id:n.id,x:n.x,y:n.y,tier:n.tier,skill:n.skill,px:p.x,py:p.y,dx:n.dx??0,dy:n.dy??0,
       ui:UI_T,suspend:khSuspendedAt,elapsed:0,total:seconds[n.skill]*(1-craft.bonus(g,p,'speed'))}
   }
   function skin(ch,corpse){
@@ -98,9 +99,13 @@
     stop();
     harvest(a.ch,n)
   }
+  function motion(g){
+    const a=job||skinFX;
+    return a&&a.g===g&&a.ch===CH?a.motion:null
+  }
   function draw(c,g){
     if(job&&!ongoing(g,job))stop();
-    if(skinFX&&(skinFX.g!==g||skinFX.ch!==CH||g.t-skinFX.start>.7))skinFX=null;
+    if(skinFX&&(skinFX.g!==g||skinFX.ch!==CH||g.t-skinFX.start>=.94||!g.player?.alive||g.player.combat||moving(g)))skinFX=null;
     if(!wild(g)){if(context)clearContext();return}
     const list=khEco.nodes(g);
     if(!list.length&&!skinFX){if(context)clearContext();return}
@@ -109,9 +114,9 @@
     let nearest=null,best=reach;
     c.save();
     c.textBaseline='middle';
-    if(skinFX&&!low&&art?.action){
+    if(skinFX&&art?.action&&(!low||art.activity)){
       const [x,y]=W2S(skinFX.x,skinFX.y);
-      art.action(c,'skin',x,y,s,g.t-skinFX.start)
+      skinFX.motion=art.action(c,'skin',x,y,s,g.t-skinFX.start,{x,y,total:.94})
     }
     for(const n of list){
       if(!n)continue;
@@ -136,7 +141,10 @@
     suggest(g,nearest&&!job&&usable(g)&&!moving(g)&&!blocked(g)?nearest:null);
     if(job){
       const [x,y]=W2S(p.x,p.y),col=ink[job.skill],top=Math.max(22,y-Math.max(105,92*z)-22);
-      if(!low)art?.action?.(c,job.skill,x,y-18*z,58*z,job.elapsed);
+      if(!low||art?.activity){
+        const [tx,ty]=W2S(job.x+job.dx,job.y+job.dy);
+        job.motion=art?.action?.(c,job.skill,x,y-18*z,58*z,job.elapsed,{x:tx,y:ty,total:job.total})
+      }
       rr(c,x-58,top-12,116,26,5);c.fillStyle='#181411ea';c.fill();
       txt(c,names[job.skill]+' · '+itemOf(job).name,x,top-2,'600 13px '+FONTS,'#f8dfae','center');
       c.fillStyle='#574937';c.fillRect(x-52,top+7,104,3);
diff --git a/kaihuang-demo/party05/src/economy/gather.js b/kaihuang-demo/party05/src/economy/gather.js
--- a/kaihuang-demo/party05/src/economy/gather.js
+++ b/kaihuang-demo/party05/src/economy/gather.js
@@ -13,5 +13,5 @@ khEco.add('gather',(()=>{
 /* @include economy/gather/records.js */
 /* @include economy/gather/field.js */
 /* @include economy/gather/panel.js */
-  return {valid,open,draw,tap,tick,skin}
+  return {valid,open,draw,tap,tick,skin,motion}
 })());
diff --git a/kaihuang-demo/party05/src/economy/loot.js b/kaihuang-demo/party05/src/economy/loot.js
--- a/kaihuang-demo/party05/src/economy/loot.js
+++ b/kaihuang-demo/party05/src/economy/loot.js
@@ -58,6 +58,7 @@ khEco.add('loot',(()=>{
     if(g!==G||!coord(e)||e.sum||!current(CH))return;
     const s=scene(g),kind=e.boss?'boss':e.elite?'elite':'normal';
     const b={x:e.x,y:e.y,mob:e.mob,kind,zone:zone(g),born:s.t,end:s.t+(e.boss?9:FADE)};
+    b.pose=khEco.get('art')?.fall?.(e,g);
     if(s.bodies.length>=LIMIT){
       const i=s.bodies.findIndex(v=>!v.row&&!v.q);
       s.bodies.splice(i<0?0:i,1)
@@ -385,10 +386,10 @@ khEco.add('loot',(()=>{
       if(x< -64||x>LW+64||y< -64||y>LH+64)continue;
       const glow=!!(b.q||b.row),skin=skinnable(b),boss=b.kind==='boss';
       const size=clamp((boss?76:b.kind==='elite'?54:39)*VIEW.z,28,boss?90:60);
-      const t=low?0:s.t-b.born;
+      const t=s.t-b.born;
       c.save();
       c.globalAlpha*=glow?1:Math.max(0,Math.min(skin ? .84 : .62,(b.end-s.t)/1.4));
-      if(art?.corpse)art.corpse(c,b.kind,x,y,size,t,glow);
+      if(art?.corpse)art.corpse(c,b.kind,x,y,size,t,glow,b.pose||b.mob);
       else{
         // 美术模块尚未装配时也能辨认脚点、品级和可点击的掉落。
         const r=size*.45,accent=boss?'#ffd774':b.kind==='elite'?'#d9b0ff':'#ffefbe';
diff --git a/kaihuang-demo/party05/src/render/battle.js b/kaihuang-demo/party05/src/render/battle.js
--- a/kaihuang-demo/party05/src/render/battle.js
+++ b/kaihuang-demo/party05/src/render/battle.js
@@ -625,7 +625,10 @@ function drawUnit(c, G, u, al, t, dt, selfMark) {
     }
     const sprite=khBestiary.find(u.mob), beast=khBeastMotion.pick(u);
     if (k === 'golem' && !sprite && !beast) { drawGolem(c, X + jx, Y, { s: bodyZ, a: r.a, t, act: u.act, at, mv: r.mv, walk: u.walk, bc: u.bc, dead: down, enr: u.enr, wind: 1.4 }); if (u.bc && u.bc.id === 'cast' && !FX.low) { const a = Math.random() * TAU, d = 110 + Math.random() * 60; part({ x: wx + Math.cos(a) * d, y: wy + Math.sin(a) * d, z: 40 + Math.random() * 90, vx: -Math.cos(a) * d * 1.6, vy: -Math.sin(a) * d * 1.6, life: .55, r: 5, c: 'violet' }) } if (r.kick) khSpark(c,u,r,X+jx,Y,null); return }
-    if (r.dead >= 1) return; c.globalAlpha = r.fall && FX.impact ? Math.min(1,(1-r.dead)/.44) : 1-r.dead;
+    if (r.dead >= 1) return;
+    const retained=!u.alive&&khEco.get('art')?.falling?.(u,r);
+    if(retained==='ground')return;
+    c.globalAlpha = retained?1:r.fall && FX.impact ? Math.min(1,(1-r.dead)/.44) : 1-r.dead;
     if(u.m7down)c.globalAlpha*=.35; // 沉祝倒下后留下半透明水影，兼容不支持画布滤镜的手机。
     const an = anBegin(c, G, u, al, X + jx, Y);      /* 攻击动作（41_anim.js）：按这一刻的姿势把画布挪好；anArg 关掉自带的「往前一探」；anEnd 收回来再叠特效 */
     if (beast) {
@@ -676,7 +679,13 @@ function drawUnit(c, G, u, al, t, dt, selfMark) {
   // 水面画笔结束即还原 qsw，帧外发射点仍应和这一帧显示的游泳姿势一致。
   if(L.dress===4)r.peachWater=!!o.qsw;
   const body=u.khSu?khSuCanvas.body(G,u):1;
-  if(ride){
+  const job=u===G.player&&G.kind==='field'&&khEco.get('gather')?.motion?.(G);
+  const painter=job&&khEco.get('art'),zoom=body*Z*(selfMark?.scale||1);
+  const work=painter?.activity?.(job,X,Y,r.dir,zoom);
+  if(work){
+    r.rise=0;
+    painter.worker(c,X,Y,L,zoom,t,work,o.qsw)
+  }else if(ride){
     if(selfMark)o.s*=selfMark.scale;
     o.world=true;o.riderScale=body;o.run=khRideSpeed(G,u)>1;o.anchor=r;
     r.rise=khDrawRider(c,X,Y,L,o,ride);
```

</details>

---

## 初版交接记录 · afacce65

以下为初版接口与验证记录，最新范围和状态以上文为准。

2026-12-30 · 美术组。本地候选以 main `04f9709d`、规则 `be65ee26` 和公共模板 `d58f9944` 为基线。完成 05 画笔和专项，未推送、未上线。已查四档，新增内容由总控整合。整合时取本组源码和测试，统一重建入口与版本文件。

### 接口与使用边界

05 的 `src/economy/art.js` 通过 `khEco.add('art', …)` 接入，子目录 `art/` 分管物料、节点、工具、残影及正式死亡外框。使用 `khEco.get('art')?.方法?.(...)`。四个入口都以逻辑屏幕中心和像素尺寸绘制，继承上层透明度，返回是否有效。脚点投影、可见区域、遮挡、时长、命中和经济记录由上层负责。仅使用本地图形和现有怪物画稿，不读取角色数据，不设时钟，不获取网络资源，不改变战斗随机数。

| 入口 | 说明 |
| --- | --- |
| `icon(c,id,x,y,size)` | 按目录内的 20 个材料 ID 画无边框小图，测试覆盖 16、24、36 像素。 |
| `node(c,skill,tier,x,y,size,t)` | 矿脉、药草、兽皮、木桩、鱼群。tier 为整数 1 至 4。兽皮仅为尸体交互提示，不生成固定剥皮点。 |
| `action(c,skill,x,y,size,t)` | 挥镐碎石、弯镰取草、刮皮、劈木、垂钓提漂，t 为采集经过秒数。由采集模块控制开始与中断。 |
| `corpse(c,kind,x,y,size,t,glow)` | 按 normal、elite、boss 画三种伏地残影。glow 为布尔值或 0 至 1 的微光强度。普通有青星、精英有蓝晶、首领有双翼金印，关闭发光仍保留倒地形体。 |

**给战利品组的接口补充**。七参调用只含档次，不能识别被击杀的物种。若已有怪物编号，在 glow 后可选传第八参 `mob` 字符串或 `{mob,dir}`。例子为 `art.corpse(c,kind,X,Y,size,t,canTake,{mob:u.mob,dir:-1})`。负方向朝左。也接受第七参 `{glow,mob,dir}`。识别时等比复用正式死亡末帧，不重复播放死亡动作。特殊形态可直接传对应画稿键。仅有档次、未识别、资源未就绪时仍走三档残影。请在原有死亡画面收尾时衔接，随尸体淡出统一设置画布透明度。

静态图块按物料缓存，鱼群复用鱼图标，尸体最多保留 24 张物种画布。按 `FX.low` 和 `FX.impact` 取消闪烁、碎屑、水波动画和掉落粒子，保留工具动作和静态标识。保持总控提供的地面后、预警前图层顺序。未来怪物死亡画稿变化时，运行专项加 `--measure` 复核 `rest-fit.js`，无需在游戏时读回像素。

### 本地证据

- 05 先校验模板并查 `khEco`、`khBeastArt`，重建后 `node build.cjs --check` 通过。652 个输入，版本 `4d7af50328e2`，入口 SHA-256 前缀 `c069c0cceab0`。
- Node 24 和原生 Canvas 跑 `node tests/eco-art-test.cjs index.html` 通过。20 种图标、20 个节点外观、五种工具 600 帧、206 个正式死亡形态逐幅外框、三档光效、低画质、画布恢复、重复使用、无效输入及随机数隔离。以临时消费者验证经济层调用。
- `beast-visual-test` 45 个首领形态、720 帧，`visual-warning-test` 王庭预警，`field-view-test` 镜头与边界，`view-budget-test` 模拟负载与恢复均通过。使用 `battle-test.cjs` 加 `--art` 与模板对照，54 项数值、10 条轨迹、79 张原有画面一致。
- Edge 无头浏览器拦截请求，仅加载本地正式入口与资源。临时猎人进入陨星荒原，在正常镜头及 HUD 下经经济层注入采集和战利品测试数据。844×390 观察有光、无光、替代残影与原画，640×360 检查工具、技能红圈盖在掉落上方及画布还原。截图仅保留在本组独立验证目录。

### 待总控联调

本工作树的采集、市场、战利品和地图模块是模板占位，未验证正式交易、击杀领取、剥皮和节点分布。整合时确认消费方传入有效编号，检查拾取前后亮灭、物种末帧交接、成群重叠与水面落点。手机真机帧率、整套回归和发布核对待总控执行。
