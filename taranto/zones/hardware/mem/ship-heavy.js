/* zones/hardware/mem/ship-heavy.js —— MEM 重巡（扎拉级 Zara，1937）
   入参：无
   出参：<g>（局部系，船头朝右，吃水线 y=100，bbox −26..255 / −0.2..104.6）
   依赖：lib/kit.js（只取图元与配色）

   第二版（12-12 · 与货船 v2 / 驱逐 v2 / 轻巡 v2 / 三型飞机同一套笔法）。
   旧版（v1）是四型里最短的一件（68 行 / 34 个节点）：舰体一块等深长板、
   上建三个方块、**三砣**一样大的梯形炮塔 + 一根横线、两根等宽方柱烟囱。
   1× 下读不出"这是一条重巡"，只读出"把轻巡放大了一点"。

   这一版按实船（182.8 m / 20.6 m / 11,712 t 标准，1937 年状态）立起五件事：

   ① **四砣，不是三砣**。Zara 是 8×203/53，4 座**双联**，前后各一对超越
      （A/B 在前、X/Y 在后）。旧稿三砣是记错了——三砣反而和主力舰的
      "三座三联"混在一起。203 的炮塔比 152 大一圈：盾宽 19.6（轻巡三联 17.6）、
      炮管 18.6（轻巡 14.6）、两管间距 3.4、炮塔高 10.4——1× 下炮塔必须先读成"大"。
   ② **平甲板（flush deck），没有艏楼台阶**。轻巡在 x=94 有一道 2.4 的竖直台阶，
      Zara 没有：舷弧是一条连续的、只在前 1/3 抬起的曲线（艉 66.8 / 舯 67.5 / 艏 54.3）。
      "轻巡有台阶、重巡没有"是两型在 1× 剪影上的第一条分界线。
   ③ **厚方塔舰桥 + 圆弧司令塔前脸 + 大型测距仪**：桥宽 19（轻巡 13.6）、
      桥顶 46.4；桥前一个**圆弧形**前脸（意舰记号），桥顶一台两端出臂的测距仪。
   ④ **两烟囱更粗、更靠近、后倾**：前 120..132（顶 42.0）、后 100..111（顶 45.0），
      间距 8、各 12 / 11 宽；两根都从**同一段**围壁（94..147）里升起。
      艏烟囱比艉烟囱**高** 3.0——和轻巡"前低后高"正好相反。
   ⑤ **舯部：一条大机动艇 + 舷侧固定 533 管 + 两座 100/47 双联**。艇在烟囱**之后**、
      主桅之前（轻巡的艇在烟囱之前）；后桅是**三脚桅 + 挂旗**，桅顶 13.8（轻巡 27.6）——
      重巡是双三脚桅，这是它和轻巡"前高后低一根半"的第二条分界。

   水线口径不变：与货船、驱逐、轻巡一样"局部 y=100 是吃水线"；
   logic.js 的 CONVOY_WL、showcase.js 的 WL 与 SHIP_W.heavy=262 都吃这一条。
   bbox 收到 −26..255：编队最紧一档后一艘艏部落在 −34 左右，尾迹不能再拖。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;

  /* 舷弧表 = 舷墙外沿（剪影顶边）。船体路径、舷墙带、甲板高度、栏杆、台阶
     全由它推。与轻巡的关键差别：**没有竖直台阶**，从艉到 x≈140 几乎水平，
     最后 110 个单位才抬 13.2。 */
  var SHEER = [[6, 66.8], [24, 67.0], [52, 67.3], [82, 67.5], [112, 67.4], [140, 67.1],
    [166, 66.4], [190, 65.2], [208, 63.8], [222, 62.0], [234, 59.6], [242, 57.2],
    [248, 55.0], [250, 54.3]];
  var BW = 3.2;                      // 舷墙厚 = 甲板在舷弧下面多少

  function line(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
  }
  /* 舷墙带：上沿沿舷弧、下沿整条下移 d，合成**一个**闭合多边形 */
  function band(pts, d) {
    var f = line(pts);
    var b = pts.slice().reverse().map(function (p) { return 'L' + p[0] + ' ' + (p[1] + d).toFixed(2); }).join(' ');
    return f + ' ' + b + ' Z';
  }
  function offsetSmooth(pts, d) {
    return pts.map(function (p, i) {
      return (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + d).toFixed(2);
    }).join(' ');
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

  /* 炮管画成锥形（根粗梢细）：等宽线在 1× 下只是一根亮条。
     203/53 比轻巡的 152/55 长 4.6：根半宽 2.55（舰长的 1%）、长 19.2，
     炮管一长，"四砣"的重量才压得住 250 的舰长。 */
  function barrel(x1, y1, x2, y2, h1, h2, fill, op) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var s = ny < 0 ? 1 : -1;
    var g = E('g');
    g.appendChild(P('M' + (x1 + nx * h1).toFixed(2) + ' ' + (y1 + ny * h1).toFixed(2)
      + ' L' + (x2 + nx * h2).toFixed(2) + ' ' + (y2 + ny * h2).toFixed(2)
      + ' L' + (x2 - nx * h2).toFixed(2) + ' ' + (y2 - ny * h2).toFixed(2)
      + ' L' + (x1 - nx * h1).toFixed(2) + ' ' + (y1 - ny * h1).toFixed(2) + ' Z', fill));
    g.appendChild(P('M' + (x1 + nx * s * h1 * .78).toFixed(2) + ' ' + (y1 + ny * s * h1 * .78).toFixed(2)
      + ' L' + (x2 + nx * s * h2 * .78).toFixed(2) + ' ' + (y2 + ny * s * h2 * .78).toFixed(2), null,
      { stroke: WARM, 'stroke-width': .6, fill: 'none', opacity: op === undefined ? .28 : op }));
    return g;
  }

  function heavyCruiserGraphic() {
    const g = E('g');
    const HULL = '#050b10', DECK = '#0c1720', HOUSE = '#101f28', LIT = '#1a2b36',
      DET = '#22333e', MET = '#2f4049', WIRE = '#9fb0b8', TUR = '#1e2d39';

    /* 主炮塔（双联 203）：梯形盾（前脸外倾）+ 前斜面受光 + 顶棱暖光 +
       n 根锥形炮管 + 座圈。w 19.8 是四型里最宽的炮塔；
       盾顶一台小测距仪/舱盖，两管间距 2.7——1× 下读成"一大块"，不是"一根横线"。 */
    function turret(cx, w, deckY, h, n, dir, rise) {
      var face = cx + dir * w / 2, back = cx - dir * w / 2;
      var baseY = deckY - (rise || 0);
      var gt = E('g');
      gt.appendChild(E('rect', { x: Math.min(back, face) - 1.8, y: deckY - 1.1, width: w + 3.6,
        height: 2.6, rx: 1, fill: DET, opacity: .38 }));                            // 座圈
      if (rise) {
        gt.appendChild(P('M' + (back - .8).toFixed(2) + ' ' + (deckY + 1.4).toFixed(2)
          + ' L' + (back + .6).toFixed(2) + ' ' + baseY.toFixed(2)
          + ' L' + (face - .6).toFixed(2) + ' ' + baseY.toFixed(2)
          + ' L' + (face + .8).toFixed(2) + ' ' + (deckY + 1.4).toFixed(2) + ' Z', '#0c1922'));
        gt.appendChild(L(back + .6, baseY, face - .6, baseY, .6, '#02070b', .4));
      }
      var roofF = baseY - h + .5, roofB = baseY - h - .3;
      gt.appendChild(P('M' + face.toFixed(2) + ' ' + baseY.toFixed(2)
        + ' L' + (face - dir * 3.4).toFixed(2) + ' ' + roofF.toFixed(2)
        + ' L' + (back + dir * 2.9).toFixed(2) + ' ' + roofB.toFixed(2)
        + ' L' + (back + dir * 1.1).toFixed(2) + ' ' + (baseY - h + 1.7).toFixed(2)
        + ' L' + back.toFixed(2) + ' ' + baseY.toFixed(2) + ' Z', TUR));
      gt.appendChild(P('M' + face.toFixed(2) + ' ' + baseY.toFixed(2)
        + ' L' + (face - dir * 3.4).toFixed(2) + ' ' + roofF.toFixed(2)
        + ' L' + (face - dir * 7.2).toFixed(2) + ' ' + (roofF + .3).toFixed(2)
        + ' L' + (face - dir * 3.8).toFixed(2) + ' ' + baseY.toFixed(2) + ' Z', LIT, { opacity: .24 })); // 前斜面受光
      gt.appendChild(P('M' + (face - dir * 3.4).toFixed(2) + ' ' + roofF.toFixed(2)
        + ' L' + (back + dir * 2.9).toFixed(2) + ' ' + roofB.toFixed(2), null,
        { stroke: WARM, 'stroke-width': 1.25, fill: 'none', opacity: .5 }));       // 顶棱暖光
      gt.appendChild(L(back + dir * 1, baseY - h + 1.5, back, baseY, .5, '#02070b', .4)); // 肩部背光
      gt.appendChild(L(Math.min(back, face) + 1.8, baseY - h * .40, Math.max(back, face) - 2,
        baseY - h * .44, .55, '#02070b', .36));                                     // 侧壁折线
      gt.appendChild(E('rect', { x: cx - 2.2, y: roofF - 1.7, width: 3.6, height: 1.7,
        rx: .5, fill: DET, opacity: .9 }));                                        // 顶盖舱口/测距仪
      /* 炮根防盾：一块外倾的窄面板，两管从它中间出来——没有这块，炮管像插在盾上 */
      gt.appendChild(P('M' + (face - dir * .2).toFixed(2) + ' ' + (baseY - 1.8).toFixed(2)
        + ' L' + (face - dir * 1.5).toFixed(2) + ' ' + (baseY - h * .82).toFixed(2)
        + ' L' + (face - dir * 2.2).toFixed(2) + ' ' + (baseY - h * .82).toFixed(2)
        + ' L' + (face - dir * .9).toFixed(2) + ' ' + (baseY - 1.8).toFixed(2) + ' Z',
        '#2a3c48', { opacity: .8 }));
      var len = 18.6;
      for (var i = 0; i < n; i++) {
        var dy = (i - (n - 1) / 2) * 3.4;
        gt.appendChild(barrel(face + dir * .5, baseY - h * .40 + dy,
          face + dir * len, baseY - h * .40 - 4.6 + dy,
          2.35 - Math.abs(i - (n - 1) / 2) * .12, .98,
          i === 0 ? '#3a4e5a' : '#243542', i === 0 ? .42 : .26));
      }
      gt.appendChild(L(face + dir * 2.2, baseY - h * .40 + 2.6, face + dir * (len - 3),
        baseY - h * .40 - 2.1, .75, '#02070b', .42));                             // 炮管下的暗缝
      return gt;
    }

    /* 超越炮座的方墩（B / Y）：比轻巡的高 3，因为 203 的炮塔本身矮、炮座必须抬够，
       炮管才压得过下面那座的盾顶。方墩上开一扇门、两个舷窗、一道梯子——
       1× 下这块是"一段甲板室"，2.6× 下才看出是炮座。 */
    function barbette(x0, x1, deckY, topY) {
      var gb = E('g');
      gb.appendChild(P('M' + x0 + ' ' + deckY.toFixed(2) + ' L' + (x0 + .9) + ' ' + topY.toFixed(2)
        + ' L' + (x1 - .9) + ' ' + topY.toFixed(2) + ' L' + x1 + ' ' + deckY.toFixed(2) + ' Z', '#0d1a22'));
      gb.appendChild(P('M' + (x1 - 3.4) + ' ' + topY.toFixed(2) + ' L' + (x1 - .9) + ' ' + topY.toFixed(2)
        + ' L' + x1 + ' ' + deckY.toFixed(2) + ' L' + (x1 - 2.4) + ' ' + deckY.toFixed(2) + ' Z',
        LIT, { opacity: .16 }));
      gb.appendChild(L(x0 + .9, topY, x1 - .9, topY, .9, WARM, .3));
      gb.appendChild(E('rect', { x: x0 + 2.2, y: deckY - 5.8, width: 2.6, height: 4.4,
        fill: DET, opacity: .55 }));                                              // 门
      [x0 + 6.4, x1 - 5.2].forEach(function (cx) {
        gb.appendChild(E('circle', { cx: cx, cy: deckY - 4.4, r: .72, fill: GLASS, opacity: .13 }));
        gb.appendChild(E('circle', { cx: cx, cy: deckY - 4.4, r: 1.1, fill: 'none',
          stroke: '#02070b', 'stroke-width': .4, opacity: .14 }));
      });
      gb.appendChild(L(x1 - 2.4, deckY - 1.6, x1 - 2.4, topY + 1.6, .7, MET, .22)); // 梯子
      return gb;
    }

    /* 烟囱：上窄下宽、后倾 1.6、黑帽檐 + 汽管 + 支索 + 排水管 + 梯子。
       宽 12 / 11，比轻巡粗一档；帽檐收到 2.2（再厚 1× 下就是"漏斗上扣了一块黑板"）。 */
    function funnel(x0, x1, ytop, ybase, rake) {
      var d = rake == null ? 1.6 : rake, ft = E('g');
      ft.appendChild(P('M' + x0 + ' ' + ybase + ' L' + (x0 - d + 1.4) + ' ' + ytop
        + ' L' + (x1 - d - 1.4) + ' ' + ytop + ' L' + x1 + ' ' + ybase + ' Z', '#101c25'));
      ft.appendChild(P('M' + (x1 - d - 2.6) + ' ' + ytop + ' L' + (x1 - d - 1.4) + ' ' + ytop
        + ' L' + x1 + ' ' + ybase + ' L' + (x1 - 1.5) + ' ' + ybase + ' Z', LIT, { opacity: .38 }));
      ft.appendChild(P('M' + (x0 - d + 1.4) + ' ' + ytop + ' L' + (x0 - d + 2.6) + ' ' + ytop
        + ' L' + (x0 + 1.2) + ' ' + ybase + ' L' + x0 + ' ' + ybase + ' Z', '#070d12', { opacity: .55 }));
      ft.appendChild(P('M' + (x0 - d + .7) + ' ' + (ytop - 2.2) + ' L' + (x1 - d - .7) + ' ' + (ytop - 2.2)
        + ' L' + (x1 - d - 1) + ' ' + ytop + ' L' + (x0 - d + 1) + ' ' + ytop + ' Z', DET));
      ft.appendChild(P('M' + (x0 - d + .9) + ' ' + (ytop - 1.2) + ' L' + (x1 - d - .9) + ' ' + (ytop - 1.2)
        + ' L' + (x1 - d - 1.05) + ' ' + (ytop - .3) + ' L' + (x0 - d + 1.05) + ' ' + (ytop - .3) + ' Z',
        '#01060a', { opacity: .88 }));
      ft.appendChild(L(x0 - d + 2.2, ytop + .3, x1 - d - 2.2, ytop + .3, .85, WARM, .22));
      /* 汽管只出 3.4：原先出 6.4 加一根横的，2× 下读成一个"T"字招牌 */
      ft.appendChild(L((x0 + x1) / 2 - .6, ytop - 2.2, (x0 + x1) / 2 - .6, ytop - 3.4, 1.05, DET, .72)); // 汽管
      ft.appendChild(L((x0 + x1) / 2 - .6, ytop - 3.4, (x0 + x1) / 2 + 1.6, ytop - 3.8, .9, DET, .6));
      ft.appendChild(L(x0 - d + 2, ytop + .6, x0 + 3.6, ybase - 3, .4, WIRE, .1));  // 支索
      ft.appendChild(L(x1 - d - 2, ytop + .6, x1 + 3.2, ybase - 3.2, .4, WIRE, .09));
      ft.appendChild(L(x1 - 3.8, ytop + 3.6, x1 - 4.8, ybase - 1, .5, '#02070b', .28)); // 排水管
      ft.appendChild(E('rect', { x: x0 - d + 1.4, y: ytop + 4.2, width: 1, height: 8,
        fill: MET, opacity: .15 }));                                               // 梯子
      return ft;
    }

    /* 100/47 双联：一座盾 + 两根短管。舷侧视角下两舷各四座并成前后两座，
       画八座反而成了"舯部一排小盒子"。 */
    function twin100(cx, baseY, dir) {
      var gm = E('g');
      gm.appendChild(E('ellipse', { cx: cx, cy: baseY + .2, rx: 5.2, ry: 1.2, fill: LIT, opacity: .26 }));
      gm.appendChild(P('M' + (cx - 4.6) + ' ' + baseY + ' L' + (cx - 3.6) + ' ' + (baseY - 4.6)
        + ' L' + (cx + 3.6) + ' ' + (baseY - 4.8) + ' L' + (cx + 4.6) + ' ' + baseY + ' Z', DET, { opacity: .95 }));
      gm.appendChild(L(cx - 3.6, baseY - 4.6, cx + 3.6, baseY - 4.8, .6, WARM, .2));
      gm.appendChild(barrel(cx + dir * 3, baseY - 3.1, cx + dir * 11.8, baseY - 7.2, .85, .52, '#33454f', .26));
      gm.appendChild(barrel(cx + dir * 2.8, baseY - 1.8, cx + dir * 11.4, baseY - 5.9, .74, .46, '#253643', .18));
      return gm;
    }

    /* 37/54 双联：更小、更靠外，只在艏楼与艉甲板上各点一座。 */
    function twin37(cx, baseY, dir) {
      var gm = E('g');
      gm.appendChild(E('ellipse', { cx: cx, cy: baseY + .1, rx: 2.6, ry: .7, fill: LIT, opacity: .24 }));
      gm.appendChild(P('M' + (cx - 2.2) + ' ' + baseY + ' L' + (cx - 1.6) + ' ' + (baseY - 2.6)
        + ' L' + (cx + 1.6) + ' ' + (baseY - 2.7) + ' L' + (cx + 2.2) + ' ' + baseY + ' Z', DET, { opacity: .9 }));
      gm.appendChild(barrel(cx + dir * 1.4, baseY - 1.7, cx + dir * 6.4, baseY - 3.7, .55, .34, '#31434e', .2));
      gm.appendChild(barrel(cx + dir * 1.2, baseY - .9, cx + dir * 6, baseY - 2.9, .48, .3, '#26363f', .14));
      return gm;
    }

    /* 栏杆：沿舷弧内 1.5，一根扶手 + 竖柱；不画成一条贯通线——中间被上建断开才是对的。 */
    function rail(x0, x1, fixed) {
      var xs = [], n = Math.max(2, Math.round((x1 - x0) / 6.4));
      for (var i = 0; i <= n; i++) xs.push(x0 + (x1 - x0) * i / n);
      g.appendChild(P(line(xs.map(function (x) {
        return [x, +(fixed == null ? sheerAt(x) - 1.5 : fixed).toFixed(2)];
      })), null, { stroke: WIRE, 'stroke-width': .5, fill: 'none', opacity: .25 }));
      xs.forEach(function (x) {
        var y = fixed == null ? sheerAt(x) - 1.5 : fixed;
        g.appendChild(L(+x.toFixed(2), +y.toFixed(2), +x.toFixed(2), +(y + 1.5).toFixed(2), .45, WIRE, .19));
      });
    }

    /* ———— 0. 尾迹：艉部两道散波 + 艏柱一点碎浪。重巡排水深，尾迹比轻巡宽一点，
       但不出 −26（编队最紧一档后一艘艏部落在 −34 左右） */
    g.appendChild(P('M8 100.4 q-24 2.8 -34 1.2', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 2.4, fill: 'none', opacity: .3, 'stroke-linecap': 'round' }));
    g.appendChild(P('M11 102.8 q-17 2 -25 .6', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 1.4, fill: 'none', opacity: .18, 'stroke-linecap': 'round' }));
    g.appendChild(P('M246 94.6 q6.8 3 9.6 .6', null,
      { class: 'wake', stroke: '#dfeaec', 'stroke-width': 1.6, fill: 'none', opacity: .2, 'stroke-linecap': 'round' }));

    /* ———— 1. 舰体：连续的舷弧（中途没有台阶）+ 前倾艏柱（带折角线）+ 内倾圆艉。
       艏柱：甲板缘 250 是全船最前的一点，往下略收再圆进艏踵；艉部是圆转的巡洋舰尾。 */
    g.appendChild(P(line(SHEER)
      + ' L251.4 56.6 L252 62 L251.8 68.6 Q251.2 76 248.6 82.8 Q245.2 89.8 239.4 94.8'
      + ' L231 98.8 L218 101.4 L200 103.2 L170 104.2 L130 104.6 L90 104.4'
      + ' L52 103.8 L26 102.8 L13 100.6 Q5.4 97.8 3.8 92.2 Q2.6 86.2 4.2 80.2'
      + ' Q5.2 73.6 6 66.8 Z', HULL));

    /* ———— 2. 舷墙 3.2：甲板是比舰体亮**一档**的一层，不是一条亮带 */
    g.appendChild(P(band(SHEER, BW), DECK));
    g.appendChild(P(line(SHEER), null,
      { stroke: WARM, 'stroke-width': 1.1, fill: 'none', opacity: .3, 'stroke-linecap': 'round' }));
    g.appendChild(P(offsetSmooth(SHEER, BW), null,
      { stroke: '#02060a', 'stroke-width': 1.05, fill: 'none', opacity: .55 }));

    /* ———— 3. 舰体结构：三道横缝（跟舷弧）+ 九道对接缝 + **两排**舷窗 + 吃水标 + 排水口。
       Zara 的舷窗比轻巡更密（长 12 m），上下两排一直排到艏楼。 */
    var STRAKE = [[8, 67.4], [30, 67.6], [60, 67.8], [90, 68.0], [118, 67.9], [146, 67.6],
      [172, 66.9], [196, 65.7], [214, 64.2], [228, 62.2], [240, 59.4], [247, 56.4]];
    [5.4, 11.8, 18.2].forEach(function (d) {
      g.appendChild(P(offsetSmooth(STRAKE, d), null,
        { stroke: DET, 'stroke-width': .55, fill: 'none', opacity: .25 }));
    });
    [24, 52, 80, 108, 136, 164, 192, 214, 232].forEach(function (x) {
      g.appendChild(L(x, deckAt(x) + 1.6, x, 99, .5, LIT, .1));
    });
    for (var px = 22; px <= 212; px += 7.6) {                          // 上排舷窗（一直排到艏楼）
      var py = deckAt(px) + 5.2;
      g.appendChild(E('circle', { cx: +px.toFixed(1), cy: +py.toFixed(2), r: 1.02, fill: GLASS, opacity: .14 }));
      g.appendChild(E('circle', { cx: +px.toFixed(1), cy: +py.toFixed(2), r: 1.5, fill: 'none',
        stroke: '#02070b', 'stroke-width': .4, opacity: .13 }));
    }
    for (var qx = 30; qx <= 208; qx += 9.4) {                          // 下排舷窗
      g.appendChild(E('circle', { cx: +qx.toFixed(1), cy: +(deckAt(qx) + 11.6).toFixed(2),
        r: .92, fill: GLASS, opacity: .09 }));
    }
    [[247, 84], [246.4, 88.6], [245, 93.2]].forEach(function (m) {     // 艏部吃水标
      g.appendChild(L(m[0], m[1], m[0] + 3, m[1] - .3, .9, WIRE, .18));
    });
    g.appendChild(L(6.8, 96, 10, 96, .8, WIRE, .14));                  // 艉部吃水标
    [[40, 74.2], [70, 74.4], [100, 74.3], [128, 74.1], [156, 73.7], [182, 72.4], [204, 70.4]]
      .forEach(function (s) {                                           // 排水口
        g.appendChild(E('rect', { x: s[0], y: s[1], width: 1.9, height: .8, fill: '#02070b', opacity: .4 }));
      });
    g.appendChild(P('M245.6 60 L249.4 74', null,
      { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .1 })); // 艏柱折角线
    /* 吃水线：一条实线压住船底、一条淡光说明"水在这儿" */
    g.appendChild(P('M6.8 99.6 L249 99.2', null, { stroke: '#02060a', 'stroke-width': 1.5, fill: 'none', opacity: .5 }));
    g.appendChild(P('M7 101 L248.6 100.6', null,
      { stroke: '#cfe0e4', 'stroke-width': 1.3, fill: 'none', opacity: .1 }));

    /* ———— 4. 艏部：艏旗杆 → 锚链孔 + 点画锚链 → 防浪板 → 锚机 → 系缆桩 → 舱口。
       艏楼比轻巡更长更空（重巡的艏甲板是给 A 炮转过来的），只给五件小东西。 */
    g.appendChild(L(250.6, 54.6, 250.6, 42.6, .9, DET, .9));           // 艏旗杆
    g.appendChild(E('ellipse', { cx: 244.4, cy: 66.4, rx: 1.9, ry: 2.5, fill: '#02070b', opacity: .95 }));
    g.appendChild(E('ellipse', { cx: 244.4, cy: 66.4, rx: 1.9, ry: 2.5, fill: 'none', stroke: MET, 'stroke-width': .6, opacity: .2 }));
    g.appendChild(E('line', { x1: 242.8, y1: 68.4, x2: 238.4, y2: 76.4, stroke: MET, 'stroke-width': .9,
      'stroke-dasharray': '1.1 1.3', opacity: .34 }));
    g.appendChild(P('M228.6 59.4 L231.8 57 L232.8 57.5 L229.4 60.4 Z', DET, { opacity: .72 })); // 防浪板
    g.appendChild(L(228.8, 59.4, 232.6, 57.2, .6, WARM, .16));
    g.appendChild(E('rect', { x: 234.2, y: 56.6, width: 7.4, height: 3.8, fill: DET, opacity: .8 })); // 锚机
    g.appendChild(E('ellipse', { cx: 236.2, cy: 58, rx: 1.3, ry: 1.05, fill: MET, opacity: .45 }));
    g.appendChild(E('rect', { x: 222.4, y: 59.8, width: 9.4, height: 3.4, fill: DET, opacity: .42 })); // 舱口围板
    g.appendChild(L(222.6, 59.8, 231.6, 59.8, .6, WARM, .15));
    g.appendChild(L(227, 60, 227, 63, .4, '#02070b', .3));
    [[238.8, 55.6], [242.2, 55.4], [246, 54.8]].forEach(function (b) {  // 系缆桩
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 2, height: 2.2, fill: DET, opacity: .7 }));
    });
    [[237.2, 61.4], [240.4, 61.2]].forEach(function (c) {              // 起锚机/绞盘
      g.appendChild(E('rect', { x: c[0] - 1.3, y: c[1] - .6, width: 2.6, height: 3.1, fill: DET, opacity: .82 }));
      g.appendChild(E('ellipse', { cx: c[0], cy: c[1] - .7, rx: 1.5, ry: .62, fill: MET, opacity: .4 }));
      g.appendChild(E('ellipse', { cx: c[0], cy: c[1] - .7, rx: .5, ry: .2, fill: '#02070b', opacity: .5 }));
    });

    /* ———— 5. A 炮（双联，艏楼平置）+ B 炮（双联，超越）。
       **四砣**的第一对：A 低、B 高，B 的炮管压过 A 的盾顶——1× 下舰首一个两级台阶。
       203 的炮塔比轻巡宽 2.2、炮管长 4.6，"大一圈"是这型的第一眼。 */
    var ya = deckAt(218);
    g.appendChild(turret(218, 19.6, ya, 10.4, 2, 1, 2.2));
    var yb = deckAt(194);
    g.appendChild(barbette(183, 205, yb, yb - 12.2));
    g.appendChild(turret(194, 19.6, yb - 12.2, 10.4, 2, 1, 0));

    /* ———— 6. 舰桥：主楼（长 36）→ 厚方塔（宽 19）→ 圆弧司令塔前脸 → 驾驶室（四扇窗）
       → 测距平台 → 两端出臂的测距仪 → 桥翼与探照灯。
       旧稿一块梯形加一根横线；重巡的体量全在这座塔上：宽 19、顶 46.5，
       比轻巡的窄塔宽 5.4、整体高 8（甲板本身就高 3）。 */
    var ybr = deckAt(147);
    g.appendChild(P('M147 ' + ybr.toFixed(2) + ' L147 63.4 L183 63.2 L183 ' + deckAt(183).toFixed(2) + ' Z', HOUSE));
    g.appendChild(P('M170.6 63.2 L183 63.2 L183 ' + deckAt(183).toFixed(2) + ' L170.6 69.2 Z', LIT, { opacity: .12 }));
    g.appendChild(L(147, 63.4, 183, 63.2, .9, WARM, .2));              // 甲板室顶棱
    g.appendChild(L(147, 66.6, 170.6, 66.4, .55, '#02070b', .32));      // 甲板折线
    [151, 156.4, 178.6].forEach(function (x) {                          // 甲板室门窗
      g.appendChild(E('rect', { x: x, y: 65, width: 2.2, height: 3.4, fill: DET, opacity: .6 }));
    });
    g.appendChild(L(160.4, 63.4, 160.4, 67, .4, '#02070b', .3));
    /* 方塔：前脸外倾 2.6，艉侧垂直；艉面开一扇门、一道通到甲板的梯子。
       桥顶 46.4 与 B 炮塔顶 45.7 只差 0.7——重巡的炮塔几乎顶到舰桥窗下沿，
       这是它和轻巡（B 顶 53.2、桥顶 48.3，差 4.9）在 1× 下最容易被忽略的一处。 */
    g.appendChild(P('M156 63.4 L157.6 46.6 L173.4 46.4 L176.2 63.4 Z', HOUSE));
    g.appendChild(P('M173.4 46.4 L176.2 63.4 L172.4 63.4 L170.2 46.5 Z', LIT, { opacity: .22 })); // 前脸受光窄面
    g.appendChild(P('M157.6 46.6 L173.4 46.4', null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .34 }));
    g.appendChild(E('rect', { x: 157, y: 56.2, width: 2.6, height: 6.4, fill: DET, opacity: .75 })); // 塔门
    g.appendChild(L(157.2, 53.6, 172.6, 53.4, .5, '#02070b', .3));      // 塔身折线
    g.appendChild(L(157.2, 60.2, 174.6, 60, .5, '#02070b', .3));
    g.appendChild(L(158.8, 63.2, 158.8, 54, .45, DET, .4));            // 梯子
    g.appendChild(L(160.2, 63.2, 160.2, 54, .45, DET, .4));
    [58.6, 56.4, 54.2].forEach(function (y) { g.appendChild(L(158.8, y, 160.2, y, .35, DET, .35)); });
    /* 圆弧司令塔前脸：塔身下部向前鼓出的一个圆角体，和塔身同色、只靠一道暗缝分开。
       首轮画成一个 5 宽的亮色"圆鼻子"，10× 下是一颗贴在塔前的泡泡——不是船上的东西 */
    g.appendChild(P('M174.2 63.4 L175.4 56.6 Q175.8 53.2 178.8 53.4 Q181 54.4 181.2 57.4 L181 63.4 Z', HOUSE));
    g.appendChild(P('M175.4 56.6 Q175.8 53.2 178.8 53.4 Q181 54.4 181.2 57.4', null,
      { stroke: WARM, 'stroke-width': .85, fill: 'none', opacity: .34 }));
    g.appendChild(L(176, 63.4, 176.2, 55.4, .5, '#02070b', .4));        // 与塔身的暗缝
    [58.4, 61.2].forEach(function (y) {
      g.appendChild(E('circle', { cx: 179.2, cy: y, r: .55, fill: GLASS, opacity: .16 }));
      g.appendChild(E('circle', { cx: 179.2, cy: y, r: .85, fill: 'none', stroke: '#02070b', 'stroke-width': .3, opacity: .3 }));
    });
    /* 驾驶室：比轻巡宽 4、低 2（重巡的桥是"厚"不是"高"），四扇独立小窗 */
    g.appendChild(P('M157.8 46.4 L157.2 40.2 L174.4 40 L175 46.3 Z', HOUSE));
    [158.8, 162.2, 165.6, 169].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 42.2, width: 2.5, height: 2.5, fill: GLASS, opacity: .19 }));
      g.appendChild(E('rect', { x: x, y: 42.2, width: 2.5, height: 2.5, fill: 'none',
        stroke: '#02070b', 'stroke-width': .45, opacity: .55 }));
    });
    g.appendChild(L(157.2, 40.2, 174.4, 40, .85, WARM, .28));
    /* 测距平台（整座桥最宽的一层，两端各出 2.5）+ 栏杆 */
    g.appendChild(P('M154.4 39.8 L177.4 39.6 L177.8 37.6 L154 37.8 Z', DET, { opacity: .92 }));
    g.appendChild(L(154.4, 39.7, 177.5, 39.5, .7, WARM, .24));
    g.appendChild(L(154.2, 37.9, 177.8, 37.7, .45, WIRE, .22));
    /* 测距仪：一台主机 + 两端出臂（意舰桥顶那个横着的"哑铃"），7.2 m 基线。
       两臂用更深的填色、端头带一个圆，才不会被读成"平台又宽了一层" */
    g.appendChild(P('M158.6 37.6 L158.6 33.2 L173.6 33 L173.8 37.6 Z', HOUSE));
    g.appendChild(E('rect', { x: 152.6, y: 34.6, width: 6.2, height: 2.2, fill: '#16242e', opacity: .95 }));
    g.appendChild(E('rect', { x: 173.6, y: 34.4, width: 6.2, height: 2.2, fill: '#16242e', opacity: .95 }));
    g.appendChild(E('circle', { cx: 152.8, cy: 35.7, r: .68, fill: MET, opacity: .5 }));
    g.appendChild(E('circle', { cx: 179.6, cy: 35.5, r: .68, fill: MET, opacity: .5 }));
    g.appendChild(L(158.6, 33.2, 173.6, 33, .8, WARM, .3));
    g.appendChild(L(162.2, 37.7, 170, 37.6, .45, '#02070b', .35));      // 测距仪下方的暗缝

    /* ———— 7. 三脚主桅：桅顶 y=2.6 是全船最高的东西。两根斜腿**落在测距仪顶上**
       （164.2 / 175.6，y=33.2）——不是从桥面一路搭上来：腿一旦越过桥缘往下，
       2× 下就成"给舰桥搭的脚手架"（驱逐 v2 踩过）。上横担 13.2 / 20.6，
       桅中部一块搜索灯平台（24.6），支索只走真实方向（艏楼、前烟囱），不拉蜘蛛网。 */
    g.appendChild(P('M169.3 2.6 L169.7 33.4 L171.1 33.4 L171.5 2.6 Z', HOUSE));
    g.appendChild(P('M169.5 5.2 L170 5.2 L164.4 33.2 L163.5 33.2 Z', HOUSE, { opacity: .95 }));  // 艏腿
    g.appendChild(P('M170.8 5.2 L171.3 5.2 L175.6 33.2 L174.7 33.2 Z', HOUSE, { opacity: .95 })); // 艉腿
    g.appendChild(L(169.7, 3, 164.4, 33.2, .45, LIT, .16));
    g.appendChild(L(171.1, 3, 175.6, 33.2, .4, '#02070b', .3));
    g.appendChild(L(161.4, 20.6, 178.4, 20.2, 1.2, DET, .9));          // 上横担
    g.appendChild(L(163.2, 13.2, 176.6, 12.9, 1, DET, .82));           // 顶横担
    /* 搜索灯平台：一块 9.6 宽的板 + 两盏灯 + 栏杆——重巡的桅中部必须有一块"重"的东西 */
    g.appendChild(E('rect', { x: 164.8, y: 24.6, width: 10.2, height: 1.3, fill: DET, opacity: .92 }));
    g.appendChild(L(165, 24.6, 174.8, 24.4, .45, WARM, .2));
    g.appendChild(E('circle', { cx: 166.6, cy: 23.5, r: 1.15, fill: '#101c24', opacity: .95 }));
    g.appendChild(E('circle', { cx: 166.2, cy: 23.3, r: .42, fill: WARM, opacity: .2 }));
    g.appendChild(E('rect', { x: 171.2, y: 22, width: 2.4, height: 2, rx: .4, fill: DET, opacity: .88 }));
    g.appendChild(L(165, 23.8, 174.8, 23.6, .38, WIRE, .2));
    g.appendChild(E('circle', { cx: 169.9, cy: 2.4, r: 2.6, fill: WARM, opacity: .05 }));
    g.appendChild(E('circle', { cx: 169.9, cy: 2.4, r: .9, fill: WARM, opacity: .45 }));
    g.appendChild(L(169.6, 7, 232, 56, .35, WIRE, .09));               // 前支索（到艏楼）
    g.appendChild(L(169.6, 7, 133, 42, .35, WIRE, .07));               // 后支索（到前烟囱）
    g.appendChild(L(169.2, 10, 157.4, 46.4, .3, WIRE, .06));           // 旗绳

    /* ———— 8. 锅炉舱围壁（casing 94..147，顶 66.9 → 65.9）：两根烟囱、两座 100/47、
       舷侧 533 管都从这一段里长出来。旧稿没有这层，两根烟囱直接戳在空甲板上，
       舯部就是"两根柱子立在空甲板上" */
    g.appendChild(P('M94 ' + deckAt(94).toFixed(2) + ' L94 66.9 L117 66.9 L117 65.9 L147 65.9 L147 '
      + deckAt(147).toFixed(2) + ' Z', HOUSE));
    g.appendChild(L(94, 66.9, 117, 66.9, .9, WARM, .24));
    g.appendChild(L(117, 65.9, 147, 65.9, .9, WARM, .22));
    g.appendChild(P('M117 66.9 L117 65.9 L147 65.9 Z', LIT, { opacity: .12 }));  // 台阶立面
    g.appendChild(L(94, 68.4, 117, 68.4, .45, '#02070b', .3));
    g.appendChild(L(117, 68.2, 147, 68.2, .45, '#02070b', .3));
    [98, 104, 110, 122, 128, 134, 140].forEach(function (x) {          // 通风百叶
      g.appendChild(E('rect', { x: x, y: 67.2, width: 3.4, height: 1.5, fill: MET, opacity: .13 }));
    });
    [120, 126, 132, 138, 144].forEach(function (x) {                    // 围壁上的舷窗
      g.appendChild(E('circle', { cx: x, cy: 69.6, r: .78, fill: GLASS, opacity: .1 }));
    });

    /* ———— 9. 两根烟囱：前 120..132（顶 42.0）、后 100..111（顶 45.0），间距 8、各 12 / 11 宽。
       **艏烟囱比艉烟囱高 3**——和轻巡"前低后高"相反，这是重巡锅炉舱的排法。 */
    g.appendChild(funnel(120, 132, 42.0, 65.9, 1.6));
    g.appendChild(funnel(100, 111, 45.0, 66.9, 1.6));
    /* 两烟囱之间的探照灯平台：一块小平台 + 一盏灯，把 8 个单位的空档填掉 */
    g.appendChild(E('rect', { x: 112.4, y: 62.2, width: 6.6, height: 1.2, fill: DET, opacity: .85 }));
    g.appendChild(L(112.6, 62.2, 118.8, 62.1, .4, WARM, .18));
    g.appendChild(E('circle', { cx: 115.6, cy: 61.1, r: 1.05, fill: '#101c24', opacity: .9 }));
    g.appendChild(E('circle', { cx: 115.2, cy: 60.9, r: .4, fill: WARM, opacity: .18 }));

    /* ———— 10. 副炮 8×2 100/47（舷侧并成两座）：一座在艏楼后（围壁前段，炮口朝艏），
       一座在后烟囱之后（炮口朝艉）。旧稿一座没有——四砣之下没有次级炮，舯部就是一整段空的 */
    g.appendChild(twin100(139, 65.9, 1));
    g.appendChild(twin100(96.6, 66.9, -1));

    /* ———— 11. 舷侧固定 533 三管（两舷各两座，本图画一座）：意舰重巡的雷管是**固定在舷侧**
       的，不是甲板上的回转发射器——所以它出现在水线以上、上建以下，不占甲板。
       三根管头 + 一块防爆板 + 两道箍，1× 下是舰体侧面一小组深色横线。 */
    (function tubes() {
      g.appendChild(E('rect', { x: 101.4, y: 76.6, width: 15.2, height: 9.2, rx: 1, fill: '#070f15', opacity: .8 }));
      [0, 3.1, 6.2].forEach(function (dy, i) {
        /* 管身压暗一档、端头不再描白边：1× 下这一组是"舰体上的一小片深色"，不是三条亮线 */
        g.appendChild(E('rect', { x: 101, y: 77.6 + dy, width: 14.4, height: 1.5, rx: .75,
          fill: ['#1b2831', '#172430', '#131f29'][i], opacity: .9 }));
        g.appendChild(E('ellipse', { cx: 101.2, cy: 78.35 + dy, rx: .7, ry: .78, fill: '#01060a', opacity: .95 }));
      });
      g.appendChild(L(104.6, 76.8, 104.6, 85.6, .55, MET, .18));
      g.appendChild(L(113.4, 76.8, 113.4, 85.6, .55, MET, .15));
      g.appendChild(L(101.6, 76.6, 116.2, 76.5, .45, WARM, .08));
    })();

    /* ———— 12. 中后部甲板室 + 大机动艇：艇在烟囱**之后**、主桅之前（轻巡的艇在烟囱之前）。
       艇吊在两根吊杆上、离甲板 5.4——贴着甲板放就成"甲板上一只箱子"。 */
    g.appendChild(P('M79 ' + deckAt(79).toFixed(2) + ' L79 65.4 L96 65.4 L96 ' + deckAt(96).toFixed(2)
      + ' Z', HOUSE));
    g.appendChild(L(79, 65.4, 96, 65.4, .8, WARM, .22));
    g.appendChild(L(79, 67.6, 96, 67.6, .45, '#02070b', .3));
    [82, 88, 94].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 66.2, width: 2, height: 3, fill: DET, opacity: .5 }));
    });
    /* 吊杆：两根向艏弯的弧 + 吊索（索要看得见，艇才是"吊着"的） */
    g.appendChild(P('M78.9 65.2 Q78.2 57.4 81 53', null,
      { stroke: DET, 'stroke-width': 1.15, fill: 'none', opacity: .95 }));
    g.appendChild(P('M95.9 65.2 Q96.6 57.4 93.8 53', null,
      { stroke: DET, 'stroke-width': 1.15, fill: 'none', opacity: .95 }));
    g.appendChild(L(81, 53, 82.4, 57.4, .45, WIRE, .26));
    g.appendChild(L(93.8, 53, 92.4, 57.4, .45, WIRE, .26));
    /* 艇身：长 16.4、深约 5，一条"两头翘、中间沉"的浅弧 + 亮舷缘 + 舱棚 + 三个舷窗。
       首轮是 12.6 长 × 9 深的半圆，15× 下就是一只扣在甲板室上的黑碗；重画成扁长的救生艇 */
    g.appendChild(P('M79.2 57.2 Q87.2 55.8 95.6 57 Q94.8 60.8 91.8 61.9 L85 62.1 Q80.6 61 79.2 57.2 Z', '#1c2d37'));
    g.appendChild(P('M79.2 57.2 Q87.2 55.8 95.6 57', null,
      { stroke: WARM, 'stroke-width': .9, fill: 'none', opacity: .3 }));    // 舷缘暖边
    g.appendChild(P('M79.6 58.4 Q87.2 57 95 58.1', null,
      { stroke: '#02070b', 'stroke-width': .55, fill: 'none', opacity: .34 }));
    g.appendChild(P('M81 58.2 L81.2 59.4', null, { stroke: MET, 'stroke-width': .6, fill: 'none', opacity: .3 }));
    g.appendChild(E('rect', { x: 83.6, y: 53.6, width: 7, height: 3.6, rx: .4, fill: DET, opacity: .92 }));
    g.appendChild(L(83.8, 53.6, 90.4, 53.5, .55, WARM, .24));
    [84.4, 86.4, 88.4].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 54.6, width: 1.3, height: 1.3, fill: GLASS, opacity: .2 }));
    });
    g.appendChild(L(80, 59.8, 94.8, 60.2, .4, '#02070b', .3));         // 艇身水线暗缝

    /* ———— 13. 后桅（三脚）：一根杆 + 两根斜腿落到甲板与后甲板室顶（73.2 / 82.6），
       桅顶 13.8、挂旗。重巡是**双三脚桅**——前桅 2.6、后桅 13.8，两根都进剪影，
       这是和轻巡的第二条分界。首轮只有一根直杆，1.85× 下读成一根电线杆 */
    g.appendChild(P('M76.8 13.8 L77.2 67.2 L78.6 67.2 L79 13.8 Z', HOUSE));
    g.appendChild(P('M77.2 13.8 L77.6 13.8 L73.2 67.2 L72.4 67.2 Z', HOUSE, { opacity: .95 }));   // 艏腿
    g.appendChild(P('M78.2 13.8 L78.6 13.8 L82.6 65.4 L81.8 65.4 Z', HOUSE, { opacity: .95 }));   // 艉腿（落到甲板室顶）
    g.appendChild(L(77.2, 14.4, 73.2, 67.2, .4, LIT, .13));
    g.appendChild(L(78.6, 14.4, 82.6, 65.4, .35, '#02070b', .3));
    g.appendChild(L(69.4, 30.6, 85.4, 30.2, 1.2, DET, .88));           // 主横担
    g.appendChild(L(71.6, 37.4, 83.2, 37.1, .8, DET, .6));             // 下横担
    g.appendChild(E('rect', { x: 72.4, y: 27.2, width: 10.4, height: 1.2, fill: DET, opacity: .85 })); // 桅盘
    g.appendChild(E('circle', { cx: 74.6, cy: 26.2, r: 1.05, fill: '#101c24', opacity: .92 }));       // 桅盘上的灯
    g.appendChild(E('circle', { cx: 74.3, cy: 26, r: .38, fill: WARM, opacity: .18 }));
    g.appendChild(L(72.6, 26.6, 82.6, 26.4, .4, WIRE, .2));
    g.appendChild(E('circle', { cx: 77.9, cy: 13.6, r: .85, fill: WARM, opacity: .42 }));
    /* 旗：不画三色，只给一块**亮**面 + 暖边。首轮用 DET 暗面，15× 下像一只灰风筝，
       1× 下等于没有旗——这是后桅唯一的记号，必须读得出来 */
    g.appendChild(P('M79 15 Q85 16.6 87.4 16.2 Q86.6 18.8 87 21.2 Q82.4 20.2 79 19.2 Z', '#6a5a45', { opacity: .7 }));
    g.appendChild(P('M79 15 Q85 16.6 87.4 16.2', null,
      { stroke: WARM, 'stroke-width': .55, fill: 'none', opacity: .42 }));
    g.appendChild(L(79.4, 17.2, 86.8, 18.6, .4, WARM, .22));
    g.appendChild(L(77.6, 16, 130, 42, .35, WIRE, .07));              // 桅间支索（到前烟囱）
    g.appendChild(L(77.6, 16, 15, 66.6, .3, WIRE, .06));              // 后支索（到艉部）

    /* ———— 14. Y 炮（双联，超越）+ X 炮（双联，艉甲板平置）。
       后一对是**前一对的镜像**：Y 抬、X 落，1× 下艉部同样是一个两级台阶，和艏部呼应 */
    var yx = deckAt(37);
    g.appendChild(turret(37, 19.6, yx, 10.4, 2, -1, 2.2));
    var yy = deckAt(60);
    g.appendChild(barbette(49.4, 70.6, yy, yy - 10.2));
    g.appendChild(turret(60, 19.6, yy - 10.2, 10.4, 2, -1, 0));

    /* ———— 15. 艉甲板：干净的——只有绞盘、通风筒、系缆桩、舱口与一具锚。
       Zara 的艉甲板长而空（水上飞机由吊杆收放，本图不摆弹射器），这段空本身就是记号 */
    g.appendChild(E('rect', { x: 19.4, y: 67.6, width: 2.6, height: 2.9, fill: DET, opacity: .78 }));  // 绞盘
    g.appendChild(E('ellipse', { cx: 20.7, cy: 67.5, rx: 1.7, ry: .62, fill: MET, opacity: .4 }));
    g.appendChild(E('rect', { x: 10.8, y: 67.8, width: 5.6, height: 2.1, fill: DET, opacity: .34 }));   // 小舱口
    [[8.4, 69.2], [15, 69.2]].forEach(function (b) {                          // 系缆桩
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 1.9, height: 2.1, fill: DET, opacity: .7 }));
    });
    [[27.6, 67.4], [44.6, 67.4], [62, 67.4], [71.4, 67.4]].forEach(function (v) {                      // 通风筒
      g.appendChild(E('rect', { x: v[0], y: v[1] - 2.2, width: 1.7, height: 2.4, fill: DET, opacity: .72 }));
      g.appendChild(E('ellipse', { cx: v[0] + .85, cy: v[1] - 2.3, rx: 1.3, ry: .55, fill: MET, opacity: .35 }));
    });
    g.appendChild(L(7.2, 70.2, 7.2, 61.8, .8, DET, .8));               // 艉旗杆
    g.appendChild(E('ellipse', { cx: 9.8, cy: 64.2, rx: 1.6, ry: .9, fill: '#02070b', opacity: .4 }));  // 锚

    /* ———— 16. 小口径：艏楼一座 37 双联（A 炮之前）、艉甲板一座（X 炮之后、炮口朝艉）。
       只点两座——舷侧视角里再多就是"甲板上一排小盒子"。艉那座原先摆在 72.4 的悬空处
       （船艉甲板室在 79 才开始），1× 下是浮在半空的两个小管，改到艉甲板并加一块圆炮座 */
    g.appendChild(twin37(235.6, deckAt(235.6), 1));
    g.appendChild(E('ellipse', { cx: 26.6, cy: deckAt(26.6) + .3, rx: 3.2, ry: .9, fill: DET, opacity: .7 }));
    g.appendChild(twin37(26.6, deckAt(26.6), -1));

    /* ———— 17. 栏杆：艏楼两段、艉甲板一段、艇甲板一段（中间被上建断开才是对的） */
    rail(228.4, 249.4);
    rail(208.4, 223);
    rail(8, 25.6);
    rail(80, 95.6, 64.6);

    /* ———— 18. 受光：暖光只走真实折线——舷弧（② 已画）之外补艏柱、艏甲板、艉部与烟囱帽，
       不画一条横贯全舰的直尺线 */
    g.appendChild(P('M208 63.8 L222 62 L234 59.6 L242 57.2 L248 55 L250 54.3', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .34 }));
    g.appendChild(P('M251.6 58 L252 62 L251.8 68.6', null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .26 }));
    g.appendChild(P('M248.6 82.8 Q245.2 89.8 239.4 94.8', null,
      { stroke: WARM, 'stroke-width': .75, fill: 'none', opacity: .15 }));
    g.appendChild(P('M4 84 Q4.2 78 6 66.8', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .12 }));
    return g;
  }


  window.TARANTO.art.def('hw.mem.ship.heavy', heavyCruiserGraphic);
})();
