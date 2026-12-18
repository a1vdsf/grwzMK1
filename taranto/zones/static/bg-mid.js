/* zones/static/bg-mid.js —— 对岸老城：三层屋顶 + 五处地标 + 港区仓库带 + 窗火
   入参：target —— city 层容器（由 zones/static/queue.js 传入）
   出参：wins —— 需要"下班"的窗火节点 [{ el, base }]（回传 TARANTO.state.winLights）
   依赖：lib/kit.js（E / P / L / rnd / HORIZON / RIM / GLASS）
   局部系 x −110..1426、y 371..HORIZON(566)；落点/缩放归层序表，本文件不写 transform。

   第二版（2026-12-13）。旧版 175 行 / 约 240 节点，毛病是"一条黑墙 + 几根针"：
     · 后景只有一排平顶盒子 + 9 根天线，远看是墙头上插了几根针；
     · 主岸线是一整条等高锯齿，楼与楼之间只有 2–9px 的缝，缝后面还是同一层黑；
     · 教堂是"一个圆顶 + 一块黑板"，三扇拱窗浮在半腰（不在立面上）；
     · 74 个窗火点散在整条岸线，成对率 45%，1× 下是稀疏的盐粒；
     · 城堡 = 两个圆柱 + 一个方块，仓库 = 一排同高盒子。
   本版把"三层景深"真正画出来：far2（冷蓝→暖褐的横向渐变，.55）→ far1（.97）
   → main（近黑）。地标按塔兰托：左岸小钟楼、圣卡塔多钟楼（钟室 + 钟面 + 金字塔顶）、
   圆顶教堂（鼓座 + 五条拱肋 + 采光亭 + 十字）、阿拉贡城堡（双圆塔 + 城垛 + 闸门）、
   小教堂（钟龛）、右侧港区（仓库 / 筒仓 / 双烟囱）。
   岸桥归 zones/hardware/disk（far-dock 层，压在仓库带之上），本文件一根吊车都不画。

   五条硬约束（都踩过）：
   1. 所有建筑一路画到 HORIZON，不许悬空（README 一·三 第 4 条）。
   2. 窗火必须落在某栋楼的立面 bbox 内；以成对为主，单点为辅。
   3. 受光边只描"顶边"与迎日一侧，不整圈描：左边 0.09、右边 0.32（太阳在 x=1352）。
   4. 细节层压在 1 个单位以下或低透明度：1× 只剩质感，2× 才读出檐口 / 栏杆 / 天线。
   5. 远景两层吃横向渐变（左冷右暖），主岸线用平色 —— 三层不许并成一个明度。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, rnd = K.rnd, H = K.HORIZON, RIM = K.RIM, GLASS = K.GLASS;

  var MAIN = '#0a1218';        // 主岸线：近黑，不随 x 变
  var STONE = '#111e26';       // 檐口 / 石线（比主色亮一档）
  var DEEP = '#050b10';        // 檐下阴影 / 烟囱 / 门洞
  var LIT = '#ffd39a';         // 窗火

  function f(v) { return (Math.round(v * 10) / 10).toString(); }
  function fo(v) { return (Math.round(v * 100) / 100).toString(); }

  /* 矩形：坐标走 f()（1 位小数），透明度走 fo()（2 位小数）。
     别把两者合用一个 f —— 0.09 会被五入成 0.1，整条天际线的受光渐变就退化成 0.1/0.2/0.3 三档。 */
  function rct(x, y, w, h, fill, op) {
    var a = { x: f(x), y: f(y), width: f(w), height: f(h), fill: fill };
    if (op != null) a.opacity = fo(op);
    return E('rect', a);
  }

  /* 迎日程度：左岸只有一点点天光，越靠右（太阳 1352）越亮。
     旧版全幅一条 0.30 的等亮描边，左边那半条是"凭空发光"。 */
  function rimAt(cx) {
    var t = (cx - 60) / 1280;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return 0.09 + 0.23 * t;
  }

  /* 一扇灯窗：记录进 wins（每三盏留一盏值更，2/3 在空闲时熄） */
  function lit(g, wins, seq, x, y, w, h, op) {
    var el = rct(x, y, w, h, LIT, op);
    el.setAttribute('rx', '0.4');
    g.appendChild(el);
    if (seq.n % 3 !== 0) wins.push({ el: el, base: op });
    seq.n += 1;
  }

  /* 窗格：列距 8.5、层距 10.4；打乱一点点，但不打乱"成列"这件事。
     1× 下读的是"这栋楼住着人"，不是"这面墙撒了盐"。 */
  function winGrid(g, b, R, wins, seq) {
    var x0 = b.x + 4.2, x1 = b.x + b.w - 4.2;
    var y0 = H - b.h + 8.8, y1 = H - 5.5;
    var dx = 8.5, dy = 10.4;
    var cols = Math.max(1, Math.floor((x1 - x0) / dx) + 1);
    var sx = (x0 + x1 - (cols - 1) * dx) / 2;
    var x, y, w, h, op, c;
    for (y = y0; y <= y1; y += dy) {
      for (c = 0; c < cols; c++) {
        if (R() < 0.13) continue;               // 空户 / 没开灯
        if (R() > 0.56) continue;               // 余下 56% 亮灯（总亮约 49%）
        x = sx + c * dx + (R() - 0.5) * 0.6;
        w = 1.6 + R() * 0.5;
        h = 2.3 + R() * 0.9;
        op = 0.28 + R() * 0.5;
        lit(g, wins, seq, x, y, w, h, op);
        if (R() < 0.46 && x + w + 2 < x1) {     // 成对窗：意式公寓最常见的双扇
          lit(g, wins, seq, x + w + 1.8, y, w, h, op * (0.9 + R() * 0.12));
        }
      }
    }
    // 楼层线：只给两层，1× 下是极淡的横纹，2× 才读成"这是一层层楼"
    floorLine(g, b.x + 3, b.x + b.w - 3, y0 + dy * 1.35);
    if (b.h > 56) floorLine(g, b.x + 3, b.x + b.w - 3, y0 + dy * 3.1);
  }

  function floorLine(g, xa, xb, y) {
    g.appendChild(L(xa, y, xb, y, 0.5, '#16232c', 0.16));
  }

  /* 少窗户：两三扇就够，位置避开檐口和窗台 */
  function fewWins(g, b, R, wins, seq) {
    var n = 2 + Math.floor(R() * 3);
    for (var i = 0; i < n; i++) {
      var x = b.x + 4 + R() * Math.max(2, b.w - 8);
      var y = H - b.h + 10 + R() * Math.max(4, b.h - 16);
      var w = 1.5 + R() * 0.5, h = 2.2 + R() * 0.8;
      if (y > H - 7) y = H - 7;
      lit(g, wins, seq, x, y, w, h, 0.24 + R() * 0.46);
    }
  }

  /* 烟囱：一根深色筒 + 一道亮一档的压顶。压顶比筒身宽 1.4，1× 才看得见"那里有个烟囱" */
  function chimney(g, x, top, w, h) {
    g.appendChild(rct(x, top - h, w, h, '#081119', null));
    g.appendChild(rct(x - 0.7, top - h - 1.3, w + 1.4, 1.4, '#0d1b24', 0.92));
  }

  /* 电视天线：一根细杆 + 两道横担 + 顶上一个绿豆 */
  function antenna(g, x, y, h) {
    g.appendChild(L(x, y, x, y - h, 0.8, '#0a161f', 0.95));
    g.appendChild(L(x - 3.2, y - h + 3.4, x + 3.2, y - h + 3.4, 0.6, '#0a161f', 0.8));
    g.appendChild(L(x - 2.2, y - h + 6.4, x + 2.2, y - h + 6.4, 0.55, '#0a161f', 0.7));
    g.appendChild(E('circle', { cx: f(x), cy: f(y - h), r: 0.7, fill: '#12222c', opacity: 0.9 }));
  }

  /* 屋顶水箱：两条腿 + 一个矮桶 + 亮口 */
  function waterTank(g, x, yTop) {
    g.appendChild(L(x, yTop, x, yTop - 3.4, 0.8, '#0a161f', 0.9));
    g.appendChild(L(x + 7.4, yTop, x + 7.4, yTop - 3.4, 0.8, '#0a161f', 0.9));
    g.appendChild(rct(x - 0.6, yTop - 8.2, 8.6, 4.8, '#0c1a23', null));
    g.appendChild(L(x - 0.6, yTop - 8.2, x + 8, yTop - 8.2, 0.8, '#152531', 0.82));
  }

  /* 屋顶露台栏杆：四到六根立柱 + 一道扶手，是"这栋楼有人住"的记号 */
  function railing(g, x, w, yTop) {
    var n = Math.max(3, Math.round(w / 10));
    var step = (w - 4) / (n - 1);
    for (var i = 0; i < n; i++) {
      g.appendChild(L(x + 2 + i * step, yTop, x + 2 + i * step, yTop - 4.2, 0.6, '#1a2b36', 0.7));
    }
    g.appendChild(L(x + 1.6, yTop - 4.2, x + w - 1.6, yTop - 4.2, 0.8, '#1a2b36', 0.78));
  }

  /* 阳台：一道挑台 + 一道投影 + 三四个栏柱 */
  function balcony(g, x, w, y) {
    g.appendChild(L(x + 1.8, y, x + w - 1.8, y, 0.9, '#1a2b36', 0.78));
    g.appendChild(L(x + 1.8, y + 1.2, x + w - 1.8, y + 1.2, 0.5, DEEP, 0.8));
    var n = Math.min(5, Math.max(3, Math.round(w / 9)));
    var step = (w - 5) / (n - 1);
    for (var i = 0; i < n; i++) {
      g.appendChild(L(x + 2.5 + i * step, y, x + 2.5 + i * step, y - 3.2, 0.5, '#1a2b36', 0.55));
    }
  }

  /* 晾衣绳：一根很浅的弧，挂两块布。1× 下只是屋顶上一点动静 */
  function laundry(g, x1, y1, x2, y2) {
    g.appendChild(P('M' + f(x1) + ' ' + f(y1) + ' Q' + f((x1 + x2) / 2) + ' ' + f((y1 + y2) / 2 + 2) + ' ' + f(x2) + ' ' + f(y2), null,
      { stroke: '#0b1822', 'stroke-width': 0.6, opacity: 0.62 }));
    g.appendChild(rct(x1 + (x2 - x1) * 0.22, y1 + 1.2, 2.6, 3.4, '#0e1c26', 0.5));
    g.appendChild(rct(x1 + (x2 - x1) * 0.62, y2 + 0.8, 2.2, 2.8, '#0e1c26', 0.42));
  }

  /* 门洞：半圆拱，门框比墙再深一档 */
  function doorArch(g, cx, wDoor, hDoor, fill, op) {
    var x = cx - wDoor / 2, top = H - hDoor;
    g.appendChild(P('M' + f(x) + ' ' + H + ' L' + f(x) + ' ' + f(top + wDoor / 2) +
      ' Q' + f(cx) + ' ' + f(top - wDoor / 2) + ' ' + f(x + wDoor) + ' ' + f(top + wDoor / 2) +
      ' L' + f(x + wDoor) + ' ' + H + ' Z', fill, op == null ? null : { opacity: fo(op) }));
  }

  /* 一排平房 / 一栋楼。坡屋顶靠"檐口—屋脊"两段斜面读出来，不是把矩形切个角 */
  function house(b, R, wins, seq, target) {
    var x = b.x, w = b.w, h = b.h, top = H - h, cx = x + w / 2;
    var g = E('g');
    var pk = b.pk == null ? 4.5 + R() * 5 : b.pk;
    var pitch = b.roof === 'pitch';
    var i, n, step;

    if (pitch) {
      g.appendChild(P('M' + f(x) + ' ' + H + ' L' + f(x) + ' ' + f(top + 1.6) +
        ' L' + f(x + 1.4) + ' ' + f(top) +
        ' L' + f(cx - 1) + ' ' + f(top - pk) + ' L' + f(cx + 1) + ' ' + f(top - pk) +
        ' L' + f(x + w - 1.4) + ' ' + f(top) + ' L' + f(x + w) + ' ' + f(top + 1.6) +
        ' L' + f(x + w) + ' ' + H + ' Z', MAIN));
      g.appendChild(P('M' + f(x + 1.4) + ' ' + f(top) + ' L' + f(cx - 1) + ' ' + f(top - pk) +
        ' L' + f(cx + 1) + ' ' + f(top - pk) + ' L' + f(x + w - 1.4) + ' ' + f(top), null,
        { stroke: RIM, 'stroke-width': 1, fill: 'none', opacity: fo(rimAt(cx)) }));
      g.appendChild(L(x, top + 2.4, x + w, top + 2.4, 0.7, DEEP, 0.5));
    } else {
      g.appendChild(rct(x, top, w, h, MAIN, null));
      g.appendChild(L(x, top, x + w, top, 1, RIM, rimAt(cx)));
      // 檐口：比墙体宽 1.3 的挑板 + 下面一道阴线。1× 下这一步让"墙"变成"楼"
      g.appendChild(rct(x - 1.3, top + 1.3, w + 2.6, 1.8, STONE, 0.5));
      g.appendChild(L(x - 1.3, top + 3.2, x + w + 1.3, top + 3.2, 0.55, DEEP, 0.72));
      if (b.ter) railing(g, x, w, top);
    }

    // 迎日一侧的竖边：只给高一点的楼，太矮会读成描边
    if (h > 48) g.appendChild(L(x + w - 0.4, top + 4, x + w - 0.4, H - 2, 0.6, RIM, 0.05 + 0.08 * (rimAt(cx) / 0.32)));

    // 烟囱：一根为主，宽楼偶尔两根
    if (R() < 0.58) chimney(g, x + 4 + R() * Math.max(2, w - 12), top, 2.2 + R() * 1.4, 5 + R() * 6);
    if (w > 32 && R() < 0.32) chimney(g, x + 8 + R() * (w - 20), top + 1, 2 + R() * 1, 4 + R() * 5);

    if (b.ant || R() < 0.22) antenna(g, x + 5 + R() * Math.max(2, w - 12), top - 1, 8 + R() * 8);
    if (b.tank) waterTank(g, x + w * 0.32, top - 1);
    if (b.bal) balcony(g, x, w, top + h * 0.34);
    if (b.laundry || (w > 28 && R() < 0.16)) laundry(g, x + 3, top - 1, x + w - 5, top + 0.6);

    // 落水管：贴着楼角一根细线，1× 下是立面边缘的一点"厚度"
    if (R() < 0.24) g.appendChild(L(x + w - 1.4, top + 4, x + w - 1.4, H - 6, 0.5, '#16232c', 0.42));

    // 窗
    if (b.win === 'grid') winGrid(g, b, R, wins, seq);
    else if (b.win === 'few') fewWins(g, b, R, wins, seq);

    // 底层门洞 / 店面灯
    if (b.door || R() < 0.28) {
      var dxDoor = x + 6 + R() * Math.max(2, w - 12);
      doorArch(g, dxDoor, 4 + R() * 2, 8 + R() * 4, DEEP, 0.8);
    }
    if (b.shop) {
      for (i = 0; i < 3; i++) {
        var sx = x + 4 + i * Math.max(6, (w - 8) / 2);
        g.appendChild(rct(sx, H - 9.6, 3.2, 2.2, LIT, 0.3));
        g.appendChild(L(sx - 1, H - 11.4, sx + 4.2, H - 11.4, 0.6, '#1a2b36', 0.5));
      }
    }

    target.appendChild(g);
  }

  /* 远景一道屋顶带。opts 里给高度、坡顶率、断口率。
     返回 d 与顶部线段，顶部线段用来描一道极淡的受光边。 */
  function ridgeBand(R, o, target, fill, op) {
    var blocks = [], x = o.x0;
    while (x < o.x1) {
      var w = o.w0 + R() * o.w1;
      var h = o.h0 + R() * o.h1;
      var gap = R() < (o.gap || 0) ? 2 + R() * 4 : 0;
      blocks.push({ x: x, w: w, h: h, pitch: R() < (o.pitch || 0.4), pk: 2.5 + R() * 5, mast: R() < (o.mast || 0) });
      x += w + gap;
    }
    var d = 'M' + f(o.x0) + ' ' + H;
    var rims = '';
    blocks.forEach(function (b, i) {
      var top = H - b.h;
      d += ' L' + f(b.x) + ' ' + H + ' L' + f(b.x) + ' ' + f(top + 2) + ' L' + f(b.x + 1.5) + ' ' + f(top);
      rims += 'M' + f(b.x + 1.5) + ' ' + f(top) + ' L';
      if (b.pitch) {
        var cx = b.x + b.w / 2;
        d += ' L' + f(cx - 1) + ' ' + f(top - b.pk) + ' L' + f(cx + 1) + ' ' + f(top - b.pk);
        d += ' L' + f(b.x + b.w - 1.5) + ' ' + f(top);
        rims += f(cx - 1) + ' ' + f(top - b.pk) + ' L' + f(cx + 1) + ' ' + f(top - b.pk) + ' L' + f(b.x + b.w - 1.5) + ' ' + f(top) + ' ';
      } else {
        d += ' L' + f(b.x + b.w - 1) + ' ' + f(top) + ' L' + f(b.x + b.w) + ' ' + f(top + 2);
        rims += f(b.x + b.w - 1) + ' ' + f(top) + ' ';
      }
      d += ' L' + f(b.x + b.w) + ' ' + H;
    });
    d += ' L' + f(o.x1) + ' ' + H + ' Z';
    target.appendChild(P(d, fill, { opacity: fo(op) }));
    target.appendChild(P(rims, null, { stroke: RIM, 'stroke-width': 0.9, fill: 'none', opacity: fo(o.rim) }));

    // 远处的天线 / 烟囱：只画在屋顶上，不落地
    blocks.forEach(function (b) {
      if (b.mast && R() < 0.55) {
        var mx = b.x + 3 + R() * (b.w - 6), my = H - b.h + 0.5;
        target.appendChild(L(mx, my, mx, my - (7 + R() * 14), 0.7, '#0a1720', 0.75));
        target.appendChild(L(mx - 2.4, my - 6, mx + 2.4, my - 6, 0.5, '#0a1720', 0.6));
      }
      if (R() < 0.12) {
        var cx2 = b.x + 4 + R() * Math.max(2, b.w - 8), ty = H - b.h + 0.5;
        target.appendChild(rct(cx2, ty - 5, 2.2, 5, '#081119', 0.9));
      }
    });
    return blocks;
  }

  /* ================= 主岸线（左半：老城，右半：城堡 + 港区） ================= */
  var ROW = [
    { x: -92, w: 40, h: 22, roof: 'pitch', pk: 6 },
    { x: -48, w: 26, h: 38, win: 'few', ant: 1 },
    { x: -18, w: 32, h: 54, win: 'grid' },
    { x: 18, w: 22, h: 30, roof: 'pitch', win: 'few' },
    { x: 44, w: 28, h: 46, win: 'grid', bal: 1 },
    { x: 76, w: 18, h: 34, roof: 'pitch', door: 1, win: 'few' },
    // 98..114 小钟楼（campanile minore，单独画）
    { x: 118, w: 28, h: 44, win: 'grid' },
    { x: 150, w: 26, h: 60, win: 'grid' },
    { x: 180, w: 30, h: 36, roof: 'pitch', win: 'few' },
    { x: 214, w: 30, h: 66, win: 'grid', ter: 1, ant: 1 },
    { x: 248, w: 24, h: 48, roof: 'pitch', laundry: 1, win: 'few' },
    { x: 276, w: 24, h: 58, win: 'grid' },
    { x: 304, w: 14, h: 40, roof: 'pitch' },
    // 318..374 钟楼教堂（大钟楼在 330..348 上）
    { x: 318, w: 56, h: 44, roof: 'pitch', pk: 4, win: 'few', door: 1 },
    { x: 376, w: 28, h: 52, win: 'grid', shop: 1 },
    // 408..482 主教座堂 + 482..516 侧翼（单独画）
    { x: 520, w: 28, h: 38, roof: 'pitch', win: 'few' },
    { x: 552, w: 34, h: 56, win: 'grid' },
    { x: 590, w: 30, h: 44, roof: 'pitch', door: 1, win: 'grid' },
    { x: 624, w: 42, h: 66, win: 'grid', ter: 1, ant: 1 },
    { x: 670, w: 26, h: 40, roof: 'pitch', win: 'few' },
    { x: 700, w: 34, h: 54, win: 'grid' },
    { x: 738, w: 24, h: 46, roof: 'pitch', win: 'grid' },
    // 766..824 小教堂（钟龛，单独画）
    { x: 828, w: 18, h: 34, roof: 'pitch', win: 'few' }
  ];

  /* ================= 圣卡塔多钟楼（大）================= */
  function campanileBig(target) {
    var g = E('g'), x = 330, w = 18, top = 452, cx = x + w / 2;

    // 塔身：两条壁柱 + 四道石层线
    g.appendChild(rct(x, top, w, H - top, MAIN, null));
    g.appendChild(L(x + 1, top, x + 1, H - 2, 0.5, STONE, 0.4));
    g.appendChild(L(x + w - 1, top, x + w - 1, H - 2, 0.5, STONE, 0.4));
    [472, 500, 528, 550].forEach(function (y) {
      g.appendChild(L(x + 0.5, y, x + w - 0.5, y, 0.5, '#16232c', 0.22));
    });
    // 钟室：两扇小拱，中间一根蜀柱
    [-4.4, 4.4].forEach(function (ox) {
      var d = 'M' + f(cx + ox - 2.8) + ' ' + f(top + 20) +
        ' L' + f(cx + ox - 2.8) + ' ' + f(top + 13) +
        ' Q' + f(cx + ox) + ' ' + f(top + 8) + ' ' + f(cx + ox + 2.8) + ' ' + f(top + 13) +
        ' L' + f(cx + ox + 2.8) + ' ' + f(top + 20) + ' Z';
      g.appendChild(P(d, DEEP, { opacity: 0.9 }));
    });
    g.appendChild(L(cx, top + 11, cx, top + 20, 0.8, '#16232c', 0.55));
    // 檐口两道
    g.appendChild(rct(x - 3, top + 22, w + 6, 2.2, STONE, 0.62));
    g.appendChild(L(x - 3, top + 24.2, x + w + 3, top + 24.2, 0.6, DEEP, 0.8));
    g.appendChild(rct(x - 4, top - 2, w + 8, 2.4, STONE, 0.58));
    g.appendChild(L(x - 4, top - 2, x + w + 4, top - 2, 0.9, RIM, rimAt(cx) + 0.04));
    // 金字塔顶 + 十字
    g.appendChild(P('M' + f(x - 3) + ' ' + f(top - 2) + ' L' + f(cx) + ' ' + f(top - 26) + ' L' + f(x + w + 3) + ' ' + f(top - 2) + ' Z', '#0a131a'));
    g.appendChild(P('M' + f(cx) + ' ' + f(top - 26) + ' L' + f(cx) + ' ' + f(top - 40), null,
      { stroke: '#0a131a', 'stroke-width': 1.1, fill: 'none' }));
    g.appendChild(L(cx - 3.6, top - 34, cx + 3.6, top - 34, 1.1, '#0a131a', 0.95));
    // 钟面（小暖点：1× 下是一粒，2× 才读出"钟"）
    g.appendChild(E('circle', { cx: f(cx), cy: f(top + 68), r: 3.4, fill: 'none', stroke: GLASS, 'stroke-width': 0.9, opacity: 0.26 }));
    g.appendChild(L(cx, top + 68, cx, top + 64.6, 0.5, GLASS, 0.24));
    g.appendChild(L(cx, top + 68, cx + 2.2, top + 68.8, 0.5, GLASS, 0.24));
    // 迎日一侧
    g.appendChild(L(x + w - 0.3, top, x + w - 0.3, H - 2, 0.6, RIM, 0.12));
    target.appendChild(g);
  }

  /* ================= 左岸小钟楼 ================= */
  function campanileSmall(target) {
    var g = E('g'), x = 98, w = 16, top = 512, cx = x + w / 2;
    g.appendChild(rct(x, top, w, H - top, MAIN, null));
    g.appendChild(L(x, top, x + w, top, 0.9, RIM, rimAt(cx)));
    // 钟室一拱
    g.appendChild(P('M' + f(cx - 2.6) + ' ' + f(top + 20) + ' L' + f(cx - 2.6) + ' ' + f(top + 13) +
      ' Q' + f(cx) + ' ' + f(top + 8) + ' ' + f(cx + 2.6) + ' ' + f(top + 13) +
      ' L' + f(cx + 2.6) + ' ' + f(top + 20) + ' Z', DEEP, { opacity: 0.88 }));
    g.appendChild(rct(x - 2.4, top + 20, w + 4.8, 1.8, STONE, 0.55));
    g.appendChild(L(x - 2.4, top, x + w + 2.4, top, 0.8, STONE, 0.55));
    g.appendChild(P('M' + f(x - 2) + ' ' + f(top) + ' L' + f(cx) + ' ' + f(top - 18) + ' L' + f(x + w + 2) + ' ' + f(top) + ' Z', '#0a131a'));
    g.appendChild(L(cx, top - 18, cx, top - 28, 0.9, '#0a131a', 0.95));
    g.appendChild(L(cx - 2.6, top - 24, cx + 2.6, top - 24, 0.9, '#0a131a', 0.9));
    g.appendChild(L(x + 0.5, top + 4, x + 0.5, H - 2, 0.5, '#16232c', 0.3));
    target.appendChild(g);
  }

  /* ================= 主教座堂：圆顶 + 鼓座 + 采光亭 ================= */
  function cathedral(target, wins, seq) {
    var g = E('g'), dx = 445, dy = 462;
    // 主体（一路到水线）
    g.appendChild(rct(408, dy, 74, H - dy, MAIN, null));
    g.appendChild(rct(406, dy + 1.2, 78, 2.2, STONE, 0.55));
    g.appendChild(L(406, dy + 3.6, 484, dy + 3.6, 0.6, DEEP, 0.75));
    // 立面：两道壁柱 + 一条束带 + 三扇门（中间那扇暖着）
    [412, 478].forEach(function (x) {
      g.appendChild(L(x, dy + 5, x, H - 3, 0.6, '#1b2c36', 0.42));
      g.appendChild(rct(x - 1.8, dy + 5, 3.6, 1.2, STONE, 0.34));
    });
    g.appendChild(L(410, 496, 480, 496, 0.5, '#16232c', 0.26));
    [-22, 0, 22].forEach(function (ox, i) {
      var cx = dx + ox;
      doorArch(g, cx, 9, 20, i === 1 ? '#c98a52' : DEEP, i === 1 ? 0.18 : 0.85);
    });
    // 玫瑰窗：一圈深底 + 一圈暖环 + 八根辐条。1× 是一枚暗圆，2× 才看出是窗
    g.appendChild(E('circle', { cx: dx, cy: 516, r: 7, fill: DEEP, opacity: 0.85 }));
    g.appendChild(E('circle', { cx: dx, cy: 516, r: 7, fill: 'none', stroke: GLASS, 'stroke-width': 0.9, opacity: 0.3 }));
    for (var ri = 0; ri < 8; ri++) {
      var ang = Math.PI / 8 + ri * Math.PI / 4;
      g.appendChild(L(dx + Math.cos(ang) * 1.8, 516 + Math.sin(ang) * 1.8,
        dx + Math.cos(ang) * 6.2, 516 + Math.sin(ang) * 6.2, 0.4, GLASS, 0.16));
    }
    // 鼓座：比主体亮一档，带檐口与五扇小拱窗
    g.appendChild(rct(418, 436, 54, dy - 436, '#0c1a22', null));
    g.appendChild(rct(416, 436, 58, 2, STONE, 0.62));
    g.appendChild(L(416, 434, 474, 434, 0.8, RIM, rimAt(dx) + 0.02));
    [424, 435, 446, 457, 466].forEach(function (x) {
      g.appendChild(P('M' + f(x) + ' 458 L' + f(x) + ' 451 Q' + f(x + 1.8) + ' 447.8 ' + f(x + 3.6) + ' 451 L' + f(x + 3.6) + ' 458 Z',
        DEEP, { opacity: 0.68 }));
    });
    // 穹顶：五条拱肋 + 右边受光
    g.appendChild(P('M411 436 Q445 376 479 436 Z', '#0d1921'));
    [-24, -12, 0, 12, 24].forEach(function (ox) {
      var apex = dx + ox * 0.02;
      g.appendChild(P('M' + f(dx + ox) + ' 435 Q' + f(dx + ox * 0.86) + ' ' + f(406) + ' ' + f(apex) + ' 407', null,
        { stroke: '#1b2c36', 'stroke-width': 0.7, fill: 'none', opacity: 0.58 }));
    });
    g.appendChild(P('M445 407 Q468 410 479 436', null, { stroke: RIM, 'stroke-width': 1, fill: 'none', opacity: 0.3 }));
    g.appendChild(P('M445 407 Q423 410 411 436', null, { stroke: RIM, 'stroke-width': 0.7, fill: 'none', opacity: 0.14 }));
    // 采光亭 + 十字
    g.appendChild(rct(439, 396, 12, 14, '#0c1820', null));
    g.appendChild(L(438, 409, 452, 409, 0.8, STONE, 0.5));
    g.appendChild(P('M436 396 L445 384 L454 396 Z', '#0c1820'));
    g.appendChild(L(445, 384, 445, 371, 1.1, '#0b1620', 1));
    g.appendChild(L(440.6, 378, 449.4, 378, 1.1, '#0b1620', 1));
    // 侧翼：矮一截，坡顶，接住右边
    g.appendChild(rct(482, 526, 34, H - 526, MAIN, null));
    g.appendChild(P('M482 ' + H + ' L482 528 L500 520 L516 528 L516 ' + H + ' Z', MAIN));
    g.appendChild(L(484, 526.6, 514, 526.6, 0.6, DEEP, 0.6));
    fewWins(g, { x: 482, w: 34, h: 40 }, rnd(1997), wins, seq);
    target.appendChild(g);
  }

  /* ================= 小教堂：钟龛（campanile a vela）================= */
  function churchSmall(target) {
    var g = E('g'), x = 766, w = 58, top = 512, cx = x + w / 2;
    // 主体 + 坡顶
    g.appendChild(P('M' + x + ' ' + H + ' L' + x + ' 514 L' + (x + 3) + ' ' + top +
      ' L' + (cx - 2) + ' 506 L' + (cx + 2) + ' 506 L' + (x + w - 3) + ' ' + top +
      ' L' + (x + w) + ' 514 L' + (x + w) + ' ' + H + ' Z', MAIN));
    g.appendChild(P('M' + (x + 3) + ' ' + top + ' L' + (cx - 2) + ' 506 L' + (cx + 2) + ' 506 L' + (x + w - 3) + ' ' + top,
      null, { stroke: RIM, 'stroke-width': 1, fill: 'none', opacity: fo(rimAt(cx)) }));
    // 钟龛：两根立柱 + 一口钟 + 十字
    [cx - 7, cx + 3].forEach(function (px) {
      g.appendChild(L(px, 506, px, 490, 1.6, '#0a131a', 0.98));
      g.appendChild(L(px + 4, 506, px + 4, 490, 0.6, RIM, 0.12));
    });
    g.appendChild(L(cx - 8.8, 492, cx + 5.8, 492, 1.4, '#0a131a', 0.9));
    g.appendChild(P('M' + (cx - 3) + ' 500 L' + (cx - 2) + ' 494 L' + (cx + 2) + ' 494 L' + (cx + 3) + ' 500 Z', '#0b1620'));
    g.appendChild(L(cx, 490, cx, 480, 0.9, '#0b1620', 0.95));
    g.appendChild(L(cx - 2.4, 485, cx + 2.4, 485, 0.9, '#0b1620', 0.9));
    // 圆窗 + 门
    g.appendChild(E('circle', { cx: cx, cy: 528, r: 5, fill: DEEP, opacity: 0.8 }));
    g.appendChild(E('circle', { cx: cx, cy: 528, r: 5, fill: 'none', stroke: GLASS, 'stroke-width': 0.8, opacity: 0.22 }));
    doorArch(g, cx, 7, 12, '#c98a52', 0.16);
    // 侧面小窗
    [x + 10, x + w - 10].forEach(function (wx) {
      g.appendChild(rct(wx, 534, 1.8, 3, LIT, 0.22));
    });
    target.appendChild(g);
  }

  /* ================= 阿拉贡城堡 ================= */
  function castle(target) {
    var g = E('g'), i;

    // 城墙：一条带垛口的路径。垛口 9 宽 / 6 空，1× 下是城墙的"牙"
    var wallD = 'M848 ' + H + ' L848 522';
    for (var mx = 850; mx < 1008; mx += 15) {
      wallD += ' L' + mx + ' 522 L' + mx + ' 517 L' + (mx + 9) + ' 517 L' + (mx + 9) + ' 522';
    }
    wallD += ' L1012 522 L1012 ' + H + ' Z';
    g.appendChild(P(wallD, '#0a131a'));
    g.appendChild(L(852, 522, 1008, 522, 0.8, RIM, rimAt(940)));
    // 城墙箭孔：两眼暗的、一眼值更的暖光
    [852, 976].forEach(function (sx) {
      g.appendChild(rct(sx, 540, 2, 6, DEEP, 0.82));
    });
    g.appendChild(rct(996, 544, 2, 6, '#c98a52', 0.2));

    // 主塔：圆塔（861..903），压顶挑出 + 六枚牛腿
    var ax = 882, ar = 21, atop = 472;
    g.appendChild(rct(ax - ar, atop, ar * 2, H - atop, '#0a131a'));
    g.appendChild(rct(ax - ar - 3, atop, ar * 2 + 6, 4, '#0a131a'));
    for (i = 0; i < 4; i++) {
      g.appendChild(rct(ax - ar - 2 + i * (ar * 2 + 4) / 4 + 1, atop - 5, 10, 5, '#0a131a'));
    }
    for (i = 0; i < 6; i++) {
      var bx = ax - ar + 2 + i * 6.4;
      g.appendChild(P('M' + f(bx) + ' ' + f(atop + 4) + ' L' + f(bx + 3) + ' ' + f(atop + 4) + ' L' + f(bx + 1.5) + ' ' + f(atop + 8) + ' Z', '#081119', { opacity: 0.9 }));
    }
    g.appendChild(L(ax - ar - 3, atop, ax + ar + 3, atop, 1, RIM, rimAt(ax) + 0.06));
    g.appendChild(L(ax - ar + 1, atop + 10, ax + ar - 1, atop + 10, 0.5, '#16232c', 0.3));
    g.appendChild(L(ax - ar + 1, 508, ax + ar - 1, 508, 0.5, '#16232c', 0.28));
    g.appendChild(L(ax - ar + 1, 536, ax + ar - 1, 536, 0.5, '#16232c', 0.24));
    // 箭孔：两眼，下面那眼有值更的暖光
    g.appendChild(rct(ax - 1, 500, 2, 7, DEEP, 0.85));
    g.appendChild(rct(ax - 1, 528, 2, 7, '#c98a52', 0.22));
    // 旗杆
    g.appendChild(L(ax, atop - 4, ax, atop - 28, 1, '#0a131a'));
    g.appendChild(P('M' + ax + ' ' + (atop - 28) + ' L' + (ax + 17) + ' ' + (atop - 25) + ' L' + ax + ' ' + (atop - 21) + ' Z', '#8c5b44', { opacity: 0.8 }));

    // 副塔（941..975，顶 490）
    var bx2 = 958, br = 17, btop = 490;
    g.appendChild(rct(bx2 - br, btop, br * 2, H - btop, '#0a131a'));
    g.appendChild(rct(bx2 - br - 2.6, btop, br * 2 + 5.2, 3.4, '#0a131a'));
    for (i = 0; i < 3; i++) {
      g.appendChild(rct(bx2 - br + 1 + i * (br * 2) / 3, btop - 4.6, 8, 4.6, '#0a131a'));
    }
    for (i = 0; i < 4; i++) {
      var cx3 = bx2 - br + 2 + i * 7.6;
      g.appendChild(P('M' + f(cx3) + ' ' + f(btop + 3.4) + ' L' + f(cx3 + 2.6) + ' ' + f(btop + 3.4) + ' L' + f(cx3 + 1.3) + ' ' + f(btop + 7) + ' Z', '#081119', { opacity: 0.88 }));
    }
    g.appendChild(rct(bx2 - 1, 512, 1.8, 6, DEEP, 0.8));
    g.appendChild(L(bx2 + br - 0.4, btop, bx2 + br - 0.4, H - 2, 0.6, RIM, 0.2));

    // 两塔之间的门楼：一个圆拱门 + 一扇暖窗
    g.appendChild(rct(912, 512, 28, H - 512, '#0a131a'));
    g.appendChild(rct(910, 512, 32, 2, STONE, 0.5));
    doorArch(g, 926, 11, 22, DEEP, 0.9);
    g.appendChild(rct(923, 528, 2.2, 3, LIT, 0.26));
    // 门楼后的一小段矮墙垛口
    for (i = 0; i < 3; i++) {
      g.appendChild(rct(914 + i * 9, 507, 6, 5, '#0a131a'));
    }
    // 右侧矮堡
    g.appendChild(rct(986, 536, 26, H - 536, '#0a131a'));
    g.appendChild(L(986, 536, 1012, 536, 0.7, RIM, rimAt(1000)));
    target.appendChild(g);
  }

  /* ================= 港区仓库带 ================= */
  function silo(g, cx, r, h) {
    var top = H - h;
    g.appendChild(P('M' + f(cx - r) + ' ' + H + ' L' + f(cx - r) + ' ' + f(top + 2) +
      ' Q' + f(cx) + ' ' + f(top - r * 0.9) + ' ' + f(cx + r) + ' ' + f(top + 2) +
      ' L' + f(cx + r) + ' ' + H + ' Z', '#0d1820'));
    g.appendChild(L(cx - r, top + 7, cx + r, top + 7, 0.5, '#16232c', 0.35));
    g.appendChild(L(cx - r, top + 15, cx + r, top + 15, 0.5, '#16232c', 0.25));
    g.appendChild(P('M' + f(cx) + ' ' + f(top - r * 0.9 + 1) + ' Q' + f(cx + r * 0.7) + ' ' + f(top - r * 0.4) + ' ' + f(cx + r) + ' ' + f(top + 2), null,
      { stroke: RIM, 'stroke-width': 0.8, fill: 'none', opacity: rimAt(cx) }));
    // 直梯
    g.appendChild(L(cx + r - 2, top + 3, cx + r - 2, H - 3, 0.5, '#0a151e', 0.7));
  }

  function harbor(target, R, wins, seq) {
    var g = E('g');
    // 岸台：一条低矮的连续平台，把仓库带托在水线上
    g.appendChild(rct(1008, 558, 418, 8, '#071016', 0.96));

    /* 仓库带：高度差拉开（13–28），每 2–3 间给一个通风脊 / 卷帘门。
       岸桥在 far-dock 层压在上面，这里只把"仓库"这件事画清楚，不画吊车。 */
    var WH = [
      { x: 1014, w: 40, h: 20 },
      { x: 1056, w: 36, h: 26, door: 1, mon: 1 },
      { x: 1096, w: 40, h: 14, pitch: 1 },
      { x: 1142, w: 34, h: 24, door: 1 },
      { x: 1180, w: 34, h: 13, pitch: 1 },
      { x: 1222, w: 34, h: 28, door: 1, mon: 1, lit: 1 },
      { x: 1258, w: 22, h: 18, pitch: 1 }
    ];

    WH.forEach(function (b) {
      var top = H - b.h;
      if (b.pitch) {
        g.appendChild(P('M' + b.x + ' ' + H + ' L' + b.x + ' ' + (top + 1.4) + ' L' + (b.x + 2) + ' ' + top +
          ' L' + (b.x + b.w / 2 - 1) + ' ' + (top - 3.4) + ' L' + (b.x + b.w / 2 + 1) + ' ' + (top - 3.4) +
          ' L' + (b.x + b.w - 2) + ' ' + top + ' L' + (b.x + b.w) + ' ' + (top + 1.4) +
          ' L' + (b.x + b.w) + ' ' + H + ' Z', '#0b151c'));
        g.appendChild(P('M' + (b.x + 2) + ' ' + top + ' L' + (b.x + b.w - 2) + ' ' + top, null,
          { stroke: RIM, 'stroke-width': 0.8, fill: 'none', opacity: rimAt(b.x + b.w / 2) }));
      } else {
        g.appendChild(rct(b.x, top, b.w, b.h, '#0b151c', null));
        g.appendChild(L(b.x, top, b.x + b.w, top, 0.8, RIM, rimAt(b.x + b.w / 2)));
        g.appendChild(rct(b.x - 0.8, top + 1, b.w + 1.6, 1.5, STONE, 0.45));
        // 檐口下的束带：仓库的"横"线，1× 下把盒子压成房子
        g.appendChild(L(b.x + 1, top + 4.2, b.x + b.w - 1, top + 4.2, 0.5, '#16232c', 0.26));
      }
      // 屋顶通风脊：凸起的小脊 + 一道亮边 + 三格小百叶
      if (b.mon) {
        var mx = b.x + b.w * 0.3, mw = b.w * 0.34;
        g.appendChild(rct(mx, top - 4.6, mw, 4.6, '#0c1820', 0.92));
        g.appendChild(L(mx, top - 4.6, mx + mw, top - 4.6, 0.6, RIM, rimAt(mx + mw / 2) + 0.02));
        for (var k = 0; k < 3; k++) {
          g.appendChild(rct(mx + 1.4 + k * (mw - 2.8) / 3, top - 3.2, 1.4, 1.4, '#050c11', 0.6));
        }
      }
      // 屋顶通风帽 / 檐口
      g.appendChild(rct(b.x + 5, top - 2, 5, 2, '#0c1820', 0.9));
      if (b.w > 32) g.appendChild(rct(b.x + b.w - 13, top - 1.6, 4, 1.6, '#0c1820', 0.85));
      // 卷帘门：门洞 + 门楣 + 一盏小灯（灯记进 wins，空闲时会熄）
      if (b.door) {
        var dx2 = b.x + b.w * 0.32, dw = b.w * 0.36;
        g.appendChild(rct(dx2, H - 8.2, dw, 6, '#050c11', 0.72));
        g.appendChild(L(dx2 - 1, H - 8.6, dx2 + dw + 1, H - 8.6, 0.6, '#16232c', 0.4));
        lit(g, wins, seq, dx2 + 1.2, H - 10.6, 1.4, 1.4, 0.26);
      }
      // 波形板竖纹
      for (var c = 0; c < 3; c++) {
        g.appendChild(L(b.x + 4 + c * (b.w - 8) / 3, top + 2, b.x + 4 + c * (b.w - 8) / 3, H - 2, 0.4, '#16232c', 0.24));
      }
      // 办公窗：只在最高的那间仓库开两扇
      if (b.lit) {
        lit(g, wins, seq, b.x + b.w - 11, H - 20, 1.8, 2.6, 0.3);
        lit(g, wins, seq, b.x + b.w - 11, H - 13, 1.8, 2.6, 0.34);
      }
    });

    // 两座筒仓：一根直梯 + 一道受光顶
    silo(g, 1297, 11, 31);
    silo(g, 1322, 10, 28);

    // 落日正前方的一间矮棚：逆光里只剩一道暖脊
    var sx = 1338, sw = 46, stop = H - 9;
    g.appendChild(P('M' + sx + ' ' + H + ' L' + sx + ' ' + (stop + 1.6) + ' L' + (sx + 2) + ' ' + stop +
      ' L' + (sx + sw / 2 - 1) + ' ' + (stop - 3) + ' L' + (sx + sw / 2 + 1) + ' ' + (stop - 3) +
      ' L' + (sx + sw - 2) + ' ' + stop + ' L' + (sx + sw) + ' ' + (stop + 1.6) +
      ' L' + (sx + sw) + ' ' + H + ' Z', '#071016'));
    g.appendChild(P('M' + (sx + 2) + ' ' + stop + ' L' + (sx + sw - 2) + ' ' + stop, null,
      { stroke: RIM, 'stroke-width': 1, fill: 'none', opacity: rimAt(1360) + 0.06 }));

    // 右端仓库 + 两根烟囱（塔兰托港的工业记号，别画成桅杆：压顶 16 宽）
    g.appendChild(rct(1386, H - 16, 34, 16, '#0b151c', null));
    g.appendChild(L(1386, H - 16, 1420, H - 16, 0.7, RIM, 0.32));
    // 烟囱从仓库屋面起（H-16），不是从水线起：从水线起会读成"仓库前面立了一根桅杆"
    g.appendChild(rct(1389, 500, 9, H - 16 - 500, '#171412', 0.92));
    g.appendChild(rct(1385.6, 497.2, 16, 3, '#241b16', 0.9));
    g.appendChild(L(1389, 518, 1398, 518, 0.5, '#241b16', 0.28));
    g.appendChild(L(1389, 540, 1398, 540, 0.5, '#241b16', 0.26));
    g.appendChild(L(1397.6, 500, 1397.6, H - 16, 0.5, RIM, 0.18));
    // 第二根矮一截的烟囱：两根并排才读成"工业"，一根容易读成灯杆
    g.appendChild(rct(1407, 528, 6, H - 16 - 528, '#171412', 0.9));
    g.appendChild(rct(1404.6, 525.6, 11, 2.4, '#241b16', 0.86));
    g.appendChild(L(1412.6, 528, 1412.6, H - 16, 0.4, RIM, 0.12));

    target.appendChild(g);
  }

  /* ================= 组装 ================= */
  function buildCity(target) {
    var R = rnd(1940);
    var seq = { n: 0 };
    var wins = [];

    target.textContent = '';

    /* 两层远景的横向渐变：左冷右暖，和 bg-far 的 sk2-cool / sk2-warmR 同一套方向。
       far2 更淡更暖（远），far1 更沉（第二排）。主岸线不参与渐变。 */
    target.appendChild(E('linearGradient', { id: 'city-far2', x1: 0, y1: 0, x2: 1, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#172933' }),
      E('stop', { offset: '28%', 'stop-color': '#1e3039' }),
      E('stop', { offset: '52%', 'stop-color': '#2a3234' }),
      E('stop', { offset: '74%', 'stop-color': '#4b3931' }),
      E('stop', { offset: '90%', 'stop-color': '#68483a' }),
      E('stop', { offset: '100%', 'stop-color': '#75503e' })
    ]));
    target.appendChild(E('linearGradient', { id: 'city-far1', x1: 0, y1: 0, x2: 1, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#12232c' }),
      E('stop', { offset: '30%', 'stop-color': '#172831' }),
      E('stop', { offset: '55%', 'stop-color': '#232c2c' }),
      E('stop', { offset: '78%', 'stop-color': '#382f29' }),
      E('stop', { offset: '100%', 'stop-color': '#46352c' })
    ]));

    // far2：最远一排屋顶（faces the far water）—— 不落地细节，只给轮廓与天线
    var far2opts = { x0: -110, x1: 1180, w0: 22, w1: 52, h0: 26, h1: 44, pitch: 0.34, gap: 0, mast: 0.34, rim: 0.06 };
    var far2 = ridgeBand(R, far2opts, target, 'url(#city-far2)', 0.55);

    // far2 的竖向记号：远处一座教堂尖顶（246），只露一个针尖，别抢主岸线
    var spx = 246, sptop = 486;
    target.appendChild(P('M246 566 L241 514 L243 514 L246 486 L249 514 L251 514 L246 566 Z', '#243640', { opacity: 0.55 }));
    target.appendChild(L(245.4, 512, 246.2, 488, 0.5, RIM, 0.08));
    target.appendChild(L(243, 498, 249, 498, 0.5, '#243640', 0.45));

    // far1：第二排老城。断口 18%，露出天空/更远那一层，主岸线才不是"贴纸"
    ridgeBand(R, { x0: -90, x1: 1006, w0: 16, w1: 38, h0: 24, h1: 34, pitch: 0.56, gap: 0.18, mast: 0.28, rim: 0.09 },
      target, 'url(#city-far1)', 0.97);

    // far1 的几粒窗火（不参与下班，只是让"第二排"有住人）
    for (var i = 0; i < 9; i++) {
      var fx = -60 + R() * 1050;
      var fy = H - 8 - R() * 26;
      target.appendChild(rct(fx, fy, 1.2 + R() * 0.6, 1.6 + R() * 0.8, LIT, 0.1 + R() * 0.12));
    }

    // 主岸线
    ROW.forEach(function (b) { house(b, R, wins, seq, target); });

    // 地标
    campanileSmall(target);
    campanileBig(target);
    cathedral(target, wins, seq);
    churchSmall(target);
    castle(target);
    harbor(target, R, wins, seq);

    return wins;
  }

  window.TARANTO.art.def('static.bg.mid', buildCity);
})();
