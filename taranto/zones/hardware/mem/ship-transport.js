/* zones/hardware/mem/ship-transport.js —— MEM 货船（四型舰的水线基准：局部 y=100 是吃水线）
   入参：无
   出参：<g>（局部系，船头朝右，吃水线 y=100，bbox −62..252.8 / 22..104.4 = 314.8×82.4，含尾迹）
   依赖：lib/kit.js（只取图元与配色）

   第二版（12-10 · 与巡逻机 v6、轰炸机 v6、战斗机 v5 同一套笔法）。
   旧版（v1）的病：**只有记号、没有结构**——船体是一块等深的长板（甲板一条直线、
   船底一条直线、艏艉两端各切一刀），舯楼是一个方块压在板上，烟囱是一根方柱，
   两根桅杆各挂一片"三角风筝"（那是吊杆，画成了三角形），舱口是两个凸起的小方块。
   1× 下读不出"这是一条货船"，只读出"板子上压了几个盒子"。

   这一版守住三条货船记号，只把结构补进去：
   ① **三岛式**（货船的第一记号，旧版完全没有）：艏楼甲板抬 5（214 处一道竖直台阶）/
      井甲板 / 艉楼甲板抬 5.6（38 处一道台阶）。没有这两级台阶，甲板就是一条 245 长的
      直线，1× 下不管画多少舱口都读成"驳船"。
   ② 船体做箱：舷弧（艏 53.4 → 舯 70 → 艉 61），甲板线不是直的；舷墙 4.2 个单位、
      顶上一道暖光；艏柱前倾 8.4 个单位、艉部是悬伸的巡洋舰艉；吃水线 y=100 以下只剩
      3 个单位浸在水里。三道横缝 + 六道对接缝 + 一排舷窗 + 吃水标，1× 下不脏剪影。
      舷墙只比船体亮一档（#0c1720 / #050b10）——甲板带一亮，整条船就变成"带盖的驳子"。
   ③ 四个舱口是甲板的节奏（42..60 / 70..86 / 156..166 / 170..198）：舱盖比舷墙暗
      （#091218）、顶棱一条受光面。旧版只有两个小方块，中间 80 个单位的空甲板。
   ④ 舯楼分三级：主楼（52..74）→ 驾驶室（46..52）→ 两翼平台；驾驶室只开四扇窗
      （不是一条亮带，一条亮带读成"招牌"）；烟囱后倾 3 个单位、帽檐、蒸汽管、两根支索，
      前脸拎一窄条受光面——与舯楼同一个黑时，整块会读成"一张帆"。
   ⑤ 救生艇**坐在艇座上**（艇底离屋顶 0.6、吊艇架只比艇高 2.6），吊索两根细线。
      第一稿把它吊在屋顶上方 12 个单位，2.6× 下读成"屋顶上飞着一只碟子"。
   ⑥ 双桅 + 吊杆：主桅（65，两舱口之间）与艏桅（200）各两根**实心杆**，一杆朝艉、
      一杆朝艏，落到舱口角上——两杆成"人"字，这是货船最好认的一处；杆头滑车、
      杆顶吊索，吊索压到 .12，1× 下只剩一条淡线。旧版那两片"风筝"就是吊杆画错的三角。
   ⑦ 锚不画成十字：艏部只留一个锚链孔（暗洞）+ 从锚机下来的点画锚链，
      十字形的锚在 1× 下会读成船身上一个字母。
   细节层压在 1 个单位以下或低透明度（横缝 .30、对接缝 .12、支索 .10）：
   2.6× 看得见骨架，1× 下只留剪影。暖光沿真实折线走（甲板线 / 台阶立面 / 舯楼顶 /
   舱盖顶棱 / 艏柱 / 烟囱前脸），不是一条直尺线。

   四型的水线口径不变：本图与驱逐舰、轻巡、重巡都按"局部 y=100 是吃水线"画，
   logic.js 的 CONVOY_WL 与 showcase.js 的 WL 都吃这一条，改这里等于改全队。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;

  /* 舷弧 + 两级台阶 = 三岛式。船头（右）53.4 / 艏楼 57.6 / 井甲板 70 / 艉楼 61.4。
     214 与 38 两处是**竖直**的台阶（同一 x 两个 y），甲板线到这里断一次。
     改线型只改这张表：船体、舷墙、横缝全部由它推出来。 */
  var SHEER = [[8, 61], [38, 61.4], [38, 67.6], [52, 68.4], [74, 69.4], [100, 70],
    [130, 69.8], [152, 69.2], [176, 67.8], [196, 65.6], [214, 62.6], [214, 57.6],
    [232, 55.9], [244, 54.4], [252.6, 53.4]];

  function line(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
  }
  /* 舷墙内侧：上沿沿舷弧，下沿整条下移 d，合成**一个**闭合多边形。
     两段路径各带一个 M 再 Z，闭合边会被拉成横贯全船的一条斜线 */
  function band(pts, d) {
    var f = line(pts);
    var b = pts.slice().reverse().map(function (p) { return 'L' + p[0] + ' ' + (p[1] + d).toFixed(2); }).join(' ');
    return f + ' ' + b + ' Z';
  }
  /* 横缝不跟着台阶走（钢板是一道道焊上去的，不认甲板台阶），所以单独给一条平滑线 */
  function offsetSmooth(pts, d) {
    return pts.map(function (p, i) {
      return (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + d).toFixed(2);
    }).join(' ');
  }

  function shipGraphic() {
    const g = E('g');
    const HULL = '#050b10', DECK = '#0c1720', HOUSE = '#0d1a22', HATCH = '#091218',
      LIT = '#18262f', DET = '#22333e', MET = '#2f4049', WIRE = '#9fb0b8';

    /* ———— 0. 尾迹：艉部两条 + 艏柱下一点碎浪（.wake 只管呼吸，方向不归它管） */
    g.appendChild(P('M11 100.8 q-40 3.4 -73 1.4', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 2, fill: 'none', opacity: .32, 'stroke-linecap': 'round' }));
    g.appendChild(P('M16 102.4 q-30 2.6 -54 1', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 1.2, fill: 'none', opacity: .18, 'stroke-linecap': 'round' }));
    g.appendChild(P('M235 99.2 q7.4 2.4 9.8 .4', null,
      { class: 'wake', stroke: '#dfeaec', 'stroke-width': 1.4, fill: 'none', opacity: .22, 'stroke-linecap': 'round' }));

    /* ———— 1. 船体：三岛甲板线 + 前倾艏柱 + 悬伸艉 + 舭部一点圆角。
       天底线整条由 SHEER 推出来：两处台阶直接长在剪影里，不是后来贴上去的 */
    g.appendChild(P(line(SHEER)
      + ' L252.8 62 L251.4 68 L249.6 80 L246.6 93 L243.8 100.4 Q240 103.4 232 103.8 '
      + 'L150 104.4 L70 104 L30 101.6 Q18 100.4 12.6 94.2 Q8.8 88.4 8 80 Z', HULL));

    /* ———— 2. 舷墙 4.2：甲板是比船体亮**一档**的一层，不是一条亮带。
       旧版那条 6 单位的矩形带正相反——它压在船体上沿、两头一刀切，像"盖在板子上的一条胶带" */
    g.appendChild(P(band(SHEER, 4.2), DECK));
    g.appendChild(P(line(SHEER), null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .36, 'stroke-linecap': 'round' }));
    g.appendChild(P(offsetSmooth(SHEER, 4.2), null,
      { stroke: '#02060a', 'stroke-width': 1, fill: 'none', opacity: .55 }));
    // 两处台阶立面：一条竖线，1× 下就是这两级台阶的全部信息
    g.appendChild(L(214, 57.6, 214, 62.6, 1.1, LIT, .3));
    g.appendChild(L(38, 61.4, 38, 67.6, 1, LIT, .28));

    /* ———— 3. 船体结构：三道横缝（跟着舷弧走、不认台阶）+ 六道对接缝 + 舷窗 + 吃水标 + 排水口 */
    var STRAKE = [[16, 67.4], [52, 68.4], [74, 69.4], [100, 70], [130, 69.8], [152, 69.2],
      [176, 67.8], [196, 65.6], [212, 62.8], [230, 60.2], [244, 57.8], [246.4, 57.4]];
    [8.4, 16.8, 25.2].forEach(function (d) {
      g.appendChild(P(offsetSmooth(STRAKE, d), null,
        { stroke: DET, 'stroke-width': .55, fill: 'none', opacity: .3 }));
    });
    [44, 76, 108, 140, 172, 204].forEach(function (x) {
      g.appendChild(L(x, 76, x, 97, .5, LIT, .12));                       // 对接缝（1× 下只当噪点，3× 才成形）
    });
    [100, 109.6, 119.2, 128.8, 138.4, 148].forEach(function (x) {         // 舯楼下的舷窗（一排，别画满全船）
      g.appendChild(E('circle', { cx: x, cy: 77.4, r: 1.1, fill: GLASS, opacity: .16 }));
      g.appendChild(E('circle', { cx: x, cy: 77.4, r: 1.6, fill: 'none', stroke: '#02070b', 'stroke-width': .4, opacity: .18 }));
    });
    [74, 84].forEach(function (x) {                                       // 艉部舷窗两枚
      g.appendChild(E('circle', { cx: x, cy: 76, r: .95, fill: GLASS, opacity: .12 }));
    });
    [[240.4, 92], [239.6, 96]].forEach(function (m) {                     // 艏部吃水标
      g.appendChild(L(m[0], m[1], m[0] + 3, m[1] - .3, .9, WIRE, .2));
    });
    g.appendChild(L(9, 94, 11.8, 94, .8, WIRE, .16));                     // 艉部吃水标
    [[56, 75.6], [90, 75.7], [162, 74.7]].forEach(function (p) {          // 排水口
      g.appendChild(E('rect', { x: p[0], y: p[1], width: 2.6, height: 1.2, fill: '#02070b', opacity: .55 }));
    });
    // 吃水线：一条实线压住船底，一条淡光说明"水在这儿"
    g.appendChild(P('M12 99.6 L243 99.4', null, { stroke: '#02060a', 'stroke-width': 1.4, fill: 'none', opacity: .5 }));
    g.appendChild(P('M12 100.7 L243 100.5', null, { stroke: '#cfe0e4', 'stroke-width': 1.2, fill: 'none', opacity: .1 }));

    /* ———— 4. 艏楼（抬高的那一级）：锚机 / 锚链 / 锚链孔 / 系缆桩 / 栏杆。
       货船的"前脸"全在这几个东西上；旧版这里只有一个方块和一根斜线 */
    g.appendChild(E('rect', { x: 226, y: 52, width: 9, height: 4.2, rx: .8, fill: DET }));
    g.appendChild(E('ellipse', { cx: 230.6, cy: 53.9, rx: 1.5, ry: 1.3, fill: MET, opacity: .5 }));
    g.appendChild(E('line', { x1: 234.6, y1: 55.2, x2: 240.4, y2: 65, stroke: MET, 'stroke-width': .9,
      'stroke-dasharray': '1.2 1.4', opacity: .4 }));                     // 锚链（点画，别画成一根实线）
    g.appendChild(E('ellipse', { cx: 241.2, cy: 67.6, rx: 1.7, ry: 2.3, fill: '#02070b', opacity: .95 })); // 锚链孔
    g.appendChild(E('ellipse', { cx: 241.2, cy: 67.6, rx: 1.7, ry: 2.3, fill: 'none',
      stroke: MET, 'stroke-width': .6, opacity: .18 }));
    // 栏杆：艏楼与艉楼各一段，细到 1× 只剩一条上轮廓（顶上一层"空"是货船的味道）
    g.appendChild(P('M214 54.6 L232 52.9 L244 51.4 L250.6 50.4', null,
      { stroke: WIRE, 'stroke-width': .5, fill: 'none', opacity: .28 }));
    [[220, 56.6], [228, 55.4], [236, 53.8], [243, 52.3], [249, 51.2]].forEach(function (s) {
      g.appendChild(L(s[0], s[1] - 2.6, s[0], s[1], .45, WIRE, .22));
    });
    g.appendChild(P('M10 57.8 L36 58.2', null, { stroke: WIRE, 'stroke-width': .5, fill: 'none', opacity: .26 }));
    [[14, 60.6], [22, 60.9], [29, 61.2], [35, 61.4]].forEach(function (s) {
      g.appendChild(L(s[0], s[1] - 2.6, s[0], s[1], .45, WIRE, .2));
    });

    /* ———— 5. 系缆桩与绞车：甲板上的小东西，只为了让人读得出"这是一层能走人的甲板" */
    [[204, 61.6], [216, 54], [34, 58.4], [52, 65.6]].forEach(function (b) {
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 2.4, height: 2.8, fill: DET, opacity: .75 }));
    });
    g.appendChild(E('rect', { x: 14, y: 57.8, width: 7.4, height: 3.4, fill: DET, opacity: .8 })); // 艉部绞车
    g.appendChild(E('ellipse', { cx: 17.6, cy: 59.4, rx: 1.3, ry: 1.2, fill: MET, opacity: .45 }));

    /* ———— 6. 四个舱口：舱盖比舷墙暗、顶棱一条受光面 —— 这是甲板的节奏；
       旧版只有两个小方块，中间 80 个单位的空甲板，所以读成"驳船" */
    g.appendChild(P('M170 68.4 L170 63.4 L197.8 60.4 L197.8 65.4 Z', HATCH));
    g.appendChild(P('M170 63.4 L197.8 60.4', null, { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .5 }));
    g.appendChild(P('M170.6 62.5 L197.2 59.5', null, { stroke: WARM, 'stroke-width': .5, fill: 'none', opacity: .16 }));
    g.appendChild(L(171, 65.6, 197.2, 62.6, .5, LIT, .18));
    [178, 186, 193].forEach(function (x) { g.appendChild(L(x, 61.6, x, 67.4, .4, '#02070b', .32)); });

    g.appendChild(P('M156 69.1 L156 64.1 L165.8 63.4 L165.8 68.4 Z', HATCH));
    g.appendChild(P('M156 64.1 L165.8 63.4', null, { stroke: LIT, 'stroke-width': .8, fill: 'none', opacity: .45 }));

    g.appendChild(P('M70 69.2 L70 64.2 L86 64.9 L86 69.9 Z', HATCH));
    g.appendChild(P('M70 64.2 L86 64.9', null, { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .45 }));
    g.appendChild(L(71, 66.2, 85, 66.8, .5, LIT, .16));
    [76, 81].forEach(function (x) { g.appendChild(L(x, 64.6, x, 69, .4, '#02070b', .3)); });

    g.appendChild(P('M42 67.8 L42 62.8 L60 63.9 L60 68.9 Z', HATCH));
    g.appendChild(P('M42 62.8 L60 63.9', null, { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .45 }));
    g.appendChild(P('M42.6 61.9 L59.6 63', null, { stroke: WARM, 'stroke-width': .5, fill: 'none', opacity: .14 }));
    [48, 54].forEach(function (x) { g.appendChild(L(x, 63, x, 68, .4, '#02070b', .28)); });

    /* ———— 7. 舯楼：主楼（52..74）→ 驾驶室（46..52）→ 两翼，三级台阶。
       旧版只有一块 46×24 的方块 + 一道亮窗带，"楼"没有层次、也没有门 */
    g.appendChild(P('M88 74.6 L88 52.4 L150 51.6 L152 74.6 Z', HOUSE));
    g.appendChild(P('M150 51.6 L152 74.6 L147.6 74.6 L147.2 51.7 Z', LIT, { opacity: .18 })); // 前脸受光一窄条
    g.appendChild(P('M88 52.4 L150 51.6', null, { stroke: WARM, 'stroke-width': .9, fill: 'none', opacity: .3 }));
    g.appendChild(E('rect', { x: 94, y: 64, width: 3.4, height: 7, fill: DET, opacity: .8 }));    // 后门
    g.appendChild(E('rect', { x: 146, y: 65, width: 3.6, height: 7, fill: DET, opacity: .85 }));  // 前门
    g.appendChild(E('rect', { x: 121, y: 50.2, width: 2.2, height: 1.8, fill: DET, opacity: .8 })); // 通风筒

    g.appendChild(P('M128 52 L128 46.2 L154 45.6 L156 52 Z', HOUSE));
    [131.4, 136.6, 141.8, 147].forEach(function (x) {                    // 四扇窗，不画成一条亮带
      g.appendChild(E('rect', { x: x, y: 47.3, width: 3.6, height: 2.1, fill: GLASS, opacity: .2 }));
      g.appendChild(E('rect', { x: x, y: 47.3, width: 3.6, height: 2.1, fill: 'none',
        stroke: '#02070b', 'stroke-width': .45, opacity: .55 }));
    });
    g.appendChild(P('M128 46.2 L154 45.6', null, { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .3 }));
    g.appendChild(E('rect', { x: 156, y: 49.4, width: 6, height: 1.6, fill: DET }));         // 前翼平台
    g.appendChild(E('rect', { x: 122, y: 49.6, width: 6, height: 1.6, fill: DET }));         // 后翼平台
    g.appendChild(E('rect', { x: 159, y: 43.4, width: 2.8, height: 2.6, fill: DET }));       // 信号灯箱
    g.appendChild(E('circle', { cx: 160.4, cy: 44.8, r: .7, fill: WARM, opacity: .35 }));
    g.appendChild(E('ellipse', { cx: 146, cy: 43.4, rx: 2.4, ry: 2.2, fill: 'none',
      stroke: DET, 'stroke-width': .8, opacity: .35 }));                                    // 测向环（1940 年代货船也有）

    /* ———— 8. 烟囱：后倾 3 个单位 + 帽檐 + 蒸汽管 + 两根支索；前脸拎一条受光窄面。
       与舯楼同一个黑时，整块会读成"一张帆"——第一稿就废在这儿 */
    g.appendChild(P('M105 52.6 L102.2 32.6 L114.8 32.6 L118 52.6 Z', '#101c25'));
    g.appendChild(P('M111.6 32.6 L114.8 32.6 L118 52.6 L114.4 52.6 Z', LIT, { opacity: .38 })); // 前脸受光
    g.appendChild(P('M104.6 32.6 L106.6 32.6 L108.4 52.6 L105.4 52.6 Z', '#070d12', { opacity: .55 })); // 后脸背光
    g.appendChild(P('M100.4 30.2 L116.8 30.2 L115.8 33.4 L101.4 33.4 Z', DET));                    // 帽檐
    g.appendChild(P('M100.4 30.2 L116.8 30.2 L116.6 31.5 L100.6 31.5 Z', '#01060a', { opacity: .9 }));
    g.appendChild(L(102.2, 32.7, 114.8, 32.7, .9, WARM, .26));
    g.appendChild(L(108.6, 30.2, 108.6, 26.4, 1.1, DET, .9));                                  // 蒸汽管
    g.appendChild(L(108.6, 26.4, 111.4, 25.8, 1, DET, .8));
    g.appendChild(L(103, 31.2, 96, 51, .4, WIRE, .11));                                        // 支索
    g.appendChild(L(115.8, 31.2, 117.4, 50, .4, WIRE, .1));

    /* ———— 9. 救生艇：坐在艇座上（艇底离屋顶 0.6），吊艇架只比艇高 2.6、吊索两根细线。
       第一稿把它吊在屋顶上方 12 个单位，2.6× 下读成"屋顶上飞着一只碟子" */
    g.appendChild(L(92, 51, 92, 52.6, .8, DET, .8));                                           // 艇座
    g.appendChild(L(99, 51, 99, 52.6, .8, DET, .8));
    g.appendChild(P('M90.4 52.6 Q91.8 47.8 88.8 45.6', null,
      { stroke: DET, 'stroke-width': 1.3, fill: 'none', opacity: .85 }));                      // 吊艇架
    g.appendChild(P('M100.4 52.6 Q99.2 48 102 45.8', null,
      { stroke: DET, 'stroke-width': 1.3, fill: 'none', opacity: .85 }));
    g.appendChild(L(88.8, 45.6, 90, 46.8, .4, WIRE, .28));
    g.appendChild(L(102, 45.8, 100.8, 47, .4, WIRE, .28));
    g.appendChild(P('M89.6 46.8 Q95.6 44.4 101.8 47 L100.8 51.2 Q95 52.8 90.4 51 Z', '#1c2b36'));
    g.appendChild(P('M89.6 46.8 Q95.6 44.4 101.8 47', null,
      { stroke: WARM, 'stroke-width': .55, fill: 'none', opacity: .32 }));
    g.appendChild(P('M90.6 51 Q95.4 52.2 100.4 50.9', null,
      { stroke: '#02060a', 'stroke-width': .5, fill: 'none', opacity: .5 }));
    g.appendChild(L(95.4, 47.4, 95.4, 51.6, .4, '#02070b', .2));                                // 艇中一道横座板

    /* ———— 10. 双桅 + 吊杆：主桅（65，两舱口之间）与艏桅（200）各两根实心杆，
       一杆朝艉、一杆朝艏，落到舱口角上——两杆成"人"字，是货船最好认的一处，
       也是 1× 下唯一能把货船和军舰分开的东西（军舰没有这东西） */
    // 艏桅
    g.appendChild(P('M199.1 65.4 L196 24.6 L197.2 24.6 L200.9 65.4 Z', HOUSE));
    g.appendChild(L(193.2, 34, 204.4, 33.6, 1.2, DET, .9));                                   // 桅横担
    g.appendChild(L(194.4, 41.6, 207, 41.2, 1, DET, .8));                                     // 桅桁
    g.appendChild(E('circle', { cx: 196.4, cy: 24.4, r: 2.4, fill: WARM, opacity: .06 }));
    g.appendChild(E('circle', { cx: 196.4, cy: 24.4, r: .85, fill: WARM, opacity: .45 }));
    g.appendChild(L(198.8, 26.6, 201, 64, .35, WIRE, .08));                                   // 升降索（只留一根，多了像乱线）
    g.appendChild(P('M199.31 39.74 L171.65 62.77 L172.34 63.63 L200.69 41.46 Z', DET));        // 吊杆 ①（朝艉，锥形：根粗梢细）
    g.appendChild(E('rect', { x: 195.2, y: 39.6, width: 3.4, height: 2.6, rx: .6, fill: MET, opacity: .5 })); // 鹅颈箍
    g.appendChild(P('M198.32 42.2 L195.46 60.3 L196.54 60.5 L200.48 42.6 Z', DET));            // 吊杆 ②（朝艏）
    g.appendChild(E('circle', { cx: 172, cy: 63.2, r: 1.1, fill: MET, opacity: .55 }));       // 杆头滑车
    g.appendChild(E('circle', { cx: 196, cy: 60.4, r: 1.1, fill: MET, opacity: .5 }));
    g.appendChild(L(197, 26.6, 172.4, 61, .4, WIRE, .12));                                    // 吊索
    g.appendChild(L(197, 26.8, 196, 58.4, .4, WIRE, .1));
    // 主桅
    g.appendChild(P('M64.05 69.2 L61.75 30.4 L63.05 30.4 L65.95 69.2 Z', HOUSE));
    g.appendChild(L(58.6, 40.4, 68.2, 40, 1.1, DET, .9));
    g.appendChild(E('circle', { cx: 62.4, cy: 30.2, r: .75, fill: WARM, opacity: .4 }));
    g.appendChild(E('rect', { x: 62.6, y: 44.5, width: 3.2, height: 2.6, rx: .6, fill: MET, opacity: .5 })); // 鹅颈箍
    g.appendChild(P('M63.76 44.83 L43.68 62.22 L44.32 62.98 L65.04 46.37 Z', DET));          // 吊杆 ①（朝艉 → 4 号舱）
    g.appendChild(P('M63.72 47.13 L83.66 65.16 L84.34 64.44 L65.08 45.67 Z', DET));            // 吊杆 ②（朝艏 → 3 号舱）
    g.appendChild(E('circle', { cx: 44, cy: 62.6, r: 1, fill: MET, opacity: .5 }));
    g.appendChild(E('circle', { cx: 84, cy: 64.8, r: 1, fill: MET, opacity: .45 }));
    g.appendChild(L(61.8, 32, 44.4, 60.2, .4, WIRE, .11));
    g.appendChild(L(61.8, 32.2, 84, 62.4, .4, WIRE, .1));
    g.appendChild(L(62.6, 32, 101, 35.8, .4, WIRE, .09));                                     // 主桅 → 烟囱的一根长支索

    /* ———— 11. 受光：暖光只走真实折线——甲板线已在 ② 画过，这里补艏柱与艏甲板，
       不再画一条横贯全船的直尺线 */
    g.appendChild(P('M232 55.9 L244 54.4 L252.6 53.4', null,
      { stroke: WARM, 'stroke-width': .9, fill: 'none', opacity: .34 }));
    g.appendChild(P('M252.4 56 L252.8 62 L251.4 68', null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .28 }));
    g.appendChild(P('M249.6 80 L246.6 93', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .14 }));
    return g;
  }


  window.TARANTO.art.def('hw.mem.ship.transport', shipGraphic);
})();
