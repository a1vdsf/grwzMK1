/* zones/hardware/mem/ship-destroyer.js —— MEM 驱逐舰（诗人级 Oriani 级，1937）
   入参：无
   出参：<g>（局部系，船头朝右，吃水线 y=100，bbox −30..206.4 / 14..104.6）
   依赖：lib/kit.js（只取图元与配色）

   第二版（12-10 · 与货船 v2、巡逻机 v6、轰炸机 v6、战斗机 v5 同一套笔法）。
   旧版（v1）的病：**只有记号、没有结构**——舰体是一块等深的长板（甲板一条直线、
   船底一条直线、艏端一个斜切），上建是三个方块（一块舯楼、一根方柱烟囱、一个方块舰桥），
   两根桅各挑一根横担，三座炮位是三块梯形 + 三根横线，没有鱼雷发射管。
   1× 下（局部 203 宽 × 编队缩放 .56 ≈ 114px）读不出"这是一条驱逐舰"，
   只读出"一条板子上压了三个盒子"，和轻巡/重巡并排时分不开。

   第二版按**诗人级实船**（Oriani 级舷侧照 + Navigatori 级三态剖面）排的上建，
   这一版把三件事立起来：
   ① **干舷压下去**（最大的一改）：旧版甲板在 y≈79–84，吃水线 y≈106——舰体是一块
      22 个单位深的黑块，上建只比甲板高十几，于是整条读成"带盖的驳子"。
      这一版甲板线抬到 72.6（艉）/ 75.5（舯）/ 71.2（艏楼）/ 62.8（艏），
      舰体只剩 25 个单位的干舷，上建与桅相对拔高——"低舷、细长、上建高而窄"
      才是驱逐舰的剪影。甲板高度全部由 `deckAt(x)` 从 SHEER 推出，
      改线型只改 SHEER 一张表。
   ② **长艏楼 + 一台阶**（驱逐舰的第一记号，旧版没有）：艏楼甲板从 x=104 抬 4.3 到艏部，
      104 处一道**竖直**台阶。没有这道台阶，甲板就是一条 195 长的直线。
   ③ 舷弧（艏 59.4 → 艏楼 66.8 → 舯部 72.1 → 艉 69.2）、舷墙 3.4、顶上一道暖光；
      前倾艏柱（艏柱带一道折角线 knuckle）、内倾方艉；吃水线 y=100 以下只剩 4.6 个单位。
      三道横缝（+10.6 / +17.6 / +24.6，跟着舷弧走、不认台阶）+ 七道对接缝 + 两排舷窗 +
      吃水标 + 排水口，1× 下不脏剪影。舷墙只比舰体亮一档（#0c1720 / #050b10）。

   上建按"一高一低"的节奏排开，不做成一整块：
   ④ 主炮按**诗人级实船**排：艏楼一座双联 120（166..177.6）、艉部一座双联 120
      （29.8..41.4，炮口朝艉）、舯部一座单装 120/15 照明弹炮（45.6..56.4，抬在围板上）。
      实船就是"前后各一座双联 + 舯部单装 120/15"，艉部**没有**超射的第二座双联——
      旧稿三座双联一样高、还全挤在艉部，1× 下糊成一条横线；炮一减，这一节反而立起来了。
      两座双联**同尺寸**（实船是同一型炮座），旧稿 A 画到 17.4 宽、Y 只有 11.6。
   ⑤ **两座三联 533 鱼雷发射管**（管身 70..106）：驱逐舰真正的记号，旧版一个都没有。
      两座压在**两根烟囱之间**（实船排法：前烟囱—两座管—后烟囱），座在 72.6 / 92.8。
      管身比管座两头都探出 2.6 以上、三根管叠三档（管径 1.35、档距 1.6）、管口三个暗洞朝艉、
      管座是 7.4 宽的窄墩（不是 14 宽的大台子——那在 1× 下就是一块甲板室）、
      墩上一圈转盘、管侧一根装填吊杆、两头探出的管在甲板上各落一个影。
   ⑥ 舰桥分四级：主楼（130.6..157.6，顶 54.2）→ 罗经平台（悬出 1）→ 驾驶室（45.2，
      四扇独立小窗）→ 指挥仪（38.2，两端测距臂 + 镜片）。旧版把这三样并成一个方块。
      主楼里补一道甲板折线 + 一部梯子，不然是一块 15 单位高的空板。
   ⑦ **三脚桅**（145.4：两根斜腿落到罗经平台上，不是落到甲板再从驾驶室窗上斜穿过去）
      + 后桅（47.4，挪到后烟囱之后——实船后桅在最后一根烟囱后面）：
      旧版两根桅各挑一根横担、上下一根等宽棍，1× 下像两根牙签。
   ⑧ **两根烟囱**（诗人级是前后锅炉舱各一）：前烟囱 110.6..124（体顶 42.5）、
      后烟囱 57.4..68.4（体顶 47.2，矮一档、细一档），都上窄下宽、后倾 2.8，
      各有帽檐 / 蒸汽管 / 支索，前脸一条受光窄面。两根离得远、中间夹着两座鱼雷管——
      和轻巡 Abruzzi"两根贴着站"是两回事，1× 下不会糊成同一艘。
   ⑨ 艉部：深水炸弹滑轨 + 三枚深弹 + 艉旗杆 + 方艉（旧版是一条斜切的白线）；
      艏部：锚机 / 点画锚链 / 锚链孔 / 防浪板 / 系缆桩 / 栏杆，锚不画成十字
      （十字形在 1× 下读成船身上一个字母，货船 v2 已验过）。
   细节层压在 1 个单位以下或低透明度（横缝 .30、对接缝 .12、支索 .06–.11、栏杆 .28）：
   2.6× 看得见骨架，1× 下只留剪影。暖光沿真实折线走（舷弧 / 台阶立面 / 炮盾前棱 /
   舰桥顶 / 烟囱前脸 / 艏柱），不是一条直尺线。

   四型的水线口径不变：本图与货船、轻巡、重巡都按"局部 y=100 是吃水线"画，
   logic.js 的 CONVOY_WL 与 showcase.js 的 WL 都吃这一条，SHIP_W.destroyer=203 也不动。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;

  /* 舷弧表 = 舷墙外沿（剪影的顶边）。船体路径、舷墙带、甲板高度、台阶立面、栏杆
     全部由这张表推出来：改线型只改这里。
     艉 69.2 / 舯部 72.1 / 艏楼 66.8 平段 / 船首 59.4；x=104 是竖直台阶（同一 x 两个 y）。 */
  var SHEER = [[6, 69.2], [24, 69.5], [44, 70.1], [68, 70.9], [92, 71.7], [104, 72.1],
    [104, 67.8], [124, 66.8], [146, 65.6], [166, 64.4], [184, 62.6], [194, 60.6], [201.5, 59.4]];
  var BW = 3.4;                     // 舷墙厚 = 甲板在舷弧下面多少

  function line(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
  }
  /* 舷墙带：上沿沿舷弧、下沿整条下移 d，合成**一个**闭合多边形。
     两段路径各带一个 M 再 Z，闭合边会被拉成横贯全船的一条斜线（货船 v2 踩过） */
  function band(pts, d) {
    var f = line(pts);
    var b = pts.slice().reverse().map(function (p) { return 'L' + p[0] + ' ' + (p[1] + d).toFixed(2); }).join(' ');
    return f + ' ' + b + ' Z';
  }
  /* 横缝不跟着台阶走（钢板一道道焊上去，不认甲板台阶），所以单独给一条平滑线 */
  function offsetSmooth(pts, d) {
    return pts.map(function (p, i) {
      return (i ? 'L' : 'M') + p[0] + ' ' + (p[1] + d).toFixed(2);
    }).join(' ');
  }
  /* 甲板在 x 处的高度：舷弧线性插值 + 舷墙厚。台阶两侧分两段，别混在一起插值 */
  function sheerAt(x) {
    var pts = x >= 104 ? SHEER.slice(6) : SHEER.slice(0, 6);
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
  /* 炮管画成**锥形**：根粗梢细。等宽的线在 1× 下只是一根亮条，和甲板线分不开；
     带锥度之后，2× 下才读成"一根炮管"。
     管子用中的一档冷灰（#2b3c47）而不是亮灰：填成亮色时整根读成一块"斜搭的木板"；
     亮只留在**上缘**一条细线（受光的那一棱），炮管才圆起来。
     返回 <g>：管身 + 上缘受光，调用处照旧 appendChild 一个节点。 */
  function barrel(x1, y1, x2, y2, h1, h2, fill, op) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var s = ny < 0 ? 1 : -1;                 // 法线朝上那一侧 = 受光棱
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

  function destroyerGraphic() {
    const g = E('g');
    const HULL = '#050b10', DECK = '#0c1720', HOUSE = '#101f28', LIT = '#1a2b36',
      DET = '#22333e', MET = '#2f4049', WIRE = '#9fb0b8', TUR = '#1e2d39';

    /* ———— 0. 尾迹：艉部两条散波 + 艏柱下一点碎浪（.wake 只管呼吸，方向不归它管）。
       旧版是一条从艉部拉出 −114 的长实线，1× 下像水面被划了一道 */
    g.appendChild(P('M8 101 q-26 2.4 -38 1', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 2, fill: 'none', opacity: .32, 'stroke-linecap': 'round' }));
    g.appendChild(P('M12 102.8 q-20 1.9 -28 .7', null,
      { class: 'wake', stroke: '#cfe0e4', 'stroke-width': 1.2, fill: 'none', opacity: .18, 'stroke-linecap': 'round' }));
    g.appendChild(P('M198.4 98 q5.6 2.4 8 .5', null,
      { class: 'wake', stroke: '#dfeaec', 'stroke-width': 1.4, fill: 'none', opacity: .22, 'stroke-linecap': 'round' }));

    /* ———— 1. 舰体：长艏楼甲板线 + 前倾艏柱 + 内倾方艉 + 舭部一点圆角。
       天底线整条由 SHEER 推出来：台阶直接长在剪影里，不是后来贴上去的 */
    g.appendChild(P(line(SHEER)
      + ' L203.2 67 L202.4 79 L200.6 90 L198 98 Q195.4 102 189.4 103.4 '
      + 'L118 104.6 L54 104.2 L20 102.6 Q8.6 101.4 5.6 97 Q4.4 88.4 4.6 78.4 Q5 72 6 69.2 Z', HULL));

    /* ———— 2. 舷墙 3.4：甲板是比舰体亮**一档**的一层，不是一条亮带。
       旧版没有舷墙——甲板线就是船体上沿，1× 下舰体与甲板并成一块 */
    g.appendChild(P(band(SHEER, BW), DECK));
    g.appendChild(P(line(SHEER), null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .36, 'stroke-linecap': 'round' }));
    g.appendChild(P(offsetSmooth(SHEER, BW), null,
      { stroke: '#02060a', 'stroke-width': 1, fill: 'none', opacity: .55 }));
    g.appendChild(L(104, 67.8, 104, 72.1, 1.2, LIT, .32));            // 艏楼台阶立面：1× 下就是这一级台阶的全部信息
    g.appendChild(L(104, 72.1, 104, 75.5, 1, '#02060a', .45));

    /* ———— 3. 舰体结构：三道横缝（跟舷弧、不认台阶）+ 七道对接缝 + 两排舷窗 + 吃水标 + 排水口 */
    var STRAKE = [[8, 72], [40, 73], [68, 73.8], [92, 74.6], [104, 75], [126, 74.2],
      [146, 73], [166, 71.6], [184, 69.8], [196, 67.6]];
    [10.6, 17.6, 24.6].forEach(function (d) {
      g.appendChild(P(offsetSmooth(STRAKE, d), null,
        { stroke: DET, 'stroke-width': .55, fill: 'none', opacity: .3 }));
    });
    [26, 52, 78, 100, 128, 152, 176].forEach(function (x) {
      g.appendChild(L(x, deckAt(x) + 1.6, x, 98.6, .5, LIT, .12));    // 对接缝（1× 下只当噪点，3× 才成形）
    });
    [114, 120, 126, 132, 138, 144].forEach(function (x) {              // 艏楼下的舷窗（一排，别画满全船）
      var y = deckAt(x) + 3.2;
      g.appendChild(E('circle', { cx: x, cy: y, r: 1, fill: GLASS, opacity: .16 }));
      g.appendChild(E('circle', { cx: x, cy: y, r: 1.5, fill: 'none', stroke: '#02070b', 'stroke-width': .4, opacity: .16 }));
    });
    [16, 21, 26].forEach(function (x) {                                // 艉部舷窗三枚
      g.appendChild(E('circle', { cx: x, cy: deckAt(x) + 3.4, r: .9, fill: GLASS, opacity: .12 }));
    });
    [[197.2, 92], [196.6, 96.4]].forEach(function (m) {                // 艏部吃水标
      g.appendChild(L(m[0], m[1], m[0] + 2.8, m[1] - .3, .9, WIRE, .2));
    });
    g.appendChild(L(7.4, 96, 10.2, 96, .8, WIRE, .16));                // 艉部吃水标
    [[46, 71.7], [80, 72.8], [102, 73.5], [128, 68.1], [154, 66.6], [176, 64.9]].forEach(function (s) {
      g.appendChild(E('rect', { x: s[0], y: s[1], width: 1.8, height: .8, fill: '#02070b', opacity: .4 }));
    });
    // 艏柱折角线（knuckle）：意式驱逐舰的艏部有一道纵向折棱，1× 下只留一根极淡的线
    g.appendChild(P('M197 62.6 L199.2 74', null,
      { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .1 }));
    // 吃水线：一条实线压住船底，一条淡光说明"水在这儿"
    g.appendChild(P('M7 99.4 L200.4 99.2', null, { stroke: '#02060a', 'stroke-width': 1.4, fill: 'none', opacity: .5 }));
    g.appendChild(P('M7 100.6 L200.4 100.4', null, { stroke: '#cfe0e4', 'stroke-width': 1.2, fill: 'none', opacity: .1 }));

    /* ———— 4. 艉部：深水炸弹滑轨 + 三枚深弹 + 艉旗杆 + 方艉。
       旧版艉部是一条斜切的白线，什么都没有。深弹只摆 3 枚、压到 x≤16.5：
       摆 4 枚时 Y 炮的炮管正压在深弹上，1× 下读成"甲板上一排小窗" */
    g.appendChild(P('M7.4 72.8 L29.4 72.6 L29.4 74.8 L7.6 75 Z', DET, { opacity: .8 }));
    [8.6, 12.4, 16.2].forEach(function (x) {
      g.appendChild(E('rect', { x: x, y: 69.7, width: 2.8, height: 2.9, rx: .5, fill: TUR, opacity: .9 }));
      g.appendChild(L(x + .4, 69.8, x + 2.4, 69.8, .5, WARM, .14));
    });
    g.appendChild(L(6.6, 72.6, 6.6, 61.4, 1, DET, .85));               // 艉旗杆
    g.appendChild(P('M6.7 62 L10.2 62.9 L6.7 63.7 Z', DET, { opacity: .45 }));

    /* ———— 5. Y 炮（后主炮）：梯形炮盾 + 上抬 13° 的双联 120，炮口朝艉 */
    g.appendChild(E('rect', { x: 30.6, y: 70.6, width: 10.4, height: 2.6, fill: DET, opacity: .7 }));
    g.appendChild(P('M29.8 73.2 L30.4 66.6 L35 65.4 L40.6 65.8 L41.4 73.2 Z', TUR));
    g.appendChild(P('M29.8 73.2 L30.4 66.6 L33.2 66.3 L32.4 73.2 Z', LIT, { opacity: .2 }));  // 前斜面受光
    g.appendChild(P('M30.4 66.6 L35 65.4 L40.6 65.8', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .28 }));
    g.appendChild(barrel(30.6, 67.2, 20.6, 64.4, 1.3, .78, '#2b3c47'));
    g.appendChild(barrel(30.8, 69, 21, 66.2, 1.15, .68, '#243440', .2));
    g.appendChild(L(30, 68.4, 21.4, 65.8, .5, '#02070b', .45));          // 炮管下的暗缝：没有它，炮管会读成甲板上的一个斜坡

    /* ———— 6. 舯部：一门单装 120/15 照明弹炮（诗人级的记号）。
       对过实船（Oriani 级剖面图与舷侧照）：诗人级的主炮只有**前后各一座双联 120**，
       舯部鱼雷管之间是两门单装 120/15 照明弹炮——没有艉部超射的第二座双联。
       旧稿在这里摆了 X 炮（第二座双联，抬 2.6 压在 Y 炮头上），三座双联一密，
       艉部就成"一排发光板"，且和深弹、艉旗杆挤在同一高度。
       换成一座小炮 + 一圈围板 + 一段炮座：炮少了，这一节反而立起来了 */
    g.appendChild(E('ellipse', { cx: 51, cy: 70.9, rx: 5.6, ry: 1.5, fill: LIT, opacity: .35 }));   // 围板
    g.appendChild(P('M45.6 71.2 L46.2 68.8 L55.8 68.6 L56.4 71.2 Z', DET, { opacity: .85 }));
    g.appendChild(L(46.2, 68.8, 55.8, 68.6, .6, WARM, .2));
    g.appendChild(P('M48.6 68.8 L49.2 63.8 L53.4 63.5 L54 68.8 Z', TUR));                          // 炮座
    g.appendChild(P('M49.2 63.8 L53.4 63.5', null, { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .26 }));
    g.appendChild(barrel(49.4, 65, 42.6, 62.8, 1, .6, '#2b3c47', .2));
    g.appendChild(L(48.8, 65.6, 43.2, 63.6, .45, '#02070b', .4));

    /* ———— 7. 两座三联 533 鱼雷发射管（管身 70..106）：驱逐舰真正的记号，旧版一个都没有。
       管身比管座两头都探出去、三根管叠三档（不是一根粗管）、管口三个暗洞朝艉、
       座下一圈转盘、管侧一根装填吊杆 */
    /* 管座是**窄墩**不是宽台（旧稿 14 宽的大台子在 1× 下读成甲板室、在 2.6× 下读成舱盖），
       三根管比墩子两头都探出去 2.6 以上、管间压一道暗缝、顶管拎一条暖光：
       "三根并排的管 + 探出的管口"是这型舰在剪影里唯一躲不掉的东西 */
    function tubes(x0) {
      var y = deckAt(x0 + 7);
      g.appendChild(P('M' + (x0 + 3) + ' ' + y + ' L' + (x0 + 3.8) + ' ' + (y - 4.6) + ' L' + (x0 + 9.6) + ' ' + (y - 4.6)
        + ' L' + (x0 + 10.4) + ' ' + y + ' Z', TUR));                      // 管座（窄墩）
      g.appendChild(E('rect', { x: x0 + 4.4, y: y - 4.2, width: 3.4, height: 3.4, rx: .5, fill: MET, opacity: .3 }));  // 转盘
      g.appendChild(L(x0 + 4, y - 4.7, x0 + 9.4, y - 4.7, .5, '#02070b', .4));
      [0, 1.6, 3.2].forEach(function (d, i) {                            // 三根管：管径 1.35、档距 1.6
        g.appendChild(E('rect', { x: x0 - 2.6, y: y - 9.5 + d, width: 15.8, height: 1.35, rx: .68,
          fill: ['#3a4c57', '#33454f', '#2b3c47'][i], opacity: [.9, .78, .66][i] }));
      });
      g.appendChild(L(x0 - 2.4, y - 9.6, x0 + 13, y - 9.6, .45, WARM, .24));  // 顶管上棱受光
      [0, 1.6, 3.2].forEach(function (d) {                               // 管口（朝艉的三个暗洞 + 一圈口沿）
        g.appendChild(E('circle', { cx: x0 - 2.5, cy: y - 8.82 + d, r: .62, fill: '#02070b', opacity: .9 }));
        g.appendChild(E('circle', { cx: x0 - 2.5, cy: y - 8.82 + d, r: .95, fill: 'none',
          stroke: WIRE, 'stroke-width': .3, opacity: .16 }));
      });
      g.appendChild(E('ellipse', { cx: x0 + 6.2, cy: y - 10.1, rx: 1.4, ry: .55, fill: MET, opacity: .32 }));  // 俯仰轴
      g.appendChild(L(x0 + 6.6, y - 9.2, x0 + 9, y - 13.2, .6, DET, .8));  // 装填吊杆
      g.appendChild(L(x0 + 9, y - 13.2, x0 + 10.8, y - 13, .5, DET, .7));
      [x0 - 1.4, x0 + 11.6].forEach(function (cx) {                       // 两头探出的管在甲板上落两个影：
        g.appendChild(E('ellipse', { cx: cx, cy: y + .2, rx: 1.7, ry: .5,                          // 管座一窄，没有影就"浮着"
          fill: '#02070b', opacity: .32 }));
      });
    }
    /* 两座管座压在**两根烟囱之间**（实船就是这样排的：前烟囱—两座三联管—后烟囱）。
       旧稿两座管都挤在烟囱后面，等于把舯部让给了一根烟囱，两根烟囱一摆就没地方了 */
    tubes(92.8);
    tubes(72.6);
    g.appendChild(E('rect', { x: 107.4, y: 69.2, width: 1.8, height: 2.6, fill: DET, opacity: .8 }));   // 通风筒
    g.appendChild(E('ellipse', { cx: 108.3, cy: 69.1, rx: 1.5, ry: .7, fill: MET, opacity: .4 }));

    /* ———— 8. 烟囱：按实船改**上窄下宽、后倾 2.8**（诗人级的烟囱细长、后缘斜得厉害），
       帽檐 + 蒸汽管 + 两根支索；前脸拎一条受光窄面。
       宽度只 12.6（货船 13）：烟囱一宽，舯部就变成"一大块上建"，和轻巡糊在一起 */
    g.appendChild(P('M110.6 70.8 L113.4 42.5 L121.4 42.5 L124 70.8 Z', '#101c25'));
    g.appendChild(P('M120 42.5 L121.4 42.5 L124 70.8 L122.2 70.8 Z', LIT, { opacity: .42 }));   // 前脸受光
    g.appendChild(P('M113.4 42.5 L114.6 42.5 L112.4 70.8 L110.6 70.8 Z', '#070d12', { opacity: .55 })); // 后脸背光
    g.appendChild(P('M112.2 40 L122.6 40 L121.8 43 L113 43 Z', DET));                            // 帽檐
    g.appendChild(P('M112.2 40 L122.6 40 L122.4 41.2 L112.4 41.2 Z', '#01060a', { opacity: .9 }));
    g.appendChild(L(114.8, 42.6, 121.2, 42.6, .9, WARM, .26));
    g.appendChild(L(117.4, 40, 117.4, 35.2, 1.1, DET, .9));                                      // 蒸汽管
    g.appendChild(L(117.4, 35.2, 120.4, 34.6, 1, DET, .8));
    g.appendChild(L(114.4, 42.4, 107.4, 67.4, .4, WIRE, .11));                                   // 支索
    g.appendChild(L(121.4, 42.4, 124.4, 65.4, .4, WIRE, .1));
    g.appendChild(L(119.4, 45, 118.4, 68, .5, '#02070b', .3));                                   // 排水管

    /* ———— 8b. **后烟囱**（诗人级是两根：前后锅炉舱各一，后一根矮一档、细一档）。
       这一根是"按实船来"的一处硬改动：两根烟囱离得远、中间夹着两座鱼雷管，
       和轻巡 Abruzzi 那种"两根贴着站"是两回事——1× 下不会糊成同一艘 */
    g.appendChild(P('M57.4 74.2 L59.6 47.2 L66.4 47.2 L68.4 74.2 Z', '#101c25'));
    g.appendChild(P('M65.2 47.2 L66.4 47.2 L68.4 74.2 L66.4 74.2 Z', LIT, { opacity: .4 }));      // 前脸受光
    g.appendChild(P('M59.6 47.2 L60.6 47.2 L58.6 74.2 L57.4 74.2 Z', '#070d12', { opacity: .55 })); // 后脸背光
    g.appendChild(P('M58.4 44.6 L67.6 44.6 L66.8 47.6 L59.2 47.6 Z', DET));                       // 帽檐
    g.appendChild(P('M58.4 44.6 L67.6 44.6 L67.4 45.7 L58.6 45.7 Z', '#01060a', { opacity: .9 }));
    g.appendChild(L(60.8, 47.4, 66.2, 47.4, .8, WARM, .22));
    g.appendChild(L(63, 44.6, 63, 40.8, .9, DET, .85));                                           // 蒸汽管
    g.appendChild(L(63, 40.8, 65.6, 40.3, .8, DET, .7));
    g.appendChild(L(66.2, 47.2, 69.8, 71.2, .4, WIRE, .1));                                       // 支索
    g.appendChild(L(65.6, 49.6, 64.8, 70.4, .45, '#02070b', .28));                                // 排水管

    /* ———— 9. 舰桥：四级台阶——主楼（梯形，越上越窄）→ 罗经平台（悬出 3）→
       驾驶室（斜前脸 + 四扇独立小窗）→ 指挥仪（两端测距臂）。
       旧版把这三样并成一个方块，1× 下就是"舰桥一个方块"。
       三脚桅的两根斜腿在这一节**最前面**画：让后面的舰桥块把它们挡住，
       只留露出剪影的两截——腿才读成"在舰桥后面"，不会像贴在窗上的两根斜杠 */
    g.appendChild(P('M145.2 36.4 L131.6 54.8 L132.9 54.8 L145.8 36.8 Z', HOUSE, { opacity: .95 }));
    g.appendChild(P('M145.6 36.4 L157.6 54.4 L156.3 54.4 L145 36.8 Z', HOUSE, { opacity: .95 }));

    g.appendChild(P('M130.6 69.8 L133.2 54.6 L155.2 54.2 L157.6 69.8 Z', HOUSE));                 // 主楼
    g.appendChild(P('M155.2 54.2 L157.6 69.8 L155.2 69.8 L153.2 54.3 Z', LIT, { opacity: .18 }));  // 前脸受光一窄条
    g.appendChild(P('M133.2 54.6 L155.2 54.2', null, { stroke: WARM, 'stroke-width': .9, fill: 'none', opacity: .3 }));
    g.appendChild(E('rect', { x: 134, y: 62, width: 3.2, height: 7.6, fill: DET, opacity: .8 }));   // 后门
    /* 主楼不是一块 15 单位高的空板：一道甲板折线 + 一部梯子，2.6× 下才看得见 */
    g.appendChild(L(132.3, 60.9, 156.4, 60.4, .5, '#02070b', .34));
    g.appendChild(L(132.3, 60.3, 156.4, 59.8, .4, WARM, .1));
    g.appendChild(L(150.2, 69.8, 150.2, 60.6, .4, DET, .5));
    g.appendChild(L(151.4, 69.8, 151.4, 60.6, .4, DET, .5));
    [62.6, 64.6, 66.6, 68.6].forEach(function (y) {
      g.appendChild(L(150.2, y, 151.4, y, .35, DET, .45));
    });
    g.appendChild(P('M133 54 L156 53.2 L156 54.4 L133 55.2 Z', DET, { opacity: .85 }));             // 罗经平台（只悬出 1，悬多了成一顶帽檐）
    g.appendChild(L(133.2, 53.9, 155.8, 53.2, .6, WARM, .24));
    g.appendChild(P('M136 54 L136.6 45.6 L151.4 45.2 L152.6 54 Z', HOUSE));                         // 驾驶室（斜前脸）
    [138, 141.6, 145.2, 148.4].forEach(function (x) {                                                // 四扇窗，不画成一条亮带
      g.appendChild(E('rect', { x: x, y: 47.4, width: 2.6, height: 2.2, fill: GLASS, opacity: .2 }));
      g.appendChild(E('rect', { x: x, y: 47.4, width: 2.6, height: 2.2, fill: 'none',
        stroke: '#02070b', 'stroke-width': .45, opacity: .55 }));
    });
    g.appendChild(L(136.6, 45.6, 151.4, 45.2, .8, WARM, .3));
    g.appendChild(P('M140 45.4 L140 38.6 L150.4 38.2 L150.6 45.4 Z', HOUSE));                        // 指挥仪
    g.appendChild(E('rect', { x: 137.6, y: 39.6, width: 4.2, height: 1.6, fill: DET, opacity: .85 })); // 测距臂
    g.appendChild(E('rect', { x: 147.8, y: 39.4, width: 4.2, height: 1.6, fill: DET, opacity: .85 }));
    g.appendChild(E('circle', { cx: 137.8, cy: 40.4, r: .55, fill: MET, opacity: .55 }));
    g.appendChild(E('circle', { cx: 151.8, cy: 40.2, r: .55, fill: MET, opacity: .55 }));
    g.appendChild(L(140, 38.6, 150.4, 38.2, .7, WARM, .26));
    g.appendChild(E('rect', { x: 151.6, y: 51.4, width: 6.4, height: 1.3, fill: DET, opacity: .85 })); // 探照灯平台
    g.appendChild(E('circle', { cx: 154.8, cy: 50.2, r: 1.5, fill: DET, opacity: .85 }));
    g.appendChild(E('circle', { cx: 154.5, cy: 50, r: .55, fill: WARM, opacity: .2 }));
    g.appendChild(E('rect', { x: 149.6, y: 42.6, width: 1.5, height: 1.7, fill: DET, opacity: .9 })); // 信号灯
    g.appendChild(E('circle', { cx: 150.3, cy: 43.4, r: .5, fill: WARM, opacity: .35 }));

    /* ———— 10. 三脚桅主杆（145.4，到 16.6）+ 后桅（64.8）：两根斜腿已在上节开头画。
       旧版两根桅各挑一根横担、上下一根等宽棍，1× 下像两根牙签 */
    g.appendChild(P('M144.4 38.2 L144.8 16.6 L145.8 16.6 L146.2 38.2 Z', HOUSE));
    g.appendChild(L(139.4, 27.4, 151.6, 27, 1.1, DET, .9));                                          // 桅横担
    g.appendChild(L(141, 22.4, 150.4, 22, .9, DET, .8));                                             // 桅桁
    g.appendChild(E('circle', { cx: 145.3, cy: 16.4, r: 2.4, fill: WARM, opacity: .06 }));
    g.appendChild(E('circle', { cx: 145.3, cy: 16.4, r: .85, fill: WARM, opacity: .45 }));
    g.appendChild(L(145, 18.4, 158.4, 52.6, .35, WIRE, .08));                                        // 支索
    g.appendChild(L(145.6, 18.4, 132.6, 54.4, .35, WIRE, .07));
    g.appendChild(L(145.2, 20.4, 140, 53.6, .3, WIRE, .06));                                         // 旗绳
    g.appendChild(P('M46.8 74 L47.2 41.4 L48.2 41.4 L48.8 74 Z', HOUSE));                          // 后桅（挪到后烟囱之后：实船后桅在两根烟囱的最后一根后面）
    g.appendChild(L(43, 47, 52.4, 46.6, 1, DET, .85));
    g.appendChild(E('circle', { cx: 47.7, cy: 41.2, r: .7, fill: WARM, opacity: .4 }));
    g.appendChild(L(47.6, 44, 110.2, 43.6, .35, WIRE, .09));

    /* ———— 11. 艏楼：栏杆 → 系缆桩 → 防浪板 → 锚机 / 锚链 / 锚链孔 → A 炮（前主炮）。
       艏楼是驱逐舰的"前脸"，旧版这里只有一个方块和一排栏杆。
       顺序有讲究：栏杆先画，炮管压在栏杆上面——反过来的话 1× 下读成"炮管被栏杆挡断" */
    var RAILX = [157, 162, 170, 178, 186, 193, 197];
    g.appendChild(P(line(RAILX.map(function (x) { return [x, +(sheerAt(x) - 1.7).toFixed(2)]; })), null,
      { stroke: WIRE, 'stroke-width': .5, fill: 'none', opacity: .28 }));
    RAILX.forEach(function (x) {
      g.appendChild(L(x, +(sheerAt(x) - 1.7).toFixed(2), x, sheerAt(x), .45, WIRE, .22));
    });
    [[181.4, 64.9], [190.4, 63.3]].forEach(function (b) {                                          // 系缆桩（原 173.6 那枚被 A 炮压住，挪到艏柱后）
      g.appendChild(E('rect', { x: b[0], y: b[1], width: 2.2, height: 2.4, fill: DET, opacity: .75 }));
    });
    g.appendChild(P('M180.4 66.6 L182.8 62.4 L183.6 62.8 L181.4 67.4 Z', DET, { opacity: .75 }));   // 防浪板
    g.appendChild(E('rect', { x: 186.4, y: 60.6, width: 7.6, height: 4, fill: DET, opacity: .85 })); // 锚机
    g.appendChild(E('ellipse', { cx: 188.8, cy: 62, rx: 1.5, ry: 1.2, fill: MET, opacity: .5 }));
    g.appendChild(E('line', { x1: 191.6, y1: 63.4, x2: 197.4, y2: 71.2, stroke: MET, 'stroke-width': .9,
      'stroke-dasharray': '1.1 1.3', opacity: .4 }));                                              // 锚链（点画，别画成一根实线）
    g.appendChild(E('ellipse', { cx: 197.4, cy: 71, rx: 1.5, ry: 2.1, fill: '#02070b', opacity: .95 })); // 锚链孔
    g.appendChild(E('ellipse', { cx: 197.4, cy: 71, rx: 1.5, ry: 2.1, fill: 'none',
      stroke: MET, 'stroke-width': .6, opacity: .18 }));
    /* A 炮与艉部 Y 炮**同尺寸**（实船是同一型双联炮座，艏艉各一）：
       旧稿 A 画到 17.4 宽、Y 只有 11.6，1× 下像前面蹲了一只大的 */
    g.appendChild(E('rect', { x: 166.4, y: 64.6, width: 10.6, height: 2.6, fill: DET, opacity: .7 })); // 炮座圈
    g.appendChild(P('M177.6 67.2 L177 60.6 L172.4 59.4 L166.8 59.8 L166 67.2 Z', TUR));
    g.appendChild(P('M177.6 67.2 L177 60.6 L174.2 60.3 L175 67.2 Z', LIT, { opacity: .2 }));    // 前斜面受光
    g.appendChild(P('M177 60.6 L172.4 59.4 L166.8 59.8', null,
      { stroke: WARM, 'stroke-width': .85, fill: 'none', opacity: .3 }));
    g.appendChild(P('M166.8 59.8 L166 67.2 L168 67.2 L168.6 59.9 Z', LIT, { opacity: .12 }));
    g.appendChild(barrel(177, 61.4, 187, 58.6, 1.3, .78, '#2b3c47'));      // 炮管抬高 15°：1× 下才和甲板线分开
    g.appendChild(barrel(177.2, 63.2, 187.4, 60.4, 1.15, .68, '#243440', .2));
    g.appendChild(L(177.8, 62, 186.4, 59.4, .45, '#02070b', .4));          // 炮管下的暗缝

    /* ———— 12. 甲板小物：通风筒两枚、绞盘一枚。
       舯部那只救生筏删了：两根烟囱一摆，舯部 68..110 整段被两座鱼雷管占满，
       筏子放哪儿都压管座，1× 下和管座抢同一个高度（旧稿两只并排就是这么糊掉的） */
    g.appendChild(E('rect', { x: 42.6, y: 70.8, width: 1.8, height: 2.4, fill: DET, opacity: .8 }));  // 舯部通风筒
    g.appendChild(E('ellipse', { cx: 43.5, cy: 70.7, rx: 1.4, ry: .6, fill: MET, opacity: .4 }));
    g.appendChild(E('rect', { x: 24, y: 70.6, width: 2, height: 2.4, fill: DET, opacity: .8 }));      // 艉部绞盘
    g.appendChild(E('ellipse', { cx: 25, cy: 70.5, rx: 1.4, ry: .6, fill: MET, opacity: .4 }));

    /* ———— 13. 受光：暖光只走真实折线——舷弧已在 ② 画过，这里补艏柱、艏甲板与舭部，
       不再画一条横贯全舰的直尺线 */
    g.appendChild(P('M184 62.6 L194 60.6 L201.5 59.4', null,
      { stroke: WARM, 'stroke-width': .9, fill: 'none', opacity: .34 }));
    g.appendChild(P('M201.3 62.2 L203.2 67 L202.4 79', null,
      { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .28 }));
    g.appendChild(P('M200.6 90 L198 98', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .14 }));
    return g;
  }


  window.TARANTO.art.def('hw.mem.ship.destroyer', destroyerGraphic);
})();
