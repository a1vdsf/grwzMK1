/* lib/verify.js —— 启动自检：图层表 / 素材注册表 与清单基线逐条比对
   ------------------------------------------------------------------
   入参：无（读 T.manifest、T.layer.STACK、T.art.list()、真实 DOM）
   出参：TARANTO.verify { audit() / auditOrDie() / fatal(list) / problems }
   规矩：**任何一条对不上 → 画一张红字面板 + 抛 TarantoAuditError**，
         boot 后面的步骤（六区渲染、三条计时器）一律不执行，绝不带病运行。
   为什么这么狠：图层和美术分家之后，"忘记改表"不会自然报错，只会让新元素被压在
         石板路底下或者盖住立绘 —— 那种错一眼看不出来，等到发现时已经画完一整轮。
   依赖：lib/kit.js（art 注册表）、lib/layers.js（STACK 与容器）、lib/manifest.js（清单）。
   加载顺序：kit → layers → manifest → anim → verify → 各区。 */
(function () {
  const T = window.TARANTO;

  const HINT_LAYER = '改层只改 lib/layers.js 的 STACK，并把新键同步进 lib/manifest.js 的 LAYERS';
  const HINT_ART = '新增/删除/改名美术件，要把元素名同步进 lib/manifest.js 的 ART（键=区前缀，值=元素名）';

  function chip(code, msg) { return { code: code, msg: msg }; }

  /* ── 1. 素材注册表 vs 清单 ───────────────────────────────────── */
  function registryAudit() {
    const out = [];
    const M = T.manifest || {};
    const ART = M.ART || {};
    const expect = [];
    Object.keys(ART).forEach(function (zone) {
      (ART[zone] || []).forEach(function (el) { expect.push(zone + '.' + el); });
    });
    const live = T.art.list();

    live.forEach(function (n) {
      if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(n)) {
        out.push(chip('ART_NAME', '素材名不合规：' + n + '（要"区.元素"，全小写 kebab-case）'));
      }
    });
    expect.forEach(function (n) {
      if (live.indexOf(n) < 0) {
        out.push(chip('ART_MISSING',
          '清单里有、运行期没注册：' + n +
          '\n     → 对应区的文件没加载？index.html 少一行 <script>？或者 art.def 的名字被改了？'));
      }
    });
    live.forEach(function (n) {
      if (expect.indexOf(n) < 0) {
        out.push(chip('ART_EXTRA',
          '运行期多出未登记的素材：' + n +
          '\n     → 新画的东西还没进清单。' + HINT_ART));
      }
    });
    return out;
  }

  /* ── 2. 汇总 ─────────────────────────────────────────────────── */
  function audit() {
    const layer = T.layer.audit ? T.layer.audit() : [chip('LAYER_NOAUDIT', 'lib/layers.js 缺 audit()，图层与清单无法比对')];
    return layer.concat(registryAudit());
  }

  /* 只有注册表那一半：boot 在画第一笔之前就先过这一关（这一关不过 = 一帧都不画） */
  function auditRegistry() { return registryAudit(); }

  /* ── 3. 致命面板 ─────────────────────────────────────────────── */
  function fatal(list) {
    let box = document.getElementById('taranto-audit-error');
    if (box) box.parentNode.removeChild(box);
    box = document.createElement('div');
    box.id = 'taranto-audit-error';
    box.setAttribute('style',
      'position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483647;overflow:auto;' +
      'background:#100a0a;color:#ffc9bc;padding:30px 36px;' +
      'font:13px/1.75 Consolas,"Cascadia Mono",Menlo,monospace;white-space:pre-wrap');

    const head = document.createElement('div');
    head.textContent = 'TARANTO · 启动自检未通过（' + list.length + ' 项）';
    head.setAttribute('style', 'color:#ff6b52;font-size:18px;font-weight:700;letter-spacing:.5px');
    box.appendChild(head);

    const sub = document.createElement('div');
    sub.textContent = '整个程序已停止：计时器一条没起，画面被这张面板盖住。修好下面几条再刷新。';
    sub.setAttribute('style', 'color:#8d7568;margin:6px 0 20px');
    box.appendChild(sub);

    list.forEach(function (p, i) {
      const row = document.createElement('div');
      row.textContent = (i + 1) + '. [' + p.code + '] ' + p.msg;
      row.setAttribute('style', 'margin:0 0 12px');
      box.appendChild(row);
    });

    const tail = document.createElement('div');
    tail.textContent = '口径：lib/manifest.js 是清单，lib/layers.js 是层序，两处 + index.html 的 <script> 要同步。';
    tail.setAttribute('style', 'color:#8d7568;margin-top:22px;border-top:1px solid #3a2320;padding-top:14px');
    box.appendChild(tail);

    (document.body || document.documentElement).appendChild(box);
  }

  /* ── 4. 门禁：不过就抛，让 boot 后面整段跑不到 ───────────────── */
  function die(list) {
    fatal(list);
    const e = new Error('[TarantoAudit] 图层/注册表自检未通过：' + list.length + ' 项（见页面红字）');
    e.name = 'TarantoAuditError';
    e.problems = list;
    throw e;
  }

  function auditOrDie(phase) {
    const list = (phase === 'registry') ? auditRegistry() : audit();
    T.state.auditProblems = list;
    if (list.length) die(list);
    return true;
  }

  T.verify = {
    audit: audit,
    auditRegistry: auditRegistry,
    auditOrDie: auditOrDie,
    fatal: fatal,
    get problems() { return (T.state.auditProblems || []).slice(); }
  };
})();
