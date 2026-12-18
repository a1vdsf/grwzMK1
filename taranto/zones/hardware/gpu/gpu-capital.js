/* art/gpu-capital.js —— 利托里奥级主力舰（Littorio / Vittorio Veneto，1941）
   入参：无
   出参：<g>（局部系，船头朝右，水线 y=118，bbox 6..452 / 5..124）
   依赖：lib/kit.js（只取图元与配色）

   第二版（12-12 · 与货船 v2 / 驱逐 v2 / 轻巡 v2 / 重巡 v2 / 四型飞机同一套笔法）。
   旧版（v1）121 行、74 个节点：舰体一块等深长板、上建四个方块、三根等粗横线当主炮、
   一根方柱当烟囱、桅是两根斜线。1× 下（局部 446 × 屏显 .56 ≈ 250px）读出来只是
   "一条有大烟囱的船"，读不出利托里奥——它最认得出来的四件事一件都没立住：

   ① **三座三联 381**（前二后一、B 超越）——旧稿 A/B 各三根**等长等粗横线**，没有盾、
      没有座圈、没有超越，舰首读成"三层抽屉"；
   ② **方塔舰桥**——利托里奥是一整座箱子塔（不是一层层塔式桅），塔顶两台 7.2m
      测距仪横向出臂；旧稿画成"梯形块 + 一根横线 + 两根斜杆"，测距仪没有；
   ③ **两座圆形烟囱**——都在舰桥之后、靠得很近、前高后低；旧稿**只画了一座、还是方的**；
   ④ **艉部航空甲板**——弹射器、两架 Ro.43、艉吊车全在艉（不在舯部）；旧稿只有一架
      贴甲板的剪影。

   本版按实船（LOA 237.76 m / 舷宽 32.82 m / 标准 40,724 t / 1941 年状态）立起：
   ① 三座三联 381/50：A 335、B 306（超越）、Y 106（朝艉），盾 30×8.2、炮管 31.5；
   ② 两座三联 152/55（正侧视只见舷内两座）：B 前一座朝艏 285、Y 前一座朝艉 150；
   ③ 方塔：基座 240..288 → 桥翼 → 塔身 → 两台 7.2m 测距仪 → 顶罩 → 桅顶 6；
   ④ 两烟囱 198.5..211.5 / 222.5..235.5，顶 61 / 59，前高后低 2，都从围壁里升起；
   ⑤ 舯部一排 90/50 单装（实船 12 座，侧影里两舷重合）+ 两座 37/54 双联敞棚；
   ⑥ 艉部：弹射器 + 两架 Ro.43 + 格构吊车；
   ⑦ 舷弧 98.6（艉）→ 95.1（舯）→ 84.8（艏），全程平甲板无台阶。

   垂直口径（本图自己的，与 mem 四型不通用）：水线 y=118，舯部甲板 y≈98.1。
   实船 艏舷高 9.4 m / 艏柱 12.8 m / 桅顶 48.8 m，横向 1.876 单位/m、竖向 2.44 单位/m
   （竖向 1.3 倍拉伸——1× 下 250px 宽的战列舰按实数画，干舷只剩 9px，和 mem 那几条
   巡洋舰并排会读成"压扁的筏子"）。

   —— 这一版踩到并改掉的六个坑（改图时别退回去）——
   1. 三联炮管：三根等粗（半宽 2.2）压在 3.2 的间距上，等于一根 12 厚的实心板，
      1× 下是"甲板上搁了三块木板"。正解：半宽 .95、间距 2.6，三根挤在盾面 8.2 的
      高度里（实船就是这样：381 的炮间距 2.9 m、盾高 3.2 m，三联本来就填满炮门）。
      1× 下三根并成一根 1.2px 的粗管——**这才是实船在这个尺寸上的样子**。
   2. 圆烟囱：只把四个角收一收、顶上加一条黑边，1× 读出来是"两座方塔"。正解是
      **顶部一个椭圆口**（贴船的近黑椭圆 + 一圈亮唇），圆烟囱的全部信息都在那个口上。
   3. 塔顶测距仪：出臂做到 36 宽（塔身才 22），三层叠起来就是"日式塔式桅的飞檐"。
      正解：出臂只比塔身宽 4（246..278），端头画成椭圆盖，两台一宽一窄。
   4. 水线暗带：用 rect 铺 8..444，艏艉船底是收进去的，rect 就露出船外，1× 下变成
      "船底下一条灰板"。正解：沿船底折线单独围一个多边形（BOT 表），别用 rect。
   5. 90/50 一排：第一稿排到 246..330，直接排到 A 炮脸上——实船这一排只在舯部
      两舷（150..246），而且**画在上建之后**（在舷外，比围壁近一层）。
   6. 舰载艇：画成"甲板上一只扣着的碗"。正解：艇体两头上翘、下面留 2 个单位的空、
      两根吊杆撑住——"吊着"和"搁着"是一眼的差别。
*/

