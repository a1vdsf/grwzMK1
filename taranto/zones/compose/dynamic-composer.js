/* zones/compose/dynamic-composer.js —— ② 动态元素组合器（水、云、白浪、浮标这类常态化动态件）
   入参：无
   出参：无
   依赖：lib/layers.js、zones/dynamic/queue.js
   位置在静态组合器之后：静态那批先定型，动态再叠上去。
   它自己不做绘制，只决定“什么时候让动态层成型”，并且保证只会成型一次
   —— 8 秒轮询、2 秒事件、6 秒换立绘都不许再叫它第二遍。 */
(function () {
  const T = window.TARANTO;
  const LY = T.layer;
  const T2 = T.zone.compose = T.zone.compose || {};

  function render() {
    LY.sync();                          // 组合前读一遍图层表（幂等）
    if (T.state.dynamicDone) return;
    T.zone.dynamic.queue.render();
    T.state.dynamicComposed = true;
  }

  T2.dynamic = { render: render };
})();
