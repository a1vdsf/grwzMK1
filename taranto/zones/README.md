# zones —— 一区一工作区，一个矩形一个文件

> **2026-12-18 变更**：按用户要求移除立绘。目录清单中 `static/char.js` 与 `compose/char-poller.js` 已删除；涉及这两个文件、三套计时器或立绘占位的描述仅作历史说明，现行运行时为两套计时器（8s 硬件 / 2s 事件）。

每个矩形 = 一个独立文件；每个区 = 一个互相隔离的工作区。区内**平铺**，不再分二级目录。
代码全英文 kebab-case，注册名 `区.元素`，中文只出现在注释和文档里。

## 目录

```
lib/                公共件（唯一允许跨区引用）
  kit.js            图元 / 配色 / 基准线 / 素材注册表 / 唯一全局 window.TARANTO
  layers.js         渲染层序唯一表（STACK 11 层）+ at/sync/probe/audit，见下方"层序"
  manifest.js       清单基线：LAYERS（层序）+ ART（每区应有的素材名），自检依据
  verify.js         启动自检 + 红字停机面板（不过 = 整幅不跑）
  anim.js           补间、淡入淡出、after() 延时（全馆唯一 16ms 补间泵）

zones/static/       静态工作区
  bg-far.js         底层：天光 / 远岸雾
  bg-mid.js         中层：城区三层（far2 / far1 / 主岸线）+ 五处地标 + 港区仓库带（回传窗火）
  bg-top.js         上层：码头铺装（压顶石 / 15 行石板 / 铸铁缆桩 / 系缆环 / 旧轨 / 水洼 / 窨井 / 裂缝）
  queue.js          静态排队器（低 → 中 → 高，串行）
  char.js           立绘（静态元素，但配专属轮询器）
  moor-capital.js   港内常备主力舰（gpu-capital 的独立副本，不判档、无艏波）

zones/dynamic/      动态工作区（成型一次，之后只跑相位）
  cloud.js sea.js whitecap.js buoy.js     四件原图
  config.js         只管数值（层数/速度/排布）
  queue.js          动态排队器（只建一次）

zones/hardware/     硬件工作区，每个指标一个子区
  cpu/  logic.js + plane-recon|fighter|bomber|patrol|trail.js
  mem/  logic.js + ship-transport|destroyer|light|heavy.js
  disk/ logic.js + dock-crane.js crane-far.js
  gpu/  logic.js + gpu-capital.js
  vram/ logic.js + vram-hull.js
  net/  logic.js + flag.js + net-lighthouse.js net-beam.js
  cpu/showcase.js mem/showcase.js   对照页（?planes / ?ships）
  legend.js         图例（唯一读全部六区的硬件元素）

zones/compose/      组合区（串行链本身）
  static-composer.js   ① 静态组合器（defs/防波堤/灯塔/旗杆）
  dynamic-composer.js  ② 动态元素组合器（只放行动态层成型）
  hw-ticker.js         ③ 周期计时器（8s，唯一硬件定时器）
  hw-poller.js         ④ 轮询器（读 T.sim.stats()，本地随机源，不连数据口）
  hw-dispatcher.js     ⑤ 分发器（串行给六区逻辑；升档立即、降档压 20s）
  hw-composer.js       ⑥ 硬件元素组合器（风 / 图例 / 冷启离线）
  char-poller.js       立绘轮询器（无后端版已空转，接口保留）

zones/events/       事件工作区（与硬件链同构）
  boat.js watchman.js           两件原图
  logic-boat.js logic-watchman.js   两条事件逻辑
  ticker.js poller.js dispatcher.js composer.js

boot.js             唯一入口：只串联与启动，不绘制、不判档
```

## 链

正常启动：

```
静态组合器 → 动态组合器 → 事件区（压暗层最后挂）→ 六区各落 0 档
→ 周期计时器(8s) → 轮询器 → 分发器 → 六区 logic → 硬件元素组合器
```

事件链（2s）、立绘链（6s）各自独立起表，三套计时器互不合并。

## 规约（已与用户逐条拍定）

1. **逻辑文件只暴露纯函数**：`judge(v, prev, hint) → 0..3`、`render(tier, value)`。
   逻辑层禁止异步——同步返回即代表"算完并渲染完"。
2. **唯一全局 `window.TARANTO`**：`art` / `anim` / `zone` / `state` / `clock`。
   不许出现 `window.ART` 之类的第二个全局。
