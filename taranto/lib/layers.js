/* lib/layers.js —— 图层表：整套系统里唯一决定"谁压谁"的地方
   ------------------------------------------------------------------
   入参：无
   出参：TARANTO.layer { STACK / at / sync / depth / list / probe / audit / problems }
   规则：
     1. STACK 从底到顶写一遍，数组下标就是这个图层的深度；改上下关系只改这一张表，
        index.html 里不用再手写 <g>；
     2. 组件不许再写 document.getElementById('g-water')，一律 layer.at('water')；
     3. 每个组合器在自己开头调一次 layer.sync()：缺的层按表建出来、已有的层按表归位，
        幂等 —— 叫一百遍也不会建出第二个容器，也不会把已经画好的节点挪丢；
     4. 加一层 = 在 STACK 里插一行。用不到的层不用删，空 <g> 不花钱；
     5. 同一层内部的先后仍由调用次序决定（如 far 里 灯塔 → 旗杆 → 纸纹 → 压暗层），
        本表只管层与层之间。
     6. audit() 是这张表的自检：和 lib/manifest.js 的 LAYERS 对、和真实 DOM 对，
        有"没登记的节点 / 表里没有的层 / 次序被打乱"就返回问题列表；启动时由
        lib/verify.js 调它，非空就抛 TarantoAuditError、整幅不渲染。
        ★ 加层 / 删层 / 换次序 = 同时改 STACK 和 manifest.js 的 LAYERS，少改一处就红字停机。
   容器 id 沿用旧名（g-water / g-far …）：区里漏改的老代码照样能跑，补丁不会白屏。
   依赖：lib/kit.js（E）。加载顺序：kit.js → layers.js → anim.js → 各区。 */
