/* zones/events/dispatcher.js —— 事件分发器（串行）
   入参：一条事件 {type, ...}
   出参：无（转给对应事件逻辑文件；跑完叫事件组合器收尾）
   依赖：本区 logic-boat.js / logic-watchman.js、events/composer.js
   和硬件分发器同构：也是串行、也是一条一条发；区别是硬件看"档位"，事件看"类型"。
   未知类型直接忽略（后端以后加事件类型，旧壁纸不会崩）。 */
(function () {
  const T = window.TARANTO;
  const Z = T.zone.events = T.zone.events || {};

  function dispatch(e) {
    if (!e || !e.type) return;
    if (e.type === 'usb_in') Z.boat.enter();
    else if (e.type === 'usb_out') Z.boat.leave();
    else if (e.type === 'idle') Z.watchman.on();
    else if (e.type === 'active') Z.watchman.off();
    else return;
    Z.composer.render();
  }

  Z.dispatcher = { dispatch: dispatch };
})();
