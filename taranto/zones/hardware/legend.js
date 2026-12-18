/* zones/hardware/legend.js —— 图例（也是硬件元素）
   入参：rendered（六项已落地的档位）、value（原始百分比）、meta（环境标记）
   出参：无（写进 #legend-text）
   依赖：lib/kit.js、TARANTO.state
   它是唯一读全部六区状态的硬件元素：这一处集中读，各区就不必互相打听别人到了几档。 */
(function () {
  const T = window.TARANTO;
  const M = ['cpu', 'mem', 'disk', 'gpu', 'vram', 'net'];
  const NAME = { cpu: 'CPU', mem: 'MEM', disk: 'DISK', gpu: 'GPU', vram: 'VRAM', net: 'NET' };

  function text(rendered, value, meta) {
    const parts = M.map(function (m) {
      return NAME[m] + ' ' + (+value[m] || 0).toFixed(0) + '% · T' + (rendered[m] || 0);
    });
    return parts.join('   ') + ((meta && meta.gpuMissing) ? '   [GPU 传感器缺席]' : '');
  }

  function render(rendered, value, meta) {
    const el = document.getElementById('legend-text');
    if (el) el.textContent = text(rendered, value, meta);
  }
  function raw(s) {
    const el = document.getElementById('legend-text');
    if (el) el.textContent = s || '';
  }

  T.zone.hw.legend = { render: render, raw: raw };
})();
