/* zones/static/bg-top.js —— 上层：码头铺装（压顶石带 / 15 行石板 / 铸铁缆桩 / 系缆环 / 旧轨 / 窨井 / 水洼 / 裂缝）
   入参：target —— pave 层容器（#pave，独立 svg 根，整个压在 #scene 之上；由 zones/static/queue.js 传入）
   出参：无（只往 target 里 append；缆桩 / 轨道 / 井盖 / 水洼都是死物，不参与判档、不回传槽位）
   依赖：lib/kit.js（E / P / L / G / rnd / HORIZON / SEA_BOT / QUAY_BOT / WARM / RIM / COLD）
   局部系 x 0..1920、y SEA_BOT(748)..QUAY_BOT(1140)；落点与缩放归层序表，本文件不写 transform。

   第二版（2026-12-13）。旧版 82 行 / 726 节点，病是"一整片灰瓷砖"：
     · 每行共用同一套 132px 的 base 列 —— 竖缝在所有行同一个 x 上，错缝是假的；
     · 石块是纯平行四边形，四角尖、屏幕缝固定 1.2px：1× 读成"瓷砖贴图"，2× 读成几何练习；
     · 每块石头同一个明度（62·g+16 只有 ±3），冷暖只靠 34% 概率的 +8 tint；
     · 没有压顶石：水线与地面直接相切，748 处只有一条 2px 暖线，读成"地面浮在黑色虚空上"；
     · 三座缆桩是"方柱 + 圆盘"，没有收腰、没有颈箍、没有受光面，读成三个小凳；
     · 码头该有的东西一件都没有：系缆环 / 窨井 / 旧轨道 / 水洼 / 湿痕 / 岸沿盐霜。
   本版：
     · 15 行指数行距（远端 13px / 近端 44px），每行有自己的石料（rowW 100..190）；
     · 八点切角 + 顶棱高光（66% 石块 / #87765f）+ 底边影 + 斜向落日扫光（paveDiag 左下 0 → 右上 .105）；
     · 压顶石带只露 8px 顶面（再厚就读成木栅栏），外缘一条"不许衰减"的暖线替码头收口；
     · 铸铁缆桩（座盘→收腰→颈箍→翻出顶盘）/ 系缆环 / 旧轨（T=5.2，轨身 #1c2529）/
       窨井（8 辐条）/ 水洼（暗水底 + 上缘天光弧）/ 裂缝与铁栓。

   六条硬约束（都踩过）：
   1. 一切都在 y ≥ TOP 一带：pave 是独立 svg 根、整个压在 #scene 上，画过 748 就会盖住海面和浮标
      （只允许 741..748 那条 7px 暗带压住水面，它替码头收口；桩顶也不许探过水线）。
   2. 缝按"世界坐标"给：世界缝 1.7..3.8（baseGap = 2.4*(0.7..1.6)），屏幕上远 1.0px / 近 3.5px。
      若按屏幕固定 1.2px，近处石缝细得像铅笔线，整片读成一块地毯（旧版的病）。
   3. 石块的世界宽度按"行"变，不是按"近远"恒定：每行 rowW = 100 + R()*90，单块再 ×0.72..1.28；
      屏幕尺寸全部交给透视。行与行换石料是真的，错缝才是真的。
   4. 受光边只描顶边（朝水一侧），且只给 66% 的石块：色 #87765f、opacity .07..0.17，
      主因是 sunT（朝太阳一侧更亮）。左右竖边一律不描（会读成描边）。
   5. 缆桩必须落在临水第一行（底 796..806，高 43..47）：三座桩的 x 不动（146 / 612 / 1188 是
      README 一·八 的系泊锚点），只换画法；桩顶不许探过 748，否则会盖掉浮标与常驻舰的船底。
   6. 立绘站位（x 1300..1803 / y 572..1052）里不放井盖、水洼、桩：她会盖住 3/4，露出来的
      半个井盖读成"她站在井上"。这一带只留干净石板 + 落日那三团暖斑。
*/
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, rnd = K.rnd;
  var HORIZON = K.HORIZON, SEA_BOT = K.SEA_BOT, QUAY_BOT = K.QUAY_BOT;
  var WARM = K.WARM, RIM = K.RIM;

  var W = 1920;
  var EDGE = SEA_BOT;            // 748 码头前沿（水线，压顶石外缘）
  var TOP = EDGE + 8;            // 756 铺装起点（压顶石内缘）—— 压顶石只露 8px 顶面；
                                 // 旧稿给 30px、改到 14px 仍是"一整块竖面"，读成木栅栏
  var VPY = HORIZON;             // 566 灭点高度（与 bg-far / bg-mid / dyn.sea 同一条）
  var VPX = 960;                 // 灭点横坐标
  var BOT = QUAY_BOT;            // 1140（画面底 1080 之外，最后两行落画外）
  var SUNX = 1352;               // 落日（日盘 / 落日水道 / 取暖斑都吃它）
  var ROWS = 15;                 // 铺装行数（20 行时近处只有 31px 高，整片读成地板条；17 行仍偏碎 → 15）
  var KEXP = 1.30;               // 行距指数：远端 13px、近端 44px

  /* 数字格式化：坐标 1 位、透明度 2 位（bg-mid 的 f/fo 教训：合用一个，.09 会被五入成 .1） */
  function f(v) { return (Math.round(v * 10) / 10).toString(); }
  function fo(v) { return (Math.round(v * 100) / 100).toString(); }

  /* 行分布：y = TOP + (BOT−TOP)·(e^(K·d)−1)/(e^K−1)
     比 pow(d,1.9) 稳：后者第一行只有 2px（等于没有第一行），本式远端 9px、近端 31px。 */
  function yOf(d) { return TOP + (BOT - TOP) * (Math.exp(KEXP * d) - 1) / (Math.exp(KEXP) - 1); }

  /* 透视：屏幕 x ↔ 世界 x（y 处的缩放 = (y−VPY)/(BOT−VPY)） */
  function scaleAt(y) { return (y - VPY) / (BOT - VPY); }
  function rayX(bx, y) { return VPX + (bx - VPX) * scaleAt(y); }
  function worldX(x, y) { return VPX + (x - VPX) / scaleAt(y); }

  /* 一块石头的填充色：远近明度 + 左右冷暖 + 单块抖动 + 1% 亮补丁 / 4% 暗补丁。
     远近：远 31..38（暗灰）→ 近 52..60（暖灰）；冷暖由 x 到 SUNX 的距离给，左岸只一点点暖。 */
  function stoneColor(R, near, cx) {
    var g = 0.18 + 0.82 * Math.pow(near, 0.62);
    var lum = 26 + 30 * g;
    var sunT = 1 - Math.min(1, Math.abs(cx - SUNX) / 1300);
    // 暖必须能"看见"：r 比 b 高 6..8 才是黄昏的暖灰；旧稿 8*warm 最多 +3，整片读成水泥。
    // 上限再压到 .74 —— 0.5+0.5g（warm=1）在 2.4× 下是"咖啡色木板"，不是石头
    var warm = sunT * (0.34 + 0.40 * g);
    var jit = (R() - 0.5) * (5 + 8 * near);         // ±2.5 远 / ±6.5 近：整片要连续，不许读成马赛克
    var roll = R();
    // 补丁石：只许"稍浅 / 稍深一档"。旧稿给 +14..30，4% 概率就把地面撒成一片白瓷砖
    if (roll < 0.01) jit += 5 + R() * 3;
    else if (roll < 0.05) jit -= 8 + R() * 6;
    if (jit < -12) jit = -12;                        // 暗补丁不许把远端压成黑洞
    var r = Math.max(9, Math.round(lum + jit + 10 * warm));
    var gg = Math.max(7, Math.round(lum + jit + 3.5 * warm));
    var b = Math.max(7, Math.round(lum + jit - 5 * warm + 4));   // +4：把石头的冷灰找回来
    return 'rgb(' + r + ',' + gg + ',' + b + ')';
  }

  /* 平滑闭合轮廓：水洼 / 湿痕用。Q 的控制点取顶点、终点取两顶点中点，12 点就够圆。 */
  function smoothClosed(pts) {
    var n = pts.length, d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      d += ' Q' + f(p[0]) + ' ' + f(p[1]) + ' ' + f((p[0] + q[0]) / 2) + ' ' + f((p[1] + q[1]) / 2);
    }
    return d + ' Z';
  }

  /* 一块石板的八点路径：四角各切 1–3px（凿边），上下边带自己的抖动。
     切角是关键：纯梯形在 2× 下是"几何练习"，切完才读成"被凿过的石头"。
     左边缘从 (xa0,yTop) 到 (xa1,yBot)、右边缘从 (xb0,yTop) 到 (xb1,yBot) —— 两条都向灭点收。 */
  function stonePath(xa0, xa1, xb0, xb1, yTop, yBot, c) {
    return 'M' + f(xa0 + c) + ' ' + f(yTop) +
      ' L' + f(xb0 - c) + ' ' + f(yTop) +
      ' L' + f(xb0) + ' ' + f(yTop + c) +
      ' L' + f(xb1) + ' ' + f(yBot - c) +
      ' L' + f(xb1 - c) + ' ' + f(yBot) +
      ' L' + f(xa1 + c) + ' ' + f(yBot) +
      ' L' + f(xa1) + ' ' + f(yBot - c) +
      ' L' + f(xa0) + ' ' + f(yTop + c) + ' Z';
  }

  /* ================= 压顶石带（748..778）：码头之唇 =================
     一排横向长石，长边平行水线（水平）、短边指向灭点（射线）。
     读到的是顶面（低角度只看 5–6px 的顶面）＋ 竖缝 ＋ 内缘一道台阶影。
     外缘一条暖线是全幅唯一的"不许衰减"的暖：它替码头收口（与 bg-far 的 sk2-seam 同工）。 */
  function coping(R, frag) {
    var yA = EDGE - 0.6;            // 外缘（贴水）
    var yB = EDGE + 3.4;            // 顶面后沿（折向内的棱）
    var yC = EDGE + 8;              // 内缘（与铺装交界）
    var wL = worldX(-260, EDGE + 7), wR = worldX(W + 260, EDGE + 7);
    var bx = wL - R() * 200;
    var G = 2.1;                    // 世界缝（屏幕 ≈ 0.7px）

    while (bx < wR) {
      var bw = 100 + R() * 110;     // 1.3–2.7m 一条，太宽会读成"一块整板"
      var bx1 = bx + bw;
      var xa0 = rayX(bx, yA), xb0 = rayX(bx1, yA);
      var xa1 = rayX(bx, yC), xb1 = rayX(bx1, yC);
      if (xb0 < -40 || xa1 > W + 40) { bx = bx1 + G; continue; }

      var cx = (xa0 + xb0) / 2;
      var sunT = 1 - Math.min(1, Math.abs(cx - SUNX) / 1300);
      // 顶面：与铺装同一档、只高一点。旧稿 40..48 比铺装亮两档，整条带子跳出来；
      // 28 又偏低（压顶石被湿带吃掉，码头没有"唇"）—— 30 档、靠外缘暖线收口
      var lum = 30 + 4 * sunT + (R() - 0.5) * 6;
      var col = 'rgb(' + Math.round(lum + 4 * sunT) + ',' + Math.round(lum + 2 * sunT) + ',' + Math.round(lum - 2 * sunT + 5) + ')';
      frag.push(P(stonePath(xa0, xa1, xb0, xb1, yA, yC, 1.4), col));

      // 顶面后沿一条暗（顶面折向内侧的棱）
      frag.push(L(xa0, yB, xb0, yB, 0.9, '#0a1014', 0.32));
      // 外缘受光：这一线是全幅唯一"不许衰减"的暖（码头之唇）
      frag.push(L(xa0, yA + 0.4, xb0, yA + 0.4, 1.2, RIM, 0.16 + 0.14 * sunT));
      // 外缘的"被浪打湿"：压住暖线的下半
      frag.push(L(xa0, yA + 1.9, xb0, yA + 1.9, 1.5, '#0a1418', 0.32));
      // 内缘台阶影：与铺装之间一道深缝（比顶边暖线粗，压住压顶石的"唇"）
      frag.push(L(xa1 + 0.4, yC, xb1 - 0.4, yC, 2.0, '#04080b', 0.62));
      // 竖缝
      frag.push(L(xa1, yA + 0.6, xa1, yC - 0.3, 0.9, '#05090c', 0.62));
      // 盐霜 / 白华：30% 一块，顶面靠外缘一条极淡的白
      if (R() < 0.30) {
        frag.push(L(xa0 + 5, yA + 1.9, xb0 - 5, yA + 1.9, 0.6, '#cfd8da', 0.05 + R() * 0.05));
      }
      // 缺角：8% 一块，内缘被磕掉一个口
      if (R() < 0.08) {
        var kx = xa1 + (xb1 - xa1) * (0.3 + R() * 0.4);
        frag.push(P('M' + f(kx) + ' ' + f(yC) + ' L' + f(kx + 2.2) + ' ' + f(yC - 2.4) + ' L' + f(kx + 5.0) + ' ' + f(yC) + ' Z',
          '#0a0f13', { opacity: 0.55 }));
      }
      bx = bx1 + G;
    }
  }

  /* ================= 铺装主体（762..1140）：三层，明度不许并层 =================
     · 远带（near < 0.10，约 2 行）：石块并大（1.6 倍），只填充不描边 —— 读成"糊在远处的一片灰"
     · 中带（0.10..0.45，约 8 行）：本行均宽 ×0.72..1.28，描顶边受光 + 顶棱窄面；
     · 近带（> 0.45，约 7 行）：同上 + 底边影 + 偶发划痕 / 凹坑。
     错缝是真的：每一行有自己的均宽（rowW）、自己的起点、自己的宽度序列；
     6% 大石被"劈"成两小块（双缝）。 */
  function paveRows(R, frag) {
    for (var r = 0; r < ROWS; r++) {
      var y0 = yOf(r / ROWS), y1 = yOf((r + 1) / ROWS);
      if (y0 > 1080 + 26) continue;                     // 完全出画的行不画
      // 整行一起抖 ±3.6px：行距不再等宽，横向缝的"尺子感"就没了（纵缝仍各归各行）
      var hj = (R() - 0.5) * Math.min(3.6, (y1 - y0) * 0.24);
      y0 += hj; y1 += hj;
      var near = (y0 - TOP) / (BOT - TOP);
      var wL = worldX(-300, y0), wR = worldX(W + 300, y0);
      // 本行均宽（世界）：100..190，行与行不一样 —— 真实铺装是分片换石料的
      var rowW = 100 + R() * 90;
      if (near < 0.10) rowW *= 1.5;                     // 最远两行：并大，读成"糊在远处的一片灰"
      var baseGap = 2.4 * (0.7 + R() * 0.9);             // 世界缝 1.7..3.8（近处屏幕 1.5..3.5px，2.4× 下不成"黑描边"）
      var bx = wL - R() * 280;
      var rowTop = y0 + (r === 0 ? 1.0 : 1.0 + R() * 1.8);
      var rowBot = y1 - 0.5 - R() * 1.3;
      if (rowBot - rowTop < 2.0) continue;

      while (bx < wR) {
        var bw = rowW * (0.72 + R() * 0.56);
        var parts = 1;
        if (R() < 0.055 && bw > 130) parts = 2;          // 6%：大石被劈成两小块（出现双缝）
        var pw = bw / parts;
        for (var p = 0; p < parts; p++) {
          var bx0 = bx + p * pw, bx1 = bx + (p + 1) * pw - (parts > 1 ? 1.6 : 0);
          if (bx1 <= bx0) continue;
          // 每块自己的顶边 / 底边：横向缝不是一条直线（±2.6 / ±1.8）
          var ya = rowTop + (R() - 0.5) * 2.6;
          var yb = rowBot + (R() - 0.5) * 1.8;
          if (ya < y0 - 0.4) ya = y0 - 0.4;
          if (yb > y1 - 0.2) yb = y1 - 0.2;
          var xa0 = rayX(bx0, ya), xb0 = rayX(bx1, ya);
          var xa1 = rayX(bx0, yb), xb1 = rayX(bx1, yb);
          if (xb1 < -40 || xa0 > W + 40) { continue; }

          var cx = (xa0 + xb0) / 2;
          // 切角：远 1.0px、近 4.4px，且每块自己再抖 ±45% —— 尖角平行四边形是"瓷砖"的死因
          var c = (1.0 + 3.4 * near) * (0.65 + R() * 0.9);
          frag.push(P(stonePath(xa0, xa1, xb0, xb1, ya, yb, c), stoneColor(R, near, cx)));

          if (near > 0.12 && R() < 0.66) {
            // 顶棱高光带：石高的 1/5（最多 4px）一条窄面。只给 66% 的石头 ——
            // 每块都描就成了一排"砖的上沿"，稀疏才读成"哪几块正好迎着落日"。
            // 色要贴着石色（#87765f）：偏亮的 #9a8168 在 2.4× 下是一圈"贴膜描边"
            var ch = Math.min(4.2, (yb - ya) * 0.22);
            var sunT2 = 1 - Math.min(1, Math.abs(cx - SUNX) / 1300);
            frag.push(P('M' + f(xa0 + c * 0.8) + ' ' + f(ya + 0.3) +
              ' L' + f(xb0 - c * 0.8) + ' ' + f(ya + 0.3) +
              ' L' + f(xb0 - c * 1.4) + ' ' + f(ya + ch) +
              ' L' + f(xa0 + c * 1.4) + ' ' + f(ya + ch) + ' Z',
              '#87765f', { opacity: fo(0.07 + 0.10 * (1 - near * 0.55) * (0.3 + 0.7 * sunT2)) }));
          }
          if (near > 0.20) {
            // 底边影：石面下缘压进缝里（与下一块的顶棱高光成"亮—暗"一对）。
            // 只给近处（>0.45）时中段一片平，读成地砖 —— 提到 >0.20
            frag.push(L(xa1 + c, yb, xb1 - c, yb, 1.1, '#04070a', 0.24 + 0.12 * near));
          }
          if (R() < 0.09) {
            // 石面斑：一块深色的水渍 / 石料本色差（8%，1× 是石面上的"脏"，2× 是一块斑）
            var mx0 = xa0 + (xb0 - xa0) * (0.14 + R() * 0.48);
            var my0 = ya + (yb - ya) * (0.32 + R() * 0.3);
            frag.push(E('ellipse', { cx: f(mx0), cy: f(my0), rx: f((xb0 - xa0) * (0.14 + R() * 0.22)),
              ry: f(Math.max(1.2, (yb - ya) * 0.20)), fill: '#0a0e11', opacity: fo(0.05 + R() * 0.06) }));
          }
          if (near > 0.32 && R() < 0.10) {
            // 凿痕：一道和石面同向的短槽（2× 才见）
            var hx = xa0 + (xb0 - xa0) * (0.18 + R() * 0.5);
            var hy = ya + (yb - ya) * (0.2 + R() * 0.5);
            frag.push(L(hx, hy, hx + 4 + R() * 9, hy + (R() - 0.5) * 1.4, 0.9, '#0a0f12', 0.14 + R() * 0.10));
          }
        }
        bx += bw + baseGap * (0.85 + R() * 0.5);
      }

      // 缝里的湿光：每行 2–4 处，一段几十像素的暖线，读成"石缝里嵌着夕照"
      if (near > 0.16) {
        var m = 2 + Math.floor(R() * 3);
        for (var j = 0; j < m; j++) {
          var sx = -120 + R() * (W + 240);
          var sw = 36 + R() * 130;
          frag.push(L(sx, y1 - 1.2, sx + sw, y1 - 1.2, 0.9, WARM, 0.05 + R() * 0.10));
        }
      }
      // 被灰浆填死的缝：每行 3–6 处，打破"整圈缝都黑"的网格（真实老铺装总有几道灌了灰）
      if (near > 0.12) {
        var gm = 3 + Math.floor(R() * 4);
        for (var j2 = 0; j2 < gm; j2++) {
          var gx = -100 + R() * (W + 200);
          var gw = 18 + R() * 56;
          frag.push(L(gx, y1 - 0.9, gx + gw, y1 - 0.9, 1.1, '#33332b', 0.12 + R() * 0.10));
        }
      }
    }
  }

  /* ================= 缆桩（铸铁蘑菇桩）=================
     局部系：底座在 (0,0)、向上生长。座盘 → 收腰桩身 → 颈箍 → 翻出的顶盘。
     1× 读"一根有帽的矮柱"，2× 才看到颈箍、锈痕、右缘暖边。 */
  function bollard(s) {
    var g = E('g', { transform: 'scale(' + s + ')' });
    g.appendChild(E('ellipse', { cx: 1.4, cy: 3.6, rx: 20, ry: 5.2, fill: '#03070a', opacity: .52 }));
    g.appendChild(E('ellipse', { cx: 0, cy: 1.2, rx: 15.6, ry: 4.0, fill: WARM, opacity: .07 }));
    // 座盘：八角矮台，上沿受光
    g.appendChild(P('M-15.6 0.4 L-13.4 -4.6 L13.4 -4.6 L15.6 0.4 Z', '#1a2229'));
    g.appendChild(E('ellipse', { cx: 0, cy: -4.6, rx: 13.4, ry: 3.7, fill: '#222c33' }));
    g.appendChild(P('M-13.4 -4.6 Q0 -7.4 13.4 -4.6', null, { stroke: RIM, 'stroke-width': 0.9, fill: 'none', opacity: 0.24 }));
    // 桩身：下粗上收（腰 15.4 → 颈 12.6）
    g.appendChild(P('M-9.4 -4.6 L-8.9 -13 L-7.5 -30 L-6.3 -37.4 L6.3 -37.4 L7.5 -30 L8.9 -13 L9.4 -4.6 Z',
      '#0d151b'));
    // 颈箍：一道凸环 + 上沿受光
    g.appendChild(E('rect', { x: -7.3, y: -36.2, width: 14.6, height: 4.0, rx: 1.1, fill: '#162028' }));
    g.appendChild(L(-7.3, -36.2, 7.3, -36.2, 0.7, RIM, 0.20));
    // 顶盘：翻出的蘑菇帽
    g.appendChild(P('M-8.4 -37.4 L-7.2 -43.4 Q0 -45.8 7.2 -43.4 L8.4 -37.4 Z', '#111920'));
    g.appendChild(E('ellipse', { cx: 0, cy: -43.6, rx: 7.3, ry: 2.3, fill: '#1e282f' }));
    g.appendChild(P('M0.4 -45.8 Q4.6 -45.2 7.2 -43.4', null, { stroke: RIM, 'stroke-width': 0.9, fill: 'none', opacity: 0.34 }));
    // 右缘暖边（朝太阳的一侧）／左缘冷影
    g.appendChild(L(8.6, -7.4, 6.4, -37, 0.8, RIM, 0.26));
    g.appendChild(L(-9.1, -5.6, -6.2, -37, 1.1, '#04080b', 0.55));
    // 锈痕：两条极淡的竖线（2× 才见）
    g.appendChild(L(-3.4, -9, -3.9, -30, 0.7, '#6b4a33', 0.13));
    g.appendChild(L(3.0, -12, 3.4, -28, 0.6, '#5c4130', 0.10));
    return g;
  }

  /* 三座主桩的落点（x 是 README 一·八 的系泊锚点，不动；y 是临水第一行的地面） */
  var BOLLARDS = [[146, 797, 0.96], [612, 806, 1.02], [1188, 800, 0.94]];
  /* 第二版这里曾有一座 s=1.42 的近景桩（433,1026）：放大后颈箍/顶盘的比例全变，
     1× 读成"一根路灯杆"，而且 433 不在 146 号桩的系泊线上 —— 撤掉，近处留给石面自己。 */

  /* ================= 系缆环（嵌在压顶石顶面的铁环）=================
     低角度下环口读成一个小椭圆：石面凹槽 + 露出上半的环 + 环上缘受光 + 环下的影子。
     尺寸故意压在 9px 宽以内：1× 是一粒铁，2× 才认出是环。 */
  function mooringRing(frag, x, y, s) {
    frag.push(E('ellipse', { cx: f(x), cy: f(y), rx: f(9.2 * s), ry: f(3.4 * s), fill: '#080d11', opacity: 0.58 }));
    frag.push(E('ellipse', { cx: f(x), cy: f(y + 0.2), rx: f(7.4 * s), ry: f(3.6 * s), fill: 'none',
      stroke: '#39454c', 'stroke-width': f(1.5 * s), opacity: 0.78 }));
    frag.push(P('M' + f(x - 6.3 * s) + ' ' + f(y - 2.1 * s) + ' Q' + f(x) + ' ' + f(y - 5.2 * s) + ' ' + f(x + 6.3 * s) + ' ' + f(y - 2.1 * s),
      null, { stroke: RIM, 'stroke-width': 0.8, fill: 'none', opacity: 0.30 }));
    frag.push(E('ellipse', { cx: f(x), cy: f(y + 1.6 * s), rx: f(8.2 * s), ry: f(2.1 * s), fill: '#04121a', opacity: 0.26 }));
    // 环两侧的石面锚座（两粒深色小方块）
    frag.push(E('rect', { x: f(x - 10.4 * s), y: f(y - 1.2 * s), width: f(2.6 * s), height: f(2.4 * s), fill: '#161d22', opacity: 0.8 }));
    frag.push(E('rect', { x: f(x + 7.8 * s), y: f(y - 1.2 * s), width: f(2.6 * s), height: f(2.4 * s), fill: '#161d22', opacity: 0.8 }));
  }

  /* ================= 窨井盖（tombino）=================
     透视里是扁椭圆：外圈石框 → 盖体 → 两圈同心线 → 8 根辐条 → 中心小圆。
     上缘一条受光，是"这块铁在夕照里"的唯一记号。 */
  function manhole(frag, cx, cy, s) {
    var i, a;
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy), rx: f(31 * s), ry: f(10.6 * s), fill: '#080c10', opacity: 0.34 }));
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy), rx: f(29 * s), ry: f(9.6 * s), fill: '#30383b' }));
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy), rx: f(26.4 * s), ry: f(8.6 * s), fill: '#242c30' }));
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy), rx: f(20 * s), ry: f(6.4 * s), fill: 'none',
      stroke: '#0d1317', 'stroke-width': 1.1, opacity: 0.8 }));
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy), rx: f(12.4 * s), ry: f(3.9 * s), fill: 'none',
      stroke: '#0d1317', 'stroke-width': 0.9, opacity: 0.7 }));
    for (i = 0; i < 8; i++) {
      a = Math.PI / 8 + i * Math.PI / 4;
      frag.push(L(cx + Math.cos(a) * 6.4 * s, cy + Math.sin(a) * 2.0 * s,
        cx + Math.cos(a) * 24.6 * s, cy + Math.sin(a) * 8.0 * s, 0.9, '#101619', 0.55));
    }
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy), rx: f(3.6 * s), ry: f(1.2 * s), fill: '#121a1e' }));
    frag.push(P('M' + f(cx - 24 * s) + ' ' + f(cy - 2.4 * s) + ' Q' + f(cx) + ' ' + f(cy - 9.8 * s) + ' ' + f(cx + 24 * s) + ' ' + f(cy - 2.4 * s),
      null, { stroke: RIM, 'stroke-width': 1.1, fill: 'none', opacity: 0.36 }));
    // 井盖外侧的一圈湿（渗水）
    frag.push(E('ellipse', { cx: f(cx), cy: f(cy + 2 * s), rx: f(38 * s), ry: f(13 * s), fill: '#060a0d', opacity: 0.16 }));
  }

  /* ================= 旧轨道（门座吊车行走轨，横贯全幅）=================
     两条钢轨：底影 → 轨身 → 轨面冷光 → 靠太阳一侧的暖线；每 300px 一道轨缝。
     压在石板上（轨底两侧各一条 1px 暗），不参与判档：GUP 的岸桥在对岸 far-dock 层，这条是近岸的旧轨。 */
  function rail(frag) {
    var Y1 = 808.0, Y2 = 822.0, T = 5.2;
    [Y1, Y2].forEach(function (y) {
      frag.push(E('rect', { x: -40, y: f(y + T - 0.6), width: W + 80, height: 3.4, fill: '#04070a', opacity: 0.30 }));
      // 轨身：别给 #0a1014 那样一条纯黑 —— 两条 5px 高的黑杠横贯全屏，1× 读成"地上两道沟"
      frag.push(E('rect', { x: -40, y: f(y), width: W + 80, height: T, fill: '#1c2529' }));
      // 轨顶面：钢的冷光，靠太阳的一侧才有暖（.30 冷 + .16 暖，别给成一根白线）
      frag.push(E('rect', { x: -40, y: f(y + 0.4), width: W + 80, height: 1.8, fill: '#666e74', opacity: 0.30 }));
      frag.push(E('rect', { x: -40, y: f(y + 0.4), width: W + 80, height: 1.4, fill: WARM, opacity: 0.16 }));
      frag.push(E('rect', { x: -40, y: f(y + T), width: W + 80, height: 1.1, fill: '#05090c', opacity: 0.55 }));
    });
    // 轨缝 + 道钉
    for (var x = 40; x < W; x += 300) {
      frag.push(E('rect', { x: x, y: Y1 - 0.5, width: 1.4, height: T + 1, fill: '#05090c', opacity: 0.7 }));
      frag.push(E('rect', { x: x, y: Y2 - 0.5, width: 1.4, height: T + 1, fill: '#05090c', opacity: 0.7 }));
      frag.push(E('rect', { x: x + 6, y: Y1 + T + 1.2, width: 5.2, height: 2.0, fill: '#0b1216', opacity: 0.6 }));
      frag.push(E('rect', { x: x + 6, y: Y2 + T + 1.2, width: 5.2, height: 2.0, fill: '#0b1216', opacity: 0.6 }));
    }
    // 轨间的一道旧槽（两轨中间填着碎石与土，比轨身更暗）
    frag.push(E('rect', { x: -40, y: Y1 + T + 1.4, width: W + 80, height: 3.2, fill: '#05080b', opacity: 0.26 }));
  }

  /* ================= 水洼 =================
     fill 吃三种渐变（冷 / 中性 / 暖），上缘一条反光、下缘一条湿边、外面一圈"石头湿了"。
     ⚠ 不许用"多个半透明椭圆叠"做反光（项目里两处注释都记着这个坑：会出现同心圈纹）。 */
  function puddle(frag, cx, cy, rx, ry, R, kind) {
    var i, a, pts = [], n = 18;
    for (i = 0; i < n; i++) {
      a = i / n * Math.PI * 2;
      var wob = 1 + (R() - 0.5) * 0.52;               // 0.52：边界要碎
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob]);
    }
    var d = smoothClosed(pts);
    // ① 边缘：同一条轮廓向外描一圈暗（"石头湿了"）—— 别用第二层大椭圆，
    //    两层椭圆叠起来在 1× 下就是一块"双色饼干"（旧稿的水洼读成色块就是这个原因）
    frag.push(P(d, null, { stroke: '#05090c', 'stroke-width': 2.2, opacity: 0.10 }));
    // ② 水底：只比石头暗一档。整块铺"上亮下暗"的渐变会让扁椭圆读成一块贴片 ——
    //    水洼的"镜面感"靠上缘那道天光，不靠本体（第一版把渐变当本体，三个水洼成了三块铜片）
    frag.push(P(d, '#232b30'));
    // ③ 天光：贴着上缘的一条弧（只覆盖 60% 宽），像天空/落日映在水面
    var sky = kind === 'pavePudWarm' ? '#e6b184' : '#a8bcc6';
    frag.push(P('M' + f(cx - rx * 0.48) + ' ' + f(cy - ry * 0.06) +
      ' Q' + f(cx - rx * 0.06) + ' ' + f(cy - ry * 0.62) + ' ' + f(cx + rx * 0.44) + ' ' + f(cy - ry * 0.24),
      null, { stroke: sky, 'stroke-width': f(3.4 + ry * 0.10), fill: 'none', opacity: 0.20, 'stroke-linecap': 'round' }));
    // ④ 横反光：两条不规则的短线（不是椭圆；椭圆的高光在 1× 下就是一个亮点）
    for (i = 0; i < 2; i++) {
      var sy = cy - ry * 0.16 + i * ry * 0.34;
      var sx = cx - rx * (0.26 + R() * 0.12);
      var sw = rx * (0.30 + R() * 0.26);
      frag.push(P('M' + f(sx) + ' ' + f(sy) + ' L' + f(sx + sw) + ' ' + f(sy + (R() - 0.5) * 1.2), null, {
        stroke: sky, 'stroke-width': f(0.9 + R() * 0.7), opacity: fo(0.08 + R() * 0.07), 'stroke-linecap': 'round'
      }));
    }
    // ⑤ 下缘一条湿边（水与石的接触线）
    frag.push(P('M' + f(cx - rx * 0.7) + ' ' + f(cy + ry * 0.66) + ' Q' + f(cx) + ' ' + f(cy + ry * 0.92) + ' ' + f(cx + rx * 0.7) + ' ' + f(cy + ry * 0.66),
      null, { stroke: '#05090c', 'stroke-width': 1.4, fill: 'none', opacity: 0.24 }));
  }

  /* ================= 组装 ================= */
  function buildPave(target) {
    var R = rnd(20261213);        // 12-13：与 bg-mid 第二版同一天，换种子 = 换一组石缝
    var frag = [];

    /* ── defs：湿 / 三种水洼 / 落日扫过地面 / 边缘收暗 ── */
    frag.push(E('linearGradient', { id: 'paveWet', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#050b0f', 'stop-opacity': '.26' }),
      E('stop', { offset: '22%', 'stop-color': '#050b0f', 'stop-opacity': '.12' }),
      E('stop', { offset: '100%', 'stop-color': '#050b0f', 'stop-opacity': '0' })
    ]));
    /* 水洼不再用"上亮下暗"的整块渐变（扁椭圆里它就是一块贴片），只留暗水底 + 天光弧，
       所以这一段 defs 撤掉：少三个渐变，也少一处"两套画法并存"的坑 */
    frag.push(E('radialGradient', { id: 'paveSun', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffcf94', 'stop-opacity': '.13' }),
      E('stop', { offset: '52%', 'stop-color': '#ffc186', 'stop-opacity': '.055' }),
      E('stop', { offset: '100%', 'stop-color': '#ffc186', 'stop-opacity': '0' })
    ]));
    frag.push(E('linearGradient', { id: 'paveVinL', x1: 0, y1: 0, x2: 1, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#04080b', 'stop-opacity': '.24' }),
      E('stop', { offset: '100%', 'stop-color': '#04080b', 'stop-opacity': '0' })
    ]));
    frag.push(E('linearGradient', { id: 'paveVinR', x1: 0, y1: 0, x2: 1, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#04080b', 'stop-opacity': '0' }),
      E('stop', { offset: '100%', 'stop-color': '#04080b', 'stop-opacity': '.22' })
    ]));
    frag.push(E('linearGradient', { id: 'paveVinB', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#04080b', 'stop-opacity': '0' }),
      E('stop', { offset: '100%', 'stop-color': '#04080b', 'stop-opacity': '.20' })
    ]));
    frag.push(E('linearGradient', { id: 'paveFarSun', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#ffcf9a', 'stop-opacity': '.05' }),
      E('stop', { offset: '44%', 'stop-color': '#ffcf9a', 'stop-opacity': '.02' }),
      E('stop', { offset: '100%', 'stop-color': '#ffcf9a', 'stop-opacity': '0' })
    ]));
    /* 斜向的落日扫射：左下 0 → 右上 .10。没有这一层，地面就是"一片没有光源方向的灰"，
       左半边永远是水泥色 —— 它是"黄昏"在地面上的骨架，不是可选的装饰。 */
    frag.push(E('linearGradient', { id: 'paveDiag', x1: 0.08, y1: 1, x2: 0.92, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#ffc98f', 'stop-opacity': '0' }),
      E('stop', { offset: '46%', 'stop-color': '#ffc98f', 'stop-opacity': '.035' }),
      E('stop', { offset: '100%', 'stop-color': '#ffc98f', 'stop-opacity': '.105' })
    ]));
    frag.push(E('linearGradient', { id: 'paveSeam', x1: 0, y1: 0, x2: 1, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#ffc99a', 'stop-opacity': '.20' }),
      E('stop', { offset: '52%', 'stop-color': '#ffc99a', 'stop-opacity': '.34' }),
      E('stop', { offset: '100%', 'stop-color': '#ffd0a2', 'stop-opacity': '.52' })
    ]));

    /* ── ① 整片底色（就是"缝"的颜色）：石头盖上去，缝自然露出来。
       不能给纯黑 #070b0e：20 行×每行 20 块的纯黑缝会织成一张"砖网"，
       给 #0f1417（比石头暗部只深一档）才读成"石缝里的湿泥"。 ── */
    frag.push(E('rect', { x: 0, y: EDGE - 7, width: W, height: BOT - EDGE + 90, fill: '#1a1e21' }));

    /* ── ② 压顶石带 + 系缆环（环嵌在顶面上） ── */
    coping(R, frag);
    mooringRing(frag, 470, EDGE + 9.5, 1.0);
    mooringRing(frag, 1046, EDGE + 9.5, 0.94);

    /* ── ③ 铺装主体（远 → 近） ── */
    paveRows(R, frag);

    /* ── ③′ 石面的斑驳：90 条随机短线（不按石块），把"每块一个平色"打散。
       这一层没有结构、只有"脏"：1× 看是整片石面的起伏，2× 才看出是一道道擦痕。 ── */
    for (var si = 0; si < 90; si++) {
      var sx0 = R() * W;
      var sy0 = TOP + R() * (1080 - TOP);
      var sw0 = 3 + R() * 13;
      frag.push(L(sx0, sy0, sx0 + sw0, sy0 + (R() - 0.5) * 1.4, 0.8 + R() * 1.0,
        R() < 0.35 ? '#d3ac80' : '#080c0f', 0.03 + R() * 0.05));
    }

    /* ── ③″ 斜向的落日光（全幅，一端在左下不受光、一端在右上贴太阳） ── */
    frag.push(E('rect', { x: 0, y: TOP, width: W, height: BOT - TOP, fill: 'url(#paveDiag)' }));

    /* ── ④ 湿：岸边 40px 内一圈更深的湿带（浪花打上来的地方） ── */
    frag.push(E('rect', { x: 0, y: EDGE, width: W, height: 34, fill: 'url(#paveWet)' }));
    // 岸边一条窄暖（夕阳贴着湿地面反上来），只在靠太阳的半幅更亮
    frag.push(E('rect', { x: 0, y: EDGE + 2, width: W, height: 3.0, fill: 'url(#paveSeam)', opacity: 0.24 }));
    // 远处地面的夕照：落日贴着海面掠过来，最靠水那几排石板在光里（越远越强）——
    // 物理上低角度掠射是"远处亮、近处暗"，旧稿把整片做成"近亮远暗"，远处就成了一条黑带
    frag.push(E('rect', { x: 0, y: TOP, width: W, height: 150, fill: 'url(#paveFarSun)' }));

    /* ── ⑤ 旧轨道（横贯，压在石板上、压在水洼之下） ── */
    rail(frag);

    /* ── ⑥ 窨井（画面中下，立绘左侧；井盖压在轨道的南侧） ── */
    manhole(frag, 900, 1004, 1.0);

    /* ── ⑦ 水洼：左中（冷）、中（中性）、立绘左缘（暖反光） ── */
    puddle(frag, 318, 884, 96, 13, R, 'pavePudCold');
    puddle(frag, 712, 968, 122, 17, R, 'pavePudMid');
    puddle(frag, 1206, 996, 62, 11, R, 'pavePudWarm');

    /* ── ⑦′ 地面的旧痕：一条贯穿的裂缝 + 两粒嵌在缝里的铁栓 ──
       近处空场不能只有"一片石"：一条裂缝给它一个"方向"，两粒铁栓给它"人用过的证据"。
       裂缝避开立绘（x 1300+）与值更人的路线（x 300..600 / y 806）。 */
    ['M618 1062 L706 1004 L764 986 L836 946 L878 918'].forEach(function (d) {
      frag.push(P(d, null, { stroke: '#0a0e11', 'stroke-width': 1.8, opacity: 0.42, 'stroke-linecap': 'round' }));
      frag.push(P(d, null, { stroke: RIM, 'stroke-width': 0.7, opacity: 0.10 }));
    });
    [[338, 922], [1086, 902]].forEach(function (p) {
      frag.push(E('ellipse', { cx: p[0], cy: p[1], rx: 7.2, ry: 2.8, fill: '#080d10', opacity: 0.5 }));
      frag.push(E('ellipse', { cx: p[0], cy: p[1] - 0.6, rx: 5.6, ry: 2.0, fill: '#20272b' }));
      frag.push(P('M' + (p[0] - 4.6) + ' ' + (p[1] - 1.2) + ' Q' + p[0] + ' ' + (p[1] - 3.2) + ' ' + (p[0] + 4.6) + ' ' + (p[1] - 1.2),
        null, { stroke: RIM, 'stroke-width': 0.7, fill: 'none', opacity: 0.22 }));
    });

    /* ── ⑧ 缆桩：三座主桩（x 不动） ── */
    BOLLARDS.forEach(function (b) {
      frag.push(E('g', { transform: 'translate(' + b[0] + ',' + b[1] + ')' }, [bollard(b[2])]));
    });

    /* ── ⑨ 落日扫过地面：三团扁椭圆，靠 SUNX，不要整块矩形（会露边） ── */
    frag.push(E('ellipse', { cx: SUNX, cy: 846, rx: 258, ry: 56, fill: 'url(#paveSun)' }));
    frag.push(E('ellipse', { cx: SUNX - 20, cy: 948, rx: 322, ry: 80, fill: 'url(#paveSun)' }));
    frag.push(E('ellipse', { cx: SUNX - 36, cy: 1060, rx: 376, ry: 96, fill: 'url(#paveSun)' }));

    /* ── ⑩ 收边：左右各一条竖暗、底边一条横暗（只压边，不压中间的石面） ── */
    frag.push(E('rect', { x: 0, y: EDGE, width: 150, height: BOT - EDGE, fill: 'url(#paveVinL)' }));
    frag.push(E('rect', { x: W - 170, y: EDGE, width: 170, height: BOT - EDGE, fill: 'url(#paveVinR)' }));
    frag.push(E('rect', { x: 0, y: 985, width: W, height: 155, fill: 'url(#paveVinB)' }));

    /* ── ⑪ 水线：码头在水面上的影子（7px）+ 岸沿暖线 ── */
    frag.push(E('rect', { x: 0, y: EDGE - 7, width: W, height: 7, fill: '#080d10', opacity: 0.55 }));
    frag.push(E('rect', { x: 0, y: EDGE - 0.8, width: W, height: 1.6, fill: 'url(#paveSeam)', opacity: 0.55 }));

    target.textContent = '';
    frag.forEach(function (n) { target.appendChild(n); });
  }

  window.TARANTO.art.def('static.bg.top', buildPave);
})();
