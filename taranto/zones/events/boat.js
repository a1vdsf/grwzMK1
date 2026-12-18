/* art/event-boat.js —— USB 在位的小汽艇
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM;
  /* ================= 小汽艇（USB 在位标记）=================
     局部原点在水线，船往 y 负方向画；船体约 74 宽、含桅 42 高。
     同宽度的运输船是暗剪影，这条船必须反过来靠"亮点"被看见：
     舷缘夕照线 + 舱窗暖光 + 艏灯常亮，三处足以在 1× 缩放下认出来。 */
  function launchGraphic() {
    const g = E('g');
    const HULL = '#050c12', HOUSE = '#101d26';
    // 贴着水面的暗影 + 艏灯在水上的倒影：没有这两笔，船像浮贴在水上
    g.appendChild(E('ellipse', { cx: 38, cy: 4, rx: 30, ry: 3.2, fill: '#02080c', opacity: .45 }));
    g.appendChild(E('ellipse', { cx: 68, cy: 5.5, rx: 5.5, ry: 9, fill: 'url(#lampGlowG)', opacity: .45 }));
    // 船体：低干舷、尖艏
    g.appendChild(P('M4 -8 L8 2 Q36 5 62 2 L71 -10 Z', HULL));
    // 吃水线上的浅色分界：暗海面上靠这条线把船"托"出来
    g.appendChild(L(8, 1.4, 62, 2.6, 1.8, '#9dbfcc', .22));
    // 舷缘暖光（夕照）
    g.appendChild(L(5, -8, 70, -10, 1.5, WARM, .42));
    // 舱室 + 舱顶
    g.appendChild(P('M20 -8 L24 -26 L50 -26 L54 -8 Z', HOUSE));
    g.appendChild(L(24, -26, 50, -26, 1.1, WARM, .38));
    // 船灯渐变由 buildBase 统一提供（#lampGlowG），这里只引用
    // 舱窗：吃水线以上最亮的一块，1× 缩放时"这条船在位"主要靠它
    g.appendChild(E('ellipse', { cx: 38, cy: -19, rx: 14, ry: 7, fill: 'url(#lampGlowG)', opacity: .45 }));
    g.appendChild(E('rect', { x: 27, y: -23, width: 19, height: 7.2, rx: 1.2, fill: '#ffcf94', opacity: .82 }));
    // 短桅 + 三角旗（和信号旗同色，画面里"船"的记号统一）
    g.appendChild(L(37, -26, 37, -42, 1.3, HOUSE));
    g.appendChild(P('M37 -42 L49 -38 L37 -34 Z', '#c9b07a', { opacity: .8 }));
    // 尾迹：两条，朝船尾拖出去
    g.appendChild(P('M10 4 q-24 4 -46 1', null, {
      class: 'wake', stroke: '#cfe0e4', 'stroke-width': 2, fill: 'none', opacity: .3, 'stroke-linecap': 'round'
    }));
    g.appendChild(P('M12 7 q-18 3 -34 1', null, {
      stroke: '#cfe0e4', 'stroke-width': 1.4, fill: 'none', opacity: .16, 'stroke-linecap': 'round'
    }));
    // 艏灯：靠泊后闪两下再常亮，是"盘在位"的持续标记
    g.appendChild(E('circle', { cx: 68, cy: -13, r: 20, fill: 'url(#lampGlowG)', class: 'launch-halo', opacity: 0 }));
    g.appendChild(E('circle', { cx: 68, cy: -13, r: 2.8, fill: '#ffdcae', class: 'launch-lamp', opacity: 0 }));
    return g;
  }


  window.TARANTO.art.def('events.boat', launchGraphic);
})();
