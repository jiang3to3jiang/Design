# 炫彩蛋（Colorful Egg）作品集 · 开发者接手说明

> 这份文档写给**下一个接手修改的 AI / 开发者**。目的：用最少的时间看懂当前实现、知道每一块代码在哪、以及改动时容易踩的坑。
> 目标产品：个人作品集首页，核心是一个**会变色、会自转、悬停看动画、点击破壳弹出项目卡片**的 3D 彩蛋。

---

## 0. 一句话架构

单页 `egg-fbx.html`：用 **Three.js (0.160.0, CDN)** 加载一个 **FBX 绑定骨骼蛋模型**，代码控制它**原地自转 + 单色饱和色循环**；问号用 **DOM 绝对居中**贴在蛋视觉中心（关键决策，见 §5）；点击触发 **CSS 5 阶段破壳动效** + **FBX Egg3 动画** → 弹出项目卡片。

---

## 1. 仓库文件结构

```
Design/
├─ egg-fbx.html          ← 主文件（生产版），所有动效都在这里
├─ egg-prototype.html     ← 早期 2D/SVG 原型（已废弃，可删）
├─ egg-3d-compare.html    ← Three.js vs CSS3D 对比样张（已废弃，可删）
├─ three.module.js        ← egg-prototype.html 用的本地 three（egg-fbx 用 CDN，此文件可删）
├─ assets/
│   ├─ Egg.fbx            ← 绑定骨骼蛋模型，含 3 个 AnimStack：Idle / Egg2 / Egg3
│   └─ egg_1..5.png       ← 早期贴图（已不再使用，可删；材质改用代码色循环）
└─ DEV-NOTES.md          ← 本文件
```

**提交历史**：`af46aa6` "feat: 炫彩彩蛋作品集初始版本"（首个 commit，已 push 到 `main`）。

---

## 2. 技术栈与依赖

| 项 | 值 | 备注 |
|---|---|---|
| Three.js | `0.160.0` | 通过 **unpkg CDN importmap** 引入，不是本地 |
| FBXLoader | `three/addons/loaders/FBXLoader.js` | 同样走 CDN |
| 渲染 | `WebGLRenderer` + `ACESFilmicToneMapping` | alpha:true（透明背景，露出 body 的渐变 CSS 背景） |
| 蛋材质 | `MeshLambertMaterial` | **刻意不用** MeshToonMaterial / MeshPhysicalMaterial（见 §4 坑） |
| 问号 | 纯 **DOM `<div id="qmark">`** | **不是 3D 对象**（见 §5 关键决策） |
| 破壳动效 | 纯 **CSS class 切换**（`.stage.crack/.shatter/...`）+ 粒子 div | 不依赖 Three.js |
| 卡片 | 纯 DOM + CSS，JS 切换 `projects` 数组 | 占位内容（见 §9） |

importmap（`egg-fbx.html` 第 263–270 行）：
```html
<script type="importmap">
{ "imports": {
    "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
    "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
}}
</script>
```

---

## 3. HTML 文件有两个 `<script>` 块 —— 它们靠 `window.__eggState` 通信

这是**最容易被坑的地方**：

- **块 A（普通 `<script>`，约第 140–261 行）**：管 DOM 状态机、破壳序列、卡片。定义了 `window.__eggState`（含 `playing/hatchDone/hovering`）。
- **块 B（`<script type="module">`，约第 272–518 行）**：管 Three.js 渲染、FBX、自转、变色。通过 `const eggState = window.__eggState;` 复用同一个对象。

> ⚠️ 之前踩过坑：两个块各自 `let eggState` 导致状态不互通、动画死机。现在统一用 `window.__eggState`。**改状态机时务必保持这一约定**，不要在其中一块里新建 `let eggState`。

桥接函数（块 B 暴露给块 A 调用）：
- `window.__playHatch()` — 触发破壳动画（播 Egg3，且只触发一次）
- `window.__resetEgg()` — 重置蛋到待机

---

## 4. 蛋材质与灯光（块 B，第 291–307 行）

```js
const eggMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(0xffc6e0) });
```

**为什么是 Lambert，不是别的**：
- ❌ `MeshPhysicalMaterial` + `iridescence`：在白底+白光环境里虹彩几乎不可见，且 shader 重。
- ❌ `MeshToonMaterial` + `RoomEnvironment(envMap)`：在**某些 FBX 几何上 shader 编译失败 → 蛋直接消失**（这是历史 bug）。
- ✅ `MeshLambertMaterial`：最稳、有亮/暗面（DirectionalLight 打出"鼓起来"的立体感），颜色靠代码 HSL 循环（见 §6）。

