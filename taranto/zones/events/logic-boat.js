/* zones/events/logic-boat.js —— 事件区逻辑：USB 汽艇（插上驶入 / 拔下离港）
   入参：enter() / leave()
   出参：无（往图层 water 挂/摘一艘汽艇）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 boat.js
   和指标不是一回事：指标是"持续的量"，这位是"发生了一件事"，
   所以走一次性过程动画（驶入 → 靠泊 → 闪灯常亮），不参与档位。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim, K = ART.k, E = K.E, G = K.G;
  const LY = T.layer;
  let boat = null;

  function enter() {
    if (boat) return;                       // 已经有一艘在位
    const wrap = E('g', { class: 'usb-boat' });
    wrap.appendChild(G('translate(1140,706) scale(0.95)', {}, [
      E('g', { class: 'boat-bob' }, [ART.make('events.boat')])
    ]));
    wrap.style.opacity = '0';
    LY.at('water').appendChild(wrap);
    AN.fadeIn(wrap, 1800);
    boat = wrap;

    // 靠泊（CSS 动画走完）后船灯闪两下再常亮 —— 常亮就是"盘在位"的持续标记
    wrap.addEventListener('animationend', function (ev) {
      if (ev.target !== wrap) return;       // 子元素的 animationend 会冒泡上来
      wrap.__docked = true;
      const lamp = wrap.querySelector('.launch-lamp');
      const halo = wrap.querySelector('.launch-halo');
      if (!lamp) return;
      const seq = [[1, 240], [0, 190], [1, 240], [0, 190], [1, 900]];
      let k = 0;
      (function next() {
        if (k >= seq.length) return;
        const v = seq[k][0], wait = seq[k][1];
        k++;
        AN.animateOpacity(lamp, parseFloat(lamp.style.opacity || '0') || 0, v, 110);
        AN.animateOpacity(halo, parseFloat(halo.style.opacity || '0') || 0, v ? 0.85 : 0, 140);
        AN.after(wait, next);
      })();
    }, { once: true });
  }

  function leave() {
    const wrap = boat;
    if (!wrap) return;
    boat = null;
    if (!wrap.__docked) {                   // 还没靠好就要走：就地淡出，别瞬移
      AN.fadeOut(wrap, 1400);
      return;
    }
    wrap.classList.add('boat-out');         // 向右滑到立绘背后
    AN.after(4200, function () { AN.fadeOut(wrap, 2200); });
  }

  T.zone.events = T.zone.events || {};
  T.zone.events.boat = { enter: enter, leave: leave };
})();
