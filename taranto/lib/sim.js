/* lib/sim.js —— 本地随机数据源（无后端版）
   入参：无
   出参：stats()  → 与 GET /stats  同形
         events() → 与 GET /events 同形
   依赖：lib/kit.js（只借唯一全局 TARANTO，不碰 DOM）
   为什么要有它：这一版不连 127.0.0.1:8787，六区档位与 USB/空闲两条事件全部由本机掷骰子产生。
   契约和后端严格同形，所以下游（轮询器 → 分发器 → 各区 judge/render）一个字都不用改：
     stats  { ts, cpuTotal, mem, disk, gpu, vram, net, tiers:{六项}, calib:{state}, sensors:{gpu} }
     events { seq, events:[{ type, ts, seq }] }
   随机不是每 8 秒乱跳：每次掷出的档位有"驻留时间"，全局情绪（calm/work/heavy）每 45–150 秒
   才换一次，所以画面像一台真机器在起伏，而不是霓虹灯。
   想改"这台假机器有多忙"：只动 MOOD 三行权重和 BIAS 一行偏置，别处不用碰。 */
(function () {
  const T = window.TARANTO;
  const M = ['cpu', 'mem', 'disk', 'gpu', 'vram', 'net'];

  /* 每档对应的占用率带（只影响读数，档位由 tiers 直接下发） */
  const BAND = [[2, 18], [27, 45], [52, 72], [78, 96]];
  /* 三种情绪下"全局档位"的分布：闲 / 干活 / 满载 */
  const MOOD = {
    calm: [0.46, 0.40, 0.12, 0.02],
    work: [0.14, 0.44, 0.34, 0.08],
    heavy: [0.04, 0.24, 0.46, 0.26]
  };
  const MOOD_W = [['calm', 0.50], ['work', 0.38], ['heavy', 0.12]];
  /* 各指标相对全局档位的偏置：内存跟着全局走，磁盘/显卡/显存/网络平时都更闲一档 */
  const BIAS = { cpu: 0, mem: 0, disk: -1, gpu: -1, vram: -1, net: -1 };

  const cur = { cpu: 0, mem: 1, disk: 0, gpu: 0, vram: 0, net: 0 };   // 当前档位
  const val = { cpu: 10, mem: 36, disk: 6, gpu: 8, vram: 9, net: 7 };  // 当前读数
  const tag = { cpu: 10, mem: 36, disk: 6, gpu: 8, vram: 9, net: 7 };  // 带内落点

  let mood = 'work';
  let moodUntil = 0;

  function between(a, b) { return a + Math.random() * (b - a); }
  function clampT(t) { return t < 0 ? 0 : (t > 3 ? 3 : t); }
  function one(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function pickWeight(weights) {          // weights: 四档概率数组
    let r = Math.random(), a = 0;
    for (let i = 0; i < weights.length; i++) { a += weights[i]; if (r < a) return i; }
    return weights.length - 1;
  }
  function pickMood() {
    let r = Math.random(), a = 0;
    for (let i = 0; i < MOOD_W.length; i++) { a += MOOD_W[i][1]; if (r < a) return MOOD_W[i][0]; }
    return 'work';
  }

  /* 情绪：45–150 秒换一次；档位：每题 26–60 秒重掷一轮（比情绪勤，画面才有小起伏） */
  let epochUntil = 0;
  function roll() {
    const now = Date.now();
    if (now >= moodUntil) { mood = pickMood(); moodUntil = now + between(45000, 150000); }
    if (now >= epochUntil) {
      const g = pickWeight(MOOD[mood]);
      M.forEach(function (m) {
        // 全局档位 + 本区偏置 + 偶尔一档的即兴抖动，免得六项永远同步
        const jit = Math.random() < 0.18 ? (Math.random() < 0.5 ? -1 : 1) : 0;
        const t = clampT(g + (BIAS[m] || 0) + jit);
        cur[m] = t;
        const b = BAND[t];
        tag[m] = between(b[0], b[1]);
      });
      epochUntil = now + between(26000, 60000);
    }
  }

  function tick() {
    M.forEach(function (m) {
      const b = BAND[cur[m]];
      val[m] += (tag[m] - val[m]) * 0.35 + between(-1.4, 1.4);
      if (val[m] < b[0]) val[m] = b[0] + between(0, 2);
      if (val[m] > b[1]) val[m] = b[1] - between(0, 2);
      if (Math.random() < 0.05) tag[m] = between(b[0], b[1]);
    });
  }

  function r(m) { return Math.round(val[m] * 10) / 10; }

  function stats() {
    roll();
    tick();
    return {
      ts: Date.now(),
      cpuTotal: r('cpu'),
      mem: r('mem'),
      disk: r('disk'),
      gpu: r('gpu'),
      vram: r('vram'),
      net: r('net'),
      /* 档位随包下发（后端是 60 秒标定分位，这里直接用骰子结果，judge 拿到 hint 就不自己算） */
      tiers: { cpu: cur.cpu, mem: cur.mem, disk: cur.disk, gpu: cur.gpu, vram: cur.vram, net: cur.net },
      calib: { state: 'warm' },
      sensors: { gpu: true }
    };
  }

  /* ---------- 事件流：USB 汽艇 / 夜班值更 ---------- */
  const EV = { seq: 0, q: [], nextAt: 0, usb: false, idle: false };

  function push(type, now) {
    EV.seq++;
    EV.q.push({ type: type, ts: now, seq: EV.seq });
  }

  function events(since) {
    const now = Date.now();
    if (!EV.nextAt) EV.nextAt = now + between(40000, 110000);

    let guard = 0;
    while (now >= EV.nextAt && guard++ < 4) {
      /* 两类事件各自成对：插→拔、离席→回来。已经在一个状态上就只会掷出"回去"的那一条 */
      const usbNext = EV.usb ? 'usb_out' : 'usb_in';
      const idleNext = EV.idle ? 'active' : 'idle';
      const type = Math.random() < 0.55 ? idleNext : usbNext;
      push(type, now);
      if (type === 'usb_in') EV.usb = true;
      else if (type === 'usb_out') EV.usb = false;
      else if (type === 'idle') EV.idle = true;
      else if (type === 'active') EV.idle = false;
      /* 停留时长：插着的盘 60–150 秒，离席 45–120 秒 */
      EV.nextAt = now + (type === 'usb_in' || type === 'usb_out' ? between(60000, 150000) : between(45000, 120000));
    }

    if (since == null) return { seq: EV.seq, events: [] };   // 首次只对齐游标，不补播积压
    /* 游标语义与后端一致：只给比 since 新的，旧的直接丢（不会补播，也不会迟到一拍） */
    const out = [], keep = [];
    EV.q.forEach(function (e) { if (e.seq > since) out.push(e); else keep.push(e); });
    EV.q = keep;
    return { seq: EV.seq, events: out };
  }

  T.sim = {
    stats: stats, events: events,
    mood: function () { return mood; },
    tiers: function () { return cur; },
    values: function () { return val; },
    fire: function (type) { push(type, Date.now()); return EV.seq; }   // 验收用：手工灌一条
  };
})();