(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;

  /* 舷弧表 = 舷墙外沿（剪影顶边）。船体路径、舷墙带、甲板高度、栏杆、舷窗全由它推。
     艉 98.6 → 舯 95.1 → 艏 84.8：全程无台阶（利托里奥是平甲板船型），前 100 个单位
     抬 10.3，艉到舯只落 3.5。改线型只改这张表。 */
  var SHEER = [[6, 98.6], [30, 98.4], [70, 98.0], [110, 97.5], [150, 96.9], [190, 96.3],
    [230, 95.7], [265, 95.1], [298, 94.4], [328, 93.4], [354, 92.1], [376, 90.5],
    [394, 88.7], [410, 87.0], [422, 86.1], [432, 85.5], [441, 85.0], [447, 84.9], [450, 84.8]];
  /* 船底折线（艏柱→艉）：水线暗带要用它围多边形，不能用 rect（见坑 4）。
     第一点 = 艏柱与水线的交点；艏柱从甲板 450 斜落回 444（前倾，甲板在前、水线在后） */
  var BOT = [[444, 118.2], [420, 121.4], [392, 123.2], [340, 124],
    [260, 124], [180, 123.6], [110, 123], [60, 122.2], [22, 120.8], [10.4, 118.2]];
  var BW = 3.0;                          // 舷墙厚 = 甲板在舷弧下面多少

  function line(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
  }
  /* cont() = 接着上一段往下画，永远给 L（line() 的第一点会是 M，拼到半截路径里就断成两条
     子路径，fill 会各自闭合成两块——船底那条白斜线就是这么来的） */
  function cont(pts) {
    return pts.map(function (p) { return 'L' + p[0] + ' ' + p[1]; }).join(' ');
  }
  function band(pts, d) {
    var b = pts.slice().reverse().map(function (p) { return 'L' + p[0] + ' ' + (p[1] + d).toFixed(2); }).join(' ');
    return line(pts) + ' ' + b + ' Z';
  }
  function offsetSmooth(pts, d) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + d).toFixed(2); }).join(' ');
  }
  function sheerAt(x) {
    for (var i = 0; i < SHEER.length - 1; i++) {
      var a = SHEER[i], b = SHEER[i + 1];
      if (x >= a[0] && x <= b[0]) {
        var t = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return x < SHEER[0][0] ? SHEER[0][1] : SHEER[SHEER.length - 1][1];
  }
  function deckAt(x) { return sheerAt(x) + BW; }

  /* 炮管画成锥形（根粗梢细）。半宽 1.05 是按"三根挤进 8.2 高的炮门"反推的（坑 1） */
  function barrel(x1, y1, x2, y2, h1, h2, fill, op) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var s = ny < 0 ? 1 : -1;
    var g = E('g');
    g.appendChild(P('M' + (x1 + nx * h1).toFixed(2) + ' ' + (y1 + ny * h1).toFixed(2)
      + ' L' + (x2 + nx * h2).toFixed(2) + ' ' + (y2 + ny * h2).toFixed(2)
      + ' L' + (x2 - nx * h2).toFixed(2) + ' ' + (y2 - ny * h2).toFixed(2)
      + ' L' + (x1 - nx * h1).toFixed(2) + ' ' + (y1 - ny * h1).toFixed(2) + ' Z', fill));
    g.appendChild(P('M' + (x1 + nx * s * h1 * .74).toFixed(2) + ' ' + (y1 + ny * s * h1 * .74).toFixed(2)
      + ' L' + (x2 + nx * s * h2).toFixed(2) + ' ' + (y2 + ny * s * h2).toFixed(2), null,
      { stroke: WARM, 'stroke-width': .5, fill: 'none', opacity: op === undefined ? .24 : op }));
    return g;
  }

  function capitalGraphic() {
    var g = E('g');
    var HULL = '#050b10', DECK = '#0b1620', HOUSE = '#101f28', LIT = '#1a2b36',
      DET = '#22333e', MET = '#2f4049', WIRE = '#9fb0b8', TUR = '#1b2a35';

    /* ———— 0. 艏波：艏柱一点碎浪。尾迹两道在 logic.js 里（它要知道航向），不在这儿 */
    g.appendChild(P('M443.6 112.2 q4.4 2.4 2.4 5.4', null,
      { class: 'wake', stroke: '#dfeaec', 'stroke-width': 1.5, fill: 'none', opacity: .2, 'stroke-linecap': 'round' }));
    g.appendChild(P('M444.4 116 q-6 2 -10.4 1.2', null,
      { class: 'wake', stroke: '#dfeaec', 'stroke-width': 1.1, fill: 'none', opacity: .12, 'stroke-linecap': 'round' }));

    /* ———— 1. 舰体：连续舷弧 + 前倾艏柱 + 圆转艉。
       艏：甲板边 450,84.8（全船最前点）→ 柱脚斜落回 444,118.2（前倾 6 个单位 ≈ 2.5°）。
       艏柱竖直或倒倾都读成"一块切糕"（见坑 7）。 */
    g.appendChild(P(line(SHEER)
      + ' L449.6 91 Q448.4 100 446.4 106.4 Q444.8 112 444 118.2'
      + cont(BOT.slice(1))
      + ' L10.4 118.2 Q11.4 115.4 9.4 111.4 Q7 106.6 6.4 102 Q6 99.6 6 98.6 Z', HULL));

    /* ———— 2. 舷墙 3.0：甲板是比舰体亮一档的一层，不是一条亮带 */
    g.appendChild(P(band(SHEER, BW), DECK));
    g.appendChild(P(line(SHEER), null,
      { stroke: WARM, 'stroke-width': 1.05, fill: 'none', opacity: .3, 'stroke-linecap': 'round' }));
    g.appendChild(P(offsetSmooth(SHEER, BW), null,
      { stroke: '#02060a', 'stroke-width': 1.05, fill: 'none', opacity: .5 }));

    /* ———— 3. 舰体结构：三道横缝（跟舷弧）+ 十四道对接缝 + 一排舷窗 + 舱门 + 排水口。
       全压在 1 个单位以下或低透明度：2.6× 看得见"钢板是一块块拼的"，1× 下不脏剪影。 */
    [5.6, 11.8, 18.0].forEach(function (d) {
      g.appendChild(P(offsetSmooth(SHEER, d), null,
        { stroke: DET, 'stroke-width': .55, fill: 'none', opacity: .22 }));
    });
    [30, 62, 94, 126, 158, 190, 222, 254, 286, 318, 350, 382, 414, 440].forEach(function (x) {
      g.appendChild(L(x, deckAt(x) + 1.6, x, 117, .5, LIT, .1));
    });
    for (var px = 26; px <= 434; px += 9.6) {
      var py = deckAt(px) + 5.4;
      g.appendChild(E('circle', { cx: +px.toFixed(1), cy: +py.toFixed(2), r: .92, fill: GLASS, opacity: .13 }));
      g.appendChild(E('circle', { cx: +px.toFixed(1), cy: +py.toFixed(2), r: 1.35, fill: 'none',
        stroke: '#02070b', 'stroke-width': .38, opacity: .12 }));
    }
    [58, 120, 182, 244, 306, 368, 412].forEach(function (x) {
      var y = deckAt(x) + 10.4;
      g.appendChild(E('rect', { x: x, y: y, width: 3.2, height: 2.5, fill: DET, opacity: .45 }));
      g.appendChild(E('rect', { x: x + .5, y: y + .5, width: 2.2, height: 1.5, fill: '#02070b', opacity: .4 }));
    });
    /* 排水口：舷墙下沿一小段"S"形弯管——实船侧面最密的一种小结构（reference 上十几处） */
    [70, 105, 140, 175, 210, 245, 280, 315, 350, 385].forEach(function (x) {
      var y = deckAt(x) + 2.4;
      g.appendChild(P('M' + x + ' ' + y.toFixed(2) + ' l0 2.8 q0 1.6 1.7 1.6', null,
        { stroke: MET, 'stroke-width': .55, fill: 'none', opacity: .3 }));
    });
    /* 吃水线：水线以下压暗一档（boot-topping）。**多边形，不是 rect**（坑 4） */
    g.appendChild(P(line(BOT) + ' Z', '#02060a', { opacity: .5 }));
    g.appendChild(P('M10.4 118.2 L444 118.2', null,
      { stroke: '#02060a', 'stroke-width': 1.3, fill: 'none', opacity: .55 }));
    g.appendChild(P('M10.8 119.2 L443 119.2', null,
      { stroke: '#cfe0e4', 'stroke-width': 1.1, fill: 'none', opacity: .1 }));
    g.appendChild(P('M449.4 92 Q448.4 98 446.8 103.4', null,                         // 艏柱折角线
      { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .12 }));

    /* ================= 艉部：航空甲板（弹射器 / 两架 Ro.43 / 艉吊车） =================
       利托里奥的飞机在**艉**：一条弹射器贴着艉甲板、两架 Ro.43 停在滑车上、艉端一座吊车。
       这一段是"主力舰"和"货轮"在剪影上最不一样的地方之一。 */

    /* 弹射器：两条轨 + 五道横枕，末端上翘 1.2（翘头是关键，直轨读成"一根栏杆"） */
    g.appendChild(P('M26 100.2 L92 99.8 L94 101 L26 101.4 Z', DET, { opacity: .8 }));
    g.appendChild(L(26.6, 99.4, 93, 99, .5, WARM, .16));
    [34, 48, 62, 76, 88].forEach(function (x) {
      g.appendChild(L(x, 99.8, x + 1.6, 101.2, .5, MET, .2));
    });

    /* Ro.43 水上侦察机（24 × 10）：伞翼在机身**上方**留一道天、双浮筒在机身**下方**
       再留一道天——两处空隙是这个尺寸下"飞机"和"一块铁"的全部差别 */
    function seaplane(cx, baseY) {
      var gs = E('g');
      gs.appendChild(P('M' + (cx - 11) + ' ' + (baseY - 6.6) + ' q2.6 -2 5.6 -2.1 l5 .1'
        + ' q2.4 .2 4.4 1.9 q-2 2 -4.6 2.1 l-5 .1 q-3 -.1 -5.4 -2.1 Z', '#16242e'));
      gs.appendChild(P('M' + (cx - 11) + ' ' + (baseY - 6.6) + ' q2.6 -2 5.6 -2.1', null,
        { stroke: WARM, 'stroke-width': .55, fill: 'none', opacity: .32 }));
      gs.appendChild(P('M' + (cx - 8.6) + ' ' + (baseY - 9.4) + ' L' + (cx + 8.2) + ' ' + (baseY - 9.8)
        + ' L' + (cx + 8.4) + ' ' + (baseY - 8.4) + ' L' + (cx - 8.8) + ' ' + (baseY - 8) + ' Z', DET)); // 伞翼
      gs.appendChild(L(cx - 7.4, baseY - 8.2, cx - 6.6, baseY - 7.4, .45, MET, .5));                     // 支柱
      gs.appendChild(L(cx + 3.4, baseY - 8.2, cx + 4.2, baseY - 7.4, .45, MET, .5));
      gs.appendChild(P('M' + (cx + 3.4) + ' ' + (baseY - 6.8) + ' l4.6 .2 l.4 -3.4 l-1.8 .2 l-.4 2.6 Z', DET)); // 垂尾
      gs.appendChild(P('M' + (cx + 4.6) + ' ' + (baseY - 8.4) + ' l3.4 .2 l0 .9 l-3.4 -.1 Z', LIT, { opacity: .5 }));
      gs.appendChild(P('M' + (cx - 6.8) + ' ' + (baseY - 1) + ' q.3 -1.5 2.5 -1.6 l4.2 .1 q1.1 .1 1.3 1.5'
        + ' q-1 1.2 -3.1 1.2 l-3.2 -.1 q-1.5 -.2 -1.7 -1.1 Z', '#1c2d37'));                              // 左浮筒
      gs.appendChild(P('M' + (cx + 1.6) + ' ' + (baseY - 1) + ' q.3 -1.4 2.3 -1.5 l3.6 .1 q1 .1 1.2 1.4'
        + ' q-.9 1.1 -2.9 1.1 l-2.9 -.1 q-1.3 -.2 -1.3 -1 Z', '#1c2d37', { opacity: .82 }));             // 右浮筒
      gs.appendChild(L(cx - 4.6, baseY - 6.4, cx - 4.2, baseY - 1.6, .4, MET, .35));
      gs.appendChild(L(cx + 3.2, baseY - 6.4, cx + 3.4, baseY - 1.4, .4, MET, .35));
      return gs;
    }
    g.appendChild(seaplane(44, deckAt(44) - .8));
    g.appendChild(seaplane(76, deckAt(76) - .8));

    /* 艉吊车：立柱 + 格构臂（臂头 78）+ 吊钩。臂不能细长——细长就成钓鱼竿了 */
    g.appendChild(L(12.6, 100, 12.6, 84, 1.8, HOUSE));
    g.appendChild(P('M12.6 86.2 L45 77', null, { stroke: HOUSE, 'stroke-width': 2.2, fill: 'none' }));
    [20, 28, 36].forEach(function (x) {
      var t = (x - 12.6) / (45 - 12.6);
      g.appendChild(L(x, 86.2 + (77 - 86.2) * t + 1.1, x + 4.4, 86.2 + (77 - 86.2) * (t + .13) - 1.1,
        .45, HOUSE, .9));
    });
    g.appendChild(L(45, 77, 45, 87.6, .55, MET, .7));
    g.appendChild(E('circle', { cx: 45, cy: 88, r: .9, fill: 'none', stroke: MET, 'stroke-width': .5, opacity: .55 }));
    g.appendChild(L(12.6, 84, 12.6, 81.2, .6, MET, .45));

    /* 艉甲板零散：绞盘两只、系缆桩两对 */
    [[24, 99.4], [34, 99.2]].forEach(function (c) {
      g.appendChild(E('rect', { x: c[0] - 1.4, y: c[1] - .8, width: 2.8, height: 3.2, fill: DET, opacity: .8 }));
      g.appendChild(E('ellipse', { cx: c[0], cy: c[1] - .9, rx: 1.6, ry: .64, fill: MET, opacity: .38 }));
    });
    [[9.4, 99.6], [17.4, 99.4]].forEach(function (b) {
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 1.8, height: 2, fill: DET, opacity: .65 }));
    });

    /* ———— 主炮塔（三联）：盾 + 座圈 + 三根锥形炮管 + 炮门阴影。
       w 30 / h 8.2 / 炮管 34.5 / 半宽 .78 / 间距 2.6 / 炮轴 baseY-5.4。
       间距 2.6 = 两根之间留 1 个单位（3.4× 下看得出三根、1× 下并成一根粗管）；
       间距压到 2.2 以下三根会粘死，抬到 3.2 就要把炮轴顶穿盾顶（**坑 1**） */
    function mainTurret(cx, baseY, dir) {
      var gt = E('g'), w = 30, h = 8.2;
      var face = cx + dir * w / 2, back = cx - dir * w / 2, roof = baseY - h;
      var axis = baseY - 5.4;
      gt.appendChild(E('rect', { x: Math.min(face, back) - 1.4, y: baseY - 1, width: w + 2.8,
        height: 2.4, rx: 1, fill: DET, opacity: .35 }));
      gt.appendChild(P('M' + back + ' ' + baseY + ' L' + (back + dir * 2.6) + ' ' + roof
        + ' L' + (face + dir * 3.4) + ' ' + (roof - .3) + ' L' + face + ' ' + baseY + ' Z', TUR));
      gt.appendChild(P('M' + face + ' ' + baseY + ' L' + (face + dir * 3.4) + ' ' + (roof - .3)
        + ' L' + (face - dir * 2.6) + ' ' + (roof + .9) + ' L' + (face - dir * 3) + ' ' + baseY + ' Z',
        LIT, { opacity: .2 }));
      gt.appendChild(P('M' + face + ' ' + baseY + ' L' + (face + dir * 3.4) + ' ' + (roof - .3), null,
        { stroke: WARM, 'stroke-width': 1.05, fill: 'none', opacity: .42 }));
      gt.appendChild(L(back + dir * 1.4, roof - .2, face + dir * 1.2, roof - .5, .85, WARM, .3));
      gt.appendChild(L(face - dir * 2.6, axis - 3.4, face - dir * .4, axis - 3.4, .5, '#02070b', .3));  // 炮门
      gt.appendChild(L(face - dir * 2.6, axis + 3.4, face - dir * .4, axis + 3.4, .5, '#02070b', .3));
      gt.appendChild(E('rect', { x: back + dir * 1.2, y: roof - 2.5, width: 4.4, height: 2.3,
        rx: .5, fill: DET, opacity: .9 }));                                        // 顶盖测距仪
      gt.appendChild(L(back + dir * 1.4, roof - 2.5, back + dir * 5.4, roof - 2.6, .5, WARM, .2));
      [0, 1, 2].forEach(function (i) {
        var dy = (i - 1) * 2.6;
        gt.appendChild(barrel(face + dir * .6, axis + dy, face + dir * 31.5, axis + dy,
          .95 - Math.abs(i - 1) * .05, .5, i === 1 ? '#33454f' : '#22333e', i === 1 ? .28 : .16));
      });
      gt.appendChild(L(face + dir * 2.6, axis + 1.2, face + dir * 29, axis + 1.2, .4, '#02070b', .32));
      return gt;
    }

    /* ———— 三联 152：盾 21×6.2、炮管 16、半宽 .56、间距 1.7 */
    function secTurret(cx, baseY, dir) {
      var gt = E('g'), w = 21, h = 6.2;
      var face = cx + dir * w / 2, back = cx - dir * w / 2, roof = baseY - h;
      var axis = baseY - 4.1;
      gt.appendChild(P('M' + back + ' ' + baseY + ' L' + (back + dir * 1.8) + ' ' + roof
        + ' L' + (face + dir * 2.4) + ' ' + (roof - .25) + ' L' + face + ' ' + baseY + ' Z', '#1e2d39'));
      gt.appendChild(P('M' + face + ' ' + baseY + ' L' + (face + dir * 2.4) + ' ' + (roof - .25), null,
        { stroke: WARM, 'stroke-width': .85, fill: 'none', opacity: .38 }));
      gt.appendChild(L(back + dir * 1, roof - .2, face + dir * 1, roof - .4, .65, WARM, .26));
      [0, 1, 2].forEach(function (i) {
        var dy = (i - 1) * 1.7;
        gt.appendChild(barrel(face + dir * .4, axis + dy, face + dir * 14.5, axis + dy,
          .62 - Math.abs(i - 1) * .04, .34, i === 1 ? '#2c3f4b' : '#1e2d39', i === 1 ? .24 : .14));
      });
      return gt;
    }

    /* ———— Y 炮（三联，朝艉）：炮管压过艉部弹射器上方的两架水侦 */
    var yY = deckAt(106);
    g.appendChild(mainTurret(106, yY, -1));

    /* ———— 后部 152（朝艉）：实船四座 152，舷内这一座在"三号炮塔前部、指向后方" */
    var yS2 = deckAt(150);
    g.appendChild(P('M142.6 ' + yS2.toFixed(2) + ' L143.6 ' + (yS2 - 4.4).toFixed(2)
      + ' L157.4 ' + (yS2 - 4.6).toFixed(2) + ' L158.4 ' + yS2.toFixed(2) + ' Z', '#0d1a22'));
    g.appendChild(L(143.6, yS2 - 4.4, 157.4, yS2 - 4.6, .75, WARM, .24));
    g.appendChild(secTurret(150, yS2 - 4.5, -1));

    /* ———— 主桅（后桅）：一根杆 + 两道横担 + 挂旗。桅顶 34——比前桅矮一截，
       两根桅一高一矮是 1× 下"这船有两根桅"的全部信息 */
    g.appendChild(P('M172.6 34 L173 96.6 L174.4 96.6 L174.8 34 Z', HOUSE));
    g.appendChild(L(165.4, 48.2, 182, 47.8, 1.5, DET, .85));
    g.appendChild(L(167.6, 42.4, 180, 42.1, 1.1, DET, .7));
    g.appendChild(L(172.6, 34, 167.6, 44, .4, LIT, .16));
    g.appendChild(E('circle', { cx: 173.7, cy: 33.8, r: .8, fill: WARM, opacity: .4 }));
    /* 旗：不画三色，只给一块**亮**面 + 暖边（暗面在 1× 下等于没有旗） */
    g.appendChild(P('M174.6 36 Q181 37.4 183.6 36.8 Q182.6 39.6 183 42 Q178 40.8 174.6 39.8 Z', '#6a5a45', { opacity: .68 }));
    g.appendChild(P('M174.6 36 Q181 37.4 183.6 36.8', null,
      { stroke: WARM, 'stroke-width': .5, fill: 'none', opacity: .4 }));

    /* ================= 舯部：锅炉舱围壁 → 两座圆形烟囱 → 艇与探照灯 ================= */
    /* 围壁 168..242，顶 92.6：两座烟囱都从这一段里长出来（旧稿烟囱直接戳在空甲板上） */
    g.appendChild(P('M168 ' + deckAt(168).toFixed(2) + ' L168 92.6 L242 92.6 L242 '
      + deckAt(242).toFixed(2) + ' Z', HOUSE));
    g.appendChild(L(168, 92.6, 242, 92.6, .9, WARM, .22));
    g.appendChild(L(168, 95.6, 242, 95.4, .5, '#02070b', .3));
    [171, 177, 183, 189, 195, 201, 207, 213, 219, 225, 231, 237].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 93.4, width: 3.2, height: 1.4, fill: MET, opacity: .1 }));
    });

    /* 圆烟囱（**坑 2**）：筒身强收（底半 6.6 → 顶半 5.0）+ 黑帽檐 + 顶上**一个椭圆口**。
       12 宽 / 31 高（实船 7 m × 15.6 m）；前高后低 2。圆的全部信息在那个椭圆口上。 */
    function funnel(cx, w, ytop, ybase, rake) {
      var gf = E('g'), x0 = cx - w / 2, x1 = cx + w / 2, d = rake == null ? 1.2 : rake;
      var tb = 5.8, tt = 5.8;            // 顶半宽（收 0.7，收太多就成"桶"）
      gf.appendChild(P('M' + x0 + ' ' + ybase + ' L' + (cx - tb - d) + ' ' + ytop
        + ' L' + (cx + tb - d) + ' ' + ytop + ' L' + x1 + ' ' + ybase + ' Z', '#101c25'));
      gf.appendChild(P('M' + (cx + tb - d - 2.2) + ' ' + ytop + ' L' + (cx + tb - d) + ' ' + ytop
        + ' L' + x1 + ' ' + ybase + ' L' + (x1 - 1.5) + ' ' + ybase + ' Z', LIT, { opacity: .34 }));
      gf.appendChild(P('M' + (cx - tb - d) + ' ' + ytop + ' L' + (cx - tb - d + 1.5) + ' ' + ytop
        + ' L' + (x0 + 1) + ' ' + ybase + ' L' + x0 + ' ' + ybase + ' Z', '#070d12', { opacity: .5 }));
      /* 帽檐：比筒身宽 1.2，高 3.2，顶上一圈椭圆口 */
      gf.appendChild(P('M' + (cx - tb - d - .6) + ' ' + ytop + ' L' + (cx - tb - d - .3) + ' ' + (ytop - 3.2)
        + ' L' + (cx + tb - d + .3) + ' ' + (ytop - 3.2) + ' L' + (cx + tb - d + .6) + ' ' + ytop + ' Z', DET));
      gf.appendChild(E('ellipse', { cx: cx - d, cy: ytop - 3.2, rx: tb + .2, ry: 1.15, fill: '#010609', opacity: .95 }));
      gf.appendChild(P('M' + (cx - tb - d - .1) + ' ' + (ytop - 3.2) + ' A' + (tb + .1) + ' 1.15 0 0 0 '
        + (cx + tb - d + .1) + ' ' + (ytop - 3.2), null,
        { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .3 }));   // 口沿亮唇
      gf.appendChild(L(cx - d + 1.4, ytop - 4.1, cx + tb - d - .6, ytop - 4.1, .6, WARM, .22));
      gf.appendChild(L(cx - d + 2, ytop + .4, cx + tb - d - 2, ytop + .4, .55, WARM, .1));
      /* 汽管：一根从帽檐后侧挑出来的小管（实船每座烟囱都有，1× 下是一个小钩） */
      gf.appendChild(L(cx - tb - d + .2, ytop - 3.4, cx - tb - d - 2.4, ytop - 3.4, 1, DET, .8));
      gf.appendChild(L(cx - tb - d - 2.4, ytop - 3.4, cx - tb - d - 2.4, ytop - 1.2, 1, DET, .8));
      gf.appendChild(L(x0 + 1.2, ytop + .6, x0 + 4, ybase - 3, .4, WIRE, .08));
      gf.appendChild(L(x1 - .8, ytop + .6, x1 + 3.4, ybase - 3.2, .4, WIRE, .07));
      gf.appendChild(E('rect', { x: x0 + 1.4, y: ytop + 5, width: .9, height: 7, fill: MET, opacity: .12 }));
      return gf;
    }
    g.appendChild(funnel(205, 13, 61, 92.6, 1.2));
    g.appendChild(funnel(229, 13, 59, 92.6, 1.2));

    /* 两烟囱之间的探照灯平台：一块板 + 一盏灯，把 13 个单位的空档填掉 */
    g.appendChild(E('rect', { x: 212.6, y: 66.4, width: 5.6, height: 1.2, fill: DET, opacity: .9 }));
    g.appendChild(E('circle', { cx: 215.4, cy: 65.2, r: 1.5, fill: '#101c24', opacity: .92 }));
    g.appendChild(E('circle', { cx: 214.9, cy: 65, r: .55, fill: WARM, opacity: .2 }));

    /* 舰载艇（**坑 6**）：两头上翘的艇体，吊在围壁顶上方 2 个单位，两根吊杆撑着。
       "吊着"和"搁着"是一眼的差别——贴着 92.6 放就是甲板上一只扣着的碗。 */
    g.appendChild(P('M176.4 92.6 L176.4 89.8 Q176.4 87.6 179 87.4 L191.4 87.2 Q194 87.4 194 89.6 L194 92.6 Z', '#0d1a22'));
    g.appendChild(P('M177.8 87.6 Q179.6 83.8 186 83.6 Q192.4 83.8 193.8 87.2 Q192.6 90.2 186 90.4 Q179.8 90.2 177.8 87.6 Z', '#1c2d37'));
    g.appendChild(P('M177.8 87.6 Q179.6 83.8 186 83.6 Q192.4 83.8 193.8 87.2', null,
      { stroke: WARM, 'stroke-width': .85, fill: 'none', opacity: .3 }));
    g.appendChild(P('M179 88.6 Q186 86.8 192.6 88.2', null,
      { stroke: '#02070b', 'stroke-width': .5, fill: 'none', opacity: .32 }));
    g.appendChild(E('rect', { x: 181.6, y: 84.4, width: 6.4, height: 2.6, rx: .4, fill: DET, opacity: .9 }));
    g.appendChild(L(181.8, 84.4, 187.8, 84.3, .5, WARM, .2));
    g.appendChild(L(177.8, 92.6, 177.9, 87.4, .9, HOUSE, .95));
    g.appendChild(L(193.4, 92.6, 193.2, 87.4, .9, HOUSE, .95));

    /* 37/54 双联敞棚：围壁上两只。盾 7 宽 / 3.6 高，两根细管朝外上 */
    [[173.6, 92.6], [189.2, 92.6]].forEach(function (c) {
      g.appendChild(E('rect', { x: c[0] - 3.5, y: c[1] - 3.9, width: 7, height: 3.9, rx: .8, fill: '#16242e', opacity: .95 }));
      g.appendChild(L(c[0] - 3.4, c[1] - 3.9, c[0] + 3.4, c[1] - 4, .55, WARM, .22));
      g.appendChild(L(c[0] + 1, c[1] - 3.6, c[0] + 5.6, c[1] - 6, .65, MET, .4));
      g.appendChild(L(c[0] + 1, c[1] - 2.9, c[0] + 5.8, c[1] - 5, .65, MET, .3));
    });

    /* ================= 舰桥：一整座方塔（240..288） =================
       利托里奥没有"塔式桅"，是一座**装甲箱形塔**。这一版把层数压到四段：
       基座甲板室 → 桥翼（唯一的"肩膀"）→ 塔身（79..57.6 一整块，不收）→
       两台 7.2m 测距仪（横置圆柱、端头椭圆盖）→ 顶罩。
       旧稿每层都出檐，1× 下读成"日式塔式桅的飞檐"（**坑 3**）——出檐只许出现在桥翼。 */
    var yT = deckAt(240);
    /* 基座甲板室：前脸微外倾，艉侧垂直；艉面开门、带梯子 */
    g.appendChild(P('M240 ' + yT.toFixed(2) + ' L241.4 84 L287 83.8 L288 ' + deckAt(288).toFixed(2) + ' Z', HOUSE));
    g.appendChild(P('M287 83.8 L288 ' + deckAt(288).toFixed(2) + ' L283.6 ' + deckAt(283.6).toFixed(2) + ' L283.2 84 Z',
      LIT, { opacity: .12 }));
    g.appendChild(L(241.4, 84, 287, 83.8, .9, WARM, .26));
    g.appendChild(L(240, 90.4, 288, 90.2, .5, '#02070b', .3));
    [244, 250, 256, 264, 272, 280].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 86.6, width: 2.2, height: 2.4, fill: GLASS, opacity: .12 }));
      g.appendChild(E('rect', { x: x, y: 86.6, width: 2.2, height: 2.4, fill: 'none',
        stroke: '#02070b', 'stroke-width': .4, opacity: .5 }));
    });
    g.appendChild(E('rect', { x: 243, y: 92.8, width: 2.8, height: 5, fill: DET, opacity: .7 }));
    g.appendChild(L(285.4, 92.8, 285.4, 84.6, .45, DET, .35));
    g.appendChild(L(286.8, 92.8, 286.8, 84.6, .45, DET, .35));

    /* 桥翼：塔上唯一的出檐（两端各出 4），带栏杆——塔有"肩膀"才不像烟囱。
       栏杆画在翼台**上沿**（y=77.8），画到 81 就是"悬在桥脸中间的一根线"（坑 8） */
    g.appendChild(P('M245 83.8 L246 79 L283.4 78.8 L284.8 83.7 Z', HOUSE));
    g.appendChild(P('M245 83.8 L243.8 81.2 L246 79 L246 83.8 Z', DET, { opacity: .85 }));
    g.appendChild(P('M284.8 83.7 L286.8 81 L284.6 78.8 L283.4 78.8 Z', DET, { opacity: .85 }));
    g.appendChild(L(246, 78.9, 283.4, 78.7, .8, WARM, .28));
    g.appendChild(L(243.8, 78.2, 286.8, 78, .45, WIRE, .22));
    [249, 256.4, 263.8, 271.2, 278.6].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 80.4, width: 3.4, height: 1.9, fill: GLASS, opacity: .18 }));
      g.appendChild(E('rect', { x: x, y: 80.4, width: 3.4, height: 1.9, fill: 'none',
        stroke: '#02070b', 'stroke-width': .45, opacity: .55 }));
    });

    /* 塔身：79..57.6 一整块（前脸外倾 1.4、艉侧垂直），两排舷窗 + 两侧竖向观察缝 */
    g.appendChild(P('M251 79 L251.6 57.6 L271.6 57.4 L272.2 78.8 Z', HOUSE));
    g.appendChild(P('M271.6 57.4 L272.2 78.8 L270 78.8 L269.6 57.4 Z', LIT, { opacity: .2 }));
    g.appendChild(L(251.6, 57.6, 271.6, 57.4, .8, WARM, .3));
    [63.4, 68.6, 74.2].forEach(function (y) {
      g.appendChild(L(251.8, y, 272, y - .2, .5, '#02070b', .3));
    });
    g.appendChild(E('rect', { x: 252.2, y: 62, width: 1.3, height: 8.4, fill: GLASS, opacity: .12 }));
    g.appendChild(E('rect', { x: 270.4, y: 62, width: 1.3, height: 8.4, fill: GLASS, opacity: .1 }));

    /* 塔顶段：收 1.8（不是出檐），给测距仪当座 */
    g.appendChild(P('M252.6 57.6 L252.6 54.8 L270.6 54.6 L270.6 57.4 Z', HOUSE));
    g.appendChild(L(252.6, 54.8, 270.6, 54.6, .7, WARM, .26));

    /* 第一台 7.2m 测距仪：横置圆柱 248..276（比塔身宽 4），端头椭圆盖 */
    g.appendChild(E('rect', { x: 248.6, y: 51.2, width: 26, height: 3.6, fill: '#16242e', opacity: .96 }));
    g.appendChild(E('ellipse', { cx: 248.6, cy: 53, rx: 1.05, ry: 1.8, fill: '#16242e', opacity: .96 }));
    g.appendChild(E('ellipse', { cx: 274.6, cy: 53, rx: 1.05, ry: 1.8, fill: '#16242e', opacity: .96 }));
    g.appendChild(L(249.6, 54.8, 273.8, 54.7, .55, WARM, .26));

    /* 第二台（上）测距仪：20 宽，坐 3 的小支座上；两台一宽一窄，塔顶才不是一根横杠 */
    g.appendChild(E('rect', { x: 256.4, y: 49.4, width: 11.2, height: 1.8, fill: HOUSE }));
    g.appendChild(E('rect', { x: 252, y: 46.4, width: 20, height: 3, fill: '#16242e', opacity: .96 }));
    g.appendChild(E('ellipse', { cx: 252, cy: 47.9, rx: .9, ry: 1.5, fill: '#16242e', opacity: .96 }));
    g.appendChild(E('ellipse', { cx: 272, cy: 47.9, rx: .9, ry: 1.5, fill: '#16242e', opacity: .96 }));
    g.appendChild(L(253, 49.4, 270.8, 49.3, .5, WARM, .24));

    /* 顶罩：坐在第二台测距仪上面，塔到此为止（44.2），再往上是桅 */
    g.appendChild(P('M258.4 46.4 L258.6 44.2 L265.6 44.1 L265.8 46.4 Z', HOUSE));
    g.appendChild(E('rect', { x: 257.2, y: 41.6, width: 9.8, height: 2.6, rx: .5, fill: '#0d1a22', opacity: .95 }));
    g.appendChild(L(257.4, 41.6, 266.8, 41.5, .55, WARM, .3));

    /* 前桅：三脚。**两根斜腿落在顶罩平台上、与主杆在 y=25 交会**（落到桅顶就是怪脚手架），
       桅顶 6；三道横担 + 桅盘 + 顶灯 */
    g.appendChild(P('M261.6 6 L262.4 41.8 L263.6 41.8 L264.4 6 Z', HOUSE));
    g.appendChild(P('M262 25 L262.9 25 L257.6 41.8 L256.8 41.8 Z', HOUSE, { opacity: .95 }));
    g.appendChild(P('M263.1 25 L264 25 L267 41.8 L266.2 41.8 Z', HOUSE, { opacity: .95 }));
    g.appendChild(L(262.9, 25, 257.6, 41.6, .35, LIT, .12));
    g.appendChild(L(263.1, 25, 267, 41.6, .3, '#02070b', .24));
    g.appendChild(L(255.6, 28.4, 270.6, 28, 1.2, DET, .85));
    g.appendChild(L(257.8, 34.4, 268.4, 34.1, .9, DET, .68));
    g.appendChild(E('rect', { x: 257, y: 30.4, width: 9.6, height: 1.1, fill: DET, opacity: .85 }));
    g.appendChild(E('circle', { cx: 263, cy: 5.6, r: 1.1, fill: WARM, opacity: .08 }));
    g.appendChild(E('circle', { cx: 263, cy: 5.6, r: .8, fill: WARM, opacity: .45 }));

    /* ———— B 炮（超越）：方墩 292..322，墩高 10.5，炮管压过 A 的盾顶 3.3 个单位。
       这一段高度差是"前二后一"的全部信息——B 不抬起来，舰首就是两块砖 */
    var yB = deckAt(305);
    g.appendChild(P('M292 ' + yB.toFixed(2) + ' L292.8 ' + (yB - 10.5).toFixed(2)
      + ' L321.2 ' + (yB - 10.5).toFixed(2) + ' L322 ' + yB.toFixed(2) + ' Z', '#0d1a22'));
    g.appendChild(P('M319 ' + (yB - 10.5).toFixed(2) + ' L321.2 ' + (yB - 10.5).toFixed(2)
      + ' L322 ' + yB.toFixed(2) + ' L319.4 ' + yB.toFixed(2) + ' Z', LIT, { opacity: .14 }));
    g.appendChild(L(292.8, yB - 10.5, 321.2, yB - 10.5, .8, WARM, .26));
    g.appendChild(E('rect', { x: 294.6, y: yB - 6, width: 2.2, height: 4.6, fill: DET, opacity: .45 }));
    g.appendChild(mainTurret(305, yB - 10.5, 1));

    /* ———— A 炮：艏楼平置。炮口 392，离艏柱还有 58 个单位——
       "艏楼长而空"是主力舰和巡洋舰最不一样的地方，别把炮往前推 */
    var yA = deckAt(335);
    g.appendChild(mainTurret(335, yA, 1));

    /* ———— 前部 152（朝艏）：画在 B 之后（舷内、比 B 近一层），炮口压到 B 墩脚跟 */
    var yS1 = deckAt(285);
    g.appendChild(P('M275.4 ' + yS1.toFixed(2) + ' L276.4 ' + (yS1 - 4.4).toFixed(2)
      + ' L293.6 ' + (yS1 - 4.6).toFixed(2) + ' L294.6 ' + yS1.toFixed(2) + ' Z', '#0d1a22'));
    g.appendChild(L(276.4, yS1 - 4.4, 293.6, yS1 - 4.6, .75, WARM, .24));
    g.appendChild(secTurret(285, yS1 - 4.5, 1));

    /* ================= 艏楼：防浪板 / 锚机 / 锚链 / 系缆桩 / 艏旗杆 ================= */
    g.appendChild(P('M412 ' + deckAt(412).toFixed(2) + ' L415.4 ' + (deckAt(412) - 5).toFixed(2)
      + ' L419  ' + (deckAt(412) - 1.4).toFixed(2) + ' L419 ' + deckAt(412).toFixed(2) + ' Z', DET, { opacity: .78 }));
    g.appendChild(L(412, deckAt(412), 415.4, deckAt(412) - 5, .6, WARM, .16));
    [372, 380].forEach(function (x) {
      var y = deckAt(x);
      g.appendChild(E('rect', { x: x - 1.6, y: y - 3.2, width: 3.2, height: 3.4, fill: DET, opacity: .82 }));
      g.appendChild(E('ellipse', { cx: x, cy: y - 3.4, rx: 1.8, ry: .7, fill: MET, opacity: .38 }));
      g.appendChild(E('ellipse', { cx: x, cy: y - 3.4, rx: .6, ry: .24, fill: '#02070b', opacity: .5 }));
    });
    /* 锚链：从锚链孔（438）沿甲板走到锚机——点画，别画成实线（实线读成栏杆） */
    g.appendChild(E('ellipse', { cx: 437.4, cy: deckAt(438) - 1.4, rx: 1.9, ry: 2.4, fill: '#02070b', opacity: .95 }));
    g.appendChild(E('ellipse', { cx: 437.4, cy: deckAt(438) - 1.4, rx: 1.9, ry: 2.4, fill: 'none',
      stroke: MET, 'stroke-width': .55, opacity: .22 }));
    g.appendChild(E('line', { x1: 436.4, y1: deckAt(438) - .6, x2: 382, y2: deckAt(382) - 1.6,
      stroke: MET, 'stroke-width': .9, 'stroke-dasharray': '1.1 1.3', opacity: .3 }));
    [[356], [392], [424]].forEach(function (b) {
      g.appendChild(E('rect', { x: b[0], y: deckAt(b[0]) - 2.2, width: 2.1, height: 2.2, fill: DET, opacity: .7 }));
      g.appendChild(E('rect', { x: b[0] + 3.4, y: deckAt(b[0] + 3.4) - 2.2, width: 2.1, height: 2.2,
        fill: DET, opacity: .7 }));
    });
    [[348], [404], [430]].forEach(function (v) {
      var x = v[0], y = deckAt(x);
      g.appendChild(E('rect', { x: x, y: y - 4.4, width: 1.8, height: 4.6, fill: DET, opacity: .7 }));
      g.appendChild(E('ellipse', { cx: x + .9, cy: y - 4.6, rx: 1.4, ry: .6, fill: MET, opacity: .34 }));
    });
    g.appendChild(L(449, 84.8, 449, 78.6, .8, DET, .75));                   // 艏旗杆
    g.appendChild(L(358, deckAt(358) - 3.2, 366, deckAt(366) - 3.2, .5, MET, .3));

    /* ———— 栏杆：艏楼两段、艉甲板一段、围壁前后各一段（中间被上建断开才是对的） */
    function rail(x0, x1, fixed) {
      var xs = [], n = Math.max(2, Math.round((x1 - x0) / 6.4));
      for (var i = 0; i <= n; i++) xs.push(x0 + (x1 - x0) * i / n);
      g.appendChild(P(line(xs.map(function (x) {
        return [x, +(fixed == null ? sheerAt(x) - 1.4 : fixed).toFixed(2)];
      })), null, { stroke: WIRE, 'stroke-width': .45, fill: 'none', opacity: .22 }));
      xs.forEach(function (x) {
        var y = fixed == null ? sheerAt(x) - 1.4 : fixed;
        g.appendChild(L(+x.toFixed(2), +y.toFixed(2), +x.toFixed(2), +(y + 1.4).toFixed(2), .4, WIRE, .17));
      });
    }
    rail(396, 446);
    rail(352, 382);
    rail(10, 24);
    rail(164, 168);

    /* ———— 90/50 单装（**坑 5**）：只在舯部两舷（150..246），**画在上建之后**——
       它们在舷外，比围壁近一层；旧稿排到 246..330，等于把高炮架到了 A 炮脸上。
       盾 8 宽 / 4 高，沿甲板边缘一路排开；1× 下是舰体上沿一排小鼓包。 */
    function aa90(cx, baseY) {
      var ga = E('g'), b = baseY;
      ga.appendChild(E('rect', { x: cx - 3.4, y: b - 1.2, width: 6.8, height: 1.4, fill: DET, opacity: .55 }));
      ga.appendChild(P('M' + (cx - 4) + ' ' + b + ' L' + (cx - 3.2) + ' ' + (b - 3.4)
        + ' L' + (cx + 3.2) + ' ' + (b - 3.6) + ' L' + (cx + 4) + ' ' + b + ' Z', DET, { opacity: .95 }));
      ga.appendChild(L(cx - 3.2, b - 3.4, cx + 3.2, b - 3.6, .55, WARM, .2));
      ga.appendChild(L(cx + .2, b - 3.2, cx + 5.4, b - 5.8, .85, '#31434e', .32));
      return ga;
    }
    [150, 162, 174, 186, 198, 210, 222, 234, 246].forEach(function (x) {
      g.appendChild(aa90(x, deckAt(x) - .2));
    });

    /* ———— 受光：只走真实折线——艏柱、艏甲板、艉部与艏柱前缘 */
    g.appendChild(P('M410 87 L424 86 L436 85.4 L444 85 L450 84.8', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .34 }));
    g.appendChild(P('M450.4 86 L452 88.4 L452.2 93.6', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .24 }));
    g.appendChild(P('M448.6 106 Q450 108 448 112', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .14 }));
    g.appendChild(P('M8 92 Q7 100 8.6 108', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .1 }));

    /* ———— 张索：桅顶到首尾、桅顶到烟囱——只有这几笔"船"的重量感 */
    g.appendChild(L(263, 6.6, 449.4, 84.4, .35, WIRE, .09));
    g.appendChild(L(263, 6.6, 229, 58.6, .3, WIRE, .07));
    g.appendChild(L(263, 6.6, 173.4, 34.6, .3, WIRE, .06));
    g.appendChild(L(173, 34.6, 13, 96, .3, WIRE, .05));
    g.appendChild(L(263, 12, 205, 60.6, .25, WIRE, .05));
    return g;
  }

  window.TARANTO.art.def('hw.gpu.capital', capitalGraphic);
})();
