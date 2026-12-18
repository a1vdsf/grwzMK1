/* art/net-beam.js —— 灯塔光束
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P;
  function beamGraphic() {
    const g = E('g', { class: 'beam' });
    const grad = E('linearGradient', { id: 'bm', x1: 0, y1: 0, x2: 1, y2: 0 },
      [E('stop', { offset: '0%', 'stop-color': '#ffe1b0', 'stop-opacity': '.5' }),
       E('stop', { offset: '100%', 'stop-color': '#ffe1b0', 'stop-opacity': '0' })]);
    g.appendChild(grad);
    g.appendChild(P('M0 -5 L340 -66 L340 58 L0 5 Z', 'url(#bm)', { opacity: .38 }));
    return g;
  }


  window.TARANTO.art.def('hw.net.beam', beamGraphic);
})();