3. **定时器只准出现在 ticker / 补间泵里**：`hw-ticker.js`(8s)、`events/ticker.js`(2s)、
   `char-poller.js`(6s)、`lib/anim.js`(16ms 补间泵)。其余文件延迟一律走 `T.anim.after()`。
4. **CSS 关键帧不许写死速度**：`app.css` 只留形状，时长吃 JS 注入的 `--dur` 与 `stage[data-wind]`。
5. **跨区只读 `TARANTO.state`**：区与区之间不互相调用，只交换具名槽位（DOM 引用与数值）。
   唯一例外是 `lib/`，它没有状态。
6. **素材缺失**：开发期（`file://` / `127.0.0.1`）红字报错并中断；生产期降级空 `<g>` 占位不白屏。
   注意不能按 `.localhost` 判开发期 —— Lively 播放器自己就跑在 `*.localhost`。
7. **每个文件头四行**：用途 / 入参 / 出参 / 依赖。
8. **验收门槛**：`?t=` 两档冻结帧逐像素一致 + 节点数相同 + 60fps + `?planes/?ships` 可用。
9. **层序只认 `lib/layers.js`**：任何文件都不许再往 `#scene` / `#pave` 直接 `appendChild`，
   一律 `T.layer.at(key)` 取容器；组合器（static / dynamic / events）开头先 `T.layer.sync()`。
10. **三处必须同步**：`lib/manifest.js`（清单）、`lib/layers.js` 的 `STACK`（层序）、
    `index.html` 的 `<script>`（新文件）。启动时 `lib/verify.js` 会拿清单与运行期逐条比对，
    **对不上就抛 `TarantoAuditError` + 全屏红字，整幅不渲染、三条计时器都不起**。
    自检不带开关：开发期、Lively 里一样拦。

文件行数不设上限：拆文件的目的是"以后能只优化一个模块"，而不是把代码切碎。

## ⚠ 重画美术前必读（给 AI 的硬要求）

美术现在是"一件东西一个文件 + 一张图层表"。**改图的人最容易漏的一件事，是改完图不回头改表。**
漏了不会报错，只会让新画的东西被压在石板路底下、或者盖住立绘 —— 那种错一眼看不出来。
所以流程写死如下：

| 你做了什么 | 必须同时改 |
|---|---|
| 重画了某个已有元素（名字不变、尺寸大体不变） | 只改那个 `zones/<区>/<文件>.js`，别的不动 |
| 改了元素在画面上的落点 / 缩放 / 朝向 | 改对应 `zones/compose/*-composer.js` 或该区 `logic.js` 里的坐标常量 |
| **新增**一个元素（新文件或新 `art.def`） | ① `lib/manifest.js` 的 `ART` 加名字 ② `index.html` 加 `<script>` ③ 在组合器里用 `T.layer.at('层名')` 挂到正确的层 |
| **删除 / 改名**一个元素 | ① `lib/manifest.js` 的 `ART` 同步 ② `index.html` 删/改 `<script>` ③ 检查所有 `ART.make('旧名')` |
| **加一层 / 换层序** | ① `lib/layers.js` 的 `STACK` 插一行 ② `lib/manifest.js` 的 `LAYERS` 同步 ③ 组合器里 `T.layer.at('新键')` |
| 元素要"压在某层之上 / 之下" | 不是改 `appendChild` 的先后，是换 `T.layer.at()` 的层名；层内先后仍由调用次序定 |

自检会告诉你是哪一条没做（报错码见主 `README.md` 一·七）。**不要绕过它**——
把清单改成"和现状一致"来消错是作弊，正确的是让现状和清单一致。

## 层序（`lib/layers.js`）

```
z0 sky-bg → 1 clouds → 2 city → 3 far-dock → 4 sea → 5 air
         → 6 water → 7 moor → 8 far → 9 pave(root) → 10 dock(fore)
```

- 表管"层与层"的上下；**层内先后仍由调用次序决定**（`sync()` 只归位整层，不排层内）。
- 加一层 = `STACK` 里插一行 + 在自己那层 `at()` 挂东西；`index.html` 不用动。
- `at(key)` 缺层即建（`<g id="g-…">`，id 沿用旧名，老代码 `getElementById` 不会白屏）。
- `sync()` 幂等：缺层补齐、错位归位、已对则一个节点不动。
- 巡检：`TARANTO.layer.probe()` 看每层 `z/domIndex/kids`，`TARANTO.layer.problems` 看报错
  （正常是 `[]`）。
