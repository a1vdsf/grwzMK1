/* zones/hardware/disk/logic.js —— DISK 区：判档 + 渲染（对岸岸桥）
   入参：judge(v, prev) / render(tier)
   出参：judge → 0..3；render → 无（把岸桥挂进图层 far-dock）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 2 个美术文件
   四档 = 0 / 1 / 2 / 4 台；吊车在对岸（远端岸线），不是我们脚边这条石板路。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim, K = ART.k, G = K.G;
  const LY = T.layer;
  const HORIZON = K.HORIZON;

  const EDGES = [5, 15, 35];
  const CONTROL = [0, 1, 2, 4];
  const X = [1000, 1080, 1160, 1240];
  const SC = [0.30, 0.315, 0.33, 0.345];

  const slots = [null, null, null, null];

  function judge(v, prev) {
    const p = +v || 0;
    let t = 0; while (t < 3 && p >= EDGES[t]) t++;
    return t;
  }

  function render(tier) {
    const want = CONTROL[Math.max(0, Math.min(3, tier | 0))] || 0;
    for (let i = 0; i < 4; i++) {
      const c = slots[i];
      if (i < want && !c) {
        const wrap = G(`translate(${X[i]},${HORIZON}) scale(${SC[i]})`, {}, [ART.make('hw.disk.crane.far')]);
        LY.at('far-dock').appendChild(wrap);
        AN.fadeIn(wrap, 1500);
        slots[i] = wrap;
      } else if (i >= want && c) {
        slots[i] = null;
        AN.fadeOut(c, 1600);
      }
    }
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.disk = { id: 'disk', judge: judge, render: render, control: CONTROL };
})();
