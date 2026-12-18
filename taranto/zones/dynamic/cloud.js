/* art/scene-clouds.js —— 云层（两簇丛簇，各自带受光边）
   只画这一件东西：坐标是它自己的局部系，落点/缩放/动画都在 scene.js 里。
   改画面只动本文件，不用碰主文件 scene.js。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, rnd = K.rnd;
  /* ================= 云 =================
     一条云 = 一个实心轮廓（虎头形：左端圆角抬起、顶上 4 个不等高团、右端圆角落下、底边微鼓），
     填一个字面色 + 透明度，靠"形状"表现体积。
     ⚠ 两条已经踩过的坑，别再犯：
       ① 多个半透明椭圆叠起来做体积 → 每层边都可见，成一圈圈同心纹（唱片）；
       ② 薄透镜形 + 纵向渐变 → 渐变带随形体收窄而"绕"起来，同样成同心纹。
     所以：厚 ≈ 宽 × 0.15（再高就是山、再薄就是划痕），填充只有一个色，体积全靠形状。 */
  function cloudCluster(R, cx, cy, w, fill, op, lit) {
    const g = E('g');
    const h = w * 0.15;                      // 云厚：约等于宽的 1/7。再高就是山，再薄就是划痕
    const by = cy + h * 0.30;                // 底边
    const x0 = cx - w / 2, x1 = cx + w / 2;
    const n = 5;                             // 顶上五个小团：多而浅，才像云不像山

    const d = [];
    d.push(`M${(x0 - h * 0.06).toFixed(1)} ${by.toFixed(1)}`);
    // 左端：圆角抬起来，不做尖角
    d.push(`Q${(x0 - h * 0.24).toFixed(1)} ${(by - h * 0.34).toFixed(1)} ${(x0 + w * 0.05).toFixed(1)} ${(by - h * (0.52 + R() * 0.08)).toFixed(1)}`);
    // 顶：五段不等宽的团，其中约四成是"平顶"，这样上缘会有平直段
    // （全是等宽半圆就是扇贝，读成山丘——这条已经踩过一次）
    const wts = [];
    for (let i = 0; i < n; i++) wts.push(0.55 + R() * 0.95);
    const wsum = wts.reduce((a, b) => a + b, 0);
    let acc = x0 + w * 0.05;
    const span = w * 0.90;
    for (let i = 0; i < n; i++) {
      const seg = (span * wts[i]) / wsum;
      const xa = acc, xb = acc + seg;
      const dx = seg * 0.44;
      const flat = R() < 0.38;
      const endF = (i === 0 || i === n - 1) ? 0.90 : 1;
      const peak = by - h * (flat ? (0.56 + R() * 0.08) : (0.74 + R() * 0.26)) * endF;
      const val  = by - h * (0.46 + R() * 0.09);
      d.push(`C${(xa + dx).toFixed(1)} ${peak.toFixed(1)} ${(xb - dx).toFixed(1)} ${peak.toFixed(1)} ${xb.toFixed(1)} ${val.toFixed(1)}`);
      acc = xb;
    }
    // 右端：圆角落下去
    d.push(`Q${(x1 + h * 0.22).toFixed(1)} ${(by - h * 0.34).toFixed(1)} ${(x1 + h * 0.06).toFixed(1)} ${by.toFixed(1)}`);
    // 底边：微微鼓，不是一条直线
    d.push(`Q${cx.toFixed(1)} ${(by + h * 0.16).toFixed(1)} ${(x0 - h * 0.06).toFixed(1)} ${by.toFixed(1)} Z`);

    g.appendChild(E('path', { d: d.join(' '), fill: fill, opacity: op.toFixed(3) }));
    return g;
  }

  function buildClouds(target) {
    // 高空：冷灰薄云，面积大、几乎不动（数量要少，多了就成一片刮痕）
    let R = rnd(3131);
    const a = E('g', { class: 'cloud-a' });
    for (let i = 0; i < 4; i++) {
      const cx = R() * 1900 - 60, cy = 150 + R() * 150, w = 380 + R() * 320;
      a.appendChild(cloudCluster(R, cx, cy, w, '#0e1922', .28, 0));
    }
    target.appendChild(a);

    // 中空：偏暖，靠太阳那头带亮边
    R = rnd(4242);
    const b = E('g', { class: 'cloud-b' });
    for (let i = 0; i < 4; i++) {
      const cx = R() * 1900 - 60, cy = 300 + R() * 96, w = 300 + R() * 300;
      const lit = Math.max(0, Math.min(1, (cx - 300) / 1100));
      b.appendChild(cloudCluster(R, cx, cy, w, '#1a232b', .30, lit));
    }
    target.appendChild(b);

    // 贴地平线：被夕阳打透的暖云丝，最亮
    R = rnd(5353);
    const c = E('g', { class: 'cloud-c' });
    for (let i = 0; i < 5; i++) {
      const cx = R() * 1900 - 60, cy = 440 + R() * 62, w = 230 + R() * 230;
      const lit = Math.max(0.2, Math.min(1, (cx - 200) / 1000));
      c.appendChild(cloudCluster(R, cx, cy, w, '#7d573c', .26, lit));
    }
    target.appendChild(c);

    // 太阳附近被照亮的几缕（并进 cloud-c，跟着一起慢慢飘；挂空组会变成一朵不动的云）
    R = rnd(6767);
    for (let i = 0; i < 3; i++) {
      c.appendChild(cloudCluster(R, 1120 + R() * 560, 374 + R() * 110, 260 + R() * 300, '#8a6244', .24, 1));
    }
  }


  window.TARANTO.art.def('dyn.cloud', buildClouds);
})();
