/* lib/kit.js —— 全馆公共件：基础图元、配色、几何基准、素材注册表、唯一全局
   ------------------------------------------------------------------
   这是唯一允许跨区引用的文件，也是唯一的全局：window.TARANTO。
     TARANTO.art   素材注册表（def / make / has / list）
     TARANTO.anim  补间（见 lib/anim.js）
     TARANTO.zone  各区入口，注册名格式 "区.元素"
     TARANTO.state 区与区之间交换的具名槽位（只放 DOM 引用与数值，不放函数）
   加载顺序：kit.js → anim.js → 各区文件 → boot.js（普通 <script>，不用 ES module）。
   为什么不用 module：壁纸在 Lively 里走 https://<id>.localhost，但调试时会 file://
   直开，file:// 下 import 会被 CORS 拦掉，整幅画白屏。
   改色 / 改基准线只改这里：
     HORIZON 远处岸线与水天线；SEA_BOT 码头前沿；QUAY_BOT 画面底 */
(function () {
  var S = 'http://www.w3.org/2000/svg';
  var T = window.TARANTO = window.TARANTO || {};
  var ART = T.art = T.art || {};

  var K = {
    HORIZON: 566,
    SEA_BOT: 748,
    QUAY_BOT: 1140,

    COLD: '#0d151c',   // 暗部
    DARK: '#111c24',   // 主体
    WARM: '#e8b477',   // 夕照轮廓光
    GLASS: '#f2c98d',  // 窗 / 座舱
    RIM: '#f2bf8b'     // 受光边
  };

  function E(tag, attrs, kids) {
    var n = document.createElementNS(S, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (kids) (Array.isArray(kids) ? kids : [kids]).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function P(d, fill, extra) {
    var a = Object.assign({ d: d }, extra || {});
    if (fill) a.fill = fill;
    return E('path', a);
  }
  function L(x1, y1, x2, y2, w, color, op) {
    return E('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': w || 2, opacity: op == null ? 1 : op });
  }
  var G = function (t, attrs, kids) { return E('g', Object.assign({ transform: t }, attrs || {}), kids); };
  // 确定性随机：同一个种子永远画出同一朵云、同一片浪，不能每次刷新都换一张图
  function rnd(seed) { var s = seed >>> 0; return function () { return ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }; }

  K.E = E; K.P = P; K.L = L; K.G = G; K.rnd = rnd; K.S = S;
  ART.k = K;

  ART.defs = Object.create(null);
  /* 注册一个素材：名字用 "区.元素"，见 zones/README.md。
     清单门禁：名字必须已经登记在 lib/manifest.js 的 ART 里，否则当场抛错。
     为什么在注册这一层就拦：重画/新增美术最容易"画完忘了改表"，等到启动自检才报
     已经晚了一步；在这里拦，报错就出现在那个文件加载的那一行上。 */
  ART.def = function (name, fn) {
    if (ART.defs[name]) throw new Error('ART 素材重名：' + name);
    var M = T.manifest;
    if (M && M.ART) {
      if (!ART.__expect) {
        ART.__expect = Object.create(null);
        Object.keys(M.ART).forEach(function (z) {
          (M.ART[z] || []).forEach(function (el) { ART.__expect[z + '.' + el] = 1; });
        });
      }
      if (!ART.__expect[name]) {
        throw new Error('[ART] 素材没登记在清单里：' + name +
          '\n     → 打开 lib/manifest.js，把 "' + name + '" 加进对应区的数组（ART），再刷新。');
      }
    }
    ART.defs[name] = fn;
  };
  /* 开发期（file:// 直开 / 本机 http 调试）缺件：红字报错并中断，别让缺的画面悄悄混过去；
     生产期（Lively 的 https://<id>.localhost，以及其它宿主）：降级为空 <g> 占位，不白屏。
     注意不能按 .localhost 判开发期 —— Lively 播放器自己就跑在 *.localhost 上。 */
  var DEV = /^(file:|http:\/\/127\.0\.0\.1|http:\/\/localhost)/.test(location.href);
  ART.make = function (name) {
    var fn = ART.defs[name];
    if (!fn) {
      if (DEV) {
        console.error('%c[ART] 缺素材：' + name, 'color:#fff;background:#c0392b;padding:2px 4px');
        throw new Error('ART 缺素材：' + name + '（对应区的文件没加载？）');
      }
      return E('g');                                  // 生产期占位：不崩、不白屏
    }
    return fn.apply(null, Array.prototype.slice.call(arguments, 1));
  };
  ART.has = function (name) { return !!ART.defs[name]; };
  ART.list = function () { return Object.keys(ART.defs).sort(); };

  T.zone = T.zone || {};       // 各区入口：TARANTO.zone.static / .dynamic / .hw.* / .events
  T.state = T.state || {};     // 跨区只读槽位
  T.clock = T.clock || {};     // 三个时基（8s 硬件 / 2s 事件 / 6s 立绘）
})();
