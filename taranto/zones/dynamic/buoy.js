/* art/sea-buoy.js —— 港内浮标
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, COLD = K.COLD, DARK = K.DARK;
  function buoyGraphic() {
    const g = E('g', { class: 'buoy' });
    g.appendChild(P('M-15 0 L-8 -32 L8 -32 L15 0 Z', DARK));
    g.appendChild(L(0, -32, 0, -50, 2, COLD));
    g.appendChild(E('circle', { cx: 0, cy: -52, r: 2.8, fill: '#ffcf95' }));
    g.appendChild(E('ellipse', { cx: 0, cy: 2, rx: 20, ry: 4, fill: '#0a1218', opacity: .5 }));
    return g;
  }


  window.TARANTO.art.def('dyn.buoy', buoyGraphic);
})();
