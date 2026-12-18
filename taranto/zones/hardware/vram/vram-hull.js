/* art/vram-hull.js —— 船台在建舰体（肋位分段 + 焊花）
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, COLD = K.COLD, DARK = K.DARK, WARM = K.WARM;
  /* ================= 船台：骨架常驻，肋位逐根淡入淡出 ================= */
  function hullSkeleton() {
    const g = E('g');
    g.appendChild(P('M6 148 L314 148 L300 168 L20 168 Z', '#141c22'));
    g.appendChild(L(36, 146, 284, 146, 4, COLD));
    [56, 96, 136, 176, 216, 256].forEach((x, i) => {
      const rib = P(`M${x} 146 C${x + 4} 112 ${x + 6} 104 ${x + 18} 100`, null,
        { stroke: DARK, 'stroke-width': 3.4, fill: 'none', 'data-rib': i });
      rib.style.transition = 'opacity 1.5s ease';
      rib.style.opacity = '0';
      g.appendChild(rib);
    });
    const keel = L(48, 100, 268, 104, 2.6, DARK, 1);
    keel.setAttribute('data-keel', '1');
    keel.style.transition = 'opacity 1.5s ease';
    keel.style.opacity = '.2';
    g.appendChild(keel);
    // 岸撑：一对对斜撑从台面顶到龙骨，读成"支撑"而不是"栈桥栏杆"
    [58, 118, 178, 238].forEach(x => {
      g.appendChild(L(x - 12, 146, x, 112, 1.6, '#1a242c', .9));
      g.appendChild(L(x + 12, 146, x, 112, 1.6, '#1a242c', .9));
      g.appendChild(L(x, 146, x, 110, 1.4, '#111a20', .9));
    });
    // 台面一盏作业灯 + 一条暖边
    g.appendChild(E('ellipse', { cx: 160, cy: 150, rx: 120, ry: 7, fill: '#ffca8f', opacity: .07 }));
    g.appendChild(L(20, 147, 300, 147, 1.2, WARM, .22));
    // 右侧龙门吊：船台语境的关键一笔
    g.appendChild(L(322, 168, 322, 44, 3, '#16212a'));
    g.appendChild(L(362, 168, 362, 44, 2.2, '#16212a'));
    g.appendChild(L(318, 46, 366, 46, 3.2, '#16212a'));
    g.appendChild(L(366, 48, 300, 34, 2, '#16212a'));
    g.appendChild(E('rect', { x: 356, y: 40, width: 14, height: 9, rx: 1.5, fill: '#16212a' }));
    g.appendChild(L(322, 70, 362, 70, 1, '#2c3a44', .5));
    g.appendChild(L(322, 104, 362, 104, 1, '#2c3a44', .45));
    const spark = E('circle', { cx: 150, cy: 96, r: 2.4, fill: '#ffd9a0', class: 'spark', 'data-spark': '1' });
    spark.style.display = 'none';
    g.appendChild(spark);
    return g;
  }


  window.TARANTO.art.def('hw.vram.hull', hullSkeleton);
})();
