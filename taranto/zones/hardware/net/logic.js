/* zones/hardware/net/logic.js —— NET 区：判档 + 渲染（灯塔光束 + 信号旗）
   入参：judge(v, prev) / render(tier, value)
   出参：judge → 0..3；render → 无
   依赖：lib/kit.js、本区 flag.js（灯塔与光束美术在建灯塔时已由静态区挂好）
   光束要乘上"夜班系数" TARANTO.state.awayDim：事件区每个 8 秒都会重写一次 opacity，
   所以这里必须把原始值记在 data-net 上，夜班只改系数、不改基准。 */
(function () {
  const T = window.TARANTO;

  const EDGES = [3, 12, 35];
  const BEAM_OP = [0.10, 0.18, 0.28, 0.38];

  function judge(v, prev) {
    const p = +v || 0;
    let t = 0; while (t < 3 && p >= EDGES[t]) t++;
    return t;
  }

  function render(tier, pct) {
    const beam = T.state.beam;
    if (beam) {
      const op = BEAM_OP[tier] || 0.10;
      const bp = beam.querySelector('path');
      if (bp) {
        bp.setAttribute('data-net', String(op));
        bp.setAttribute('opacity', (op * (T.state.awayDim || 1)).toFixed(3));
      }
      const spd = 70 - Math.min(46, (+pct || 0) * 0.5);
      const anim = beam.querySelector('.beam');
      if (anim) anim.style.animationDuration = spd.toFixed(1) + 's';
    }
    T.zone.hw.net.flag.render(tier);
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.net = T.zone.hw.net || {};
  T.zone.hw.net.id = 'net';
  T.zone.hw.net.judge = judge;
  T.zone.hw.net.render = render;
})();
