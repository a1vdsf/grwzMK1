/* zones/hardware/mem/showcase.js —— 舰型对照页（?ships=all|sky，只画静帧）
   入参：mode（'all' | 'sky'）
   出参：无（往 #scene 尾部追加对照板）
   依赖：lib/kit.js、本区 4 个美术文件
   四型（货船 + 三型护航舰）两行静帧，判剪影用；?ships=sky 放到真实水面看"1× 认不认得出"。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, K = ART.k, E = K.E, G = K.G;
  const KINDS = ['transport', 'destroyer', 'light', 'heavy'];
  const S1 = { transport: .56, destroyer: .46, light: .54, heavy: .62 };
  const WID = { transport: 253, destroyer: 203, light: 236, heavy: 262 };
  const LAB = {
    transport: 'MEM 货船（无炮塔 · 大块舯楼）',
    destroyer: '护航 驱逐 诗人级 Oriani（双烟囱）',
    light: '护航 轻巡 Duca degli Abruzzi（双烟囱 · 四砣）',
    heavy: '护航 重巡 Zara（四砣 203 · 双烟囱 · 双三脚桅）'
  };
  const WL = 100;                        // 各型统一的吃水线（局部 y）

  function hideSiblings() {
    ['char', 'flags', 'pave', 'fore', 'legend'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  function run(mode) {
    const g = E('g');
    if (mode === 'sky') {
      const POS = { transport: [190, 636], destroyer: [470, 634], light: [690, 634], heavy: [900, 638] };
      KINDS.forEach(function (kind) {
        const s = S1[kind], p = POS[kind];
        g.appendChild(G('translate(' + p[0] + ',' + (p[1] - WL * s).toFixed(1) + ') scale(' + s.toFixed(3) + ')', {}, [ART.make('hw.mem.ship.' + kind)]));
      });
      document.getElementById('scene').appendChild(g);
      return;
    }

    g.appendChild(E('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#0a141b' }));
    [{ y: 250, k: 1, band: [130, 300], tag: '1× 真实尺寸（壁纸上的大小）' },
     { y: 690, k: 1.9, band: [470, 830], tag: '1.9× 放大（看剪影细节）' }].forEach(function (row) {
      g.appendChild(E('rect', { x: 24, y: row.band[0], width: 1872, height: row.band[1] - row.band[0], fill: '#b6c1c7' }));
      const cap = E('text', { x: 38, y: row.band[0] + 20, fill: '#243038', 'font-family': 'Consolas,monospace', 'font-size': 13 });
      cap.textContent = row.tag;
      g.appendChild(cap);
      KINDS.forEach(function (kind, i) {
        const s = S1[kind] * row.k, lane = 24 + i * 468, w = WID[kind] * s;
        g.appendChild(G('translate(' + (lane + (468 - w) / 2).toFixed(1) + ','
          + (row.y - WL * s).toFixed(1) + ') scale(' + s.toFixed(3) + ')', {}, [ART.make('hw.mem.ship.' + kind)]));
        const t = E('text', { x: lane + 8, y: row.band[1] + 26, fill: '#8fa3ad', 'font-family': 'Consolas,monospace', 'font-size': 14, 'letter-spacing': '.03em' });
        t.textContent = LAB[kind];
        g.appendChild(t);
      });
    });
    hideSiblings();
    document.getElementById('scene').appendChild(g);
  }

  T.zone.hw.mem.showcase = run;
})();
