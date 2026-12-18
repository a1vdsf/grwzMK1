/* zones/hardware/net/flag.js —— NET 区：信号旗（0/1/2/3 面）
   入参：tier、容器 TARANTO.state.flagCloth
   出参：无
   依赖：lib/kit.js
   三面一次建好，靠透明度升降 —— 旗子凭空闪现是最刺眼的一种"跳帧"。
   建好之后只改 opacity，永不重建（重建会把布面的飘动相位打回 0）。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, K = ART.k, P = K.P;
  let built = false;

  function ensure() {
    if (built) return;
    const holder = T.state.flagCloth;
    if (!holder) return;
    holder.textContent = '';
    for (let i = 0; i < 3; i++) {
      const y = -124 + i * 26;
      holder.appendChild(P(`M2 ${y} L34 ${y + 7} L2 ${y + 15} Z`, '#d9be7d', {
        class: 'flag-cloth', style: `animation-delay:-${i * 0.7}s;transition:opacity 1.2s ease;opacity:0`
      }));
    }
    built = true;
  }

  function render(tier) {
    ensure();
    const holder = T.state.flagCloth;
    if (!holder) return;
    const fs = holder.children;
    for (let i = 0; i < fs.length; i++) fs[i].style.opacity = i < tier ? '.92' : '0';
  }

  T.zone.hw = T.zone.hw || {};
  T.zone.hw.net = T.zone.hw.net || {};
  T.zone.hw.net.flag = { render: render };
})();
