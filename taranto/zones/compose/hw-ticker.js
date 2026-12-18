/* zones/compose/hw-ticker.js —— ③ 周期计时器（硬件链专用，8 秒）
   入参：可选 interval（秒，来自 Lively 面板）；启动时 start(ms)
   出参：无（到点只做一件事：叫轮询器）
   依赖：zones/compose/hw-poller.js
   为什么要一个专门的计时器：轮询必须是定时的，不能靠"上次取数完再排下一次"，
   否则数据口一慢，节拍就自己越拖越长。全馆只有这一个硬件定时器。
   它不管"档位变没变"——放行判断在分发器（没变就一个 DOM 都不动）。 */
(function () {
  const T = window.TARANTO;
  const T2 = T.zone.compose = T.zone.compose || {};
  const DEFAULT_SEC = 8;
  let timer = null, every = DEFAULT_SEC * 1000;

  function start(ms) {
    if (ms) every = Math.max(3000, Math.min(60000, ms));
    stop();
    timer = setInterval(function () { T.zone.compose.poller.poll(); }, every);
    T.state.hwEvery = every;
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  T2.ticker = { start: start, stop: stop, every: function () { return every; }, DEFAULT_SEC: DEFAULT_SEC };
})();
