/* boot.js —— 唯一入口：只做串联与启动，不放任何绘制、不放任何判档
   串行顺序（与架构图一致，动一位都会改画面）：
     ① 静态组合器 → ② 动态组合器 → 事件区（压暗层最后挂）
     → 六区各落一档 0 → ③ 周期计时器 → ④ 轮询器 → ⑤ 分发器 → ⑥ 硬件元素组合器
    两套计时器各自独立：8s 硬件 / 2s 事件。（立绘及 6s 立绘链已按用户要求移除）
    入参：URL 参数（?t= / ?planes= / ?ships=）
   出参：无 */
(function () {
  const T = window.TARANTO;
  const M = ['cpu', 'mem', 'disk', 'gpu', 'vram', 'net'];
  const stage = document.getElementById('stage');

  window.addEventListener('error', function (e) { window.__err = e.message + '@' + (e.lineno || 0); });

  /* 舞台缩放：铺满且不露边 */
  function fit() {
    const s = Math.max(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.setProperty('--s', s.toFixed(4));
  }
  window.addEventListener('resize', fit);

  function buildAll() {
    T.zone.compose.static.render();     // ① 静态（底层→中层→上层 + 防波堤/灯塔/旗杆/纸纹）
    T.zone.compose.dynamic.render();    // ② 动态（水、云、白浪、浮标，只成型一次）
    T.zone.events.composer.render();    // 夜班压暗层：整幅最后一片
  }

  function firstTiers() {
    M.forEach(function (m) { T.zone.hw[m].render(0, 0); });   // 六区各落一档 0
    T.zone.dynamic.config.wind(1);
    T.zone.compose.hw.flags({ cold: true, offline: false, legend: false });
  }

  function boot() {
    // 门禁第一关：只查素材注册表 vs 清单。这一关不过 = 一笔都不画（连舞台缩放都不做）。
    T.verify.auditOrDie('registry');

    fit();
    buildAll();
    firstTiers();

    // 门禁第二关：图层表 vs 真实 DOM（没登记的节点 / 表外的层 / 次序被打乱）。
    // 不通过 = 红字面板 + 抛 TarantoAuditError，下面的对照页、两条计时器全部不执行。
    T.verify.auditOrDie();

    // 机种 / 舰型对照页：?planes=all|sky、?ships=all|sky（只画静帧，不连数据口）
    const pmode = new URLSearchParams(location.search).get('planes');
    if (pmode) { T.zone.hw.cpu.showcase(pmode); return; }
    const smode = new URLSearchParams(location.search).get('ships');
    if (smode) { T.zone.hw.mem.showcase(smode); return; }

    // 演示/验收：?t=cpu:3,mem:2,disk:3,gpu:2,vram:2,net:2（只设一次档位，不连数据口）
    const forced = new URLSearchParams(location.search).get('t')
      || (location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : null);
    if (forced && forced.indexOf(';dbg') >= 0) stage.dataset.dbg = '1';
    const tierSpec = (forced ? forced.split(';')[0] : '').replace(/^t=/, '');
    if (tierSpec) {
      const fake = { cpu: 66, mem: 74, disk: 22, gpu: 82, vram: 70, net: 28 };
      const tiers = {};
      tierSpec.split(',').forEach(function (pair) {
        const p = pair.split(':');
        const m = p[0], v = parseInt(p[1], 10);
        if (M.indexOf(m) >= 0 && v >= 0 && v <= 3) {
          T.zone.compose.dispatcher.pin(m, v, fake[m]);
          tiers[m] = v;
        }
      });
      T.zone.compose.hw.flags({ cold: false, offline: false, legend: true });
      T.zone.dynamic.config.wind(Math.round(0.6 * Math.max.apply(null, M.map(function (m) { return tiers[m] || 0; }))
        + 0.4 * (M.reduce(function (a, m) { return a + (tiers[m] || 0); }, 0) / M.length)));
      T.zone.hw.legend.raw('DEMO ' + forced + ' | sky:' + T.layer.at('air').childElementCount
        + ' water:' + T.layer.at('water').childElementCount
        + ' moor:' + T.layer.at('moor').childElementCount
        + ' dock:' + T.layer.at('dock').childElementCount
        + (window.__err ? ' | E:' + window.__err : ''));
      return;
    }

    // 正常模式：两条链各自起表
    T.zone.compose.poller.poll();                    // 先立刻取一次，别等 8 秒
    T.zone.compose.ticker.start();
    T.zone.events.ticker.start();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      T.zone.compose.poller.poll();
      T.zone.events.poller.reset();
      T.zone.events.poller.poll();
    });
  }

  /* Lively 属性回调 */
  window.livelyPropertyListener = function (name, val) {
    if (name === 'interval') {
      const sec = Math.max(3, Math.min(60, parseInt(val, 10) || T.zone.compose.ticker.DEFAULT_SEC));
      T.zone.compose.ticker.start(sec * 1000);
    } else if (name === 'legend') {
      T.zone.compose.hw.flags({ legend: String(val) === 'true' || val === true });
    } else if (name === 'debug_tier') {
      const m = String(val).split(':')[0], t = parseInt(String(val).split(':')[1], 10);
      if (M.indexOf(m) >= 0 && t >= 0 && t <= 3) T.zone.compose.dispatcher.pin(m, t, 0);
    }
  };

  (function replay() {
    const q = window.__livelyProps || [];
    window.__livelyProps = [];
    q.forEach(function (p) { window.livelyPropertyListener(p[0], p[1]); });
  })();

  window.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();
})();
