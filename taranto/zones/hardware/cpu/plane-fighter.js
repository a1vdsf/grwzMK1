/* zones/hardware/cpu/plane-fighter.js —— 战斗机 Macchi C.200 Saetta（单翼 · 大星型机头 · 白识别带）
   入参：无
   出参：<g>（局部系，机头朝右，基线 y≈22，约 136×30）
   依赖：lib/kit.js（只取图元与配色）

   第五版（12-09 · 与侦察机 v4f 同一套笔法）。旧版是"一根雪茄 + 一块梯形板"：
   机身是一块 11 单位厚的板、机头是一个平涂圆片、座舱是一枚玻璃色平行四边形，
   1.9× 下什么都读不出来。这一版不改剪影的三条记号（单翼 / 圆鼓机头 / 白识别带），
   只把结构补进去。五条关键决定：

   ① 机身深度 11（机长 116 → 1:10.5；真机 8.25m/1.2m 收到侧视还要更瘦，
      再厚就和轰炸机糊成一档）。明暗三段：背脊受光带 LIT .52 / 中腰本色 /
      机腹 AO 带 SHAD .6 —— 1.9× 下是"筒"不是"板"。
   ② 背脊按真机走：座舱之后一道驼峰（C.200 的 razorback 是它最好认的一条侧影），
      尾段一路收细；垂尾前缘带背鳍整流，不是"蘑菇插在背上"。座舱是**凹进轮廓的
      开口**（圆底围缘 + 头肩剪影）＋一道暖玻璃矮盖，不是浮在背上的玻璃块。
   ③ 星型机头做成"鼓"：罩径 16.4 > 机身 11，上下各探出轮廓一线；后端排缝 +
      环形格栅 + 端面内圈 + 三道缸头鼓包 + 两道排气管；罩前是桨毂锥，再前是桨盘。
   ④ **单翼的画法（前后改了三稿，这条最容易画错）**：机腹必须是一段**平底板**
      （x 44..104 一条 y=27.9 的直线，真机中段也是这样），翼带上缘压在 27.9 上
      —— 两者贴死，既不会在机身下面留一道同色细缝（旧 v5a/b 的病，翼读成"浮着的
      轨道"），也不会让翼面盖过机腹（v5c 的病，机身和翼连成一艘船，机身没了厚度）；
      接缝处再补一条 SHAD 暗线，机身 11 的厚度才立得住。翼带弦 5.4、翼尖 3.5，
      两端圆弧收窄；尾段机身细（25.4..26.8），翼面在尾巴底下自己露出一条 1–2 单位的
      **天**。翼肋 / 主梁 / 副翼缝 / 空速管压到 1 单位以下；白识别带是战斗机唯一的
      身份记号。主起落架只留翼根内收的双门舱位（飞行状态画轮子会读成"停在地上"，
      所以不画轮）。平尾左端要探出机尾 6 个单位，否则整块埋在机身侧影里只剩两条线。
   ⑤ 细节层压在 1 单位以下或低透明度（张线 13%、翼肋 20%、蒙皮缝 30%）：
      1.9× 看得见骨架，1× 下不脏剪影。机背暖光沿真实驼峰走折线，不是一条直尺线。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;
  function planeFighter() {
    const g = E('g');
    const LIT = '#16232e', BODY = '#0b141b', SHAD = '#070d12', DET = '#0f1a21', MET = '#2b3a44';

    /* ———— 0. 张线 + 桨盘（最底层，全部压在机体之后；桨叶贴着桨毂锥尖走，不能离机体太远） */
    g.appendChild(P('M66 18.1 L11.4 6.4', null, { stroke: '#9fb0b8', 'stroke-width': .4, fill: 'none', opacity: .13 }));
    g.appendChild(E('ellipse', { cx: 129.6, cy: 21.4, rx: 3.2, ry: 10.8, fill: WARM, opacity: .04 }));
    g.appendChild(E('ellipse', { cx: 129.6, cy: 21.4, rx: 1.8, ry: 10.6, fill: WARM, opacity: .08 }));
    g.appendChild(P('M129.2 12.0 Q129.8 16.6 130.8 30.6', null, { stroke: '#eedcbf', 'stroke-width': .9, fill: 'none', opacity: .26 }));
    g.appendChild(P('M130.6 12.6 Q130.1 16.8 129.5 30.0', null, { stroke: '#eedcbf', 'stroke-width': .65, fill: 'none', opacity: .14 }));

    /* ———— 1. 垂尾（背鳍整流 + 直前缘 + 圆角顶 + 舵缝 + 萨伏伊白十字）/ 平尾 */
    g.appendChild(P('M32.2 19.35 Q29.4 19.4 26.8 19.9 L22.2 5.4 '
      + 'Q20.8 3.4 17.2 3.3 L14.8 3.5 Q11.6 4.0 10.6 6.8 '
      + 'L8.4 14.8 L7.9 21.3 Z', BODY));
    g.appendChild(P('M7.9 21.3 L8.4 14.8 Q8.9 10.2 10.6 6.8 L11.8 7.6 Q10.8 11.6 10.4 21.3 Z', SHAD, { opacity: .34 }));  // 舵面暗边
    g.appendChild(P('M26.8 19.9 L22.2 5.4 Q20.8 3.4 17.2 3.3', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .3 }));                                            // 垂尾前缘暖边
    g.appendChild(P('M32.2 19.35 Q29.4 19.4 26.9 19.95', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .3 }));                                             // 背鳍整流亮线
    g.appendChild(P('M11.9 6.4 L9.4 20.8', null, { stroke: SHAD, 'stroke-width': .6, opacity: .45 }));               // 方向舵铰链
    g.appendChild(P('M13.0 7.9 L15.2 7.9 L15.1 17.2 L12.9 17.2 Z', '#cfdee2', { opacity: .42 }));                    // 白十字（竖）
    g.appendChild(P('M10.7 10.9 L18.4 10.9 L18.4 12.9 L11.1 12.9 Z', '#cfdee2', { opacity: .42 }));                  // 白十字（横）

    // 平尾：整块落在机身侧影里就"看不见"（只剩两条边缘线），所以左端要探出机尾 6 个单位，
    // 下缘压到 27.2（机腹 25.4、翼面 27.9 —— 夹在中间，既探得出来又不碰翼带）
    g.appendChild(P('M-2.0 24.2 L24.6 23.4 Q27.2 23.6 27.0 24.6 L25.6 26.6 L23.8 27.2 L-1.2 27.4 Q-2.6 26.6 -2.4 25.4 Z', BODY));
    g.appendChild(P('M-2.0 24.2 L24.6 23.4', null, { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .34 }));
    g.appendChild(P('M-1.2 27.4 L23.8 27.2', null, { stroke: SHAD, 'stroke-width': .7, fill: 'none', opacity: .42 }));
    g.appendChild(P('M20.2 23.7 L20.0 27.0', null, { stroke: SHAD, 'stroke-width': .55, opacity: .45 }));            // 升降舵缝
    g.appendChild(P('M2.2 26.5 L7.4 26.5', null, { stroke: SHAD, 'stroke-width': .45, opacity: .3 }));              // 配平片

    /* ———— 2. 机身：深度 11 的筒（中段平底板 / 背脊驼峰 / 座舱凹口 / 机腹 AO） */
    g.appendChild(P('M4 22.2 L10 21.7 L22 20.5 L34 19.8 L46 19.2 L58 18.6 L64 18.2 L68 17.4 L72 16.7 '
      + 'L78 16.3 L83 16.8 L85 17.3 L86.6 19.2 L99.6 19.0 L100.4 18.15 L101.6 17.5 L103.2 17.2 L106 16.97 L110 16.97 '
      + 'L113 17.3 L115.4 21.2 L114 25.8 L110 27.3 L104 27.7 L96 27.9 L80 27.9 L64 27.9 L48 27.9 '
      + 'L34 26.8 L22 26.1 L10 25.6 L4 25.4 Z', BODY));
    // 背脊受光带：沿真实驼峰走折线（座舱凹口跟着下沉），到发动机舱为止
    g.appendChild(P('M4 22.2 L10 21.7 L22 20.5 L34 19.8 L46 19.2 L58 18.6 L64 18.2 L68 17.4 L72 16.7 '
      + 'L78 16.3 L83 16.8 L85 17.3 L86.6 19.2 L99.6 19.0 L100.4 18.2 L101.6 17.6 L103.2 17.3 L104 17.2 '
      + 'L104 21.35 L102.4 21.55 L100.6 21.7 L99.6 21.9 L86.6 22.0 L85 21.75 L83 21.1 L78 20.45 '
      + 'L72 20.9 L68 21.6 L64 22.4 L58 22.8 L46 23.4 L34 24.0 L22 24.75 L10 26.0 L4 26.5 Z', LIT, { opacity: .52 }));
    g.appendChild(P('M4 25.4 L10 25.6 L22 26.1 L34 26.8 L48 27.9 L64 27.9 L80 27.9 L96 27.9 L104 27.7 '
      + 'L110 27.3 L114 25.8 L114 24.2 L110 25.4 L104 25.9 L96 25.9 L80 25.9 L64 25.9 L48 25.9 '
      + 'L34 25.2 L22 24.5 L10 24.1 L4 23.6 Z', SHAD, { opacity: .6 }));                                             // 机腹 AO 带
    g.appendChild(P('M12 21.6 L34 19.8 L58 18.6 L78 16.35', null,
      { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .46, 'stroke-linecap': 'round' }));                // 背脊棱线
    g.appendChild(L(20, 20.7, 20, 25.9, .5, SHAD, .3));                                                             // 蒙皮缝
    g.appendChild(L(30, 20.2, 30, 26.6, .5, SHAD, .32));
    g.appendChild(L(48, 19.2, 48, 27.9, .45, SHAD, .3));
    g.appendChild(L(62, 18.3, 62, 27.9, .45, SHAD, .28));
    g.appendChild(L(74, 16.95, 74, 27.9, .5, SHAD, .38));
    g.appendChild(L(96, 19.0, 96, 27.9, .45, SHAD, .3));
    g.appendChild(P('M40.6 19.45 L45.8 19.35 L45.8 27.9 L40.6 27.9 Z', '#cfdee2', { opacity: .5 }));                 // 机身白识别带
    g.appendChild(P('M40.6 19.45 L40.6 27.9', null, { stroke: SHAD, 'stroke-width': .4, opacity: .45 }));

    /* ———— 3. 座舱：razorback 背上开一个凹口（围缘 + 头肩剪影），罩子是贴着背线的矮玻璃 */
    g.appendChild(P('M85.0 17.30 L86.6 19.35 L99.6 19.10 L100.4 17.45 Z', SHAD));                                     // 凹口底
    g.appendChild(P('M85.0 17.30 L86.6 19.35 L99.6 19.10', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .45 }));                                            // 围缘内沿
    g.appendChild(P('M87.4 19.30 L99.2 19.10 L98.4 18.30 Q93.0 17.05 88.4 18.15 Z', DET, { opacity: .35 }));         // 肩背
    g.appendChild(E('ellipse', { cx: 90.6, cy: 17.75, rx: 2.3, ry: 2.15, fill: SHAD, opacity: .95 }));                // 头（比罩内更暗，读成剪影）
    g.appendChild(P('M88.6 16.35 Q90.5 15.7 92.7 16.5', null,
      { stroke: WARM, 'stroke-width': .45, fill: 'none', opacity: .18 }));                                          // 头顶一点暖光
    g.appendChild(P('M85.4 17.35 L86.4 16.0 Q89.8 15.45 93.4 15.5 L96.4 15.95 L99.4 17.15 L100.3 17.45 Z',
      GLASS, { opacity: .16 }));                                                                                    // 座舱盖（贴着驼峰的矮玻璃，只高出背线 1.5）
    g.appendChild(P('M86.5 15.95 Q89.9 15.4 93.4 15.45 L96.4 15.9', null,
      { stroke: GLASS, 'stroke-width': .55, fill: 'none', opacity: .36 }));                                         // 罩顶冷光
    g.appendChild(L(88.0, 15.55, 87.7, 19.2, .5, '#2a3a44', .4));                                                    // 座舱框
    g.appendChild(L(91.2, 15.45, 90.9, 19.15, .5, '#2a3a44', .42));
    g.appendChild(L(94.4, 15.6, 94.2, 19.1, .5, '#2a3a44', .4));
    g.appendChild(L(97.2, 16.1, 97.0, 19.05, .5, '#2a3a44', .36));
    g.appendChild(P('M99.6 19.05 L101.0 14.05 L102.6 14.65 L102.9 17.30 Z', GLASS, { opacity: .2 }));                // 前风挡（后倾）
    g.appendChild(P('M101.0 14.05 L102.6 14.65', null, { stroke: '#2a3a44', 'stroke-width': .5, opacity: .5 }));        // 风挡框
    g.appendChild(P('M100.4 17.1 L101.1 14.3', null,
      { stroke: GLASS, 'stroke-width': .6, fill: 'none', opacity: .4 }));                                            // 风挡一道冷光
    g.appendChild(L(100.2, 17.0, 100.55, 15.5, .4, MET, .26));                                                      // 反射式瞄准具
    g.appendChild(L(66.4, 18.2, 64.6, 12.0, .8, DET, .85));                                                          // 电台桅杆
    g.appendChild(E('circle', { cx: 64.5, cy: 11.7, r: .55, fill: WARM, opacity: .18 }));

    /* ———— 4. 低单翼：压在机腹平底板上（上缘 27.9 与底板贴死，根部弦 5.4 / 翼尖 3.5） */
    g.appendChild(P('M6 27.9 L126 27.9 Q128.8 27.9 129.2 28.3 Q129.7 29.6 128.9 30.4 '
      + 'L124 31.6 L106 33.3 L44 33.3 L24 32.6 Q8.2 32.2 7.0 31.4 Q6.1 30.6 6.1 29.4 '
      + 'Q6.1 28.4 6 27.9 Z', '#080f16'));
    // 受光只在翼尖：翼根落在机身的影子里，不能把翼上缘画成一条贯穿全机的亮轨
    g.appendChild(P('M6 27.9 L44 27.9 L44 30.1 L24 30.6 L8 30.0 Z', LIT, { opacity: .4 }));
    g.appendChild(P('M106 27.9 L126 27.9 Q128.4 27.95 128.8 28.7 L106 29.6 Z', LIT, { opacity: .4 }));
    g.appendChild(P('M8 29.5 L44 29.9 L106 29.5 L126 28.9', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .32 }));                                            // 主梁
    // 翼根与机腹的接缝：一条暗线，把"机身深度 11"和"翼带"分清楚（不画这条，二者会连成一块）
    g.appendChild(P('M6 27.93 L126 27.93', null, { stroke: SHAD, 'stroke-width': .9, opacity: .5 }));
    g.appendChild(P('M9 31.8 L24 32.6 L44 33.3 L106 33.3 L124 31.6 L128.9 30.4', null,
      { stroke: SHAD, 'stroke-width': 1.0, fill: 'none', opacity: .52 }));                                          // 翼缘阴影
    g.appendChild(P('M106 33.3 L124 31.6', null, { stroke: SHAD, 'stroke-width': .5, opacity: .4 }));                // 副翼缝
    g.appendChild(P('M116 31.9 L118.4 31.7', null, { stroke: SHAD, 'stroke-width': .4, opacity: .28 }));            // 配平片
    g.appendChild(P('M44 27.9 L44 33.2', null, { stroke: SHAD, 'stroke-width': .45, opacity: .3 }));                 // 襟翼缝
    g.appendChild(P('M86.4 27.94 L89.6 27.94 L89.6 33.3 L86.4 33.3 Z', '#cfdee2', { opacity: .38 }));                // 翼面白识别带（2px 亮带）
    g.appendChild(P('M86.4 27.94 L86.4 33.3', null, { stroke: SHAD, 'stroke-width': .4, opacity: .4 }));
    [[10, 28.6, 31.4], [26, 28.6, 32.1], [58, 28.7, 32.9], [76, 28.7, 32.9], [100, 28.7, 32.7], [120, 28.7, 31.4]]
      .forEach(function (r) { g.appendChild(L(r[0], r[1], r[0], r[2], .35, LIT, .2)); });                           // 翼肋
    g.appendChild(L(124, 28.2, 129, 28.2, .5, MET, .3));                                                            // 空速管
    g.appendChild(L(124, 28.2, 124, 29.4, .4, MET, .2));
    g.appendChild(E('circle', { cx: 128.8, cy: 28.9, r: .8, fill: WARM, opacity: .26 }));                           // 翼尖航行灯

    /* ———— 5. 主起落架舱位（收在翼根：内收双门 + 铰链 + 作动筒，不画轮） */
    g.appendChild(P('M50.4 29.0 L64.4 29.0 L63.6 31.9 Q57.4 32.5 52.4 32.1 Z', '#04090d', { opacity: .55 }));
    g.appendChild(P('M50.4 29.0 L52.4 32.1', null, { stroke: SHAD, 'stroke-width': .5, opacity: .55 }));
    g.appendChild(P('M64.4 29.0 L63.6 31.9', null, { stroke: SHAD, 'stroke-width': .5, opacity: .55 }));
    g.appendChild(P('M57.4 29.05 L57.1 32.3', null, { stroke: MET, 'stroke-width': .4, opacity: .3 }));             // 双门中缝
    g.appendChild(L(51.6, 30.3, 63.6, 30.25, .45, MET, .2));                                                        // 铰链线
    g.appendChild(L(53.4, 31.3, 54.6, 31.25, .35, MET, .16));                                                       // 作动筒

    /* ———— 6. 星型发动机整流罩：鼓面（罩径探出机身一线）+ 后端台阶 + 缸头鼓包 + 环形格栅 */
    g.appendChild(P('M104.5 14.9 Q110 13.5 117.2 13.2 Q121.4 13.5 123.2 14.9 '
      + 'Q124.6 18.2 124.6 21.4 Q124.6 25.0 123.2 27.9 Q121 29.1 117.2 29.5 Q110 29.6 104.5 29.0 Z', DET));
    g.appendChild(P('M104.5 14.9 L104.5 29.0', null, { stroke: SHAD, 'stroke-width': .6, opacity: .34 }));             // 罩后缘台阶（只是排缝，不能画成硬边）
    g.appendChild(P('M112 13.25 Q113.4 21.4 112 29.6', null,
      { stroke: SHAD, 'stroke-width': .6, fill: 'none', opacity: .3 }));                                            // 蒙皮排缝
    g.appendChild(P('M125 18.4 Q125.9 21.4 125 24.6', null,
      { stroke: SHAD, 'stroke-width': .8, fill: 'none', opacity: .45 }));                                            // 端面环形格栅
    g.appendChild(E('ellipse', { cx: 124.2, cy: 21.4, rx: 1.5, ry: 7.0, fill: '#22323e' }));                          // 罩口
    g.appendChild(E('ellipse', { cx: 124.0, cy: 21.4, rx: 1, ry: 5.2, fill: SHAD, opacity: .85 }));                   // 罩口内圈
    g.appendChild(E('ellipse', { cx: 124.0, cy: 21.4, rx: 1, ry: 5.2, fill: 'none', stroke: MET, 'stroke-width': .35, opacity: .4 }));
    [[110.4, 13.7], [114.6, 13.45], [118.6, 13.45]].forEach(function (b) {
      g.appendChild(P('M' + (b[0] - 1.2) + ' ' + (b[1] + .55) + ' Q' + b[0] + ' ' + (b[1] - .55) + ' ' + (b[0] + 1.2) + ' ' + (b[1] + .6),
        null, { stroke: SHAD, 'stroke-width': .45, fill: 'none', opacity: .3 }));                                    // 缸头顶部鼓包
    });
    g.appendChild(P('M125 17.9 L129.4 21.4 L125 24.9 Z', DET));                                                      // 桨毂整流锥
    g.appendChild(P('M125.3 18.4 L128.4 21.1', null, { stroke: LIT, 'stroke-width': .45, opacity: .42 }));
    g.appendChild(P('M125.2 24.6 L128.6 21.9', null, { stroke: WARM, 'stroke-width': .45, opacity: .16 }));
    g.appendChild(E('circle', { cx: 128.9, cy: 21.4, r: .7, fill: WARM, opacity: .42 }));
    g.appendChild(L(107.2, 28.95, 104.4, 29.5, .8, MET, .4));                                                        // 排气管（前）
    g.appendChild(L(112.0, 29.2, 109.0, 29.55, .8, MET, .38));                                                       // 排气管（后）

    /* ———— 7. 受光：机背折线暖光（跟着驼峰起伏）+ 罩背（翼前缘不再加暖线：
       翼根在机身影子里，只在翼尖那一段有一点，画多了会读成"板子上的装饰条"） */
    g.appendChild(P('M10 21.7 L34 19.8 L58 18.6 L64 18.2 L68 17.4 L72 16.7 L78 16.3 L83 16.8 L85 17.3', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .34, 'stroke-linecap': 'round' }));
    g.appendChild(P('M104.6 15.3 Q110 13.7 117.2 13.4 Q121.3 13.6 123.3 15.0', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .26, 'stroke-linecap': 'round' }));
    g.appendChild(P('M7.4 27.96 L22 27.96', null,
      { stroke: WARM, 'stroke-width': .55, fill: 'none', opacity: .18 }));                                           // 左翼尖前缘一点暖光
    return g;
  }

  window.TARANTO.art.def('hw.cpu.plane.fighter', planeFighter);
})();
