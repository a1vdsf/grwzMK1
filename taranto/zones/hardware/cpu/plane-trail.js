/* art/plane-trail.js —— 四种机型的尾迹（长度各不同，侦察机故意不挂）
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, G = K.G;
  /* ================= 尾迹 =================
     尾迹画在飞机局部系里、渲染在机身之前（机头压住尾迹的头，才不会从机头穿出去）。
     暗天上一条实线会很假，所以用 #trail*-G 线性渐变：越往左越淡，末端彻底化掉。 */
  function planeTrail(kind) {
    const g = E('g');
    if (kind === 'fighter') {
      g.appendChild(L(-62, 25, 8, 25, 2.2, 'url(#trailF-G)'));
      g.appendChild(L(-48, 26.4, 6, 26.4, 1.2, 'url(#trailF-G)', .5));
    } else if (kind === 'bomber') {
      g.appendChild(L(-140, 22, 10, 22, 2.4, 'url(#trailB-G)'));
      g.appendChild(L(-140, 27, 10, 27, 2.4, 'url(#trailB-G)'));
      g.appendChild(L(-90, 24.5, 10, 24.5, 1.2, 'url(#trailB-G)', .45));
    } else if (kind === 'patrol') {
      g.appendChild(L(-176, 26, 14, 26, 3.4, 'url(#trailP-G)'));
      g.appendChild(L(-120, 28, 14, 28, 1.6, 'url(#trailP-G)', .5));
    }
    return g;   // 侦察机不挂尾迹：航程短、爬得高，故意让它干净
  }


  window.TARANTO.art.def('hw.cpu.plane.trail', planeTrail);
})();
