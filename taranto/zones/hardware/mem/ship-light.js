/* zones/hardware/mem/ship-light.js —— MEM 轻巡（阿布鲁奇公爵级 Duca degli Abruzzi，1937）
   入参：无
   出参：<g>（局部系，船头朝右，吃水线 y=100，bbox −34..235.8 / 6..105）
   依赖：lib/kit.js（只取图元与配色）

   第二版（12-12 · 与货船 v2 / 驱逐 v2 / 巡逻机 v6 / 轰炸机 v6 / 战斗机 v5 同一套笔法）。
   旧版（v1）的病和驱逐 v1 是同一个病：**只有记号、没有结构**——
   舰体是一块等深长板（甲板、船底各一条直线，艏端一个斜切、艉端一刀切平），
   上建是几个方块（两根等宽方柱烟囱、一块梯形舰桥、两根等宽棍），
   四座炮塔是四块一样大的梯形 + 一根横线，没有座圈、没有超越关系、没有次级炮。

   这一版按实船把五件事立起来（阿布鲁奇级是第四批 Condottieri，171 m / 11,350 t，
   和诗人级驱逐舰差着一个量级，1× 下必须先看出"这是巡洋舰、不是大号驱逐舰"）：

   ① **四砣，但是"下三联 + 上双联"**——本版最重要的一处硬改动。
      实船 10×152/55 是 **2 座三联（下层 A / X）+ 2 座双联（超越 B / Y）**，
      前后各一对、逐级抬高（武装表写作 2×3 + 2×2）。旧稿四座一样宽、一样高、各一根横线，
      1× 下两端各糊成"一条横线"；改成"宽三联在下、窄双联在上、上层炮管压过下层炮塔顶"之后，
      **舰首与舰尾各出现一个两级台阶**——这是这型舰在剪影里唯一躲不掉的东西。
   ② **舷弧只集中在艏部**：艉 71.0 / 舯 71.2 / 艏楼 68.8 一段**近乎水平**（94→168 只落 0.6），
      最后 60 个单位才从 67.5 抬到艏 54.4。旧稿甲板从艉到艏一路匀速抬升，
      2.6× 下读成"一根香蕉"——意舰的艏部抬升是**收在最后一段**的。
   ③ **艏楼后端一道竖直台阶（x=94，2.4）**，艉甲板因此低一档；吃水线仍是 y=100。
   ④ **三脚主桅 + 后桅**：三脚桅立在舰桥顶上（两根斜腿**落在桥顶**，不外挑、不悬空），
      桅顶 y=6，是全船最高的东西；后桅 62 挂旗（实船舷侧照里旗就挂在这根上）。
   ⑤ **两烟囱靠得近、粗一档**：前 119..130、后 100..111，间距 8、各 11 宽；
      两者都从**同一段锅炉舱围壁**（casing 100..130，顶 62.5）里升起来，
      不是两根直接戳在甲板上的方柱——这一条让舯部从"两根柱子"变成"一个机舱段"。

   其余按实船补的：副炮 4×2 100/47（舷侧视角下两舷各两座，本图并成两座，一座在艉楼、一座在艏楼后）、
   2×3 533 鱼雷发射管（两舷各一座，本图一座）、双排舷窗、艇架上的机动艇、长而空的艉甲板
   （阿布鲁奇的艉甲板是长的、干净的，不要学驱逐舰往上面堆深弹）、前倾艏柱 + 折角线 + 内倾圆艉。

   水线口径不变：与货船、驱逐、重巡一样"局部 y=100 是吃水线"，
   logic.js 的 CONVOY_WL 与 showcase.js 的 WL 都吃这一条，SHIP_W.light=236 也不动。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;

  /* 舷弧表 = 舷墙外沿（剪影顶边）。船体路径、舷墙带、甲板高度、栏杆、台阶立面全由它推。
     艉 71.0 / 舯 71.2 / 艏楼 68.8（94..168 近乎水平）/ 艏 54.4；
     x=94 是艏楼后端那道竖直台阶（71.2 → 68.8） */
  var SHEER = [[6, 71.0], [30, 71.1], [56, 71.2], [78, 71.2], [94, 71.2],
    [94, 68.8], [120, 68.55], [146, 68.15], [168, 67.5], [188, 65.9],
    [202, 63.0], [214, 59.8], [224, 57.4], [231, 55.2], [233, 54.4]];
  var BW = 3.0;                      // 舷墙厚 = 甲板在舷弧下面多少

  function line(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
  }
  /* 舷墙带：上沿沿舷弧、下沿整条下移 d，合成**一个**闭合多边形（两段路径各带 M 再 Z 会被拉成一条斜贯线） */
  function band(pts, d) {
    var f = line(pts);
    var b = pts.slice().reverse().map(function (p) { return 'L' + p[0] + ' ' + (p[1] + d).toFixed(2); }).join(' ');
    return f + ' ' + b + ' Z';
  }
  /* 横缝不认台阶（钢板一道道焊上去），单独一条平滑线 */
  function offsetSmooth(pts, d) {
    return pts.map(function (p, i) {
      return (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + d).toFixed(2);
    }).join(' ');
  }
  /* 甲板高度：舷弧线性插值 + 舷墙厚。台阶两侧分两段插值，别混在一起 */
  function sheerAt(x) {
    var pts = x >= 94 ? SHEER.slice(4) : SHEER.slice(0, 4);
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      if (x >= a[0] && x <= b[0]) {
        var t = b[0] === a[0] ? 0 : (x - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return pts[pts.length - 1][1];
  }
  function deckAt(x) { return sheerAt(x) + BW; }

  /* 炮管画成锥形（根粗梢细）：等宽线在 1× 下只是一根亮条，和甲板线分不开。
     填中灰、亮只留在上缘一条细线——炮管才圆起来，不像"斜搭的一块木板"。
     巡洋舰的主炮比驱逐舰长一倍，这里把根半宽从 1.15 加到 1.5、长度 13 → 18，
     炮管一长，"四砣"的重量才压得住 236 的舰长 */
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
      { stroke: WARM, 'stroke-width': .55, fill: 'none', opacity: op === undefined ? .26 : op }));
    return g;
  }


  function lightCruiserGraphic() {
    const g = E('g');
    const HULL = '#050b10', DECK = '#0c1720', HOUSE = '#101f28', LIT = '#1a2b36',
      DET = '#22333e', MET = '#2f4049', WIRE = '#9fb0b8', TUR = '#1e2d39';

    /* 主炮塔：梯形盾（前脸外倾）+ 前斜面受光 + 顶棱暖光 + n 根锥形炮管 + 座圈。
       n=3 的盾比 n=2 宽 2.8、炮管长 2——"下面宽三联、上面窄双联"是这型舰的第一记号，
       四座画成一样大（旧稿）就只剩"甲板两端各一排横线" */
    function turret(cx, w, deckY, h, n, dir, rise) {
      var face = cx + dir * w / 2, back = cx - dir * w / 2;
      var baseY = deckY - (rise || 0);
      var gt = E('g');
      gt.appendChild(E('rect', { x: Math.min(back, face) - 1.4, y: deckY - .8, width: w + 2.8,
        height: 2.2, fill: DET, opacity: .45 }));                                  // 座圈
      if (rise) {                                                                  // 炮座（甲板炮塔才抬，超越炮塔直接坐在炮座上）
        gt.appendChild(P('M' + (back - .6).toFixed(2) + ' ' + (deckY + 1.2).toFixed(2)
          + ' L' + (back + .4).toFixed(2) + ' ' + baseY.toFixed(2)
          + ' L' + (face - .4).toFixed(2) + ' ' + baseY.toFixed(2)
          + ' L' + (face + .6).toFixed(2) + ' ' + (deckY + 1.2).toFixed(2) + ' Z', '#0d1a22'));
        gt.appendChild(L(back + .4, baseY, face - .4, baseY, .55, '#02070b', .45));
      }
      /* 盾形照驱逐 v2 的五点写法：前脸外倾、顶面微斜、**艉侧留一个肩**——
         纯四边梯形在 1× 下就是一个方盒子（这一版第一稿踩过） */
      var roofF = baseY - h + .35, roofB = baseY - h - .25;
      gt.appendChild(P('M' + face.toFixed(2) + ' ' + baseY.toFixed(2)
        + ' L' + (face - dir * 2.7).toFixed(2) + ' ' + roofF.toFixed(2)
        + ' L' + (back + dir * 2.4).toFixed(2) + ' ' + roofB.toFixed(2)
        + ' L' + (back + dir * .8).toFixed(2) + ' ' + (baseY - h + 1.3).toFixed(2)
        + ' L' + back.toFixed(2) + ' ' + baseY.toFixed(2) + ' Z', TUR));
      gt.appendChild(P('M' + face.toFixed(2) + ' ' + baseY.toFixed(2)
        + ' L' + (face - dir * 2.7).toFixed(2) + ' ' + roofF.toFixed(2)
        + ' L' + (face - dir * 5.6).toFixed(2) + ' ' + (roofF + .2).toFixed(2)
        + ' L' + (face - dir * 2.9).toFixed(2) + ' ' + baseY.toFixed(2) + ' Z', LIT, { opacity: .3 })); // 前斜面受光
      gt.appendChild(P('M' + (face - dir * 2.7).toFixed(2) + ' ' + roofF.toFixed(2)
        + ' L' + (back + dir * 2.4).toFixed(2) + ' ' + roofB.toFixed(2), null,
        { stroke: WARM, 'stroke-width': 1.15, fill: 'none', opacity: .46 }));
      gt.appendChild(L(back + dir * .8, baseY - h + 1.3, back, baseY, .5, '#02070b', .4));   // 肩部背光
      gt.appendChild(L(Math.min(back, face) + 1.6, baseY - h * .42, Math.max(back, face) - 1.8, baseY - h * .46,
        .55, '#02070b', .38));                                                     // 侧壁折线
      gt.appendChild(L(Math.min(back, face) + 2, baseY - h * .40, Math.max(back, face) - 2.2, baseY - h * .44,
        .4, WARM, .1));
      /* 炮管：长 14.6/13.2、抬 15°（驱逐 v2 就是 15°——低了 1× 下和甲板线粘在一起）、
         根半宽 2.35（= 舰长的 2%，和驱逐同一比例，之前按绝对值给 1.75 就细成三根线） */
      var len = n === 3 ? 14.6 : 13.2;
      for (var i = 0; i < n; i++) {
        var dy = i * 1.65;
        gt.appendChild(barrel(face + dir * .6, baseY - h * .38 + dy,
          face + dir * len, baseY - h * .38 - 4.4 + dy,
          n === 3 ? 2.35 - dy * .09 : 2.2 - dy * .09, .95, i === 0 ? '#354854' : '#253643',
          i === 0 ? .4 : .28));
      }
      gt.appendChild(L(face + dir * 1.8, baseY - h * .42 + 2.1, face + dir * (len - 2),
        baseY - h * .42 - 2.3, .7, '#02070b', .45));                             // 炮管下的暗缝
      return gt;
    }

    /* ———— 0. 尾迹：艉部两道散波 + 艏柱一点碎浪。
       旧稿一条从艉部拉出 −128 的长实线，1× 下像水面被划了一道；巡洋舰排水深，
       尾迹留两段、比驱逐舰略宽，但不出 −34（编队最紧一档后一艘艏部落在 −34 左右） */
    g.appendChild(P('M8 101 q-24 2.6 -34 1', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 2.1, fill: 'none', opacity: .32, 'stroke-linecap': 'round' }));
    g.appendChild(P('M12 103 q-18 2 -26 .6', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 1.3, fill: 'none', opacity: .2, 'stroke-linecap': 'round' }));
    g.appendChild(P('M228 96.4 q6.4 2.8 9 .5', null,
      { class: 'wake', stroke: '#dfeaec', 'stroke-width': 1.5, fill: 'none', opacity: .22, 'stroke-linecap': 'round' }));

    /* ———— 1. 舰体：舷弧 + 前倾艏柱（带折角线）+ 内倾圆艉 + 艉部悬伸。
       天底线整条由 SHEER 推出来：艏楼台阶直接长在剪影里，不是后来贴上去的。
       艏柱：甲板缘（233）是全船最前的一点，往下略收再圆进艏踵——不是一根直棍插进水里 */
    g.appendChild(P(line(SHEER)
      + ' L233.4 64 L233.8 72 Q233.2 79.4 231 85.4 Q228.2 92.6 222 97.4'
      + ' L214 101 L160 104.4 L100 105 L52 104.2 L22 102 Q9 99.4 5.4 93.4'
      + ' Q2.2 86 2.6 80 Q3.2 74.6 6 71 Z', HULL));

    /* ———— 2. 舷墙 3.0：甲板是比舰体亮**一档**的一层，不是一条亮带 */
    g.appendChild(P(band(SHEER, BW), DECK));
    g.appendChild(P(line(SHEER), null,
      { stroke: WARM, 'stroke-width': 1.05, fill: 'none', opacity: .3, 'stroke-linecap': 'round' }));
    g.appendChild(P(offsetSmooth(SHEER, BW), null,
      { stroke: '#02060a', 'stroke-width': 1, fill: 'none', opacity: .55 }));
    g.appendChild(L(94, 68.8, 94, 71.2, 1.3, LIT, .34));            // 艏楼台阶立面：1× 下就是这一级台阶的全部信息
    g.appendChild(L(94, 71.2, 94, 74.2, 1, '#02060a', .45));

    /* ———— 3. 舰体结构：三道横缝（跟舷弧、不认台阶）+ 七道对接缝 + **两排**舷窗 + 吃水标 + 排水口。
       阿布鲁奇的舷窗是两排（艏楼两排、艉部收成一排），旧稿一排都没有 */
    var STRAKE = [[8, 71.5], [40, 71.6], [70, 71.6], [94, 71.4], [100, 69.3], [124, 69.0],
      [146, 68.6], [168, 67.9], [188, 66.3], [202, 63.4], [214, 60.2], [226, 57.2]];
    [4.6, 10.8, 17.0].forEach(function (d) {
      g.appendChild(P(offsetSmooth(STRAKE, d), null,
        { stroke: DET, 'stroke-width': .55, fill: 'none', opacity: .26 }));
    });
    [24, 52, 78, 98, 126, 154, 182, 202].forEach(function (x) {
      g.appendChild(L(x, deckAt(x) + 1.6, x, 99, .5, LIT, .11));
    });
    [122, 130, 138, 146, 154, 162, 170, 178, 186].forEach(function (x) {      // 上排舷窗（艏楼一段）
      var y = deckAt(x) + 4.4;
      g.appendChild(E('circle', { cx: x, cy: y, r: 1.02, fill: GLASS, opacity: .15 }));
      g.appendChild(E('circle', { cx: x, cy: y, r: 1.55, fill: 'none', stroke: '#02070b', 'stroke-width': .4, opacity: .14 }));
    });
    [106, 116, 128, 140, 152, 164, 176].forEach(function (x) {              // 下排舷窗
      g.appendChild(E('circle', { cx: x, cy: deckAt(x) + 10.6, r: .92, fill: GLASS, opacity: .1 }));
    });
    [18, 26, 34, 42, 50, 58, 66].forEach(function (x) {                     // 艉部单排
      g.appendChild(E('circle', { cx: x, cy: deckAt(x) + 4.6, r: .9, fill: GLASS, opacity: .11 }));
    });
    [[231.4, 86], [230.8, 90.6], [229.6, 95]].forEach(function (m) {        // 艏部吃水标
      g.appendChild(L(m[0], m[1], m[0] + 3, m[1] - .3, .9, WIRE, .18));
    });
    g.appendChild(L(7.2, 96, 10.4, 96, .8, WIRE, .14));                     // 艉部吃水标
    [[46, 74.6], [82, 74.6], [112, 72.4], [140, 71.6], [166, 69.4], [192, 66.6]].forEach(function (s) {
      g.appendChild(E('rect', { x: s[0], y: s[1], width: 1.9, height: .8, fill: '#02070b', opacity: .4 }));
    });
    g.appendChild(P('M228.4 59 L231.6 70', null, { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .1 })); // 艏柱折角线
    /* 吃水线：一条实线压住船底、一条淡光说明"水在这儿" */
    g.appendChild(P('M6.4 99.4 L230.6 99.2', null, { stroke: '#02060a', 'stroke-width': 1.5, fill: 'none', opacity: .5 }));
    g.appendChild(P('M6.4 100.8 L230.4 100.6', null, { stroke: '#cfe0e4', 'stroke-width': 1.2, fill: 'none', opacity: .1 }));

    /* ———— 4. 艏部：艏旗杆 → 锚链孔 + 点画锚链 → 防浪板 → 锚机 → 系缆桩 → 舱口围板。
       锚只画锚链孔与点画锚链（十字形在 1× 下读成船身上一个字母，货船 v2 已验过）。
       艏楼前段本来就空，给它四件小东西：甲板才有纵深，不是一块黑台面 */
    g.appendChild(L(232.6, 54.6, 232.6, 43.6, .9, DET, .9));                 // 艏旗杆
    g.appendChild(E('ellipse', { cx: 228.8, cy: 69.4, rx: 1.7, ry: 2.3, fill: '#02070b', opacity: .95 }));
    g.appendChild(E('ellipse', { cx: 228.8, cy: 69.4, rx: 1.7, ry: 2.3, fill: 'none', stroke: MET, 'stroke-width': .6, opacity: .2 }));
    g.appendChild(E('line', { x1: 227.4, y1: 71.2, x2: 223.4, y2: 78.4, stroke: MET, 'stroke-width': .9,
      'stroke-dasharray': '1.1 1.3', opacity: .35 }));
    g.appendChild(P('M212.4 58.4 L215.4 56.2 L216.2 56.6 L213.2 59.4 Z', DET, { opacity: .72 })); // 防浪板
    g.appendChild(E('rect', { x: 217.2, y: 55.2, width: 6.8, height: 3.6, fill: DET, opacity: .8 })); // 锚机
    g.appendChild(E('ellipse', { cx: 219, cy: 56.6, rx: 1.2, ry: 1, fill: MET, opacity: .45 }));
    g.appendChild(E('rect', { x: 206.4, y: 61.6, width: 8.6, height: 3.2, fill: DET, opacity: .45 }));  // 舱口围板
    g.appendChild(L(206.6, 61.6, 214.8, 61.6, .6, WARM, .16));
    g.appendChild(L(210.6, 61.8, 210.6, 64.6, .4, '#02070b', .3));
    [[210.4, 57.2], [222.6, 57], [226.4, 56.2]].forEach(function (b) {       // 系缆桩
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 2, height: 2.2, fill: DET, opacity: .7 }));
    });
    /* 两座起锚机/绞盘：艏楼最靠前的两件"有体积"的东西，1× 下把空甲板压出节奏 */
    [[215.6, 60.2], [221.4, 60]].forEach(function (c) {
      g.appendChild(E('rect', { x: c[0] - 1.3, y: c[1] - .6, width: 2.6, height: 3.2, fill: DET, opacity: .82 }));
      g.appendChild(E('ellipse', { cx: c[0], cy: c[1] - .7, rx: 1.5, ry: .62, fill: MET, opacity: .4 }));
      g.appendChild(E('ellipse', { cx: c[0], cy: c[1] - .7, rx: .5, ry: .2, fill: '#02070b', opacity: .5 }));
    });

    /* ———— 5. 艏楼：一座 37 单装（围板 + 炮座）。实船艏楼上一片空，只立着几座小口径炮，
       这里点一座，给空甲板一个落点 */
    g.appendChild(E('ellipse', { cx: 199.6, cy: 67.4, rx: 3.4, ry: 1, fill: LIT, opacity: .3 }));
    g.appendChild(P('M196.6 67.6 L197.2 64.8 L202 64.6 L202.8 67.6 Z', DET, { opacity: .82 }));
    g.appendChild(barrel(197.4, 66.4, 191.6, 63.4, .85, .5, '#2b3c47', .18));

    /* ———— 6. A 炮（三联，下层，艏楼甲板平置）+ B 炮（双联，超越）。
       **"下层三联、上层双联、上层炮管压过下层炮塔顶"** 是这型舰的第一记号。
       先 A 后 B：B 的炮管要压过 A 的盾顶，画在 A 之后才叠得对 */
    var ya = deckAt(198);
    g.appendChild(turret(198, 17.6, ya, 10.4, 3, 1, 2.4));
    var yb = deckAt(179);
    g.appendChild(P('M172.6 ' + (yb - .4).toFixed(2) + ' L173.6 ' + (yb - 8.2).toFixed(2)
      + ' L184.4 ' + (yb - 8.2).toFixed(2) + ' L185.4 ' + (yb - .4).toFixed(2) + ' Z', HOUSE)); // B 的炮座（方墩）
    g.appendChild(L(173.6, yb - 8.2, 184.4, yb - 8.2, .8, WARM, .22));
    g.appendChild(turret(179, 14.8, yb - 8.2, 9.8, 2, 1, 0));

    /* ———— 7. 三脚桅的**两根斜腿**先画（在舰桥之前）：腿落在桥顶（y=49），
       收在桥顶之内、不外挑——腿一旦越过桥缘继续往下，2× 下就成"给舰桥搭的脚手架"（驱逐 v2 踩过）。
       旧稿两根等宽牙签，本图桅顶 y=6，比驱逐舰（16.6）高一截，1× 下就靠这一根分型 */
    g.appendChild(P('M154.5 8.2 L155.8 8.2 L161.6 49 L158.6 49 Z', HOUSE, { opacity: .95 }));
    g.appendChild(P('M155.1 8.2 L156.4 8.2 L155.8 49 L152.9 49 Z', HOUSE, { opacity: .95 }));
    g.appendChild(L(158.6, 49, 155.8, 8.2, .45, LIT, .16));      // 前腿的艏向棱：两根腿同色同宽时，2× 下读成"一根棍"
    g.appendChild(L(152.9, 49, 155.1, 8.2, .4, '#02070b', .3));  // 后腿的背光棱

    /* ———— 8. 舰桥：主楼（梯形）→ 罗经平台 → 驾驶室（三扇独立小窗）→ 测距仪 → 指挥仪（两端测距臂）
       + 两翼平台 + 探照灯 + 信号灯。旧稿一块梯形加一根横线，1× 下就是"舰桥一个方块"。
       主楼只 13.6 宽（旧稿 24）：意舰的舰桥是**窄塔**，不是横在甲板上的一栋楼 */
    var ybr = deckAt(157);
    g.appendChild(P('M150.6 ' + ybr.toFixed(2) + ' L152 48.5 L163 48.3 L164.2 ' + ybr.toFixed(2) + ' Z', HOUSE));
    g.appendChild(P('M163 48.3 L164.2 ' + ybr.toFixed(2) + ' L162.2 ' + ybr.toFixed(2) + ' L161.2 48.4 Z', LIT, { opacity: .2 })); // 前脸受光窄条
    g.appendChild(P('M152 48.5 L163 48.3', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .3 }));
    g.appendChild(E('rect', { x: 151.4, y: 55.6, width: 2.8, height: 7.2, fill: DET, opacity: .75 }));   // 后门
    g.appendChild(L(152.4, 62.6, 163.2, 62.4, .55, '#02070b', .34));                                    // 甲板折线
    g.appendChild(L(152.4, 62.0, 163.2, 61.8, .45, WARM, .1));
    g.appendChild(L(157.6, ybr, 157.6, 62.8, .45, DET, .45));                                          // 梯子
    g.appendChild(L(158.8, ybr, 158.8, 62.8, .45, DET, .45));
    [ybr - 1.8, ybr - 3.8, ybr - 5.8].forEach(function (y) {
      g.appendChild(L(157.6, y, 158.8, y, .35, DET, .4));
    });
    /* 罗经平台：只向**艏**方向悬出 1.0、艉侧与主楼齐平（悬多了成一顶帽檐） */
    g.appendChild(P('M150.6 48.4 L163.8 48.2 L164.6 46.5 L150.4 46.7 Z', DET, { opacity: .9 }));
    g.appendChild(L(150.6, 46.6, 164.5, 46.4, .6, WARM, .26));
    /* 驾驶室：斜前脸 + 三扇独立小窗（不画成一条亮带） */
    g.appendChild(P('M152 46.4 L152.8 39 L161.6 38.8 L162.6 46.2 Z', HOUSE));
    [153.2, 155.8, 158.4].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 41.4, width: 2.2, height: 2.2, fill: GLASS, opacity: .2 }));
      g.appendChild(E('rect', { x: x, y: 41.4, width: 2.2, height: 2.2, fill: 'none',
        stroke: '#02070b', 'stroke-width': .45, opacity: .55 }));
    });
    g.appendChild(L(152.8, 39, 161.6, 38.8, .8, WARM, .3));
    /* 指挥仪：两端测距臂（意舰桅顶那个横着的"哑铃"） */
    g.appendChild(P('M154.4 38.8 L154.4 33.8 L160.2 33.6 L160.4 38.8 Z', HOUSE));
    g.appendChild(E('rect', { x: 151.4, y: 34.8, width: 4.6, height: 1.8, fill: DET, opacity: .88 }));
    g.appendChild(E('rect', { x: 158.6, y: 34.6, width: 4.6, height: 1.8, fill: DET, opacity: .88 }));
    g.appendChild(E('circle', { cx: 151.6, cy: 35.6, r: .58, fill: MET, opacity: .55 }));
    g.appendChild(E('circle', { cx: 163, cy: 35.4, r: .58, fill: MET, opacity: .55 }));
    g.appendChild(L(154.4, 33.8, 160.2, 33.6, .7, WARM, .26));
    /* 前伸的**一小段**桥翼（舷侧视角下两翼重合，只在桥前露出一截 3.4 宽的平台 + 一根斜撑）。
       旧稿这段做到 5 单位、与罗经平台同一高度，2.6× 下整座桥顶连成"一顶横帽" */
    g.appendChild(E('rect', { x: 163.9, y: 47.4, width: 3.6, height: 1.1, fill: DET, opacity: .88 }));
    g.appendChild(L(164.2, 48.5, 165.6, 49.6, .5, DET, .55));                                  // 斜撑
    g.appendChild(L(164.1, 46.8, 167.3, 46.6, .45, WIRE, .2));                                 // 翼端栏杆
    g.appendChild(E('rect', { x: 160.6, y: 39.8, width: 1.4, height: 1.7, fill: DET, opacity: .9 })); // 信号灯
    g.appendChild(E('circle', { cx: 161.3, cy: 40.6, r: .48, fill: WARM, opacity: .35 }));

    /* ———— 9. 三脚主桅主杆（155.3，杆顶 y=6）：两根斜腿已在上节开头画，这里补三层横担 + 桅灯 + 支索 */
    g.appendChild(P('M154.8 6 L155.2 49 L156.6 49 L157 6 Z', HOUSE));
    g.appendChild(L(149.6, 17.4, 161  , 17, 1.2, DET, .9));                        // 上横担
    g.appendChild(L(151, 23.6, 160.2, 23.2, 1, DET, .85));                         // 中横担
    g.appendChild(L(151.8, 29.4, 159.6, 29, .8, DET, .7));                         // 桅桁
    g.appendChild(E('circle', { cx: 155.8, cy: 5.8, r: 2.8, fill: WARM, opacity: .05 }));
    g.appendChild(E('circle', { cx: 155.8, cy: 5.8, r: .95, fill: WARM, opacity: .45 }));
    g.appendChild(L(155.6, 9.4, 174.6, 44.4, .35, WIRE, .09));                     // 支索（到艏楼）
    g.appendChild(L(155.6, 9.4, 130.4, 40.2, .35, WIRE, .08));
    g.appendChild(L(155.8, 12, 150.6, 48.6, .3, WIRE, .06));                       // 旗绳

    /* ———— 10. 锅炉舱围壁（casing 100..146，顶 62.5 → 66）：两根烟囱与次级炮都从这一段里长出来。
       旧稿没有这层，两根烟囱直接戳在甲板上，舯部就是"两根柱子立在空甲板上" */
    g.appendChild(P('M100 71.6 L100 62.5 L130 62.5 L130 66.2 L146 66.2 L146 70.9 Z', HOUSE));
    g.appendChild(L(100, 62.5, 130, 62.5, .9, WARM, .26));
    g.appendChild(L(130, 66.2, 146, 66.2, .8, WARM, .22));
    g.appendChild(P('M130 66.2 L130 62.5 L146 66.2 Z', LIT, { opacity: .1 }));      // 台阶立面
    g.appendChild(L(100, 67.2, 130, 67.2, .45, '#02070b', .3));                     // 围壁上的横向折线
    g.appendChild(L(130, 68.4, 146, 68.4, .45, '#02070b', .3));
    [104, 110, 116, 122, 128].forEach(function (x) {                                // 围壁上的通风百叶
      g.appendChild(E('rect', { x: x, y: 68.2, width: 3.4, height: 1.5, fill: MET, opacity: .14 }));
    });

    /* ———— 11. 两根烟囱：前 119..130（顶 40.5）、后 100..111（顶 43.5），间距 8、各 11 宽。
       都从围壁顶（62.5）升起、上窄下宽、后倾 2.2，帽檐 + 蒸汽管 + 支索，前脸一条受光窄面。
       比驱逐舰粗一档、靠得近一档——和驱逐舰"两根拉开、中间夹两座鱼雷管"正好相反，并排时不糊 */
    function funnel(x0, x1, ytop, ybase) {
      var ft = E('g');
      ft.appendChild(P('M' + x0 + ' ' + ybase + ' L' + (x0 + 1.5) + ' ' + ytop
        + ' L' + (x1 - 1.5) + ' ' + ytop + ' L' + x1 + ' ' + ybase + ' Z', '#101c25'));
      ft.appendChild(P('M' + (x1 - 2.8) + ' ' + ytop + ' L' + (x1 - 1.5) + ' ' + ytop
        + ' L' + x1 + ' ' + ybase + ' L' + (x1 - 1.4) + ' ' + ybase + ' Z', LIT, { opacity: .4 }));   // 前脸受光
      ft.appendChild(P('M' + (x0 + 1.5) + ' ' + ytop + ' L' + (x0 + 2.7) + ' ' + ytop
        + ' L' + (x0 + 1.2) + ' ' + ybase + ' L' + x0 + ' ' + ybase + ' Z', '#070d12', { opacity: .55 })); // 后脸背光
      ft.appendChild(P('M' + (x0 + .9) + ' ' + (ytop - 1.9) + ' L' + (x1 - .9) + ' ' + (ytop - 1.9)
        + ' L' + (x1 - 1.2) + ' ' + ytop + ' L' + (x0 + 1.2) + ' ' + ytop + ' Z', DET));                // 帽檐
      ft.appendChild(P('M' + (x0 + 1.1) + ' ' + (ytop - 1.1) + ' L' + (x1 - 1.1) + ' ' + (ytop - 1.1)
        + ' L' + (x1 - 1.25) + ' ' + (ytop - .35) + ' L' + (x0 + 1.25) + ' ' + (ytop - .35) + ' Z',
        '#01060a', { opacity: .85 }));
      ft.appendChild(L(x0 + 2.4, ytop + .3, x1 - 2.4, ytop + .3, .85, WARM, .24));
      ft.appendChild(L((x0 + x1) / 2 - .5, ytop - 1.9, (x0 + x1) / 2 - .5, ytop - 5.8, 1.05, DET, .85)); // 蒸汽管
      ft.appendChild(L((x0 + x1) / 2 - .5, ytop - 5.8, (x0 + x1) / 2 + 2.4, ytop - 6.4, .95, DET, .75));
      ft.appendChild(L(x0 + 2.4, ytop + .5, (x0 + x1) / 2 - 7, ybase - 2, .4, WIRE, .11));              // 支索
      ft.appendChild(L(x1 - 2.4, ytop + .5, x1 + 3.4, ybase - 3.4, .4, WIRE, .1));
      ft.appendChild(L(x1 - 3.6, ytop + 4, x1 - 4.6, ybase - 1.2, .5, '#02070b', .28));                // 排水管
      ft.appendChild(E('rect', { x: x0 + 1.4, y: ytop + 4.6, width: 1, height: 7.6, fill: MET, opacity: .16 })); // 梯子
      return ft;
    }
    g.appendChild(funnel(119, 130, 40.5, 62.5));
    g.appendChild(funnel(100, 111, 43.5, 62.5));

    /* ———— 12. 副炮：4×2 100/47 高平两用。舷侧视角下两舷各两座**并成一座**（前后各一），
       画四座反而成了"舯部一排小盒子"。旧稿一座没有——四砣之下没有次级炮，舯部就是一整段空的 */
    function twin100(cx, baseY) {
      var gm = E('g');
      gm.appendChild(E('ellipse', { cx: cx, cy: baseY + .2, rx: 4.8, ry: 1.2, fill: LIT, opacity: .28 }));
      gm.appendChild(P('M' + (cx - 4.2) + ' ' + baseY + ' L' + (cx - 3.4) + ' ' + (baseY - 4.4)
        + ' L' + (cx + 3.4) + ' ' + (baseY - 4.6) + ' L' + (cx + 4.2) + ' ' + baseY + ' Z', DET, { opacity: .95 }));
      gm.appendChild(L(cx - 3.4, baseY - 4.4, cx + 3.4, baseY - 4.6, .6, WARM, .2));
      gm.appendChild(barrel(cx + 2.8, baseY - 3, cx + 11.4, baseY - 7, .82, .5, '#33454f', .26));
      gm.appendChild(barrel(cx + 2.6, baseY - 1.7, cx + 11, baseY - 5.7, .72, .44, '#253643', .18));
      return gm;
    }
    twin100(137.2, 66.2);          // 艏楼后（围壁台阶上）
    twin100(93.4, deckAt(93.4));   // 艉楼前（鱼雷管之后）
    /* 桥翼上只放**一件**东西：探照灯。旧稿在这里再加一座 37 四联，2.6× 下那根斜管读成
       "桥上插了一根棍"——舷侧视角里它本来就有一半被桥挡住，舍掉比放错好 */
    g.appendChild(E('circle', { cx: 165.7, cy: 45.9, r: 1.5, fill: DET, opacity: .9 }));
    g.appendChild(E('circle', { cx: 165.25, cy: 45.7, r: .52, fill: WARM, opacity: .22 }));

    /* ———— 13. 2×3 533 鱼雷发射管（两舷各一座，本图一座，84..98）：
       窄墩 + 三根管两头探出 + 管口三个暗洞朝艉 + 转盘 + 装填吊杆。
       驱逐舰是两座夹在两烟囱之间；巡洋舰这一座在烟囱**之后**，前后关系正好相反 */
    (function tube() {
      var x0 = 84, y = deckAt(91);
      g.appendChild(P('M' + (x0 + 3) + ' ' + y + ' L' + (x0 + 3.9) + ' ' + (y - 5.4) + ' L' + (x0 + 9.6) + ' ' + (y - 5.4)
        + ' L' + (x0 + 10.4) + ' ' + y + ' Z', TUR));
      g.appendChild(E('rect', { x: x0 + 4.4, y: y - 5, width: 3.6, height: 3.6, rx: .5, fill: MET, opacity: .28 }));
      g.appendChild(L(x0 + 4, y - 5.5, x0 + 9.4, y - 5.5, .5, '#02070b', .4));
      [0, 1.7, 3.4].forEach(function (d, i) {
        g.appendChild(E('rect', { x: x0 - 2.6, y: y - 10.4 + d, width: 17, height: 1.4, rx: .7,
          fill: ['#3a4c57', '#33454f', '#2b3c47'][i], opacity: [.9, .78, .66][i] }));
      });
      g.appendChild(L(x0 - 2.4, y - 10.5, x0 + 14.2, y - 10.5, .45, WARM, .24));
      [0, 1.7, 3.4].forEach(function (d) {
        g.appendChild(E('circle', { cx: x0 - 2.5, cy: y - 9.7 + d, r: .64, fill: '#02070b', opacity: .9 }));
        g.appendChild(E('circle', { cx: x0 - 2.5, cy: y - 9.7 + d, r: .98, fill: 'none',
          stroke: WIRE, 'stroke-width': .3, opacity: .16 }));
      });
      g.appendChild(E('ellipse', { cx: x0 + 6.2, cy: y - 11, rx: 1.5, ry: .58, fill: MET, opacity: .3 }));
      g.appendChild(L(x0 + 6.6, y - 10, x0 + 9.2, y - 14.2, .6, DET, .8));
      g.appendChild(L(x0 + 9.2, y - 14.2, x0 + 11, y - 14, .5, DET, .7));
      [x0 - 1.4, x0 + 12.8].forEach(function (cx) {
        g.appendChild(E('ellipse', { cx: cx, cy: y + .2, rx: 1.8, ry: .5, fill: '#02070b', opacity: .3 }));
      });
    })();

    /* ———— 14. 艇与艇架：一座机动艇吊在两根吊杆上（旧稿没有艇）。
       只画到"一根弧 + 一条舷缘 + 一个舱棚"——1× 下读成"挂着的一条小船"，画细了反而成噪点。
       艇要吊在**甲板之上 6 个单位**、离烟囱 10 个单位：贴着甲板放就成"甲板上一个箱子" */
    g.appendChild(L(70, deckAt(70), 70, 63.6, .8, DET, .85));                // 前吊杆
    g.appendChild(L(70, 63.6, 71.2, 65.4, .45, WIRE, .14));                  // 吊索（艇吊离甲板，索要看得见）
    g.appendChild(L(82, deckAt(82), 82, 63.8, .8, DET, .85));                // 后吊杆
    g.appendChild(L(82, 63.8, 81, 65.6, .45, WIRE, .14));
    /* 艇身：一条"两头翘、肚子沉"的香蕉弧 + 一条略亮舷缘 + 舱棚。
       第一稿把艇画成 7 个单位深、舱棚又压在正中间，1× 下读成"甲板上一只蘑菇" */
    g.appendChild(P('M70.4 65.6 Q71.8 69.4 76 70.1 Q80.2 69.5 81.6 65.4 L76 64.9 Z', '#16242c'));
    g.appendChild(P('M70.4 65.6 L76 64.9 L81.6 65.4', null,
      { stroke: MET, 'stroke-width': .9, fill: 'none', opacity: .24 }));    // 舷缘受光
    g.appendChild(E('rect', { x: 73.2, y: 61.9, width: 5.4, height: 3.1, rx: .4, fill: DET, opacity: .85 })); // 舱棚
    g.appendChild(L(73.4, 61.9, 78.4, 61.8, .45, WARM, .18));
    g.appendChild(L(72.2, 66.6, 79.8, 66.8, .35, '#02070b', .3));            // 艇身水线暗缝

    /* ———— 15. 主桅（后桅，x=62）：杆顶挂旗（实船旗就挂在这根上）。
       比三脚桅矮一半，1× 下形成"前高后低"的第二根——只有一根桅时，三脚桅会被读成烟囱 */
    g.appendChild(P('M61.6 ' + deckAt(62).toFixed(2) + ' L62 27.6 L63.2 27.6 L63.6 ' + deckAt(62).toFixed(2) + ' Z', HOUSE));
    g.appendChild(L(54.6, 34.6, 70.2, 34.2, 1.05, DET, .85));
    g.appendChild(L(56.4, 39.8, 68.8, 39.4, .8, DET, .7));
    g.appendChild(E('circle', { cx: 62.6, cy: 27.4, r: .8, fill: WARM, opacity: .4 }));
    g.appendChild(P('M62.8 28.6 L70 30.8 L69.4 33.6 L62.8 32.2 Z', DET, { opacity: .42 }));   // 旗（只留一块暗面，不画三色）
    g.appendChild(L(62.4, 30.2, 70, 31.8, .35, WIRE, .18));
    g.appendChild(L(62.4, 32.6, 119.6, 40.4, .35, WIRE, .08));               // 桅间支索

    /* ———— 16. 后部：Y 炮（双联，超越）+ X 炮（三联，艉甲板平置）。
       后一对是**前一对的镜像节奏**：双联在前、抬高，三联在后、落地——
       1× 下艉部同样是一个两级台阶，和艏部呼应 */
    var yx = deckAt(34);
    g.appendChild(turret(34, 17.6, yx, 10.4, 3, -1, 2.4));                   // X（艉甲板）
    var yy = deckAt(51);
    g.appendChild(P('M49.4 ' + (yy - .4).toFixed(2) + ' L50.4 ' + (yy - 7.8).toFixed(2)
      + ' L61.2 ' + (yy - 7.8).toFixed(2) + ' L62.2 ' + (yy - .4).toFixed(2) + ' Z', HOUSE));  // Y 炮座
    g.appendChild(L(50.4, yy - 7.8, 61.2, yy - 7.8, .8, WARM, .22));
    g.appendChild(turret(51, 14.8, yy - 7.8, 9.8, 2, -1, 0));               // Y（超越）

    /* ———— 17. 艉甲板：干净的——只有绞盘、通风筒、系缆桩与舱口。
       阿布鲁奇的艉甲板是长的、空的（不像驱逐舰要摆深弹滑轨），这一段空本身就是记号 */
    g.appendChild(E('rect', { x: 17.4, y: 72.2, width: 2.4, height: 2.8, fill: DET, opacity: .78 }));   // 绞盘
    g.appendChild(E('ellipse', { cx: 18.6, cy: 72.1, rx: 1.6, ry: .6, fill: MET, opacity: .4 }));
    g.appendChild(E('rect', { x: 10.6, y: 72.2, width: 5.2, height: 2, fill: DET, opacity: .35 }));    // 小舱口
    [[8.6, 73.6], [14.4, 73.6], [22.6, 73.4]].forEach(function (b) {                                   // 系缆桩
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 1.9, height: 2.1, fill: DET, opacity: .7 }));
    });
    [[26.4, 71.4], [42, 71.2], [58, 71.2], [66, 71.2], [74, 71.2], [88, 71.2]].forEach(function (v) {  // 通风筒
      g.appendChild(E('rect', { x: v[0], y: v[1] - 2.2, width: 1.7, height: 2.4, fill: DET, opacity: .72 }));
      g.appendChild(E('ellipse', { cx: v[0] + .85, cy: v[1] - 2.3, rx: 1.3, ry: .55, fill: MET, opacity: .35 }));
    });

    /* ———— 18. 栏杆：艏楼两段、艉甲板两段（不画成一条贯通线——中间被上建断开才是对的） */
    function rail(x0, x1) {
      var xs = [], n = Math.max(2, Math.round((x1 - x0) / 6.4));
      for (var i = 0; i <= n; i++) xs.push(x0 + (x1 - x0) * i / n);
      g.appendChild(P(line(xs.map(function (x) { return [x, +(sheerAt(x) - 1.6).toFixed(2)]; })), null,
        { stroke: WIRE, 'stroke-width': .5, fill: 'none', opacity: .26 }));
      xs.forEach(function (x) {
        g.appendChild(L(+x.toFixed(2), +(sheerAt(x) - 1.6).toFixed(2), +x.toFixed(2), +sheerAt(x).toFixed(2), .45, WIRE, .2));
      });
    }
    rail(204, 231);
    rail(168, 202);
    rail(8, 26);
    rail(96, 168);

    /* ———— 19. 受光：暖光只走真实折线——舷弧（② 已画）之外补艏柱、艏甲板与艉部，不画一条横贯全舰的直尺线 */
    g.appendChild(P('M202 63 L214 59.8 L224 57.4 L231 55.2 L233 54.4', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .34 }));
    g.appendChild(P('M233.2 58 L233.8 72 Q233.2 79.4 231 85.4', null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .26 }));
    g.appendChild(P('M228.2 92.6 L222 97.4', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .14 }));
    g.appendChild(P('M3 84 Q3.6 78 6 71', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .12 }));
    return g;
  }


  window.TARANTO.art.def('hw.mem.ship.light', lightCruiserGraphic);
})();
