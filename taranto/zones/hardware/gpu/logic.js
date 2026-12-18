/* zones/hardware/gpu/logic.js —— GPU 区：判档 + 渲染（航道主力舰）
   入参：judge(v, prev) / render(tier)
   出参：judge → 0..3；render → 无（把主力舰挂进 g-water）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 1 个美术文件
   档 1 一艘，档 2/3 两艘（一大一小，远小近大）；主力舰本身是 0/1/2 三档口径。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim, K = ART.k, G = K.G, P = K.P;
  const LY = T.layer;

  const EDGES = [10, 40, 75];
  const SPOTS = [[860, 646, 0.56], [1040, 637, 0.34]];
  const slots = [null, null];

  function judge(v, prev) {
    const p = +v || 0;
    let t = 0; while (t < 3 && p >= EDGES[t]) t++;
    return t;
  }

  function render(tier) {
    const want = tier === 0 ? 0 : (tier >= 2 ? 2 : 1);
    for (let i = 0; i < 2; i++) {
      const c = slots[i];
      if (i < want && !c) {
        const wrap = G(`translate(${SPOTS[i][0]},${SPOTS[i][1]}) scale(${SPOTS[i][2]})`, {}, [
          // 尾迹：舰尾后方两道渐散白线（画在船体之前，被船身压住起点）
          P('M14 116 L-120 120', null, { stroke: '#cfe2e6', 'stroke-width': 3, fill: 'none', opacity: .16, 'stroke-linecap': 'round' }),
          P('M14 120 L-104 129', null, { stroke: '#cfe2e6', 'stroke-width': 2, fill: 'none', opacity: .10, 'stroke-linecap': 'round' }),
          K.E('g', { class: 'capital', style: `--driftd:${i ? 58 : 46}s` }, [ART.make('hw.gpu.capital')])
        ]);
        LY.at('water').appendChild(wrap);
        AN.fadeIn(wrap, 1800);
        slots[i] = wrap;
      } else if (i >= want && c) {
        slots[i] = null;
        AN.fadeOut(c, 2200);
      }
    }
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.gpu = { id: 'gpu', judge: judge, render: render };
})();
