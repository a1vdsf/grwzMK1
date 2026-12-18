/* zones/compose/static-composer.js —— ① 静态组合器
   入参：无（容器从 lib/layers.js 取，不在本文件里写 id）
   出参：TARANTO.state 上的静态槽位（beam / flagPole / flagCloth / winLights）
   依赖：lib/kit.js、lib/layers.js、zones/static/queue.js、本区美术（防波堤/常驻主力舰/灯塔/旗杆/纸纹）
   它只做两件事：先让静态排队器把三层画完，再把"压在最上层的静态件"按固定次序补上：
     defs（灯辉/尾迹渐变）→ 防波堤 → 常驻主力舰 → 灯塔+光束 → 信号旗杆 → 纸纹
   次序动一位都会改到画面（纸纹必须在灯塔之后，否则塔身会比纸纹亮一档；
   常驻主力舰必须落在 'moor' 层 —— 它压着航道上的编队，又被雾和压暗层压着）。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art;
  const K = ART.k;
  const E = K.E, P = K.P, L = K.L, G = K.G;
  const COLD = K.COLD, RIM = K.RIM;
  const LY = T.layer;                 // 图层表：谁压谁只问它

  /* 常驻主力舰的落点（唯一写在这儿的地方）：
       x  = 美术局部左上角的屏幕横坐标；
       wl = 屏幕水线（船坐在哪条水线上），**不是** translate 的 y；
       s  = 比例。
     美术的锚点是左上角、桅顶在局部 y=0、水线在局部 y=118，所以
     translateY = wl − 118×s —— 直接把 wl 当 translate 用，整条船会掉到石板路底下（踩过一次）。
     近岸水面左中段，舰首朝右、舰尾对着 146 号缆桩；右舷留出航道，
     GPU 那两艘在 [860,646]/[1040,637] 上跑，两边不打架。
     局部 446 × 119.5 → 屏幕 ≈ 321 × 86，桅顶落在 647、船底落在 736、水线 732。 */
  const MOOR = { x: 150, wl: 732, s: 0.72 };
  const CAP_WL = 118;                 // 主力舰美术的局部水线（改美术才会改它）

  function defsAndGlow() {
    if (document.getElementById('lampGlowG')) return;
    // 尾迹渐变：userSpaceOnUse，坐标直接写在各机型自己的局部系里（每种机型固定长度）
    function trailStop(op) {
      return [
        E('stop', { offset: '0%', 'stop-color': '#e8d3b4', 'stop-opacity': '0' }),
        E('stop', { offset: '55%', 'stop-color': '#e2cfb2', 'stop-opacity': (op * .5).toFixed(2) }),
        E('stop', { offset: '100%', 'stop-color': '#d8c4a8', 'stop-opacity': op.toFixed(2) })
      ];
    }
    const defs = E('defs', {}, [
      E('radialGradient', { id: 'lampGlowG', cx: '0.5', cy: '0.5', r: '0.5' }, [
        E('stop', { offset: '0%', 'stop-color': '#ffcf94', 'stop-opacity': '.62' }),
        E('stop', { offset: '55%', 'stop-color': '#ffcf94', 'stop-opacity': '.22' }),
        E('stop', { offset: '100%', 'stop-color': '#ffcf94', 'stop-opacity': '0' })
      ]),
      E('linearGradient', { id: 'trailF-G', gradientUnits: 'userSpaceOnUse', x1: '-64', y1: '0', x2: '8', y2: '0' }, trailStop(.34)),
      E('linearGradient', { id: 'trailB-G', gradientUnits: 'userSpaceOnUse', x1: '-144', y1: '0', x2: '10', y2: '0' }, trailStop(.36)),
      E('linearGradient', { id: 'trailP-G', gradientUnits: 'userSpaceOnUse', x1: '-180', y1: '0', x2: '14', y2: '0' }, trailStop(.4))
    ]);
    const gWater = LY.at('water');
    gWater.insertBefore(defs, gWater.firstChild);
  }

  function breakwater() {
    const bw = E('g');
    bw.appendChild(P('M1478 752 L1920 694 L1920 752 Z', '#0a1319', { opacity: .98 }));
    bw.appendChild(P('M1478 752 L1920 694', null, { stroke: RIM, 'stroke-width': 1.3, opacity: .26 }));
    bw.appendChild(P('M1478 752 L1920 694', null, { stroke: '#0a1319', 'stroke-width': 4, opacity: .5 }));
    LY.at('water').appendChild(bw);
  }

  /* 常驻主力舰：港里常备的一条完整战列舰（GPU 档 0 时也在，不然一年见不到它完工）。
     静态件 —— 不进判档、不漂移、不兴波，只按 MOOR 落一次位。 */
  function moor() {
    // 舰型/机种对照页（?ships= / ?planes=）不画常驻件：那是拿白底/水面给美术做标定的板子，
    // 多一条战列舰会盖住货船或重巡那一格
    if (/[?&](ships|planes)=/.test(location.search)) return;
    const ty = (MOOR.wl - CAP_WL * MOOR.s).toFixed(1);
    const wrap = G('translate(' + MOOR.x + ',' + ty + ') scale(' + MOOR.s + ')', {}, [
      ART.make('static.moor.capital')
    ]);
    LY.at('moor').appendChild(wrap);
    T.state.moorShip = wrap;
  }

  function lighthouse() {
    const lh = E('g', {}, [ART.make('hw.net.lighthouse')]);   // 塔身不需要自己的 transform，别写成 G(null)（会留 transform="null" 并在控制台报错）
    const beamHolder = G('translate(0,-186) scale(-1,1)', {}, [ART.make('hw.net.beam')]);
    const lhWrap = G('translate(1892,704) scale(0.92)', {}, [lh, beamHolder]);
    T.state.beam = beamHolder;
    LY.at('far').appendChild(lhWrap);
  }

  function flagpole() {
    const pole = G('translate(1840,706)', {}, [
      L(0, 0, 0, -132, 2.4, COLD),
      L(-7, -128, 7, -128, 2, COLD)
    ]);
    const cloth = G('translate(0,0)', {});
    pole.appendChild(cloth);
    T.state.flagPole = pole;
    T.state.flagCloth = cloth;
    LY.at('far').appendChild(pole);
  }

  function render() {
    LY.sync();                       // 组合前先对一遍图层表：缺的建出来、次序归位
    T.zone.static.render();          // 底层 → 中层 → 上层
    defsAndGlow();
    breakwater();
    moor();
    lighthouse();
    flagpole();
    T.state.staticComposed = true;
  }

  T.zone.compose = T.zone.compose || {};
  T.zone.compose.static = { render: render };
})();
