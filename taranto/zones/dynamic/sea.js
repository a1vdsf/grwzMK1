/* art/scene-sea.js —— 海平线 / 海面明暗 / 波光 / 远岸倒影
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, rnd = K.rnd, HORIZON = K.HORIZON, SEA_BOT = K.SEA_BOT;
  /* ================= 海 ================= */
  function buildSea(target) {
    const g = target;
    const R = rnd(5150);

    g.appendChild(E('rect', { x: 0, y: HORIZON, width: 1920, height: SEA_BOT - HORIZON + 2, fill: 'url(#seaGrad)' }));
    // 水天线
    g.appendChild(E('rect', { x: 0, y: HORIZON - 1.6, width: 1920, height: 2.6, fill: '#e6b184', opacity: .34 }));
    // 落日水道：用两层软边椭圆压出来，不留硬边矩形
    const sp = E('radialGradient', { id: 'sunPathR', cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': '#ffd2a0', 'stop-opacity': '.55' }),
      E('stop', { offset: '55%', 'stop-color': '#f0ae72', 'stop-opacity': '.20' }),
      E('stop', { offset: '100%', 'stop-color': '#f0ae72', 'stop-opacity': '0' })
    ]);
    g.appendChild(sp);
    g.appendChild(E('ellipse', { cx: 1352, cy: 592, rx: 240, ry: 66, fill: 'url(#sunPathR)' }));
    g.appendChild(E('ellipse', { cx: 1352, cy: 690, rx: 156, ry: 92, fill: 'url(#sunPathR)', opacity: .5 }));

    // 水面明暗带：三条拉得很长的软椭圆，各自慢速横移。
    // 没有它，海就是一块平色；有了它，水才有"厚度"和缓慢的涌动。
    const sheen = (id, col) => E('radialGradient', { id, cx: '0.5', cy: '0.5', r: '0.5' }, [
      E('stop', { offset: '0%', 'stop-color': col, 'stop-opacity': '.62' }),
      E('stop', { offset: '62%', 'stop-color': col, 'stop-opacity': '.18' }),
      E('stop', { offset: '100%', 'stop-color': col, 'stop-opacity': '0' })
    ]);
    g.appendChild(sheen('sheenDark', '#071722'));
    g.appendChild(sheen('sheenLit', '#1d4150'));
    [
      ['sheenDark', HORIZON + 54, 900, 22, .55, 'sheen-1'],
      ['sheenLit', HORIZON + 104, 780, 26, .30, 'sheen-2'],
      ['sheenDark', HORIZON + 150, 940, 30, .42, 'sheen-3']
    ].forEach(([fill, cy, rx, ry, op, cls]) => {
      g.appendChild(E('ellipse', { cx: 960, cy, rx, ry, fill: `url(#${fill})`, opacity: op, class: cls }));
    });

    // 波光：远密近疏，整片呼吸
    const mkGlint = (cls) => {
      const band = E('g', { class: cls });
      for (let i = 0; i < 26; i++) {
        const t = i / 26;
        const y = HORIZON + 6 + Math.pow(t, 1.3) * (SEA_BOT - HORIZON - 14);
        const spread = 34 + (y - HORIZON) * 0.9;
        const cx = 1352 + (R() - 0.5) * spread * 2;
        const w = 7 + R() * (12 + (y - HORIZON) * 0.55);
        band.appendChild(E('rect', {
          x: (cx - w / 2).toFixed(1), y: y.toFixed(1), width: w.toFixed(1), height: (1.3 + R() * 2.1).toFixed(1), rx: 1.6,
          fill: '#ffce9a', opacity: (0.14 + R() * 0.42).toFixed(2)
        }));
      }
      return band;
    };
    g.appendChild(mkGlint('glint-band'));
    g.appendChild(mkGlint('glint-band-2'));

    // 三排浪：短弧线，间距随机（等距会读成网格），风越大越急
    for (let r = 0; r < 3; r++) {
      const row = E('g', { class: 'wave wave-' + (r + 1) });
      const yb = HORIZON + 20 + r * 58;
      let x = -100;
      while (x < 2000) {
        const w = 14 + R() * (22 + r * 22);
        const yy = yb + (R() - 0.5) * (8 + r * 9);
        row.appendChild(P(`M${x.toFixed(0)} ${yy.toFixed(0)} q${(w * .5).toFixed(0)} ${(-2 - R() * 4).toFixed(1)} ${w.toFixed(0)} ${(R() * 1.6).toFixed(1)}`,
          null, {
            stroke: r === 0 ? '#93a9b1' : '#c0a88e',
            'stroke-width': (0.9 + r * 0.55).toFixed(1),
            fill: 'none',
            opacity: (0.09 + r * 0.06).toFixed(2),
            'stroke-linecap': 'round'
          }));
        x += 24 + R() * (44 + r * 22);
      }
      g.appendChild(row);
    }

    // 涌浪线：比浪更长更软，横贯大半个画面，读作大块水体的起伏（不画就只剩一层平色）
    for (let i = 0; i < 9; i++) {
      const y = HORIZON + 12 + R() * 134;
      const xa = -140 + R() * 380, xb = xa + 700 + R() * 900;
      const bow = 3 + R() * 7;
      const warm = Math.abs((xa + xb) / 2 - 1352) < 380;
      g.appendChild(P(`M${xa.toFixed(0)} ${y.toFixed(0)} Q${((xa + xb) / 2).toFixed(0)} ${(y + bow).toFixed(0)} ${xb.toFixed(0)} ${y.toFixed(0)}`,
        null, {
          stroke: warm ? '#e8bd93' : '#a9c2cc',
          'stroke-width': (0.8 + R() * 0.7).toFixed(1),
          fill: 'none',
          opacity: (warm ? 0.07 : 0.05 + R() * 0.03).toFixed(3),
          class: 'swell-' + 'abc'[i % 3],
          'stroke-linecap': 'round'
        }));
    }

    // 岸上灯火在水里的倒影：椭圆（画成细竖条会像插了一排棍子）
    for (let i = 0; i < 12; i++) {
      const x = 20 + R() * 940;
      g.appendChild(E('ellipse', {
        cx: x.toFixed(0), cy: (HORIZON + 5 + R() * 12).toFixed(0),
        rx: (2 + R() * 5).toFixed(1), ry: (5 + R() * 11).toFixed(1),
        fill: '#f2b87e', opacity: (0.05 + R() * 0.10).toFixed(2)
      }));
    }
  }


  window.TARANTO.art.def('dyn.sea', buildSea);
})();
