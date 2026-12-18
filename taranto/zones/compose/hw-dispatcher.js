/* zones/compose/hw-dispatcher.js —— ⑤ 分发器（串行）
   入参：poller 交来的 {values, hints, meta}
   出参：无（把六区渲染完，再把 {rendered, hints, value, meta} 交给最终组合器）
   依赖：zones/hardware/<cpu|mem|disk|gpu|vram|net>/logic.js、hw-composer
   规矩：
     · **串行**，一项算完再下一项，绝不 Promise.all —— 六区的判档互相看得见结果；
     · 升档立刻落地，降档压 20 秒（抖一下不该让整队船开走再开回来）；
     · 档位由各区 logic.judge 决定，这里只做"放不放行"，不自己算档。
   逻辑层禁止异步：六个 render 全部同步返回，返回即代表"算完并渲染完"。 */
(function () {
  const T = window.TARANTO;
  const T2 = T.zone.compose = T.zone.compose || {};

  const M = ['cpu', 'mem', 'disk', 'gpu', 'vram', 'net'];
  const DOWN_DELAY = 20000;
  const rendered = { cpu: 0, mem: 0, disk: 0, gpu: 0, vram: 0, net: 0 };
  const value = { cpu: 0, mem: 0, disk: 0, gpu: 0, vram: 0, net: 0 };
  const downTimers = {};

  function zone(m) {
    const z = T.zone.hw[m];
    if (!z || !z.render) throw new Error('分发器：' + m + ' 区逻辑文件缺失');
    return z;
  }

  function apply(a) {
    if (!a || !a.values) return;
    M.forEach(function (m) { value[m] = a.values[m] || 0; });

    M.forEach(function (m) {
      const z = zone(m);
      const want = z.judge(value[m], rendered[m], (a.hints || {})[m]);
      if (want > rendered[m]) {
        clearTimeout(downTimers[m]); downTimers[m] = null;
        rendered[m] = want;
        z.render(want, value[m]);
      } else if (want < rendered[m]) {
        if (downTimers[m]) return;                  // 已经在排队
        downTimers[m] = setTimeout(function () {
          downTimers[m] = null;
          if (rendered[m] > want) { rendered[m] = want; zone(m).render(want, value[m]); T2.hw.render({ offline: false }); }
        }, DOWN_DELAY);
      }
      // 档位没变 → 一个 DOM 都不动（这就是"8 秒轮询 ≠ 8 秒重排"）
    });

    T2.hw.render({ offline: false, meta: a.meta, hints: a.hints });
  }

  function forceZero() {
    M.forEach(function (m) {
      clearTimeout(downTimers[m]); downTimers[m] = null;
      if (rendered[m] !== 0) { rendered[m] = 0; zone(m).render(0, value[m]); }
    });
  }

  /* 演示/验收用：把某一项钉死在指定档位（不判档、不走降档延迟） */
  function pin(m, t, v) {
    if (M.indexOf(m) < 0) return;
    const z = zone(m);
    clearTimeout(downTimers[m]); downTimers[m] = null;
    rendered[m] = t; value[m] = +v || 0;
    z.render(t, value[m]);
  }

  T2.dispatcher = {
    apply: apply, forceZero: forceZero, pin: pin,
    rendered: function () { return rendered; },
    value: function () { return value; }
  };
})();
