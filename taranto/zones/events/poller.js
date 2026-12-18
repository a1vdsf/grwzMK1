/* zones/events/poller.js —— 事件轮询器（本地随机事件源）
   入参：无
   出参：把新事件逐条交给事件分发器
   依赖：lib/sim.js、zones/events/dispatcher.js
   这一版不连数据口：T.sim.events(seq) 每次现掷骰子，返回体与原来的 GET /events?since=N 同形
   （{seq, events[]}），所以游标语义、首次只对齐不补播的规矩原样保留：
   一进壁纸不会自动靠泊一艘汽艇。 */
(function () {
  const T = window.TARANTO;
  const Z = T.zone.events = T.zone.events || {};
  let seq = null;

  function poll() {
    let d = null;
    try { d = T.sim && T.sim.events(seq); } catch (e) { d = null; }
    if (!d) return;                       // 源没装配好：静默，硬件链自己会亮状态旗
    if (seq == null) { seq = d.seq || 0; return; }
    const list = d.events || [];
    for (let i = 0; i < list.length; i++) Z.dispatcher.dispatch(list[i]);
    if (typeof d.seq === 'number') seq = d.seq;
  }

  function reset() { seq = null; }

  Z.poller = { poll: poll, reset: reset, endpoint: 'T.sim.events()' };
})();
