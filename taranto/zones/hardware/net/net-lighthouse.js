/* art/net-lighthouse.js —— 灯塔塔身
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, COLD = K.COLD, DARK = K.DARK, GLASS = K.GLASS, RIM = K.RIM;
  /* ================= 灯塔 / 光束 / 浮标 ================= */
  function lighthouseGraphic() {
    const g = E('g');
    g.appendChild(P('M-46 6 Q0 -18 46 6 Q0 12 -46 6 Z', '#101a20'));
    g.appendChild(P('M-19 4 L-12 -150 L12 -150 L19 4 Z', DARK));
    [-60, -104].forEach(y => g.appendChild(E('rect', { x: -17 - (y + 60) * 0.02, y, width: 34, height: 4, fill: COLD, opacity: .8 })));
    g.appendChild(E('rect', { x: -18, y: -162, width: 36, height: 12, rx: 2, fill: COLD }));
    g.appendChild(E('rect', { x: -12, y: -186, width: 24, height: 24, rx: 2, fill: '#16212a' }));
    g.appendChild(E('rect', { x: -12, y: -186, width: 24, height: 24, rx: 2, fill: GLASS, opacity: .30 }));
    g.appendChild(P('M-14 -186 Q0 -200 14 -186 Z', COLD));
    g.appendChild(L(-19, 4, -19, -150, 1, RIM, .22));
    return g;
  }


  window.TARANTO.art.def('hw.net.lighthouse', lighthouseGraphic);
})();