灯光（第 294–299 行）：HemisphereLight 打底 + 主光 `key`(左上) + 边缘光 `rim` + 3 个彩色 PointLight（`c1`粉/`c2`蓝/`c3`紫）**每帧绕蛋转**（第 477–479 行）→ 高光自然流动。

> 已删：`scene.environment`(RoomEnvironment)、`MeshToonMaterial` 的 gradientMap、BackSide 描边壳（会反向挡蛋）、halo sprite（渲染飘成黄三角）、`EdgesGeometry`（把球体画成地球仪网格）。**不要再把这些加回来。**

---

## 5. 问号：关键决策 —— 用 DOM，不用 3D Sprite

需求是"问号**贴在蛋壳上**、跟蛋一体化"。但：

> **3D Sprite（billboard）永远面向相机**，无论蛋转到哪个角度，sprite 都在屏幕正前方、与蛋"分层" → 视觉上永远像"浮在蛋前面"，**物理上无法真正贴在曲面蛋壳上**。

所以当前实现（第 17–36 行 CSS + 第 309–312 行 JS）：
```html
<div id="qmark">?</div>
```
```css
#qmark{ position:absolute; left:50%; top:50%; transform:translate(-50%,calc(-50% - 4px));
         font:900 230px/.85 'Arial Black',Arial,sans-serif; color:hsl(310,100%,60%);
         text-shadow: 多重白色描边（卡通厚白边）; pointer-events:none; z-index:4; }
.stage.hatchDone #qmark{opacity:0}   /* 破壳后隐藏 */
```
蛋的视觉中心永远在屏幕正中（`group.position=(0,0,0)`，相机正面看），所以 DOM 居中 = 绝对贴在蛋视觉中心。

颜色（第 509–511 行）：`hsl((eggHue+0.5)%1, 100%, 58%)` —— 取蛋主色**反相位** → 高对比但不刺眼。

**如果下一个模型想做"问号真随蛋曲面转动/被蛋遮挡"**，正确做法不是 sprite，而是：把问号烘焙进 FBX 贴图、或用 `onBeforeCompile` 在蛋 shader 里画 UV 问号。当前 DOM 方案是用户验收过的"贴蛋"语义。

---

## 6. 蛋的自转与变色（块 B `animate()`，第 437–515 行）

### 自转（永远在跑，用户最在意）
```js
function spinOmega(t){ return 0.55 + 0.22*Math.sin(t*0.43) + 0.10*Math.sin(t*1.27); }
// animate 里（待机/悬停都执行）：
group.rotation.y -= spinOmega(t) * dt;   // Y 轴、原地、非线性变速、顺时针
```
`spinOmega` 是两段 sin 叠加 → 时快时慢、看不出节拍。

### 变色（5 色调色板，7 秒一换，最短 hue 路径平滑过渡）
```js
const palette = [ {h:0.55},{h:0.92},{h:0.34},{h:0.74},{h:0.49} ];  // 蓝/粉/绿/紫/青
// T_SWITCH=7s，phaseIdx = floor(t/7)%5，局部 e=ease(localT)
// dh 走最短路径（dh>0.5 则 -1，<-0.5 则 +1）→ 避免 0/1 边界跳一圈
eggMat.color.setHSL(eggHue, eggS, eggL);
```
改色板只改 `palette` 数组；改切换速度改 `T_SWITCH`；想更"花"可加 `iridescence`/Fresnel（但见 §4 坑）。

---

## 7. FBX 加载与动画匹配（块 B，第 335–404 行）

加载：`./assets/Egg.fbx`，`FBXLoader`。

**朝向自适应**（第 342–347 行）：取包围盒最大轴，若 Z 朝上则 `rotation.x=-π/2` 把蛋立起来。
**居中+缩放**（第 349–354 行）：`s = 2.6/size.y`（占画布约 55%，之前 `4.2` 太大顶满），再平移使蛋心归零。
**材质替换**（第 356–361 行）：遍历 mesh，`o.material = eggMat`（统一成变色材质）。

**动画名匹配**（兼容 Blender Action 名与 FBX 导出名）：
```js
const HOVER_NAMES = ['egg_anim_armature_egg_idle','armature_egg|idle','idle'];
const HATCH_NAMES= ['egg_anim_armature_egg_egg3','armature_egg|egg3','egg3','armature_egg|egg2','egg2'];
// findClip() 把 clip 名按 '|' 取后缀再小写匹配
```
- Idle → `idleAction`（LoopRepeat，hover 时播）
- Egg3 → `hatchAction`（LoopOnce + `clampWhenFinished=true` → **保持结尾帧**，破壳后蛋定格在裂开姿态）

