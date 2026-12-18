/* zones/static/queue.js —— 静态元素排队器（低 → 高，串行，不并行）
   入参：无
   出参：无（把三层的 DOM 挂进 lib/layers.js 登记的容器）
   依赖：lib/kit.js、lib/layers.js、本区 5 个美术文件
   顺序必须是 底层 → 中层 → 上层：后来者压前者，反过来会露缝。
   串行的意思是真的按数组一个接一个画完再画下一个，不是 Promise.all。
   第三列是图层名（lib/layers.js 的 STACK），不是 dom id —— 换容器只改表。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art;
  const LY = T.layer;
  const ORDER = [
    ['static.bg.far', 'sky-bg'],   // 底层：天光 / 远岸雾
    ['static.bg.mid', 'city'],     // 中层：城区三层 + 海平线
    ['static.bg.top', 'pave']      // 上层：石板路 / 缆桩 / 桅杆座
  ];

  function render() {
    for (let i = 0; i < ORDER.length; i++) {
      const [name, key] = ORDER[i];
      const target = LY.at(key);
      const out = ART.make(name, target);
      if (name === 'static.bg.mid') T.state.winLights = out || [];   // 窗外灯：夜班要按盏关灯
    }
    T.state.staticDone = true;
  }

  T.zone.static = { render: render, order: ORDER.map(r => r[0]) };
})();
