/* zones/hardware/cpu/logic.js —— CPU 区：判档 + 渲染（军机编队四档）
   入参：judge(v, prev, hint) / render(tier)
   出参：judge → 0..3；render → 无（把编队挂进图层 air）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 5 个美术文件
   CPU 的档位不是绝对百分比：后端按 60 秒标定分位算好档位随 /stats 一起下发（hint），
   没有 hint 时才退回一条保守的分界。判档只在这里，轮询器不许自己算档。
   数量只是"几架"，编队形态才是每档的记号；所有机位都必须留在天际线以上（钟楼顶 y≈405）。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim;
  const K = ART.k, E = K.E;
  const LY = T.layer;

  const EDGES = [40, 60, 80];
  const S1 = { recon: .84, fighter: .66, bomber: .92, patrol: .90 };
  const PIV = { recon: [66, 28], fighter: [62, 24], bomber: [90, 24], patrol: [100, 28] };
  const BANK = { recon: -7, fighter: -5, bomber: -3, patrol: -3 };
  const FM = [
    { y: 315, dur: 64, bob: 6, units: [{ k: 'recon', ox: 0, oy: 0 }] },
    { y: 332, dur: 58, bob: 13, units: [{ k: 'fighter', ox: 0, oy: 0 }, { k: 'fighter', ox: -96, oy: 20 }] },
    { y: 350, dur: 56, bob: 9, units: [
      { k: 'bomber', ox: 0, oy: 0 }, { k: 'bomber', ox: -152, oy: 24 }, { k: 'bomber', ox: -152, oy: -24 }
    ] },
    { y: 366, dur: 54, bob: 8, units: [
      { k: 'patrol', ox: 0, oy: 0 }, { k: 'patrol', ox: -206, oy: 20 },
      { k: 'fighter', ox: 10, oy: -56 }, { k: 'fighter', ox: -150, oy: -62 }, { k: 'fighter', ox: -320, oy: -68 }
    ] }
  ];

  const node = { tier: -1, wrap: null, parts: [] };

  function judge(v, prev, hint) {
    if (hint != null && hint >= 0) return Math.min(3, hint | 0);
    const p = +v || 0;
    let t = 0; while (t < 3 && p >= EDGES[t]) t++;
    return t;
  }

  function buildFormation(fm) {
    // 编队一层挂横移；机位偏移、缩放、侧倾都在它内部的子组上
    const track = E('g', { class: 'plane', style: `--dur:${fm.dur}s;--delay:-${(11 + fm.y % 7).toFixed(1)}s` }, []);
    const parts = [];
    fm.units.forEach(function (u, i) {
      const s = S1[u.k], piv = PIV[u.k], b = BANK[u.k];
      const slot = K.G(`translate(${u.ox},${u.oy})`, {}, []);
      const body = K.G(`translate(${piv[0]},${piv[1]}) rotate(${b}) scale(${s}) translate(${-piv[0]},${-piv[1]})`, {}, []);
      const bob = E('g', { class: 'bob', style: `--bobd:${fm.bob}s;--bobdelay:-${(i * 1.4).toFixed(1)}s` },
        [ART.make('hw.cpu.plane.trail', u.k), ART.make('hw.cpu.plane.' + u.k)]);
      body.appendChild(bob);
      slot.appendChild(body);
      slot.style.opacity = '0';         // 由 render 逐机错峰淡入
      track.appendChild(slot);
      parts.push(slot);
    });
    return { wrap: K.G(`translate(0,${fm.y})`, {}, [track]), parts: parts };
  }

  function render(tier) {
    const t = Math.max(0, Math.min(3, tier | 0));
    if (node.tier === t && node.wrap) return;      // 档没变，别重建（否则每 8 秒闪一次）
    node.tier = t;
    if (node.wrap) { AN.fadeOut(node.wrap, 1400); node.wrap = null; node.parts = []; }

    const fm = buildFormation(FM[t]);
    LY.at('air').appendChild(fm.wrap);
    node.wrap = fm.wrap;
    node.parts = fm.parts;
    // 新编队逐机 260ms 错峰淡入，1.8 秒到位（从长机开始，僚机一架跟一架浮出来）
    fm.parts.forEach(function (p, i) { AN.fadeIn(p, 1800, 300 + i * 260); });
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.cpu = { id: 'cpu', judge: judge, render: render, table: FM, scale: S1 };
})();
