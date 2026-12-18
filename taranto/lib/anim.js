/* lib/anim.js —— 补间 / 淡入淡出 / 延时（全馆唯一实现）
   入参：node、起止透明度、时长、结束回调、可选延时
   出参：无（直接改 node.style.opacity）
   依赖：无（不引用任何区）
   为什么不用 CSS 过渡：过渡/关键帧在部分环境会卡在起始帧；
   为什么不用 rAF：窗口被遮住时 rAF 可能一帧不跑，元素会永远停在 0。
   **全馆的 setInterval 只有这一个（16ms 补间泵）以及三套 ticker**：
   延时一律走 after()，各区文件里不许自己开定时器。 */
(function () {
  const T = (window.TARANTO = window.TARANTO || {});
  const FADE_IN = 1200, FADE_OUT = 1600;
  const tweens = [];
  const jobs = [];              // 延时任务 {at, fn}
  let pump = null;

  function pumpStep(now) {
    for (let i = jobs.length - 1; i >= 0; i--) {
      if (now >= jobs[i].at) { const fn = jobs[i].fn; jobs.splice(i, 1); fn(); }
    }
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      const p = Math.min(1, (now - tw.t0) / tw.ms);
      const e = p * p * (3 - 2 * p);                 // smoothstep，两头都软
      tw.n.style.opacity = String(tw.a + (tw.b - tw.a) * e);
      if (p >= 1) {
        tweens.splice(i, 1);
        if (tw.n.__tween === tw) tw.n.__tween = null;
        if (tw.done) tw.done();
      }
    }
    if (!tweens.length && !jobs.length && pump) { clearInterval(pump); pump = null; }
  }

  function kick() {
    if (!pump) pump = setInterval(function () { pumpStep(performance.now()); }, 16);
  }

  function after(ms, fn) { jobs.push({ at: performance.now() + Math.max(0, ms), fn: fn }); kick(); }

  function animateOpacity(n, from, to, ms, done) {
    if (!n) return;
    if (n.__tween) {                                  // 同一元素只保留一条补间
      const i = tweens.indexOf(n.__tween);
      if (i >= 0) tweens.splice(i, 1);
      n.__tween = null;
    }
    const tw = { n: n, a: from, b: to, ms: Math.max(1, ms), t0: performance.now(), done: done };
    n.style.opacity = String(from);
    n.__tween = tw;
    tweens.push(tw);
    kick();
  }

  function fadeIn(n, ms, delay) {
    if (!n) return;
    if (delay > 0) { after(delay, function () { fadeIn(n, ms); }); return; }
    animateOpacity(n, 0, 1, ms || FADE_IN);
  }
  function fadeInEl(n, ms) { if (n) animateOpacity(n, 0, 1, ms || 600); }
  function fadeOutEl(n, ms) {
    if (!n) return;
    const cur = parseFloat(n.style.opacity || '0') || 0;
    animateOpacity(n, cur, 0, ms || 500);
  }
  function fadeOut(n, ms) {
    if (!n || n.__leaving) return;
    n.__leaving = 1;
    const from = n.style.opacity === '' ? 1 : parseFloat(n.style.opacity);
    animateOpacity(n, isNaN(from) ? 1 : from, 0, ms || FADE_OUT, function () {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
  }

  T.anim = { animateOpacity, fadeIn, fadeOut, fadeInEl, fadeOutEl, after };
})();
