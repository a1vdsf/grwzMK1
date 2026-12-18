/* zones/hardware/cpu/plane-recon.js —— 侦察机 IMAM Ro.37bis（双翼 · 串列双座 · 固定起落架 · 星型发动机）
   入参：无
   出参：<g>（局部系，机头朝右，基准线 y≈29，约 168×52）
   依赖：lib/kit.js（只取图元与配色）

   第四版。前三版分别废在"梯子""椭球""厚板"上：翼做成等厚平条＝梯子，机身做胖＝椭球，
   机身做厚板＝一块黑板。这一版不改剪影语言（"上翼 / 机身 / 下翼 / 轮"四道横线照旧），
   改的是**这四道线本身有没有结构**：

   ① 机身按真机比例重做：深度 16 个单位（机长 137 → 1:8.6，与真机 9.6m/1.2m 对表；
      旧版 9 个 → 1:14，读成一根棍）。明暗三段：背脊受光带（LIT .5）/ 中腰本色 /
      机腹 AO 带（SHAD .55），1.9× 下是"筒"不是"板"。
   ② 座舱前移到位：真机驾驶舱紧贴整流罩，观察舱在机身中段，两舱之间一道整流包。
      两个围缘凸起（高出背脊 2.6）直接长在轮廓上，凹口做圆底、里面露出头肩；
      观察舱侧面那道**方窗**是 Ro.37 的记号（旧版完全没有），1× 下就是两个亮点。
   ③ 机头改成**短圆筒整流罩**（bis 装 Piaggio P.IX 星型，d≈0.95m ≈ 13 单位）。
      旧版是直列机的尖鼻 + 散热格栅，1× 下读成"二战战斗机"；这架是 1934 年的双翼侦察机。
      罩只给 15 个单位长（128–143），前面 112–128 那一段是机身本身的发动机舱。
   ④ 下翼贴住机腹（真机中低单翼布局），不再悬空当雪橇；上翼离背脊 9 个单位，
      中间那段天光才是"双翼"的来源。上翼中段厚 3.6、两端薄到 2.2（翼是"两头收"的，
      等厚平条才读成梯子），端头圆弧收窄。
   ⑤ 两只主轮不再前后排开。真机是一根轴上的左右两轮，侧视近轮挡住远轮：
      只画一只完整的近轮 + 远轮一道月牙 + 真机那种大整流罩（trousers 几乎包到轮轴）。
   ⑥ 细节层压在 1 个单位以下或低透明度（张线 10%、翼肋 22%、蒙皮缝 40%）：
      1.9× 看得见骨架，1× 下不脏剪影。机背暖光沿真实背脊走折线，不是一条直尺线。

   机头朝右、基准线 y≈29 不变；PIV / 缩放 / 侧倾都在 cpu/logic.js 里，这里只画局部系。

   第四版终稿（12-09 · v4f，四轮目测的收口）：
   · 两舱里的头压成 SHAD 剪影（原来是 DET，坐在背脊受光带上读成"两块灰石头"）；
   · 整流罩吹成鼓面：罩径略大于机身（上下都探出轮廓一线）、前端圆凸到 143.9 + 端面内圈，
     读成"星型罩的圆筒"，不再是砖头；桨毂锥跟着前移到 148.4；
   · 起落架罩拉长成泪滴（85.6–99.6，包到轮轴上方），不再是挂在机腹下面的小挂件；
   · 平尾从机腹里挪到机腹以下（32.9–36.9），侧视里才露得出那道升降舵。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;
  function planeRecon() {
    const g = E('g');
    const LIT = '#16232e', BODY = '#0b141b', SHAD = '#070d12', DET = '#0f1a21', MET = '#2b3a44';

    /* ———— 0. 电台拉线 + 桨影（最底层） */
    g.appendChild(P('M60 17.4 L11 6.6', null, { stroke: '#9fb0b8', 'stroke-width': .45, fill: 'none', opacity: .16 }));
    g.appendChild(E('ellipse', { cx: 147, cy: 29, rx: 2.2, ry: 12.8, fill: WARM, opacity: .07 }));
    g.appendChild(P('M145.6 16.2 L148.8 41.8', null, { stroke: '#e8d3b4', 'stroke-width': .95, fill: 'none', opacity: .1 }));
    g.appendChild(P('M147.1 16.7 L145.3 41.4', null, { stroke: '#e8d3b4', 'stroke-width': .75, fill: 'none', opacity: .07 }));

    /* ———— 1. 尾部：垂尾（圆背 + 舵缝 + 萨伏伊白十字）/ 平尾 / 尾轮 */
    g.appendChild(P('M31.4 24.4 Q29 14.6 24.8 8.4 Q23.6 5.2 20.4 4.7 Q16.6 4.3 13.8 5.5 Q11.6 7.5 10.6 12 L7.2 26.6 Z', BODY));
    g.appendChild(P('M6.6 26 L9.8 11.8 L10.6 12 L7.2 26.6 Z', SHAD, { opacity: .38 }));                          // 舵面暗边
    g.appendChild(P('M31.4 24.4 Q29 14.6 24.8 8.4 Q23.6 5.2 20.4 4.7 Q16.6 4.3 13.8 5.5', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .3 }));                                        // 垂尾前缘暖边
    g.appendChild(P('M21.8 6.5 L15.6 25.4', null, { stroke: SHAD, 'stroke-width': .6, opacity: .45 }));          // 方向舵铰链
    g.appendChild(P('M17 8.4 L19.4 8.4 L19.4 16.4 L17 16.4 Z', '#cfdee2', { opacity: .55 }));                   // 白十字（竖）
    g.appendChild(P('M14 11 L22.4 11 L22.4 13 L14 13 Z', '#cfdee2', { opacity: .55 }));                         // 白十字（横）
    g.appendChild(P('M30.4 24.8 L33.4 26.8', null, { stroke: SHAD, 'stroke-width': .5, opacity: .4 }));         // 垂尾根部阴影

    g.appendChild(P('M5 32.9 L33.4 30.3 Q35.6 30.9 35 32.7 L33.6 34.3 L5 36.9 Z', BODY));                       // 平尾（侧视只露在机腹以下的那一半）
    g.appendChild(P('M5 32.9 L33.4 30.3', null, { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .34 }));
    g.appendChild(P('M5 36.9 L33.6 34.3', null, { stroke: SHAD, 'stroke-width': .7, fill: 'none', opacity: .4 }));
    g.appendChild(P('M30.4 30.7 L30.6 33.9', null, { stroke: SHAD, 'stroke-width': .55, opacity: .45 }));        // 升降舵缝

    /* ———— 2. 翼间支柱 + 张线（在机身之后：支柱在外侧，侧视里被机身挡掉一半） */
    [[38, 10.6, 40.4, 40.1], [44, 10.5, 46.4, 40.0], [102, 9.6, 104.2, 39.3], [108, 9.5, 110.2, 39.2]]
      .forEach(function (s) {
        g.appendChild(L(s[0], s[1], s[2], s[3], 1, DET, .82));
        g.appendChild(E('rect', { x: s[0] - 1.3, y: s[1] - .4, width: 2.4, height: 1.3, fill: MET, opacity: .42 }));
        g.appendChild(E('rect', { x: s[2] - 1.3, y: s[3] - .9, width: 2.4, height: 1.3, fill: MET, opacity: .42 }));
      });
    g.appendChild(L(62, 20.2, 60.4, 11.4, .9, DET, .8));                                                        // 前立柱（后座之后）
    g.appendChild(L(110, 21.1, 112, 9.5, .9, DET, .8));                                                         // 后立柱（发动机舱前）
    [['M16 10.8 L60 40.2'], ['M62 10.8 L18 40.0'], ['M84 10.0 L128 39.1']].forEach(function (w) {
      g.appendChild(P(w[0], null, { stroke: '#9fb0b8', 'stroke-width': .4, fill: 'none', opacity: .1 }));      // 张线：1× 下几乎看不见
    });

    /* ———— 3. 起落架支柱（机身之下、下翼之后：只露一段） */
    g.appendChild(L(84, 37.9, 91.4, 50.4, .9, DET, .85));
    g.appendChild(L(100, 37.4, 92.6, 50.4, .9, DET, .85));
    g.appendChild(L(88.4, 38.6, 96.2, 39.1, .5, MET, .28));                                                     // 斜撑

    /* ———— 4. 下层翼（根部贴住机腹，端头圆弧收窄） */
    g.appendChild(P('M-13 40.6 L143 38.9 Q146.6 39.3 147.4 40.2 Q146.6 41.2 143.2 41.5 L-13 43.9 '
      + 'Q-15.6 43 -15.3 41.8 Q-15 40.9 -13 40.6 Z', BODY));
    g.appendChild(P('M-13 40.6 L143 38.9 Q146.6 39.3 147.4 40.2 L-13 42.6 Z', LIT, { opacity: .2 }));           // 翼面厚度
    g.appendChild(P('M-13 40.6 L143 38.9', null, { stroke: LIT, 'stroke-width': .8, fill: 'none', opacity: .32 }));
    g.appendChild(P('M-13 43.9 L143.2 41.5', null, { stroke: SHAD, 'stroke-width': 1.1, fill: 'none', opacity: .6 }));
    g.appendChild(P('M-12 42.3 L143 40.4', null, { stroke: LIT, 'stroke-width': .45, fill: 'none', opacity: .3 })); // 主梁
    g.appendChild(P('M134 39.5 L143 39.3', null, { stroke: SHAD, 'stroke-width': .5, opacity: .42 }));            // 副翼缝
    [[-6, 40.5, 43.7], [24, 40.1, 43.3], [52, 39.8, 42.9], [80, 39.4, 42.6], [108, 39.1, 42.2], [134, 38.8, 41.9]]
      .forEach(function (r) { g.appendChild(L(r[0], r[1] + .3, r[0], r[2] - .3, .4, LIT, .22)); });               // 翼肋

    /* ———— 5. 机身：深度 16 的筒。背脊两处围缘凸起（座舱前移、紧贴整流罩），中间压整流包 */
    g.appendChild(P('M6 26.4 L18 25.2 L32 23.8 L44 22.9 L60 22.2 L62.6 19.6 L64.4 19.2 L80.4 18.8 L82.6 21.2 '
      + 'L83.6 22.4 L85.4 19.4 L86.4 19.2 L101.4 18.8 L103.4 21.4 L108 21.2 L112 21.4 L120 21.2 '
      + 'L128 21.4 L134 21.6 L138.6 22.2 L141.2 23.6 L142.6 25.8 L142.9 29 L142.6 32.2 L141.2 34.4 '
      + 'L138.6 35.6 L134 36.4 L128 36.7 L120 36.9 L112 37 L104 37.4 L92 37.8 L78 37.9 L62 37.6 '
      + 'L46 36.8 L32 35.6 L18 34.2 L6 32.6 Z', BODY));
    // 背脊受光带：沿真实折线走（两处围缘跟着起伏），到发动机舱为止
    g.appendChild(P('M6 26.4 L18 25.2 L32 23.8 L44 22.9 L60 22.2 L62.6 19.6 L64.4 19.2 L80.4 18.8 L82.6 21.2 '
      + 'L83.6 22.4 L85.4 19.4 L86.4 19.2 L101.4 18.8 L103.4 21.4 L108 21.2 L112 21.4 L112 25.8 '
      + 'L108 25.6 L103.4 25.8 L101.4 23.2 L86.4 23.6 L85.4 23.8 L83.6 24.8 L82.6 24.2 L80.4 22.6 '
      + 'L64.4 23 L62.6 23.4 L60 25.6 L44 26.1 L32 27 L18 28.4 L6 29.6 Z', LIT, { opacity: .5 }));
    g.appendChild(P('M6 32.6 L18 34.2 L32 35.6 L46 36.8 L62 37.6 L78 37.9 L92 37.8 L104 37.4 L112 37 L112 34.4 '
      + 'L104 34.8 L92 35.2 L78 35.3 L62 35 L46 34.2 L32 33 L18 31.6 L6 30 Z', SHAD, { opacity: .55 }));          // 机腹 AO 带
    g.appendChild(P('M6 26.4 L18 25.2 L32 23.8 L44 22.9 L60 22.2', null,
      { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .46 }));                                        // 背脊棱线
    g.appendChild(P('M28 24.4 L28 35.7', null, { stroke: SHAD, 'stroke-width': .5, opacity: .35 }));             // 后段蒙皮缝
    g.appendChild(P('M50 23 L50 37.4', null, { stroke: SHAD, 'stroke-width': .45, opacity: .3 }));
    g.appendChild(P('M118 21.3 L118 36.9', null, { stroke: SHAD, 'stroke-width': .5, opacity: .4 }));            // 发动机舱后隔框

    /* 观察舱侧面的方窗（Ro.37 的记号：两扇带框的方窗）——1× 下就是两个亮点 */
    [[68, 25.6], [76.4, 25.6]].forEach(function (w) {
      g.appendChild(P('M' + w[0] + ' ' + w[1] + ' L' + (w[0] + 6) + ' ' + w[1] + ' L' + (w[0] + 6) + ' ' + (w[1] + 4.4)
        + ' L' + w[0] + ' ' + (w[1] + 4.6) + ' Z', '#1b2833', { opacity: .55 }));
      g.appendChild(L(w[0], w[1], w[0] + 6, w[1], .5, LIT, .34));                                                // 窗上框
      g.appendChild(P('M' + (w[0] + .8) + ' ' + (w[1] + .6) + ' L' + (w[0] + 5.2) + ' ' + (w[1] + .6), null,
        { stroke: GLASS, 'stroke-width': .4, fill: 'none', opacity: .16 }));                                     // 玻璃一道冷光
    });

    /* 机腹侦察相机口（后机身下方一个圆窗，真机的本职） */
    g.appendChild(E('circle', { cx: 96, cy: 36.6, r: 1.9, fill: SHAD, opacity: .8 }));
    g.appendChild(E('circle', { cx: 96, cy: 36.6, r: 1, fill: GLASS, opacity: .1 }));

    /* ———— 6. 发动机整流罩：短圆筒，罩径比机身略大（真机整流罩是鼓出来的）+ 平端面 + 环形格栅 + 缸头鼓包 + 排气管 */
    g.appendChild(P('M127.4 22.4 L130 20.9 L136 21.2 L139.6 22.4 L141.8 24.2 L143.4 26.8 L143.9 29 '
      + 'L143.4 31.2 L141.8 33.8 L139.6 35.6 L136 36.8 L130 37.2 L127.4 36 Z', DET, { opacity: .95 }));
    g.appendChild(P('M139.8 23.2 Q142.2 29 139.7 34.8', null, { stroke: SHAD, 'stroke-width': .9, fill: 'none', opacity: .55 })); // 环形格栅
    g.appendChild(P('M141.8 24.6 Q143.8 29 141.7 33.4', null, { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .34 }));   // 端面受光
    g.appendChild(P('M142.6 26.4 Q144.2 29 142.5 31.6', null, { stroke: SHAD, 'stroke-width': .5, fill: 'none', opacity: .3 }));   // 端面内圈
    [23.6, 25.6, 32.4, 34.4].forEach(function (y) {
      g.appendChild(P('M140.4 ' + (y - .6) + ' Q142.6 ' + y + ' 140.3 ' + (y + .6),
        null, { stroke: SHAD, 'stroke-width': .4, fill: 'none', opacity: .35 }));                                // 缸头鼓包
    });
    g.appendChild(L(129.6, 36.8, 134.4, 36.9, .55, MET, .4));                                                   // 排气管（前）
    g.appendChild(L(136, 36.2, 140.4, 35.2, .55, MET, .4));                                                     // 排气管（后）
    g.appendChild(L(127.6, 21.9, 127.6, 36.9, .7, SHAD, .5));                                                   // 罩后缘台阶

    g.appendChild(P('M143.9 26.8 L148.4 28.7 L148.6 29.3 L143.9 31.2 Z', DET));                                  // 桨毂锥
    g.appendChild(E('circle', { cx: 148.5, cy: 29, r: .75, fill: WARM, opacity: .45 }));

    /* ———— 7. 串列双座：后座观察员（机枪环）→ 座舱间整流包 → 前座驾驶员（风挡） */
    g.appendChild(P('M64.4 19.2 L80.4 18.8 L80.4 20.8 Q72 22.6 64.4 22.1 Z', SHAD));                              // 后座凹口（圆底）
    g.appendChild(P('M64.4 19.2 L80.4 18.8', null, { stroke: LIT, 'stroke-width': .5, opacity: .5 }));            // 围缘内沿
    g.appendChild(P('M68.4 19.6 Q72.4 17.4 76.4 19.8 L76.4 21.4 L68.4 21.7 Z', DET, { opacity: .38 }));            // 观察员肩背
    g.appendChild(E('ellipse', { cx: 72.4, cy: 17, rx: 2.9, ry: 2.6, fill: SHAD, opacity: .92 }));                  // 头（比座舱凹口更暗，读成剪影而不是灰石头）
    g.appendChild(P('M69.8 15.1 Q72.4 13.6 75 15', null,
      { stroke: WARM, 'stroke-width': .5, fill: 'none', opacity: .2 }));                                         // 头顶一点暖光
    g.appendChild(E('ellipse', { cx: 74.6, cy: 18.4, rx: 6.4, ry: 1.15, fill: 'none', stroke: MET, 'stroke-width': .5, opacity: .45 })); // 环形枪座
    g.appendChild(L(75.4, 17.8, 83, 15.8, .65, MET, .5));                                                        // 机枪管
    g.appendChild(E('circle', { cx: 83.2, cy: 15.7, r: .5, fill: MET, opacity: .45 }));
    g.appendChild(E('circle', { cx: 74.6, cy: 18.4, r: .8, fill: MET, opacity: .28 }));

    g.appendChild(P('M82.6 21.2 L83.6 22.4 L85.4 19.4', null, { stroke: LIT, 'stroke-width': .5, opacity: .4 })); // 座舱间整流包
    g.appendChild(P('M86.4 19.2 L101.4 18.8 L101.4 20.6 Q94 22.4 86.4 21.8 Z', SHAD));                           // 前座凹口（圆底）
    g.appendChild(P('M86.4 19.2 L101.4 18.8', null, { stroke: LIT, 'stroke-width': .5, opacity: .5 }));
    g.appendChild(E('ellipse', { cx: 94, cy: 17, rx: 2.6, ry: 2.4, fill: SHAD, opacity: .9 }));                    // 驾驶员头影
    g.appendChild(P('M103.4 21.4 L106.2 18 L106 21.8 Z', GLASS, { opacity: .26 }));                              // 前风挡
    g.appendChild(P('M104 21.2 L105.7 18.7', null, { stroke: GLASS, 'stroke-width': .6, fill: 'none', opacity: .48 }));
    g.appendChild(L(106.1, 18, 106, 21.9, .5, '#2a3a44', .5));                                                   // 风挡框

    g.appendChild(L(60.4, 21.8, 60, 17.4, .9, DET, .85));                                                        // 电台桅杆
    g.appendChild(E('circle', { cx: 59.9, cy: 17.1, r: .6, fill: WARM, opacity: .2 }));
    g.appendChild(P('M31.4 24.6 Q24 24.2 18 24.8', null, { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .3 })); // 垂尾根部整流

    /* ———— 8. 上层翼：中段厚 3.6、两端薄到 2.2（翼是"两头收"的，不是等厚平条），圆弧端头 */
    g.appendChild(P('M-16 10 L66 7.6 Q146 7.4 150 7.9 Q150.2 8.5 149.4 9.3 Q146.2 9.7 66 11.7 '
      + 'Q-16 13 -18.4 12.4 Q-18.1 11.2 -17.8 10.4 Q-17.8 10 -16 10 Z', BODY));
    g.appendChild(P('M-16 10 L66 7.6 Q146 7.4 150 7.9 Q150.2 8.5 149.4 9.3 L-16 11.9 Z', LIT, { opacity: .22 })); // 翼面厚度
    g.appendChild(P('M-16 10 L66 7.6 L146 7.4', null, { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .44 }));
    g.appendChild(P('M-16 13 L66 11.7 L146.2 9.7', null, { stroke: SHAD, 'stroke-width': 1.1, fill: 'none', opacity: .6 }));
    g.appendChild(P('M-15 11.4 L66 9.6 L146.6 8.6', null, { stroke: LIT, 'stroke-width': .45, fill: 'none', opacity: .3 })); // 主梁
    g.appendChild(P('M-16 12.4 L-7 12.1', null, { stroke: SHAD, 'stroke-width': .5, opacity: .5 }));            // 内段副翼缝
    g.appendChild(P('M134 7.9 L146 7.8', null, { stroke: SHAD, 'stroke-width': .5, opacity: .45 }));            // 外段副翼缝
    [[-7, 10.15, 12.7], [21, 9.4, 12.1], [49, 8.75, 11.5], [77, 8.2, 10.95], [105, 7.8, 10.35], [133, 7.55, 9.8]]
      .forEach(function (r) { g.appendChild(L(r[0], r[1] + .35, r[0], r[2] - .35, .4, LIT, .22)); });            // 翼肋
    g.appendChild(L(-16, 10.3, -17, 12.8, .5, LIT, .3));                                                        // 翼尖端头
    g.appendChild(L(148.6, 7.8, 148.2, 9.5, .5, LIT, .3));

    /* ———— 9. 起落架：大整流罩（包到轮轴）+ 近侧主轮 + 远轮月牙 + 刹车线 */
    g.appendChild(P('M85.6 41.2 L99.6 40.9 L98.4 46.8 Q96.4 50.6 92 50.8 Q87.8 50.6 86.6 47 Z', DET, { opacity: .9 })); // 真机那种大罩子（长泪滴）
    g.appendChild(P('M85.6 41.2 L99.6 40.9 L99.1 43 L85.4 43.2 Z', LIT, { opacity: .3 }));                       // 罩面受光
    g.appendChild(L(87.4, 43.4, 88.4, 49.6, .6, SHAD, .4));                                                      // 罩后缘暗边
    g.appendChild(P('M81.6 46.4 A4.3 4.3 0 0 0 81.7 55.5', null,
      { stroke: '#1b2833', 'stroke-width': .5, fill: 'none', opacity: .28 }));                                  // 远轮只露一道月牙
    g.appendChild(E('circle', { cx: 92, cy: 51.5, r: 4.4, fill: '#080f15' }));                                   // 近侧主轮
    g.appendChild(E('circle', { cx: 92, cy: 51.5, r: 3.2, fill: '#0e1a22' }));
    g.appendChild(E('circle', { cx: 92, cy: 51.5, r: 1.4, fill: MET, opacity: .48 }));                            // 轮毂
    g.appendChild(P('M88.4 48.8 Q92 46.8 95.6 48.8', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .2, 'stroke-linecap': 'round' }));             // 轮眉暖光
    g.appendChild(P('M90.4 49.5 L93.2 54.6', null, { stroke: MET, 'stroke-width': .45, fill: 'none', opacity: .35 })); // 刹车线
    g.appendChild(L(12, 33, 9, 37, .9, DET, .7));                                                               // 尾轮支柱
    g.appendChild(E('circle', { cx: 8.6, cy: 37.4, r: 1.2, fill: '#080f15' }));

    /* ———— 10. 受光：机背折线暖光（两处围缘跟着起伏）+ 上翼前缘 + 下翼前缘 + 罩背 */
    g.appendChild(P('M10 25.9 L32 23.8 L44 22.9 L60 22.2', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .34, 'stroke-linecap': 'round' }));
    g.appendChild(P('M62.6 19.6 L64.4 19.2 L80.4 18.8', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .36 }));
    g.appendChild(P('M86.4 19.2 L94 18.8 L101.4 18.8', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .36 }));
    g.appendChild(P('M108 21.2 L112 21.4 L120 21.2 L128 21.4', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .24 }));
    g.appendChild(P('M28 9.4 L146 7.4', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .24 }));
    g.appendChild(P('M-13 40.6 L143 38.9', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .15 }));
    g.appendChild(P('M130 21.4 Q136 21.9 140 23.2', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .22 }));                                        // 罩背暖边
    return g;
  }


  window.TARANTO.art.def('hw.cpu.plane.recon', planeRecon);
})();
