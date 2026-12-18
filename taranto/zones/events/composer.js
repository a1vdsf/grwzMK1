/* zones/events/composer.js —— 事件区组合器
   入参：无（render 幂等）
   出参：无（建好夜班压暗层，并把"当前有没有事件态"写到 TARANTO.state）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js
   压暗层必须在静态组合器之后挂上：它是整幅画最后的一层，
   早挂了会被纸纹和灯塔压住（就会出现"塔比雾还亮"的接缝）。
   它进 'far' 层的末尾 —— 层内先后仍由这里的调用次序定。 */
(function () {
  const T = window.TARANTO;
  const Z = T.zone.events = T.zone.events || {};
  const K = T.art.k, E = K.E;
  const LY = T.layer;

  function ensureVeil() {
    if (T.state.awayVeil) return;
    const veil = E('rect', {
      x: 0, y: 0, width: 1920, height: 1080, fill: '#04080d',
      opacity: 0, 'pointer-events': 'none', class: 'away-veil'
    });
    LY.at('far').appendChild(veil);
    T.state.awayVeil = veil;
  }

  function render() {
    LY.sync();                        // 组合前读一遍图层表
    ensureVeil();
    T.state.evtComposed = true;
  }

  Z.composer = { render: render };
})();
