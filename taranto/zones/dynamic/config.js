/* zones/dynamic/config.js —— 动态元素的配置（只有数值，没有绘制）
   入参：无
   出参：CONFIG（本区自用）、wind(n)
   依赖：lib/kit.js
   规矩：这里只放“多少 / 多快 / 排几层”，一旦要画形状，就回 zones/dynamic/<元素>.js。
   速度这一层不写死秒数：真正的节拍在 app.css 的关键帧里，靠 --dur 与 stage[data-wind] 缩放，
   这里只负责把风档写到舞台上，绝不每帧改元素的 transform。 */
(function () {
  const T = window.TARANTO;

  const CONFIG = {
    cloud: { layers: 3, seed: 9100 },
    sea: { swirlRows: 3, swellLines: 9, glintBands: 2 },
    whitecap: { layers: 3, baseY: 632, stepY: 34, baseScale: 1, stepScale: 0.22, count: 9 },
    buoy: { x: 240, y: 742 }
  };

  let built = false;                      // 成型过一次就永不再建（之后只跑相位）
  function markBuilt() { built = true; }
  function isBuilt() { return built; }

  function wind(n) { T.state.wind = n | 0; document.getElementById('stage').dataset.wind = String(n | 0); }

  T.zone.dynamic = T.zone.dynamic || {};
  T.zone.dynamic.config = { CONFIG: CONFIG, markBuilt: markBuilt, isBuilt: isBuilt, wind: wind };
})();
