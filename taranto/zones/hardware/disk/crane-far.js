/* art/dock-crane-far.js —— 对岸岸桥剪影（磁盘层用）
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L;
  /* 对岸的门座式岸桥：远景剪影。基座落在水线，整体约 200 高、190 宽，实际再乘 0.3 左右 */
  function farCraneGraphic() {
    const g = E('g', { class: 'fcrane' });
    const FILL = '#0a1219';
    // 门架两腿 + 横撑
    g.appendChild(P('M-22 0 L-9 -72 L9 -72 L22 0 L14 0 L4 -64 L-4 -64 L-14 0 Z', FILL));
    g.appendChild(P('M-19 -34 L19 -34', null, { stroke: FILL, 'stroke-width': 3 }));
    // 塔身
    g.appendChild(P('M-9 -64 L-9 -158 L9 -158 L9 -64 Z', FILL));
    // 人字顶
    g.appendChild(P('M-8 -158 L0 -188 L8 -158 Z', FILL));
    // 前大臂（略微上翘）与后配重臂
    g.appendChild(P('M6 -160 L150 -152 L150 -144 L6 -152 Z', FILL));
    g.appendChild(P('M-8 -160 L-54 -152 L-54 -145 L-8 -152 Z', FILL));
    g.appendChild(P('M-58 -152 L-44 -152 L-44 -136 L-58 -136 Z', FILL));
    // 机房
    g.appendChild(P('M9 -158 L34 -156 L34 -138 L9 -140 Z', '#111e26'));
    // 拉索
    g.appendChild(P('M0 -188 L148 -148', null, { stroke: FILL, 'stroke-width': 1.6, fill: 'none' }));
    g.appendChild(P('M0 -188 L-52 -150', null, { stroke: FILL, 'stroke-width': 1.6, fill: 'none' }));
    // 吊索与吊具
    [58, 100, 138].forEach((x, i) => {
      const len = 16 + i * 5;
      g.appendChild(P(`M${x} -150 L${x} ${-150 + len}`, null, { stroke: FILL, 'stroke-width': 1.4, fill: 'none' }));
      g.appendChild(P(`M${x - 5} ${-150 + len} l10 0 l0 5 l-10 0 Z`, FILL));
    });
    // 受光边：天光在上缘勾一道暖线，免得剪影糊成一团
    g.appendChild(P('M6 -160 L150 -152', null, { stroke: '#c98a52', 'stroke-width': 1.1, 'stroke-opacity': .5, fill: 'none' }));
    return g;
  }


  window.TARANTO.art.def('hw.disk.crane.far', farCraneGraphic);
})();
