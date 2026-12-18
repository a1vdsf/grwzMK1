/* zones/static/bg-far.js —— 底层天光：暮色分层 / 落日盘与霞带 / 地平线暖霾 / 远岸雾
   入参：target —— sky-bg 层容器（由 zones/static/queue.js 传入）
   出参：无（只往 target 里 append；窗火、灯辉这些回传槽位不归本文件）
   依赖：lib/kit.js（E / P / G / rnd / HORIZON / WARM）
   局部系 x 0..1920、y 0..HORIZON+6；落点与缩放归层序表，这里不写 transform。
   这一层只画"空气"，不画会动的东西——云团的漂移在 zones/dynamic/cloud.js。
   两条基线不许动：太阳 x=1352（dyn.sea 的落日水道吃它）、地平线 y=HORIZON（城区与海都吃它）。
   分工：天光、落日、霾、雾全归本文件；云只出几层几乎看不见的薄纱，成形的云归动态层。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, rnd = K.rnd, HORIZON = K.HORIZON, WARM = K.WARM;

  var W = 1920;                       // 画面宽（局部系，不是窗口宽）
  var H = HORIZON;                    // 566
  var SUNX = 1352, SUNY = 548, SUNR = 24;
  var SKY_H = H + 6;

  /* 折点 → 二次贝塞尔：本文件所有云带、光带都过这一道。
     直接拿 L 连折点，1× 下是一排小锯齿，4× 下是一根带棱的钢条。 */
  function smooth(pts) {
    var n = pts.length;
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i < n - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2;
      var my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += ' Q' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1);
    }
    d += ' L' + pts[n - 1][0].toFixed(1) + ' ' + pts[n - 1][1].toFixed(1);
    return d;
  }

  /* 一条空气带：上缘起伏、下缘近乎平、两头扯散。薄纱、雾、横穿日盘的云丝共用这一个形。
     ⚠ 单色填充、只画一层。叠半透明椭圆做体积会出一圈圈同心纹（cloud.js 头部记着同一个坑）。
     ⚠ 厚度 th 按 w 的 4–7% 给：2% 是一片黑刀，15% 是山脊。
     ⚠ 别给它描边。1px 暖线在深天上读成一根电线——受光边要靠"下一层更淡的暖"叠出来，
       不是靠 stroke；第一版就是靠 stroke，整片天像划了几道。 */
  function band(R, x0, y, w, th, fill, op) {
    var N = 14, top = [], bot = [], i, t, x, env, wob;
    for (i = 0; i <= N; i++) {
      t = i / N;
      x = x0 + w * t;
      // 包络：两端收到一点，中段起 1–2 个鼓包（正弦叠加 + 逐点抖动，比纯 sin 自然）
      env = Math.sin(Math.PI * t);
      wob = 0.62 + 0.38 * Math.sin(t * Math.PI * 3.1 + R() * 0.6) + R() * 0.28;
      top.push([x, y - th * env * wob]);
      bot.push([x, y + th * env * (0.18 + R() * 0.16) + th * 0.05]);
    }
    return P(smooth(top.concat(bot.slice().reverse())), fill, { opacity: op.toFixed(3) });
  }

  function buildSky(target) {
    var R = rnd(1940);                 // 1940：塔兰托夜袭那年，和 bg-mid 的种子同源。换种子 = 换一组雾形
    var frag = [];
    var i;

    /* ── ① 渐变：全部在本文件里建，id 一律 sk2- 前缀 ──
       index.html 里那几条 skyGrad / sunGlow 是上一版留下的，本文件不再吃它们。 */
    // 底色：蓝墨 → 石板蓝 → 一点灰紫 → 赭金，十四站。
    // ⚠ 中段别用橄榄绿（#2c3a3e / #3d4039 那一带）：1× 下整片天发灰绿，城区剪影跟着脏。
    //   黄昏真实的过渡是"蓝 → 石板 → 一点灰紫 → 赭"，紫只占两站，多了就成香芋色。
    frag.push(E('linearGradient', { id: 'sk2-base', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#04070d' }),
      E('stop', { offset: '10%', 'stop-color': '#07121c' }),
      E('stop', { offset: '22%', 'stop-color': '#0b1a26' }),
      E('stop', { offset: '34%', 'stop-color': '#102233' }),
      E('stop', { offset: '44%', 'stop-color': '#17293c' }),
      E('stop', { offset: '52%', 'stop-color': '#20303f' }),
      E('stop', { offset: '60%', 'stop-color': '#2b3441' }),
      E('stop', { offset: '66%', 'stop-color': '#35353d' }),
      E('stop', { offset: '72%', 'stop-color': '#44393a' }),
      E('stop', { offset: '78%', 'stop-color': '#614438' }),
      E('stop', { offset: '84%', 'stop-color': '#84583c' }),
      E('stop', { offset: '90%', 'stop-color': '#a56d45' }),
      E('stop', { offset: '96%', 'stop-color': '#c48550' }),
      E('stop', { offset: '100%', 'stop-color': '#d9995f' })
    ]));
    // 左半的冷洗：只冷不带暖，暖交给下面那条径向，免得右上角被洗成一块暗红
    frag.push(E('linearGradient', { id: 'sk2-cool', x1: 0, y1: 0, x2: 1, y2: 0 }, [
      E('stop', { offset: '0%', 'stop-color': '#061726', 'stop-opacity': '.58' }),
      E('stop', { offset: '46%', 'stop-color': '#061726', 'stop-opacity': '.14' }),
      E('stop', { offset: '68%', 'stop-color': '#061726', 'stop-opacity': '0' })
    ]));
    // 天顶压暗：没有它，最上面那 100px 会灰得像没上色
    frag.push(E('linearGradient', { id: 'sk2-zenith', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#02050a', 'stop-opacity': '.58' }),
      E('stop', { offset: '16%', 'stop-color': '#02050a', 'stop-opacity': '.20' }),
      E('stop', { offset: '34%', 'stop-color': '#02050a', 'stop-opacity': '0' })
    ]));
    // 落日大场 + 右半暖洗：都是径向，横向自带衰减；用横向线性洗会把天顶也一起烤红
    frag.push(E('radialGradient', { id: 'sk2-field', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffd9a2', 'stop-opacity': '.30' }),
      E('stop', { offset: '35%', 'stop-color': '#ffb87a', 'stop-opacity': '.16' }),
      E('stop', { offset: '68%', 'stop-color': '#e08a4e', 'stop-opacity': '.05' }),
      E('stop', { offset: '100%', 'stop-color': '#e08a4e', 'stop-opacity': '0' })
    ]));
    frag.push(E('radialGradient', { id: 'sk2-warmR', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffb877', 'stop-opacity': '.26' }),
      E('stop', { offset: '45%', 'stop-color': '#ffa463', 'stop-opacity': '.11' }),
      E('stop', { offset: '100%', 'stop-color': '#ffa463', 'stop-opacity': '0' })
    ]));
    // 光柱：低太阳贴着带雾的海面才有的一条竖柱。
    // ⚠ 别用矩形/梯形硬边——0.06 的透明度照样露两条竖边；竖向拉长的椭圆才软。
    frag.push(E('radialGradient', { id: 'sk2-pillarW', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffcf9c', 'stop-opacity': '.07' }),
      E('stop', { offset: '100%', 'stop-color': '#ffcf9c', 'stop-opacity': '0' })
    ]));
    frag.push(E('radialGradient', { id: 'sk2-pillarN', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffd8ac', 'stop-opacity': '.13' }),
      E('stop', { offset: '45%', 'stop-color': '#ffd8ac', 'stop-opacity': '.06' }),
      E('stop', { offset: '100%', 'stop-color': '#ffd8ac', 'stop-opacity': '0' })
    ]));
    frag.push(E('radialGradient', { id: 'sk2-bloom', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#fff0cd', 'stop-opacity': '.46' }),
      E('stop', { offset: '34%', 'stop-color': '#ffcb92', 'stop-opacity': '.22' }),
      E('stop', { offset: '100%', 'stop-color': '#ffcb92', 'stop-opacity': '0' })
    ]));
    // 日盘本身：竖向四段渐变（顶白 → 中金 → 底铜）。
    // "下半盘被大气吃掉"靠这条渐变说，不靠横条压——横条宽出盘面就是一枚十字光斑。
    frag.push(E('linearGradient', { id: 'sk2-disc', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#fffaea', 'stop-opacity': '.97' }),
      E('stop', { offset: '45%', 'stop-color': '#ffe6bb', 'stop-opacity': '.95' }),
      E('stop', { offset: '78%', 'stop-color': '#f8c78e', 'stop-opacity': '.90' }),
      E('stop', { offset: '100%', 'stop-color': '#dd9a63', 'stop-opacity': '.78' })
    ]));
    // 地平线暖霾：**径向**，横向自带衰减。全宽矩形会把左半边的冷调一起烤暖。
    frag.push(E('radialGradient', { id: 'sk2-horizon', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffc890', 'stop-opacity': '.26' }),
      E('stop', { offset: '52%', 'stop-color': '#ffb478', 'stop-opacity': '.13' }),
      E('stop', { offset: '100%', 'stop-color': '#ffb478', 'stop-opacity': '0' })
    ]));
    frag.push(E('radialGradient', { id: 'sk2-core', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffe9c2', 'stop-opacity': '.42' }),
      E('stop', { offset: '45%', 'stop-color': '#ffc68e', 'stop-opacity': '.16' }),
      E('stop', { offset: '100%', 'stop-color': '#ffc68e', 'stop-opacity': '0' })
    ]));
    // 贴水那一线是全幅唯一"不许衰减"的暖：它替整片天收口
    frag.push(E('linearGradient', { id: 'sk2-seam', x1: 0, y1: 0, x2: 0, y2: 1 }, [
      E('stop', { offset: '0%', 'stop-color': '#ffd0a0', 'stop-opacity': '0' }),
      E('stop', { offset: '100%', 'stop-color': '#ffd0a0', 'stop-opacity': '.20' })
    ]));
    // 左岸冷雾：城区那一段坐进冷空气里，剪影才立得起来（暖的那头交给落日场）
    frag.push(E('radialGradient', { id: 'sk2-mist', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#16333f', 'stop-opacity': '.24' }),
      E('stop', { offset: '55%', 'stop-color': '#16333f', 'stop-opacity': '.10' }),
      E('stop', { offset: '100%', 'stop-color': '#16333f', 'stop-opacity': '0' })
    ]));
    frag.push(E('radialGradient', { id: 'sk2-glare', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffe0b0', 'stop-opacity': '.30' }),
      E('stop', { offset: '45%', 'stop-color': '#ffb377', 'stop-opacity': '.11' }),
      E('stop', { offset: '100%', 'stop-color': '#ffb377', 'stop-opacity': '0' })
    ]));

    /* ── ② 底色与三层色偏 ── */
    frag.push(E('rect', { x: 0, y: 0, width: W, height: SKY_H, fill: 'url(#sk2-base)' }));
    frag.push(E('rect', { x: 0, y: 0, width: W, height: SKY_H, fill: 'url(#sk2-cool)' }));
    frag.push(E('rect', { x: 0, y: 0, width: W, height: 300, fill: 'url(#sk2-zenith)' }));
    frag.push(E('ellipse', { cx: 1560, cy: 640, rx: 800, ry: 570, fill: 'url(#sk2-warmR)' }));

    /* ── ③ 落日场 / 光柱 / 近核光晕 ── */
    frag.push(E('ellipse', { cx: SUNX, cy: 500, rx: 840, ry: 330, fill: 'url(#sk2-field)' }));
    frag.push(E('ellipse', { cx: SUNX, cy: 512, rx: 66, ry: 120, fill: 'url(#sk2-pillarW)' }));
    frag.push(E('ellipse', { cx: SUNX, cy: 522, rx: 22, ry: 86, fill: 'url(#sk2-pillarN)' }));
    frag.push(E('ellipse', { cx: SUNX, cy: 552, rx: 380, ry: 140, fill: 'url(#sk2-bloom)' }));

    /* ── ③b 高空薄纱：五层几乎看不见的宽条 ──
       作用是"打破渐变的均匀"，不是画云。透明度 0.022–0.030、厚度 46–82，
       1× 下只留下若有若无的深浅，放大才看得出边缘——细节层就该这样。
       ⚠ 再往上加厚就会跟 dynamic/cloud.js 的近云抢戏（透镜 → 叶瓣 → 软带试过三轮）。 */
    [
      [-180, 108, 1500, 82, '#0a1622', 0.030],
      [420, 212, 1300, 66, '#0a1622', 0.026],
      [-260, 316, 1450, 58, '#101d28', 0.030],
      [700, 392, 1300, 52, '#6b4a33', 0.022],
      [-120, 446, 1400, 46, '#7d5535', 0.026]
    ].forEach(function (v) {
      frag.push(band(R, v[0], v[1], v[2], v[3], v[4], v[5]));
    });

    /* ── ④ 太阳盘：一道细云横穿盘面，云在太阳前面 ──
       画在盘**之后**是有意的：暗过盘面才读得出"云"，画在盘前面就成了一条灰线。 */
    frag.push(E('ellipse', { cx: SUNX, cy: SUNY, rx: SUNR + 1.5, ry: SUNR - 0.5, fill: 'url(#sk2-disc)' }));
    // 光球芯：云层（dynamic/cloud.js）会以 0.26 的暖褐色压在日盘上，
    // 只靠盘面那层会被压成"隔了层玻璃"；芯压到近白、半径 15，才穿得过那层云。
    frag.push(E('ellipse', { cx: SUNX, cy: SUNY - 1, rx: 15, ry: 13, fill: '#fffdf4', opacity: .88 }));
    frag.push(E('ellipse', { cx: SUNX, cy: SUNY, rx: SUNR + 1.5, ry: SUNR - 0.5,
      fill: 'none', stroke: '#fff3d2', 'stroke-width': 0.8, opacity: .32 }));
    // 横穿日盘的那缕云：长度必须收（520 而不是 1060）——横贯全幅的细条读起来是一根电线；
    // 再加 1.2° 的倾角，免得它跟地平线平行得像尺子画的。
    frag.push(K.G('rotate(-1.2 1352 540)', {}, band(R, 1140, 538, 480, 15, '#191413', 0.42)));

    /* ── ⑤ 地平线暖霾（径向，居中在落日上）+ 左岸冷雾 + 贴水耀带 ── */
    frag.push(E('ellipse', { cx: SUNX - 60, cy: H - 24, rx: 780, ry: 150, fill: 'url(#sk2-horizon)' }));
    frag.push(E('ellipse', { cx: SUNX, cy: H - 6, rx: 420, ry: 56, fill: 'url(#sk2-core)' }));
    frag.push(E('rect', { x: 0, y: H - 20, width: W, height: 26, fill: 'url(#sk2-seam)' }));
    frag.push(E('ellipse', { cx: 380, cy: 548, rx: 700, ry: 74, fill: 'url(#sk2-mist)' }));
    frag.push(E('ellipse', { cx: SUNX, cy: 566, rx: 560, ry: 26, fill: 'url(#sk2-glare)' }));

    /* ── ⑥ 贴水那几道细霞：长、薄、圆头；暖的压右侧，冷的留给左半 ── */
    for (i = 0; i < 9; i++) {
      var hy = H - 84 + R() * 78;
      var hw = 320 + R() * 900;
      var hx = 520 + R() * 1320 - (R() < 0.28 ? 900 : 0);
      var warmH = (hx + hw) > 980 && R() < 0.68;
      frag.push(E('rect', {
        x: hx.toFixed(0), y: hy.toFixed(0), width: hw.toFixed(0), height: (0.9 + R() * 2.2).toFixed(1), rx: 3,
        fill: warmH ? '#ffc58c' : '#8fa6ad', opacity: (0.026 + R() * 0.04).toFixed(3)
      }));
    }

    /* ── ⑦ 远岸雾：只在地平线上方十几到几十像素里做层次 ──
       这一层的本职是"远岸那截空气"（本文件名就叫 bg-far），不是画云。
       近云、云团全部归 dynamic/cloud.js；这里再铺云带就是两个抽屉装同一件东西，
       试过三轮（透镜 → 叶瓣 → 软带），1× 下都会读成"悬在空中的深色盘子"。
       ⚠ 透明度 0.05 上下、只在 H-70..H 之间：它是"看见空气"，不是"看见物体"。 */
    var MISTS = [
      [-100, H - 44, 900, 24, '#8fa9b2', 0.050],
      [520, H - 30, 900, 20, '#c6a184', 0.048],
      [960, H - 40, 1000, 24, '#ffc48c', 0.042],
      [1180, H - 16, 820, 16, '#ffd6a6', 0.060]
    ];
    MISTS.forEach(function (m) {
      frag.push(band(R, m[0], m[1], m[2], m[3], m[4], m[5]));
    });

    target.textContent = '';
    frag.forEach(function (n) { target.appendChild(n); });
  }

  window.TARANTO.art.def('static.bg.far', buildSky);
})();
