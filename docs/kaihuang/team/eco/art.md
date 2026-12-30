# eco30-art · 生活物料与战利品画笔

## 2026-12-30 · 独立验收候选 · 野外采集自动画质

用户要求进一步缩短低性能手机钓鱼、采药时的卡顿，优先处理自动换档，单独复测帧率。本地 QA 分支 `codex/kh-eco30-art-ride-qa` 在上一轮 `9ac1c3e5` 上续作。对照 `f797413ba195`，这次构建 `5c8c1890507b`。业务只涉及野外自动画质、界面与暗角合成。总控汇总四档。没有改共享工作树、存档、主线或线上版本。

### 接入与边界

- `src/core/main.js`、`src/ui/hud.js` 在自动降档时复用一张按入场像素密度画的界面层。主画布照常降分辨率，技能图块和文字不跟着反复重建。按钮、读条、聊天、冷却每帧更新，选中线仍最后绘制。触控坐标、计时、状态机、档位阈值与帧率上限不变。正常档、主城、副本、手动档不走额外合成。
- `src/render/battle.js` 的野外自动画质直接使用原暗角小图，避免切档再分配整屏暗角。新界面层最多 160 万像素，超限、分配失败或丢失上下文时走原路径。切图、尺寸变化时释放，队伍重排只清按钮。与三境战斗可读性是两个分离的本地候选，涉及同一个渲染文件的不同位置，合并后需重新构建。
- 新增 `tests/eco-gather-quality-test.cjs`，覆盖实际主画布大小、跨档复用、冷却重绘、按钮像素对位、重排、清帧、手动档、分配失败与释放。构建及 24 项相关回归通过，含 3060 帧骑乘、1923 帧适配、30 项触控。地形实绘首轮子进程异常退出，限制工作线程后单独复跑通过，90 张地形及 68 处地标。另在总控 6a573e27 / 6606d6a061db 的导出副本应用两轮源码补丁，重建 d7bb14dfce78，构建及 11 项相关检查通过。此项仅验证兼容性，未合入。

### 手机横屏模拟实测

- Edge 159.0.4402.78，844×390，DPR 2。临时女牧师穿星河司命骑黑水玄龙在松风村钓鱼，女法师穿桃夭照月骑青丘灵狐在桃溪村采药。离线拦截，只用临时角色。录时与截图分开，使用实际绘制的帧时间戳，按间隔数除以总时长。未降速的全程试跑前后均 60.0 FPS。
- CPU 模拟降速 4 倍，四轮交换前后顺序。允许游戏自动换档，包含骑行、触控打断、重试、结算、回骑离开。钓鱼全程 37.1 → 35.9 FPS，P95 间隔 41.8 → 55.5 毫秒，最长 263.8 → 180.5 毫秒。采药 46.1 → 49.1 FPS，P95 34.8 → 34.7 毫秒，最长 194.3 → 159.8 毫秒。合计超过 100 毫秒的间隔 20 → 16 次。钓鱼第四轮 37.8 → 23.5 FPS，宿主机负载和各次档位不同，不能推断整体提速。
- 控制时点对照另跑四轮。在 0.37 和 0.89 秒后依次切档，宽度 1688 → 1393 → 1139 像素，完成后恢复。每项每版 8 次，从降档首帧计到下一帧。钓鱼中位数 194.3 → 48.6 毫秒，最大 305.5 → 62.5 毫秒。采药中位数 125.0 → 20.8 毫秒，最大 194.4 → 55.4 毫秒。两项合计超过 100 毫秒的降档间隔 13 → 0 次。固定时点下只看采集动作，钓鱼 26.7 → 31.3 FPS，采药 25.9 → 38.4 FPS。
- 三档实景核对了按钮、采后骑与采后走互切、时装和回骑，打断无额外奖励，完成各得一份材料和一点熟练度。独立 QA 保留逐帧记录和《钓鱼采药换档实测》。真机温控、GPU、长时间跑图与部分骑行、结束采集时的长帧仍待复测，超出画布上限的设备未验证收益。

## 2026-12-30 · 独立验收候选 · 骑乘、时装与采集衔接

用户确认优化离鞍与回鞍、桃夭照月在坐骑上的造型、首次采药与拾取窗停顿，并要求同步修改骑乘按钮。沿用 `eco30-art`。本次在 QA 隔离副本 `codex/kh-eco30-art-ride-qa` 制作，使用上轮视频对应的 `ee6d92ce` / `ce0b376ffe69` 作为对照，候选版本 `f797413ba195`。仅供本地验收，未写入任何共享工作树，未合入主线或部署。四档仍由总控统一汇总。

