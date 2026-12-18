/* zones/events/ticker.js —— 事件链计时器（2 秒，独立于 8s 硬件链与 6s 立绘链）
   入参：无（start 即起）
   出参：无（到点叫事件轮询器）
   依赖：zones/events/poller.js
   为什么要独立：插 U 盘这种"事"必须 2 秒内到画面上，等 8 秒节拍就迟了一拍；
   反过来也成立 —— 立绘 6 秒换一张，没必要把硬件链也拖到 6 秒。 */
(function () {
  const T = window.TARANTO;
  const Z = T.zone.events = T.zone.events || {};
  const EV_POLL = 2000;
  let timer = null;

  function start() {
    if (timer) return;
    timer = setInterval(function () { Z.poller.poll(); }, EV_POLL);
    T.state.evtEvery = EV_POLL;
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  Z.ticker = { start: start, stop: stop, EVERY: EV_POLL };
})();
