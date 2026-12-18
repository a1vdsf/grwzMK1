/* art/event-watchman.js —— 键鼠空闲时上岗的值更人
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L;
  /* ================= 值更人（空闲时上岗的小人影，约 42px 高）=================
     只要剪影 + 一盏提灯，不需要五官；右下角有立绘，这里必须留在左侧空场。 */
  function watchmanGraphic() {
    const g = E('g');
    const C = '#070d12';
    g.appendChild(E('ellipse', { cx: 1, cy: 1, rx: 9, ry: 2.4, fill: '#04080b', opacity: .5 }));
    g.appendChild(P('M-4.5 0 L-5.5 -15 L-2.4 -15 L-1 0 Z', C, { class: 'leg-a' }));   // 后腿
    g.appendChild(P('M1.6 0 L2.6 -15 L5.8 -15 L6 0 Z', C, { class: 'leg-b' }));       // 前腿
    g.appendChild(P('M-6 -14 L-6.8 -29 Q0 -35 6.8 -29 L6 -14 Z', C));  // 大衣
    g.appendChild(E('circle', { cx: 0.2, cy: -32.6, r: 3.3, fill: C }));// 头
    g.appendChild(P('M-4.4 -34.4 Q0 -37.4 4.8 -34.4 L4.4 -33 L-4 -33 Z', C)); // 帽檐
    g.appendChild(L(6.4, -24, 9.6, -18.4, .9, C));                     // 提灯提手
    g.appendChild(E('circle', { cx: 10.6, cy: -16.4, r: 11, fill: 'url(#lampGlowG)', class: 'watch-glow', opacity: .9 }));
    g.appendChild(E('circle', { cx: 10.6, cy: -16.4, r: 2.1, fill: '#ffd08a' }));
    return g;
  }


  window.TARANTO.art.def('events.watchman', watchmanGraphic);
})();
