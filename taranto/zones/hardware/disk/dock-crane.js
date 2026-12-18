/* art/dock-crane.js —— 码头门座吊车（近岸版，当前未启用，留作素材）
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, COLD = K.COLD, WARM = K.WARM, GLASS = K.GLASS;
  /* ================= 码头吊车（吊臂以塔顶为轴；落点 y=0 在地面，向上生长） ================= */
  function craneGraphic() {
    const g = E('g');
    const STEEL = '#0a1117', DARKSTEEL = '#16212a';
    // 落地投影：压在石板上的暗椭圆 + 一点暖色反光，避免"悬空"观感
    g.appendChild(E('ellipse', { cx: 2, cy: 2, rx: 64, ry: 9, fill: '#05090c', opacity: .55 }));
    g.appendChild(E('ellipse', { cx: 2, cy: 0, rx: 46, ry: 4, fill: WARM, opacity: .10 }));
    // 行走台车 + 门架双腿（八字撑开）
    g.appendChild(E('rect', { x: -34, y: -12, width: 68, height: 12, rx: 2, fill: '#0a1218' }));
    g.appendChild(L(-38, -11, 38, -11, 2, COLD, .85));
    g.appendChild(P('M-26 0 L-15 -136 L-6 -136 L-13 0 Z', STEEL));
    g.appendChild(P('M26 0 L15 -136 L6 -136 L13 0 Z', STEEL));
    [-42, -86].forEach(y => {
      g.appendChild(L(-21, y, 17, y - 26, 1.4, DARKSTEEL, .85));
      g.appendChild(L(21, y, -17, y - 26, 1.4, DARKSTEEL, .85));
    });
    // 机房 + 配重
    g.appendChild(E('rect', { x: -28, y: -138, width: 56, height: 32, rx: 2, fill: STEEL }));
    g.appendChild(L(-28, -138, 28, -138, 1.2, WARM, .18));
    g.appendChild(E('rect', { x: -46, y: -132, width: 18, height: 22, rx: 1.5, fill: DARKSTEEL }));
    g.appendChild(L(-46, -132, -28, -132, 1, WARM, .22));
    // 司机室
    g.appendChild(E('rect', { x: 12, y: -168, width: 32, height: 30, rx: 2, fill: STEEL }));
    g.appendChild(E('rect', { x: 17, y: -164, width: 20, height: 10, fill: GLASS, opacity: .3 }));
    // A 架（静态）：塔顶到机房
    g.appendChild(L(-14, -136, 0, -206, 2.2, STEEL));
    g.appendChild(L(14, -136, 0, -206, 2.2, STEEL));
    // 吊臂总成：绕铰点 (0,−170) 摆动。整组 bbox = x 0..120 / y −206..−64，
    // 故 CSS transform-origin 取 0% 25.4%（见 app.css）。改几何必须同步改这个百分比。
    const jib = E('g', { class: 'jib' });
    jib.appendChild(P('M0 -176 L118 -198 L120 -191 L0 -163 Z', STEEL));   // 主臂
    jib.appendChild(P('M0 -176 L0 -163 L-2 -163 L-2 -176 Z', STEEL));      // 根部
    jib.appendChild(L(6, -170, 112, -191, 1, DARKSTEEL, .9));              // 副弦
    jib.appendChild(L(0, -206, 116, -194, 1.2, DARKSTEEL, .8));           // 拉杆
    jib.appendChild(L(30, -176, 30, -168, .8, DARKSTEEL, .7));            // 腹杆
    jib.appendChild(L(64, -184, 64, -172, .8, DARKSTEEL, .7));
    jib.appendChild(L(96, -191, 96, -178, .8, DARKSTEEL, .7));
    jib.appendChild(L(114, -194, 114, -64, 1.1, '#0a1218'));              // 起升绳
    jib.appendChild(E('rect', { x: 108, y: -70, width: 13, height: 7, rx: 1, fill: DARKSTEEL }));
    jib.appendChild(P('M0 -176 L118 -198', null, { stroke: WARM, 'stroke-width': 1, fill: 'none', opacity: .3, 'stroke-linecap': 'round' }));
    g.appendChild(jib);
    return g;
  }


  window.TARANTO.art.def('hw.disk.crane', craneGraphic);
})();
