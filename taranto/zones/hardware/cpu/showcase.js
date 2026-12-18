/* zones/hardware/cpu/showcase.js —— 机种对照页（?planes=all|sky，只画静帧）
   入参：mode（'all' | 'sky'）
   出参：无（往 #scene 尾部追加一块对照板）
   依赖：lib/kit.js、本区 logic.js 的缩放表 + 5 个美术文件
   尺寸表与实装共用，避免对照图失真；标签一律放在色带外，免得被放大的机身压住。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, K = ART.k, E = K.E, G = K.G;
  const L = T.zone.hw.cpu;
  const S1 = L.scale, PIV = { recon: [66, 28], fighter: [62, 24], bomber: [90, 24], patrol: [100, 28] };
  const WID = { recon: 138, fighter: 130, bomber: 180, patrol: 200 };
  const LAB = {
    recon: 'T0 侦察 Ro.37bis（双翼）',
    fighter: 'T1 战斗 C.200（单翼）',
    bomber: 'T2 轰炸 Z.1007bis（三发）',
    patrol: 'T3 巡逻 Z.506B（三发+双浮筒）'
  };
  const KINDS = ['recon', 'fighter', 'bomber', 'patrol'];

  function hideSiblings() {
    ['char', 'flags', 'pave', 'fore', 'legend'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  function run(mode) {
    const g = E('g');
    if (mode === 'sky') {
      const POS = { recon: [150, 315], fighter: [560, 332], bomber: [900, 350], patrol: [1290, 366] };
      KINDS.forEach(function (kind) {
        const s = S1[kind], p = POS[kind], piv = PIV[kind];
        g.appendChild(G('translate(' + p[0] + ',' + (p[1] - piv[1] * s).toFixed(1) + ') scale(' + s.toFixed(3) + ')', {}, [ART.make('hw.cpu.plane.' + kind)]));
      });
      document.getElementById('scene').appendChild(g);
      return;
    }

    g.appendChild(E('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#0a141b' }));
    [{ y: 190, k: 1, band: [110, 260], tag: '1× 真实尺寸（这就是壁纸上的大小）' },
     { y: 545, k: 1.9, band: [390, 690], tag: '1.9× 放大（看剪影细节）' }].forEach(function (row) {
      g.appendChild(E('rect', { x: 24, y: row.band[0], width: 1872, height: row.band[1] - row.band[0], fill: '#b6c1c7' }));
      const cap = E('text', { x: 38, y: row.band[0] + 20, fill: '#243038', 'font-family': 'Consolas,monospace', 'font-size': 13 });
      cap.textContent = row.tag;
      g.appendChild(cap);
      KINDS.forEach(function (kind, i) {
        const s = S1[kind] * row.k, lane = 24 + i * 468, w = WID[kind] * s;
        g.appendChild(G('translate(' + (lane + (468 - w) / 2).toFixed(1) + ','
          + (row.y - PIV[kind][1] * s).toFixed(1) + ') scale(' + s.toFixed(3) + ')', {}, [ART.make('hw.cpu.plane.' + kind)]));
        const t = E('text', { x: lane + 8, y: row.band[1] + 26, fill: '#8fa3ad', 'font-family': 'Consolas,monospace', 'font-size': 15, 'letter-spacing': '.04em' });
        t.textContent = LAB[kind];
        g.appendChild(t);
      });
    });
    hideSiblings();
    document.getElementById('scene').appendChild(g);
  }

  L.showcase = run;
})();
