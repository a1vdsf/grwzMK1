/* lib/manifest.js —— 清单基线：这份文件是"系统应该长什么样"的唯一书面约定
   ------------------------------------------------------------------
   入参：无
   出参：TARANTO.manifest { LAYERS, ART }
   为什么要有它：
     美术已经按区拆成一个个独立文件，图层也收进了 lib/layers.js 一张表。问题在于
     以后谁（人或 AI）重画一张图、加一个元素、加一层，很容易忘记回头改那张表 ——
     忘了也不报错，只是画面悄悄压错、或者新元素被塞到石板路底下。
     所以这里存一份"应有的样子"，启动时由 lib/verify.js 拿运行期实况逐一比对，
     对不上直接抛 TarantoAuditError、整幅不渲染。

   ★ 加 / 删 / 改名美术件，或加 / 删 / 换图层次序，必须同时改三处：
       ① 本文件 ART（元素名）或 LAYERS（图层键）
       ② lib/layers.js 的 STACK（只有加层才要动）
       ③ index.html 的 <script>（只有加文件才要动）
     三处对不上，页面第一帧就是红字报错，不会带病运行。

   LAYERS：从底到顶，必须与 lib/layers.js 的 STACK 键序完全一致（多一个少一个都不行）
   ART   ：键是区前缀（与注册名第一段对齐），值是元素名；实际注册名 = 区 + '.' + 元素 */
(function () {
  var T = window.TARANTO;

  var LAYERS = [
    'sky-bg', 'clouds', 'city', 'far-dock', 'sea', 'air',
    'water', 'moor', 'far', 'pave', 'dock'
  ];

  var ART = {
    'static': ['bg.far', 'bg.mid', 'bg.top', 'moor.capital'],
    'dyn': ['buoy', 'cloud', 'sea', 'whitecap'],
    'hw.cpu': ['plane.bomber', 'plane.fighter', 'plane.patrol', 'plane.recon', 'plane.trail'],
    'hw.mem': ['ship.destroyer', 'ship.heavy', 'ship.light', 'ship.transport'],
    'hw.disk': ['crane', 'crane.far'],
    'hw.gpu': ['capital'],
    'hw.vram': ['hull'],
    'hw.net': ['beam', 'lighthouse'],
    'events': ['boat', 'watchman']
  };

  T.manifest = { LAYERS: LAYERS, ART: ART };
})();
