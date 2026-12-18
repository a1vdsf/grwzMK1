/* zones/events/logic-watchman.js —— 事件区逻辑：键鼠空闲 → 夜班值更
   入参：on() / off()
   出参：无（改灯窗、塔光、压暗层、值更人四处）
   依赖：lib/kit.js、lib/layers.js、lib/anim.js、本区 watchman.js
   四处一起变才读得成"下班了"：灯窗按盏熄（约 2/3 灭、留 1/3 值更灯）、
   塔光减到 45%、整幅压暗、码头左侧空场上岗一个提灯的人。
   灯窗来自静态区（TARANTO.state.winLights），塔光来自 NET 区（TARANTO.state.beam）
   —— 只读引用，不改人家的逻辑。 */
(function () {
  const T = window.TARANTO;
  const ART = T.art, AN = T.anim, K = ART.k, E = K.E, G = K.G;
  const gDock = function () { return T.layer.at('dock'); };
  let awayOn = false;
  let watchman = null;

  function setLights(on) {
    const ws = T.state.winLights || [];
    ws.forEach(function (w, i) {
      const delay = on ? (i * 31) % 1500 : (i * 17) % 700;
      AN.after(delay, function () {
        const cur = parseFloat(w.el.style.opacity || '');
        const from = isNaN(cur) ? w.base : cur;
        AN.animateOpacity(w.el, from, on ? 0 : w.base, on ? 1500 : 800);
      });
    });
  }

  function setBeam(dim) {
    T.state.awayDim = dim;                 // NET 区每次重写 opacity 都会乘上这个系数
    const beam = T.state.beam;
    if (!beam) return;
    const p = beam.querySelector('path');
    const net = parseFloat(p && p.getAttribute('data-net'));
    if (p && !isNaN(net)) p.setAttribute('opacity', (net * dim).toFixed(3));
  }

  function setWatchman(on) {
    if (on) {
      if (watchman) return;
      const walk = E('g', { class: 'watch-walk' }, [E('g', { class: 'watch-bob' }, [ART.make('events.watchman')])]);
      const w = G('translate(300,806)', {}, [walk]);
      w.style.opacity = '0';
      gDock().appendChild(w);
      AN.fadeIn(w, 2600);
      watchman = w;
    } else if (watchman) {
      const w = watchman;
      watchman = null;
      AN.fadeOut(w, 2200);
    }
  }

  function on() {
    if (awayOn) return;
    awayOn = true;
    document.getElementById('stage').dataset.away = '1';
    setLights(true);
    setBeam(0.45);
    AN.animateOpacity(T.state.awayVeil, 0, 0.14, 4000);
    setWatchman(true);
  }

  function off() {
    if (!awayOn) return;
    awayOn = false;
    document.getElementById('stage').dataset.away = '0';
    setLights(false);
    setBeam(1);
    AN.animateOpacity(T.state.awayVeil, 0.14, 0, 2500);
    setWatchman(false);
  }

  T.zone.events = T.zone.events || {};
  T.zone.events.watchman = { on: on, off: off, isAway: function () { return awayOn; } };
})();
