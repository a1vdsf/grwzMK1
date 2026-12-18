/* zones/dynamic/queue.js —— 动态元素排队器（成型一次，之后只跑相位）
   入参：无
   出参：无（把云/海/浮标/白浪挂到 lib/layers.js 登记的层）
   依赖：lib/kit.js、lib/layers.js、本区 config.js 与 4 个美术文件
   这一层和静态区最大的不同：**只建一次**。风档改了不重建任何 DOM，
   只改舞台上的 data-wind（CSS 关键帧自己按它缩放），所以 8 秒轮询不会让水面重排。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art;
  const LY = T.layer;
  const CFG = T.zone.dynamic.config;

  function render() {
    LY.sync();                                 // 组合前先对一遍图层表
    if (CFG.isBuilt()) return;                 // 成型过了：直接返回，别再画第二片海
    const C = CFG.CONFIG;

    ART.make('dyn.cloud', LY.at('clouds'));
    ART.make('dyn.sea', LY.at('sea'));

    // 浮标先挂，白浪后挂：water 层里的内部次序不能反（白浪是半透明的，压在浮标上才像浪花）
    LY.at('water').appendChild(
      T.art.k.G('translate(' + C.buoy.x + ',' + C.buoy.y + ')', {}, [ART.make('dyn.buoy')])
    );
    for (let i = 0; i < C.whitecap.layers; i++) {
      LY.at('water').appendChild(
        ART.make('dyn.whitecap', 'wc' + (i + 1), C.whitecap.baseY + i * C.whitecap.stepY,
          C.whitecap.baseScale - i * C.whitecap.stepScale, C.whitecap.count)
      );
    }

    CFG.markBuilt();
    T.state.dynamicDone = true;
  }

  T.zone.dynamic.queue = { render: render };
})();
