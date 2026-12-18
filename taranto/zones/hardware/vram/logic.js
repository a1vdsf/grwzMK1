/* zones/hardware/vram/logic.js —— VRAM 区：判档 + 渲染（船台肋位）
   入参：judge(v, prev) / render(tier)
   出参：judge → 0..3；render → 无（骨架只建一次，之后只改肋位透明度）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 1 个美术文件
   档位 = 亮起几对肋位（tier*2）+ 龙骨 + 焊花位置；骨架本身不重建。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim, K = ART.k, G = K.G;
  const LY = T.layer;

  const EDGES = [45, 65, 85];
  let hull = null;

  function judge(v, prev) {
    const p = +v || 0;
    let t = 0; while (t < 3 && p >= EDGES[t]) t++;
    return t;
  }

  function render(tier) {
    if (!hull) {
      hull = G('translate(300,600) scale(0.74)', {}, [ART.make('hw.vram.hull')]);
      LY.at('water').appendChild(hull);
      AN.fadeIn(hull, 1100);
    }
    hull.querySelectorAll('[data-rib]').forEach(function (r, i) {
      r.style.opacity = i < tier * 2 ? '1' : '0';
    });
    const keel = hull.querySelector('[data-keel]');
    if (keel) keel.style.opacity = tier > 0 ? '1' : '.2';
    const spark = hull.querySelector('[data-spark]');
    if (spark) {
      spark.style.display = tier > 0 ? '' : 'none';
      spark.setAttribute('cx', String(150 + tier * 12));
    }
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.vram = { id: 'vram', judge: judge, render: render };
})();