> 注意：HATCH_NAMES 里 Egg2 也在列表，但只取第一个匹配到的。当前用 Egg3 作为破壳动画。若想区分"轻微晃动 Egg2 / 大破壳 Egg3"，需在 `findClip` 后分别保存。

---

## 8. 破壳状态机（块 A，第 231–260 行 + CSS class）

点击蛋 → `runSequence` → `setPhase('anticipate')` → 链式切换 5 个 CSS class：
```
anticipate → crack → shatter → reveal → settle
```
- 每个 class 触发不同 CSS 动画：`.darken` 变暗、`.rays` 放射光、`.flash` 白闪、`.fragment/.spark/.shard` 粒子（由 `spawnBits()` 注入）。
- `crack` 阶段调用 `window.__playHatch()` 播 FBX Egg3。
- `reveal/settle` 阶段 `.card` 弹入（opacity + scale 回弹）。
- `hatchDone`：蛋停转、问号隐藏、`.egg-rotator` 光标变 default。

reset / next / prev 按钮：复位蛋（`__resetEgg`）或切换 `projects[current]` 卡片。

---

## 9. 项目卡片（块 A，`projects` 数组 + `renderDetail()`）

- `projects`：占位内容（YOUTH / EAT FIRST / ACTION POSE / SKATER / PUPLOOP PIXEL / SKATE JUMP），来自参考站，**不是真实作品**。
- 模板机制：参考站有 3 种卡片模板（project-room / clean / spotlight），当前用 `template = index % 3` 轮换（部分已搭，spotlight 的鼠标跟随光束未实现）。
- 接手若要换真实作品：只改 `projects` 数组即可，渲染层不用动。

---

## 10. 本地运行（重要）

**不能直接双击 `egg-fbx.html` 用 `file://` 打开** —— ES module + `fetch('./assets/Egg.fbx')` 在 `file://` 下被浏览器 CORS 拦截，蛋加载不出来。

必须起本地静态服务器，例如（在仓库根目录）：
```bash
# Python
python -m http.server 8231
# 然后浏览器打开 http://localhost:8231/egg-fbx.html
```
> 端口 8231 是本项目约定端口。本机调试即用此端口。

---

## 11. 已知限制 / 待解决（下一个模型可接手）

1. **蛋壳"彩贴/斑点"没做**：历史方案（3D sprite 斑点）会挡蛋、视觉差，已删。若想要"蛋壳上画几块彩斑"，应改用 `onBeforeCompile` 注入 UV 贴片着色，或烘焙 canvas texture。
2. **没有真描边**：BackSide 套壳描边方案会反向挡蛋，已删。想要卡通描边可用 `LineSegments(EdgesGeometry)` 但阈值要调高（之前 18° 画出地球仪网格）。
3. **环境反射缺失**：为稳定性删了 `scene.environment`，蛋没有真实反光。想要"瓷/玻璃"感可谨慎加回 PMREM + 程序化 cubeMap（避开 RoomEnvironment 的 toon 编译坑）。
4. **卡片是占位内容**：见 §9，需替换真实作品。
5. **spotlight 模板的鼠标跟随光束未实现**。
6. **未做移动端适配**（当前画布固定 380×460，`@media` 没写）。
7. **未搬进 Vite+React 工程**：当前是单文件 CDN 版，便于快速预览；用户理解"搬进工程"的含义，但暂未做。

---

## 12. 给下一个模型的快速改动手册

| 想改什么 | 改哪里 |
|---|---|
| 蛋颜色 / 换色速度 | 块 B `palette` 数组、`T_SWITCH`（§6） |
| 问号大小/位置/颜色/描边 | CSS `#qmark`（§5） |
| 自转速度/方向 | `spinOmega()`（§6） |
| 蛋大小/居中 | FBX 加载段 `s = 2.6/size.y`（§7） |
| 破壳动画用哪个 FBX clip | `HATCH_NAMES` / `findClip`（§7） |
| 破壳光效/粒子 | CSS `.rays/.flash/.fragment/.spark/.shard` + `spawnBits()`（§8） |
| 卡片内容 | `projects` 数组（§9） |
| 灯光 / 高光流动 | 灯光定义 + `c1/c2/c3` 每帧位置（§4） |
| 新增"蛋壳彩贴" | 用 `onBeforeCompile`（见 §11-1，勿用 sprite） |

---

## 13. 一句话给接手者

蛋在转、在变色、问号用 DOM 贴着、破壳是 CSS、FBX 只管两个动画（Idle 悬停 / Egg3 破壳）。**保持 `window.__eggState` 桥接约定，别再加回 MeshToonMaterial+RoomEnvironment、BackSide 描边壳、halo、EdgesGeometry 这些已被证明会出问题的东西。**
