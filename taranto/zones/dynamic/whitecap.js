/* art/sea-whitecaps.js —— 白浪三层（风的三档）
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, rnd = K.rnd;
  /* ================= 白浪 ================= */
  function whitecapsLayer(id, yBase, scale, n) {
    const g = E('g', { id, opacity: 0 });
    const R = rnd(id === 'wc1' ? 7 : id === 'wc2' ? 19 : 31);
    for (let i = 0; i < n; i++) {
      const x = 560 + R() * 1320, y = yBase + R() * 34;
      const w = (40 + R() * 84) * scale, h = (3.4 + R() * 4.2) * scale;
      // 浪脊：一条压得很扁的白弧，不填实心，免得读成鱼鳞
      g.appendChild(P(
        `M${x} ${y} q${w * .3} -${h} ${w * .58} -${h * .18} q${-w * .22} ${h * .5} ${-w * .58} ${h * .18}`,
        null, { stroke: '#dce8ec', 'stroke-width': (1.5 * scale).toFixed(1), fill: 'none', opacity: .16 + R() * .2, 'stroke-linecap': 'round' }
      ));
      g.appendChild(P(
        `M${x + w * .62} ${y + h * .08} q${w * .16} -${h * .42} ${w * .34} -${h * .08}`,
        null, { stroke: '#e6eef0', 'stroke-width': (1.1 * scale).toFixed(1), fill: 'none', opacity: .14 + R() * .18, 'stroke-linecap': 'round' }
      ));
      for (let k = 0; k < 2; k++) {
        g.appendChild(E('ellipse', {
          cx: x + w * (.2 + R() * .7), cy: y + h * (.1 + R() * .3),
          rx: 1.5 * scale, ry: .9 * scale, fill: '#eef4f5', opacity: .16 + R() * .2
        }));
      }
    }
    return g;
  }


  window.TARANTO.art.def('dyn.whitecap', whitecapsLayer);
})();
