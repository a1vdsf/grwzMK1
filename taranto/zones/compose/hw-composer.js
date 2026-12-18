/* zones/compose/hw-composer.js —— ⑥ 硬件元素组合器（最后一个）
   入参：{offline, meta, hints, forceZero}
   出参：无（把六区已渲染的结果合成"舞台状态"：风、图例、冷启/离线标记）
   依赖：zones/hardware/legend.js、zones/compose/hw-dispatcher.js、zones/dynamic/config.js
   为什么它必须最后：风和图例都读"六区一起"的结果，任何一个区没算完都不该读。
   调用点只有两个：分发器跑完六区之后、以及连续两轮取数失败（全馆回 0 档）之后。 */
(function () {
  const T = window.TARANTO;
  const T2 = T.zone.compose = T.zone.compose || {};

  const M = ['cpu', 'mem', 'disk', 'gpu', 'vram', 'net'];
  const WIND_DWELL = 120000;
  let windNow = -1, windCand = -1, windSince = 0;
  const flags = { cold: null, offline: null, legend: null };

  function stageFlags(o) {
    const stage = document.getElementById('stage');
    if (o.cold != null) flags.cold = !!o.cold;
    if (o.offline != null) flags.offline = !!o.offline;
    if (o.legend != null) flags.legend = !!o.legend;
    if (flags.cold != null) stage.dataset.cold = flags.cold ? '1' : '0';
    if (flags.offline != null) stage.dataset.offline = flags.offline ? '1' : '0';
    if (flags.legend != null) stage.dataset.legend = flags.legend ? '1' : '0';
  }

  /* 风：六项里最忙的那个说了算（0.6 峰值 + 0.4 均值），换档要驻留 2 分钟 */
  function setWind(tiers) {
    const vals = M.map(function (m) { return tiers[m] || 0; });
    const mx = Math.max.apply(null, vals);
    const mean = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    const w = Math.round(0.6 * mx + 0.4 * mean);
    const now = Date.now();
    if (windNow < 0) { windNow = w; windCand = w; windSince = now; T.zone.dynamic.config.wind(w); return; }
    if (w !== windCand) { windCand = w; windSince = now; return; }
    if (w !== windNow && now - windSince >= WIND_DWELL) { windNow = w; T.zone.dynamic.config.wind(w); }
  }

  function render(o) {
    o = o || {};
    if (o.forceZero) T2.dispatcher.forceZero();
    stageFlags({ cold: o.meta ? o.meta.cold : null, offline: o.offline != null ? o.offline : null });

    const rendered = T2.dispatcher.rendered();
    const value = T2.dispatcher.value();
    setWind(o.hints || rendered);
    T.zone.hw.legend.render(rendered, value, { gpuMissing: !!(o.meta && o.meta.gpuMissing) });
    T.state.hwComposed = true;
  }

  T2.hw = { render: render, flags: stageFlags, setWind: setWind };
})();