(function () {
  const T = window.TARANTO;
  const K = T.art.k, E = K.E;

  /* host：scene = #scene 里的 <g>；root = 独立 svg 根本身（不建、不排，只登记次序）；
     fore = #fore 里的 <g>。note 是这一层装什么，改表时看它。 */
  const STACK = [
    { k: 'sky-bg',   id: 'g-sky-bg',   host: 'scene', note: '天光 / 远岸雾' },
    { k: 'clouds',   id: 'g-clouds',   host: 'scene', note: '云（风档只改 data-wind，不重建）' },
    { k: 'city',     id: 'g-city',     host: 'scene', note: '城区天际线 + 窗外灯' },
    { k: 'far-dock', id: 'g-far-dock', host: 'scene', note: '对岸岸桥（DISK）' },
    { k: 'sea',      id: 'g-sea',      host: 'scene', note: '海面底与海平线' },
    { k: 'air',      id: 'g-sky',      host: 'scene', note: '军机编队（CPU）' },
    { k: 'water',    id: 'g-water',    host: 'scene', note: '水面物件：护航编队 / 航道主力舰 / 汽艇 / 浮标 / 白浪 / 防波堤' },
    { k: 'moor',     id: 'g-moor',     host: 'scene', note: '近岸泊位：常驻主力舰（压在水面物件之上，在雾与压暗层之下）' },
    { k: 'far',      id: 'g-far',      host: 'scene', note: '灯塔 + 光束 / 信号旗杆 / 夜班压暗层 / 纸纹' },
    { k: 'pave',     id: 'pave',       host: 'root',  note: '石板路（独立 svg 根，整个压在 #scene 之上）' },
    { k: 'dock',     id: 'g-dock',     host: 'fore',  note: '近景吊车 + 值更人（独立 svg 根）' }
  ];

  const BY_KEY = Object.create(null);
  STACK.forEach(function (l, i) {
    l.z = i;
    BY_KEY[l.k] = l;
  });

  const problems = [];

  function hostEl(l) {
    if (l.host === 'root') return document.getElementById(l.id);
    if (l.host === 'fore') return document.getElementById('fore');
    return document.getElementById('scene');
  }

  /* 建层：只建 scene/fore 里的 <g>；root 层（#pave）是 html 里本来就有的 svg 根 */
  function ensureOne(l) {
    if (l.host === 'root') return document.getElementById(l.id);
    let el = document.getElementById(l.id);
    if (el) return el;
    const host = hostEl(l);
    if (!host) { problems.push('缺宿主：#' + (l.host === 'fore' ? 'fore' : 'scene')); return null; }
    el = E('g', { id: l.id, 'data-layer': l.k });
    host.appendChild(el);
    return el;
  }

  /* 归位：一个 host 内按 STACK 的次序把 <g> 排好。已经对了就一个节点都不动，
     动的时候从最上面那层往下 insertBefore，锚点始终是"上一个已就位的层"。 */
  function orderHost(name) {
    const host = document.getElementById(name === 'fore' ? 'fore' : 'scene');
    if (!host) return;
    const want = [];
    STACK.forEach(function (l) { if (l.host === name) want.push(l.id); });
    const have = [];
    Array.prototype.forEach.call(host.children, function (c) {
      if (c.tagName === 'g' && c.getAttribute('data-layer')) have.push(c.id);
    });
    if (want.join('|') === have.join('|')) return;
    let anchor = null;
    for (let i = want.length - 1; i >= 0; i--) {
      const el = document.getElementById(want[i]);
      if (!el) continue;
      if (anchor) host.insertBefore(el, anchor);
      else host.appendChild(el);
      anchor = el;
    }
  }

  /* 根容器（#scene / #pave / #fore）的相对次序：只查不改 —— 它们是同级的 svg，
     底下还压着立绘/状态旗/图例，动它们要连带搬后面的节点，不值得 */
  function checkRoots() {
    const stage = document.getElementById('stage');
    if (!stage) return;
    let last = -1, lastId = '';
    ['scene', 'pave', 'fore'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) { problems.push('缺根容器：#' + id); return; }
      const idx = Array.prototype.indexOf.call(stage.children, el);
      if (idx < last) problems.push('根容器次序错：#' + id + ' 应在 #' + lastId + ' 之后');
      if (idx > last) { last = idx; lastId = id; }
    });
  }

  function sync() {
    problems.length = 0;
    STACK.forEach(ensureOne);
    orderHost('scene');
    orderHost('fore');
    checkRoots();
    T.state.layerProblems = problems.slice();
    return problems.length === 0;
  }

  function at(k) {
    const l = BY_KEY[k];
    if (!l) throw new Error('[layer] 未知图层：' + k + '（改 lib/layers.js 的 STACK）');
    const el = document.getElementById(l.id) || ensureOne(l);
    if (!el) throw new Error('[layer] 图层容器缺失：' + l.id);
    return el;
  }

  function depth(k) {
    const l = BY_KEY[k];
    if (!l) throw new Error('[layer] 未知图层：' + k);
    return l.z;
  }

  function list() {
    return STACK.map(function (l) { return l.k + '(' + l.z + ')'; }).join(' < ');
  }

  /* ---------- 自检：表 vs 真实 DOM（由 lib/verify.js 在启动时调，不过就整幅不跑） ----------
     查四类：
       ① 表与清单 lib/manifest.js 的 LAYERS 是否一致（加层忘了登记清单）；
       ② 每层的容器是否真的存在、是不是被别的东西占了 id、有没有重复 id；
       ③ 宿主里有没有"没登记的节点"（美术件直接 appendChild 到 #scene 的典型症状）
          和"表里没有的层"（有人手搓了一个 <g>）；
       ④ 层内次序有没有被破坏、三个根容器 #scene < #pave < #fore 有没有乱。 */
  function audit() {
    const out = [];
    function push(code, msg) { out.push({ code: code, msg: msg }); }

    const M = T.manifest || {};
    if (M.LAYERS) {
      const mine = STACK.map(function (l) { return l.k; });
      if (M.LAYERS.join('|') !== mine.join('|')) {
        push('LAYERS_DRIFT',
          '图层表与清单不一致：\n     STACK  = ' + mine.join(' → ') +
          '\n     清单   = ' + M.LAYERS.join(' → ') +
          '\n     → 两边必须一模一样（含次序）。改层就同时改 lib/layers.js 的 STACK 和 lib/manifest.js 的 LAYERS');
      }
    } else {
      push('LAYERS_NO_MANIFEST', 'lib/manifest.js 没加载或没导出 LAYERS，图层无法比对');
    }

    STACK.forEach(function (l) {
      const el = document.getElementById(l.id);
      if (!el) {
        push('LAYER_MISSING', '图层容器 #' + l.id + '（' + l.k + '）不存在 —— 组合器忘了 sync()？或 index.html 把根容器删了？');
        return;
      }
      if (l.host !== 'root') {
        const tag = el.getAttribute('data-layer');
        if (tag !== l.k) {
          push('LAYER_TAG', '#' + l.id + ' 的 data-layer 是 "' + tag + '"，表里应是 "' + l.k + '"（id 被别的节点占用了）');
        }
      }
      const dup = document.querySelectorAll('[id="' + l.id + '"]').length;
      if (dup !== 1) push('LAYER_DUP', '#' + l.id + ' 在文档里出现了 ' + dup + ' 次，图层容器必须唯一');
    });

    ['scene', 'fore'].forEach(function (host) {
      const root = document.getElementById(host);
      if (!root) { push('HOST_MISSING', '缺宿主 #' + host + '（index.html 被改坏了）'); return; }
      const known = Object.create(null);
      STACK.forEach(function (l) { if (l.host === host) known[l.id] = l.k; });
      let lastZ = -1;
      Array.prototype.forEach.call(root.children, function (c) {
        if (c.tagName.toLowerCase() === 'defs') return;
        const tag = c.getAttribute('data-layer');
        if (!tag) {
          push('STRAY_NODE',
            '#' + host + ' 下有一个没登记的节点 <' + c.tagName + (c.id ? ' id="' + c.id + '"' : '') + '>' +
            '\n     → 美术件不许直接 appendChild 到宿主，一律 T.layer.at(\'层名\').appendChild(...)');
          return;
        }
        const key = known[c.id];
        if (!key) {
          push('LAYER_UNKNOWN',
            '#' + host + ' 下出现表里没有的层 #' + c.id + '（data-layer="' + tag + '"）' +
            '\n     → 加层请在 lib/layers.js 的 STACK 里插一行，并同步 lib/manifest.js 的 LAYERS');
          return;
        }
        const z = BY_KEY[key].z;
        if (z < lastZ) push('LAYER_ORDER', '#' + c.id + '（z' + z + '）排在了比它更靠上的层后面，层序被打乱');
        if (z > lastZ) lastZ = z;
      });
    });

    const stage = document.getElementById('stage');
    if (stage) {
      const want = ['scene', 'pave', 'fore'];
      const idx = want.map(function (id) {
        const el = document.getElementById(id);
        return el ? Array.prototype.indexOf.call(stage.children, el) : -1;
      });
      if (idx.indexOf(-1) >= 0) push('ROOT_MISSING', '三个根容器缺一个：' + want.filter(function (id, i) { return idx[i] < 0; }).join(', '));
      else if (!(idx[0] < idx[1] && idx[1] < idx[2])) {
        push('ROOT_ORDER', '三个根容器的次序必须是 #scene < #pave < #fore，实际是 ' + idx.join(' / '));
      }
    }

    return out;
  }

  /* 验收用：把每层的深度与实际 DOM 次序一起吐出来，和 list() 对得上才算补丁生效 */
  function probe() {
    const stage = document.getElementById('stage');
    return STACK.map(function (l) {
      const el = document.getElementById(l.id);
      if (!el) return { k: l.k, z: l.z, id: l.id, ok: false };
      const scope = l.host === 'root' ? stage : (l.host === 'fore' ? document.getElementById('fore') : document.getElementById('scene'));
      return {
        k: l.k, z: l.z, id: l.id, ok: true,
        domIndex: Array.prototype.indexOf.call(scope.children, el),
        kids: el.childElementCount
      };
    });
  }

  T.layer = T.layers = {
    STACK: STACK,
    at: at,
    sync: sync,
    depth: depth,
    list: list,
    probe: probe,
    audit: audit,
    get problems() { return problems.slice(); }
  };
})();
