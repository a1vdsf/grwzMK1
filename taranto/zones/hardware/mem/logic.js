/* zones/hardware/mem/logic.js —— MEM 区：判档 + 渲染（运输船编队 + 护航舰）
   入参：judge(v, prev) / render(tier)
   出参：judge → 0..3；render → 无（把编队挂进 g-water）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 4 个美术文件
   四档 = 船队规模 + 护航级别：T0 单船无护航 · T1 两船+驱逐 · T2 三船+轻巡(队首)+驱逐
   · T3 四船+重巡(队首)+双驱逐。整队合成一个 .ship-run：横移只挂这一层，
   每艘的 dx/dy/scale 都是它下面的静态子组（各配 --delay 会让编队半路散架）。
   水线统一：各型图形都以"局部 y=100 是吃水线"画。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim, K = ART.k, E = K.E, G = K.G;
  const LY = T.layer;

  const EDGES = [55, 70, 85];
  const SHIP_W = { transport: 253, destroyer: 203, light: 236, heavy: 262 };
  const CONVOY_WL = 634;
  const FM = [
    { units: [{ k: 'transport', dx: 0, dy: 0, s: .58 }] },
    { units: [
      { k: 'transport', dx: 0, dy: 0, s: .56 },
      { k: 'transport', dx: -175, dy: -6, s: .50 },
      { k: 'destroyer', dx: -350, dy: 4, s: .56 }
    ] },
    { units: [
      { k: 'light', dx: 110, dy: -4, s: .62 },
      { k: 'transport', dx: 0, dy: 0, s: .56 },
      { k: 'transport', dx: -175, dy: -6, s: .50 },
      { k: 'transport', dx: -350, dy: 2, s: .54 },
      { k: 'destroyer', dx: -545, dy: 4, s: .56 }
    ] },
    { units: [
      { k: 'destroyer', dx: 460, dy: 2, s: .56 },
      { k: 'heavy', dx: 150, dy: -4, s: .72 },
      { k: 'transport', dx: 0, dy: 0, s: .56 },
      { k: 'transport', dx: -175, dy: -6, s: .50 },
      { k: 'transport', dx: -350, dy: 2, s: .54 },
      { k: 'transport', dx: -520, dy: -2, s: .48 },
      { k: 'destroyer', dx: -700, dy: 4, s: .54 }
    ] }
  ];

  const node = { tier: -1, wrap: null, run: null };

  function judge(v, prev) {
    const p = +v || 0;
    let t = 0; while (t < 3 && p >= EDGES[t]) t++;
    return t;
  }

  /* 翻向：整组镜像。镜像轴取编队包围盒中心，
     SVG 里 transform="scale(-1,1) translate(-(L+R),0)" 等价于 x' = L+R−x。 */
  function setFace(run, back) {
    const f = run.querySelector('.ship-face');
    if (!f) return;
    if (back && run.__mirror) f.setAttribute('transform', run.__mirror);
    else f.removeAttribute('transform');
  }

  function leg(run, first) {
    const back = first ? Math.random() < 0.35 : !run.classList.contains('back');
    run.classList.toggle('back', back);
    setFace(run, back);
    // 单程时长由编队宽度算死，这里只给第一趟一个随机相位
    const dur = parseFloat(run.style.getPropertyValue('--dur')) || 100;
    const phase = first ? (back ? 0.02 + Math.random() * 0.10 : 0.03 + Math.random() * 0.22) : 0;
    run.style.animationDelay = (-phase * dur).toFixed(2) + 's';
  }

  function buildConvoy(fm) {
    // 包围盒 → 编队总宽 W；两头的端点都取"整列完全出画"，换向时看不见接缝
    let left = 0, right = 0;
    fm.units.forEach(function (u) {
      left = Math.min(left, u.dx);
      right = Math.max(right, u.dx + SHIP_W[u.k] * u.s);
    });
    const W = right - left;
    const x0 = -(W + 320);
    const x1 = 1920 - left;
    const dist = x1 - x0;
    const dur = Math.min(150, Math.max(95, dist / 23));          // 目标 ≈23px/s
    const run = E('g', { class: 'ship-run' }, []);
    const face = E('g', { class: 'ship-face' }, []);
    fm.units.forEach(function (u, i) {
      face.appendChild(G('translate(' + u.dx.toFixed(0) + ',' + ((CONVOY_WL + u.dy) - 100 * u.s).toFixed(1)
        + ') scale(' + u.s.toFixed(2) + ')', {}, [
        E('g', { class: 'ship-heave', style: `--heaved:${(6.5 + i * 0.9).toFixed(1)}s;--heaveDelay:-${(i * 1.7).toFixed(1)}s` },
          [ART.make('hw.mem.ship.' + u.k)])
      ]));
    });
    run.appendChild(face);
    run.style.setProperty('--dur', dur.toFixed(1) + 's');
    run.style.setProperty('--x0', x0.toFixed(0) + 'px');
    run.style.setProperty('--x1', x1.toFixed(0) + 'px');
    run.__mirror = 'scale(-1,1) translate(' + (-(left + right)).toFixed(0) + ',0)';
    // animationiteration 会从子元素冒泡上来（.ship-heave 的摇晃也是一次循环），只认 run 自己那一次
    run.addEventListener('animationiteration', function (ev) {
      if (ev.target !== run) return;
      leg(run, false);
    });
    leg(run, true);
    return run;
  }

  function render(tier) {
    const t = Math.max(0, Math.min(3, tier | 0));
    if (node.tier === t && node.wrap) return;     // 档没变，别重建
    node.tier = t;
    if (node.wrap) { AN.fadeOut(node.wrap, 1800); node.wrap = null; node.run = null; }
    const run = buildConvoy(FM[t]);
    const wrap = E('g', {}, [run]);               // 外壳只负责整体淡入淡出，不带任何 transform
    LY.at('water').appendChild(wrap);
    node.wrap = wrap;
    node.run = run;
    AN.fadeIn(wrap, 2200);
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.mem = { id: 'mem', judge: judge, render: render, table: FM, width: SHIP_W };
})();