### 行为和接点

- 大地图主角的鞍位连续过渡约 0.30 秒。离鞍包含在读条内，作业动作使用剩余时间。移动或点按中断时从当前高度返回。进场、死亡、游泳、同伴和其他场景不共用过渡。临时相位只在渲染记录中，未增存档字段，未改骑乘速度、采集结算与掉落概率。
- 读条显示「采后骑」或「采后走」。点按沿用原有骑乘偏好和保存失败回滚，切换后立即说明采完会怎样。手动上下马时显示「上马中」「下马中」，稳定时恢复原按钮。
- 桃夭照月在鞍上沿用定妆画上身，侧坐裙、鞋、飘带与手杖随鞍位变化。按需准备小图与掌中蝶，保留原立绘与战斗图集。三套常规时装的野外柔光、绸带复用固定颜色纹理。拾取窗保留尺寸、边框、交互，替换渐变底色。
- 只在隔离副本接入。美术入口和新画笔为 `src/economy/art.js`、`src/economy/art/saddle.js`。上下鞍绘制还需 `src/render/battle.js`、`src/render/actors.js`、`src/art/mounts.js`、`src/art/peach.js`、`src/art/fusion/dress-effects.js`，按钮与预载为 `src/ui/hud.js`、`src/ui/mounts.js`。战利品仅更改 `src/economy/loot.js` 中的面板样式。保留 `gather.motion` 和现有 `progress`，没有改采集接口。总控合入时按源码和 `tests/eco-ride-test.cjs` 套用，再重建 05，勿用旧基线的构建产物替换后续图纸版。

### 证据和限制

- 专项测试覆盖三种帧率、六职业各坐骑双向过渡 3060 帧、半程反向、按钮状态和粉裙裁切边界。原采集测试覆盖人物与工具联绘 1440 帧、图册 199 与原画 24 个编号。构建核验与关联系列共 17 项通过，含骑乘 1923 帧、30 项触控、步态、时装、采集、战利品和预警。在图纸档案版 `9658d1c0` / `9759fdf45869` 的第二个副本以一行上下文应用同样的源码补丁，保留新增图纸明细行。重建得 `c8a85567c0eb`，构建及 9 项测试通过，包括图纸掉落、背包学习和预留。未跑全量游戏回归。
- Edge 159 无头触控模拟，844 × 390，设备像素比 2，自动画质，纯本地临时存档。战士采矿、法师采药、刺客伐木、牧师钓鱼、猎人击杀拾取剥皮、圣骑士采矿，含六种坐骑和四套时装。两版各六场常规和六场 CPU 降速，每场使用全新浏览器，按场次交换次序。实测时钟只统计真正绘制的帧间隔，按总帧间隔数与总时间加权。视频另用固定步长，局部半速与定格。
- 常规 2035 / 2099 个帧间隔。全程 58.9 → 60.0 FPS，采集 59.0 → 60.0 FPS，P95 均 20.9 毫秒。首次采药阶段最长 229.2 → 27.8 毫秒，打开拾取窗 402.8 → 27.9 毫秒，超过 50 毫秒的间隔 2 → 0。11 次离鞍与 11 次回鞍，过渡期间最大相邻帧竖向位移 20.0 → 4.8 CSS 像素。另跑四套时装的手动下马，三套常规时装最长约 21 毫秒，桃夭有一帧 55.4 毫秒，发生于骑乘阶段。
- CPU 降速 4 倍，全程 46.9 → 44.1 FPS，P95 帧间隔 34.7 → 41.6 毫秒，超过 50 毫秒的间隔 31 → 38。拾取窗最长 277.7 → 48.5 毫秒，但采药与钓鱼在画布自动调整分辨率后仍有长帧。交换测试次序后，钓鱼 58.0 → 40.4 FPS，采药 35.0 → 37.9 FPS。固定画布宽 1688 再测钓鱼，两轮为 50.3 → 43.8 与 50.1 → 49.2 FPS。过渡的角色和坐骑绘图指令耗时中位数分别 2.2 和 2.3 毫秒，无法据此断定全部原因。 未改公共自动画质调节。压力结果依赖宿主机负载，不能外推至具体手机。真机温控、GPU 和长时游玩仍待实测。
- 逐帧核对候选 1257 张画面，采集时长按 60 步时钟与旧版一致，角色没有同帧重复绘制或换回基础时装。 中断没有发放额外材料，完整采集各得一份材料及一点熟练度。手动切换至步行后没有自动回骑。未启动公网服务，未接触真实角色或存档。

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
