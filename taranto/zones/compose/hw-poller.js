/* zones/compose/hw-poller.js —— ④ 轮询器（本地随机数据源）
   入参：无
   出参：把 {values, hints, meta} 交给分发器；取不到就当"离线"
   依赖：lib/sim.js、zones/compose/hw-dispatcher.js
   只管取数与新鲜度校验，不判档、不画东西。这一版不连数据口：
   T.sim.stats() 每次现掷骰子，返回体形状与原来的 GET /stats 一致，下游无需改动。 */
(function () {
  const T = window.TARANTO;
  const T2 = T.zone.compose = T.zone.compose || {};

  const FRESH_MS = 5000;
  const M = ['cpu', 'mem', 'disk', 'gpu', 'vram', 'net'];
  let miss = 0;

  function poll() {
    let d = null;
    try { d = T.sim && T.sim.stats(); } catch (e) { d = null; }
    if (!d || !d.ts || (Date.now() - d.ts) >= FRESH_MS) {
      // 本地源按理不会过期；留这条只为"sim.js 没加载"这种装配错误不至于白屏
      miss++;
      T.zone.compose.hw.render({ offline: miss >= 2, forceZero: miss >= 2 });
      return;
    }
    miss = 0;
    const values = {}, hints = {};
    M.forEach(function (m) { values[m] = 0; });
    values.cpu = d.cpuTotal || 0;
    values.mem = d.mem || 0;
    values.disk = d.disk || 0;
    values.gpu = d.gpu || 0;
    values.vram = d.vram || 0;
    values.net = d.net || 0;
    const st = d.tiers || {};
    M.forEach(function (m) { if (st[m] != null) hints[m] = st[m] | 0; });
    T.zone.compose.dispatcher.apply({
      values: values,
      hints: hints,
      meta: { cold: !!(d.calib && d.calib.state === 'cold'), gpuMissing: !!(d.sensors && d.sensors.gpu === false) }
    });
  }

  T2.poller = { poll: poll, misses: function () { return miss; }, endpoint: 'T.sim.stats()' };
})();
