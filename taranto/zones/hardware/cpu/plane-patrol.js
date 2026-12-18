/* zones/hardware/cpu/plane-patrol.js —— 三发 · 双浮筒海上巡逻机 CANT Z.506B Airone「苍鹭」
   入参：无
   出参：<g>（局部系，机头朝右，基线 y≈26，bbox 208.7×61）
   依赖：lib/kit.js（只取图元与配色）

   第六版（12-10 · 与轰炸机 v6、战斗机 v5、侦察机 v4f 同一套笔法；比例按 Z.506B 三视图对过表）。
   旧版（v5）的病和轰炸机 v1 一模一样：**只有记号、没有结构**——艇身是一块等深的板
   （背脊一条直线、艇底一条直线）、主翼是一条穿艇身而过的等厚长板、三台发动机只是
   "三个圆口 + 一根桨叶"、双浮筒是两根并排的香肠。1× 下读不出"这是一架飞艇"。
   这一版守住三条记号（三发 / 双浮筒 / 萨伏伊白十字），只把结构补进去；另外两条记号
   是**故意推翻的**：主翼从"低翼带穿艇身、翼尖与头尾齐平"（1× 读成插在艇身上的一片板，
   真机 Z.506 是高置翼）改成抬到艇背上方、留一条天光缝；双浮筒从"两根等长香肠"改成
   "近侧在前、远侧只露窄影"，长度也按真机放到 0.72 机身长。

   ① 艇身做成筒：长 190、深 19（1:10；真机 19.24m / 艇深约 2.0m ≈ 1:9.6）。明暗三段：
      背脊受光带 LIT .5 / 中腰本色 / 艇底 AO 带 SHAD .55。艇底是**断阶**（planing bottom
      一路落到 x≈98 的最低点 38.6，断阶面一收、艇尾抬到 26.6）——没有这个台阶，
      飞艇就只是一条船形雪茄。艇首做成**钝艏**：机头罩装在艏的上半部，艏的"下巴"
      从罩底下探出来（真机就是这样：发动机在吃水线以上，艏底一路压到水里）。
   ② 高置主翼（这一处前后推翻五稿，最后靠"天光缝"才立住）：翼带横亘在艇背**上方**，
      整条抬离艇背 2.1–3.0、两端收成零落回背脊，下缘与艇背之间于是留出一条**两头收口的
      天光缝**——正侧视里读得出"高置翼"的只有这一条第二轮廓。翼带贴着背脊（前两稿）
      就与艇身同一个黑，翼彻底消失，顶上只剩一条亮线，读成"艇身的受光边"；只往上鼓
      一个包则读成"驼背的船"。翼根 96..146 再用**填角整流**把翼带与艇背封起来（不进缝——
      进缝读成"翼断了"），前缘立台阶、后缘收到 149.6：真机侧视里那块泪滴鼓包就是它。
      翼带比艇身亮一档（#101d26 vs #0b141b）；翼后那一段艇背受光带必须撤掉，
      否则"亮—缝—亮"三明治会把缝吃干净。
   ③ 三发：机头一台（罩径 11.6 的鼓面罩装在艏的上半部 + 端面格栅 + 三处缸头鼓包 + 排气，
      艏下巴从罩底露出来）；近侧翼上**一台**（两根 2.4 宽的短支柱撑起来、舱底离翼面 2.1：
      Z.506B 翼下那两台是**撑在翼上**的，不是吊在翼下的短舱，这也是它和轰炸机 Z.1007
      最好分的一条）。远侧那台正落在艇身背后，正侧视看不见 —— 与轰炸机 12-10 的判读一致。
      两个桨盘中心 y=7.0 与 22.2，错开 15.2，1× 下不会叠成一个；翼上那台的桨盘落在
      机头罩之后约 29% 机长处（x≈131），正对翼前缘。
   ④ 双浮筒：长 134（0.72 机身长）、深 12，近侧在下、纵向右移 26，远侧上移 6.2 只露一条
      窄影；各自独立的龙骨线与**断阶**（断阶在 x≈96：前段压到 57.2，断阶面一收、后段
      抬到 54.2）。浮筒顶到艇底留 8–11 个单位天空 —— 贴着艇底就会读成"艇身下面的第二条船"。
   ⑤ 撑架是这架的骨架：浮筒用两根 V 撑 + 一根交叉拉杆吊在艇底，再一对细斜撑拉回翼下
      （真机的浮筒撑架一路拉到翼根，侧视里必然压过艇身：不给它们留位置，浮筒就成了
      "悬空的两条鱼"）；翼上短舱用两根短支柱顶起来。全部 DET 实心细杆 + MET 端头垫片，
      透明度 .4–.9。
   细节层压在 1 个单位以下或低透明度（蒙皮缝 30%、翼肋 22%、张线 12%）：
   3× 看得见骨架，1× 下不脏剪影。暖光沿真实折线走（翼上缘 / 艏下巴 / 尾锥 / 浮筒甲板），
   不是一条直尺线。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, G = K.G, WARM = K.WARM, GLASS = K.GLASS;
  function planePatrol() {
    const g = E('g');
    const LIT = '#16232e', BODY = '#0b141b', SHAD = '#070d12', DET = '#0f1a21', MET = '#2b3a44';

    /* ———— 0. 拉线（最底层：垂尾顶 → 舱后桅杆，横穿整条翼带） */
    g.appendChild(P('M16.6 5.4 L145.2 16.2', null, { stroke: '#9fb0b8', 'stroke-width': .4, fill: 'none', opacity: .12 }));

    /* ———— 1. 平尾：装在尾锥顶上（不是插在艇身里）——插进艇身侧影就只剩左边半截，
       而 Z.506 的平尾是架在尾锥上、由支柱撑住的；左端探出尾锥 9 个单位 */
    g.appendChild(P('M-9.0 23.0 L10 21.4 L28 21.0 Q31.6 21.2 31.2 22.4 L29.4 23.8 '
      + 'L27.8 24.4 L10 24.6 L-8.2 24.2 Q-9.8 23.8 -9.0 23.0 Z', BODY));
    g.appendChild(P('M-9.0 23.0 L10 21.4 L28 21.0', null, { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .34 }));
    g.appendChild(P('M-8.2 24.2 L27.8 24.4', null, { stroke: SHAD, 'stroke-width': .8, fill: 'none', opacity: .46 }));
    g.appendChild(L(12.6, 22.6, 12.8, 24.5, .55, SHAD, .45));                                    // 升降舵铰链
    g.appendChild(L(4.6, 24.0, 10.4, 23.9, .4, SHAD, .3));                                       // 配平片
    g.appendChild(L(16, 24.4, 15.4, 25.4, .8, SHAD, .4));                                        // 平尾 → 尾锥的小支柱

    /* ———— 2. 垂尾：单垂尾（圆背 + 背鳍整流 + 方向舵 + 萨伏伊白十字） */
    g.appendChild(P('M31.6 21.4 L24.6 7.6 Q22.8 3.2 17.2 2.9 Q10.6 2.7 7.0 6.2 '
      + 'L1.4 25.6 L29.6 22.2 Z', BODY));
    g.appendChild(P('M7.0 6.2 L1.4 25.6 L4.8 25.2 L10.0 7.0 Z', SHAD, { opacity: .38 }));         // 舵面暗边
    g.appendChild(P('M31.6 21.4 L24.6 7.6 Q22.8 3.2 17.2 2.9', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .3 }));                        // 垂尾前缘暖边
    g.appendChild(P('M14.2 4.0 L8.4 24.6', null, { stroke: SHAD, 'stroke-width': .6, opacity: .45 })); // 方向舵铰链
    g.appendChild(P('M11.6 9.0 L14.8 8.9 L14.6 15.4 L11.4 15.5 Z', '#cfdee2', { opacity: .44 }));      // 白十字（竖）
    g.appendChild(P('M9.6 11.2 L16.8 11.0 L16.8 12.9 L9.7 13.1 Z', '#cfdee2', { opacity: .44 }));      // 白十字（横）
    g.appendChild(P('M31.6 21.4 Q27.6 21.6 23.6 21.9', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .3 }));                          // 背鳍整流亮线

    /* ———— 3. 远侧浮筒：上移 6.2、纵向左移 26，只露出"被近侧浮筒压掉一半"的窄影 ——
       两根等长等高的浮筒会读成一根香肠 */
    var FLOAT = 'M20 46.9 Q17.4 48.6 18.6 51.4 L36 53.0 L62 53.8 L94 54.2 L96 57.2 '
      + 'L112 57.0 L130 56.0 L144 54.2 Q151 53.0 152.2 50.2 Q152.8 48.0 149.6 47.2 '
      + 'L140 46.4 L124 45.4 L100 45.0 L70 45.2 L40 45.8 Z';
    g.appendChild(G('translate(-26,-6.2)', {}, [
      P(FLOAT, SHAD),
      P('M21 51.6 L36 53.0 L62 53.8 L94 54.2', null, { stroke: '#0a1218', 'stroke-width': .9, opacity: .6 }),  // 远浮筒龙骨（后段）
      P('M97 57.0 L112 57.0 L130 55.9 L144 54.0', null, { stroke: '#0a1218', 'stroke-width': .9, opacity: .55 }), // 远浮筒龙骨（前段）
      P('M94 54.2 L96 57.2 L98 54.3 Z', SHAD, { opacity: .9 }),                                 // 远浮筒断阶
      P('M22 46.6 L40 45.8 L70 45.2 L100 45.0 L124 45.4 L140 46.4', null,
        { stroke: '#1a2833', 'stroke-width': .6, fill: 'none', opacity: .45 })                  // 甲板棱
    ]));
    [[46, 33.4, 34, 46.0], [46, 33.4, 58, 45.6], [104, 37.8, 92, 45.2], [104, 37.8, 118, 45.2],
     [128, 37.4, 126, 45.6]].forEach(function (s) {                                              // 远侧 V 撑（在艇身之后）
      g.appendChild(L(s[0] - 26, s[1] - 6.2, s[2] - 26, s[3] - 6.2, 1.7, SHAD, .55));
    });

    /* ———— 4. 艇身：长 190 / 深 19 的筒（钝艏 / 断阶 / 背脊受光带 / 艇底 AO 带 / 吃水线 / 舷窗） */
    g.appendChild(P('M0 26.6 L10 24.4 L26 22.2 L48 20.6 L70 19.8 L92 19.3 L114 19.1 '
      + 'L136 19.2 L156 19.7 L170 20.6 L177 21.6 Q181 23.0 184 25.6 '
      + 'Q187.4 28.8 185 31.8 L177 32.6 L166 34.2 L146 36.0 L126 37.3 L106 38.3 '
      + 'L98 38.6 L96.4 36.2 L80 36.0 L60 35.0 L40 33.2 L24 30.8 L10 28.2 Z', BODY));
    // 背脊受光带：沿真实折线走（艏抬、尾锥收）。**只留翼带之后那一段** ——
    // 翼带在天上遮着，下面这条带子再亮就会把"天光缝"夹成"亮—缝—亮"三明治，缝就白留了
    g.appendChild(P('M0 27.6 L10 26.2 L26 24.4 L48 23.2 L54 23.0 '
      + 'L54 23.9 L48 24.8 L26 26.2 L10 28.0 L0 29.4 Z',
      LIT, { opacity: .5 }));
    // 艏甲板上一小段：翼根填角之前（x 146..177），舱盖底下才看得见
    g.appendChild(P('M150 21.6 L166 21.9 L177 23.1 L177 24.2 L166 23.0 L150 22.7 Z',
      LIT, { opacity: .34 }));
    // 艇底 AO 带：断阶两侧各一段，跟着艇底折线起伏
    g.appendChild(P('M0 27.9 L10 28.2 L24 30.8 L40 33.2 L60 35.0 L80 36.0 L96.4 36.2 L98 38.6 '
      + 'L106 38.3 L126 37.3 L146 36.0 L166 34.2 L177 32.6 L185 31.8 L181 29.4 '
      + 'L177 30.4 L166 31.6 L146 32.8 L126 34.0 L106 35.0 L98 35.2 L96.4 33.2 '
      + 'L80 33.0 L60 32.0 L40 30.2 L24 27.8 L10 25.4 L0 27.9 Z', SHAD, { opacity: .55 }));
    g.appendChild(P('M10 24.4 L26 22.2 L48 20.6 L54 20.4', null,
      { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .46, 'stroke-linecap': 'round' }));  // 背脊棱线（同样只留翼后一段）
    g.appendChild(P('M98 38.6 L96.4 36.2', null, { stroke: SHAD, 'stroke-width': 1.4, opacity: .55 })); // 断阶面
    g.appendChild(P('M88 36.1 L96.4 36.2', null, { stroke: LIT, 'stroke-width': .55, fill: 'none', opacity: .3 })); // 断阶前底棱
    // 吃水线：贴着艇底一路 1.2 个单位，过断阶跟着抬，一直画到艏尖
    g.appendChild(P('M22 30.4 L40 32.2 L60 34.0 L80 35.0 L96 35.2 L98 37.6 L120 36.4 '
      + 'L146 35.1 L170 33.2 L182 31.0', null,
      { stroke: '#04090d', 'stroke-width': 1, fill: 'none', opacity: .34 }));
    // 蒙皮缝 / 舷窗 / 舱门
    g.appendChild(L(36, 22.0, 36, 32.2, .5, SHAD, .3));
    g.appendChild(L(76, 20.2, 76, 35.4, .45, SHAD, .3));
    g.appendChild(L(118, 19.9, 118, 37.4, .5, SHAD, .32));
    g.appendChild(L(152, 20.2, 152, 35.2, .45, SHAD, .28));
    [[58, 27.4], [70, 27.4], [82, 27.4]].forEach(function (w) {                                   // 舷窗（三枚，1× 下只当亮纹理）
      g.appendChild(E('circle', { cx: w[0], cy: w[1], r: 1.15, fill: GLASS, opacity: .16 }));
      g.appendChild(E('circle', { cx: w[0], cy: w[1], r: 1.5, fill: 'none', stroke: SHAD, 'stroke-width': .35, opacity: .35 }));
    });
    g.appendChild(P('M42.4 25.6 L49.6 25.2 L49.6 33.0 L42.4 33.4 Z', DET, { opacity: .45 }));     // 舱门
    g.appendChild(P('M42.4 25.6 L42.4 33.4', null, { stroke: SHAD, 'stroke-width': .5, opacity: .4 }));
    g.appendChild(L(46.0, 28.4, 47.6, 28.4, .45, MET, .34));                                      // 门把手
    g.appendChild(P('M170 22.4 Q176 23.2 181 25.4', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .26 }));                           // 艏甲板棱

    /* ———— 5. 高置主翼：翼带整条**抬离艇背 2.1–3.0 个单位**，两端收成零并落回艇背，
       于是翼带下缘与艇背之间是一条两头收口、中间最宽的**天光缝** —— 这是整架飞机在 1× 下
       唯一读得出"高置翼"的东西。只压着艇背（前四稿）时翼带与艇身同一个黑，翼彻底消失，
       顶上只剩一条亮线，读成"艇身的受光边"；而天光缝直接给出一条第二轮廓。
       翼根 96..146 用填角整流把翼带与艇背封起来（不进缝里，进缝会读成"翼断了"），
       前缘立起台阶 —— 真机侧视里那块鼓包就是它。 */
    g.appendChild(P('M40 19.2 L48 15.6 L58 13.4 L72 12.2 L86 11.6 L100 11.2 L120 11.1 L134 11.2 '
      + 'Q143 11.5 147.8 12.6 Q150 13.8 149.8 15.8 L146 17.8 L134 17.4 L120 17.0 '
      + 'L100 16.8 L86 16.6 L72 16.8 L58 17.4 L48 18.2 Z', '#101d26'));
    // 翼上表面天光：只给上缘一条 1.5 深的面（亮线会读成装饰条）
    g.appendChild(P('M40 19.2 L48 15.6 L58 13.4 L72 12.2 L86 11.6 L100 11.2 L120 11.1 L134 11.2 '
      + 'Q143 11.5 147.8 12.6 Q150 13.8 149.8 15.8 L148.2 15.6 Q148.2 14.2 145.6 13.4 '
      + 'Q140 12.4 134 12.6 L120 12.5 L100 12.6 L86 12.9 L72 13.6 L58 14.8 L48 17.0 L40 21.0 Z',
      LIT, { opacity: .34 }));
    g.appendChild(P('M40 19.2 L48 15.6 L58 13.4 L72 12.2 L86 11.6 L100 11.2 L120 11.1 L134 11.2', null,
      { stroke: SHAD, 'stroke-width': .6, fill: 'none', opacity: .4 }));                          // 翼带上缘
    g.appendChild(P('M48 18.2 L58 17.4 L72 16.8 L86 16.6 L100 16.8', null,
      { stroke: SHAD, 'stroke-width': 1.3, fill: 'none', opacity: .62 }));                        // 翼带下缘（浮起的一段：压死黑边＝"翼刃"）
    // 翼根填角整流：把翼带的 96..146 段与艇背封起来，前缘立台阶
    g.appendChild(P('M96 16.75 L120 17.0 L134 17.4 L146 17.8 Q149 18.6 149.6 20.6 '
      + 'L148 21.9 L140 22.2 L124 22.3 L108 22.2 L96 21.8 Z', '#0e1a23'));
    g.appendChild(P('M96 16.75 L120 17.0 L134 17.4 L146 17.8 Q149 18.6 149.6 20.6', null,
      { stroke: LIT, 'stroke-width': .55, fill: 'none', opacity: .28 }));                         // 填角上棱
    g.appendChild(P('M149.8 15.8 L149.6 20.6', null,
      { stroke: SHAD, 'stroke-width': 1.0, fill: 'none', opacity: .5 }));                         // 翼前缘台阶
    g.appendChild(L(116, 16.95, 116, 22.2, .45, SHAD, .3));                                       // 填角蒙皮缝
    g.appendChild(L(134, 17.4, 134, 22.3, .45, SHAD, .3));
    g.appendChild(P('M52 16.4 L72 15.6 L100 15.4 L128 15.7 L146 16.4', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .3 }));                           // 主梁
    g.appendChild(L(58, 13.8, 58.4, 17.2, .5, SHAD, .4));                                         // 副翼缝
    [[62, 13.6, 17.2], [84, 12.2, 16.6], [108, 11.4, 16.9], [130, 11.3, 17.4]]
      .forEach(function (r) { g.appendChild(L(r[0], r[1] + .3, r[0], r[2] - .3, .38, LIT, .22)); });  // 翼肋

    /* ———— 6. 近侧翼上那台发动机：撑在翼上的短舱（不是吊在翼下的吊舱）——
       翼下那两台是 Z.506 最好认的一条，旧版画成"翼带里的两个圆口"就丢了。
       短舱比翼带亮一档（#16242e vs #101d26），桨盘中心 y=7.0，与机头那台错开 15.2。 */
    [100].forEach(function (x) {
      g.appendChild(P('M' + (x + 1.2) + ' 4.4 Q' + (x - 4) + ' 6.2 ' + (x - 6.4) + ' 9.0 '
        + 'L' + (x - 6.4) + ' 11.4 L' + (x + 1.2) + ' 9.4 Z', '#16242e'));                        // 短舱后整流（不收口就会读成"架在翼上的方盒"）
      g.appendChild(P('M' + (x + 1.2) + ' 4.4 Q' + (x - 4) + ' 6.2 ' + (x - 6.4) + ' 9.0', null,
        { stroke: LIT, 'stroke-width': .45, fill: 'none', opacity: .3 }));
      g.appendChild(P('M' + (x + .8) + ' 5.8 Q' + (x + .6) + ' 3.2 ' + (x + 3) + ' 2.0 '
        + 'L' + (x + 23) + ' 1.4 Q' + (x + 26.4) + ' 1.2 ' + (x + 27.4) + ' 2.8 '
        + 'Q' + (x + 28.4) + ' 4.8 ' + (x + 27.2) + ' 7.2 Q' + (x + 25.8) + ' 9.4 ' + (x + 22.2) + ' 9.6 '
        + 'L' + (x + 3) + ' 9.0 Q' + (x + .8) + ' 8.4 ' + (x + .8) + ' 5.8 Z', '#16242e'));
      g.appendChild(P('M' + (x + 3.2) + ' 2.2 L' + (x + 23) + ' 1.6 L' + (x + 27.2) + ' 3.0 '
        + 'L' + (x + 27.2) + ' 4.0 L' + (x + 23) + ' 2.8 L' + (x + 3.4) + ' 3.4 Z', LIT, { opacity: .34 }));  // 短舱脊线受光
      g.appendChild(P('M' + (x + 3.2) + ' 8.6 L' + (x + 22.2) + ' 9.2 L' + (x + 26.2) + ' 8.6 '
        + 'Q' + (x + 22.8) + ' 7.6 ' + (x + 22.4) + ' 7.4 L' + (x + 3.4) + ' 7.0 Z', SHAD, { opacity: .45 })); // 短舱下腹背光
      g.appendChild(P('M' + (x + 27.2) + ' 3.0 Q' + (x + 28.4) + ' 5.2 ' + (x + 27) + ' 7.4', null,
        { stroke: MET, 'stroke-width': .55, fill: 'none', opacity: .45 }));                       // 罩口前缘
      g.appendChild(P('M' + (x + 27) + ' 3.4 Q' + (x + 28) + ' 5.2 ' + (x + 26.8) + ' 7.2', null,
        { stroke: WARM, 'stroke-width': .85, fill: 'none', opacity: .3 }));                       // 罩口金属唇（1× 下读出"这是发动机"的那道亮边）
      [[x + 22.2, 1.5], [x + 24.6, 1.4], [x + 26.8, 1.6]].forEach(function (b) {                 // 缸头鼓包（顶出轮廓一线）
        g.appendChild(P('M' + (b[0] - 1.2) + ' ' + (b[1] + 1.1) + ' Q' + b[0] + ' ' + (b[1] - .5) + ' '
          + (b[0] + 1.2) + ' ' + (b[1] + 1.0) + ' Z', DET));
      });
      g.appendChild(E('ellipse', { cx: x + 26.8, cy: 5.4, rx: 1.3, ry: 2.6, fill: '#22323e' })); // 环形整流罩口
      g.appendChild(E('ellipse', { cx: x + 26.6, cy: 5.4, rx: .95, ry: 1.9, fill: SHAD, opacity: .82 }));
      g.appendChild(E('ellipse', { cx: x + 26.6, cy: 5.4, rx: .95, ry: 1.9, fill: 'none', stroke: MET, 'stroke-width': .4, opacity: .48 }));
      g.appendChild(P('M' + (x + 26.8) + ' 3.8 L' + (x + 32.6) + ' 5.4 L' + (x + 26.8) + ' 7.0 Z', MET, { opacity: .72 })); // 桨毂锥
      g.appendChild(P('M' + (x + 27.4) + ' 4.3 L' + (x + 30.8) + ' 5.1', null,
        { stroke: LIT, 'stroke-width': .45, opacity: .4 }));
      g.appendChild(E('ellipse', { cx: x + 31.2, cy: 5.4, rx: 2.6, ry: 9.2, fill: WARM, opacity: .07 }));   // 桨盘
      g.appendChild(P('M' + (x + 29.2) + ' -3.8 L' + (x + 33.2) + ' 14.6', null,
        { stroke: '#f0dfc4', 'stroke-width': 1.15, fill: 'none', opacity: .5 }));                // 桨叶
      g.appendChild(P('M' + (x + 32.4) + ' -3.4 L' + (x + 28.6) + ' 14.2', null,
        { stroke: '#f0dfc4', 'stroke-width': .7, fill: 'none', opacity: .24 }));                 // 另一叶
      g.appendChild(L(x + 4, 8.6, x + 15, 8.7, .5, MET, .32));                                     // 排气总管
      [[x + 6, 9.0, x + 6.3, 11.0], [x + 21, 9.2, x + 21.3, 11.0]].forEach(function (s) {           // 短而宽的支柱（窄杆会读成"吊在两根钢丝上的盒子"）
        g.appendChild(L(s[0], s[1], s[2], s[3], 2.4, DET, .95));
        g.appendChild(E('rect', { x: s[0] - 1.9, y: s[1] - .8, width: 3.8, height: 1.7, fill: MET, opacity: .45 }));
        g.appendChild(E('rect', { x: s[2] - 1.9, y: s[3] - 1.2, width: 3.8, height: 1.6, fill: MET, opacity: .4 }));
      });
    });

    /* ———— 7. 近侧浮筒 + V 撑 + 交叉拉杆 + 拉回翼下的细斜撑
       （纵向右移 26、下沉 6.2，与远浮筒彻底错开；断阶在 x≈96） */
    [[46, 33.4, 34, 46.0], [46, 33.4, 58, 45.6], [104, 37.8, 92, 45.2], [104, 37.8, 118, 45.2],
     [128, 37.4, 126, 45.6]].forEach(function (s) {                                                // 艇底支点各张一对 V 撑
      g.appendChild(L(s[0], s[1], s[2], s[3], 2.0, DET, .92));
      g.appendChild(L(s[0], s[1], s[2], s[3], .5, LIT, .16));                                      // 撑杆上棱一线光
      g.appendChild(E('rect', { x: s[2] - 1.8, y: s[3] - 1.4, width: 3.6, height: 1.9, fill: MET, opacity: .45 }));
      g.appendChild(E('rect', { x: s[0] - 1.9, y: s[1] - .7, width: 3.8, height: 1.8, fill: MET, opacity: .45 }));
    });
    g.appendChild(L(40, 43.6, 124, 43.4, .7, DET, .34));                                           // 交叉拉杆
    g.appendChild(L(58, 45.6, 104, 37.8, .85, DET, .4));                                           // 撑架对角（真机撑架压过艇身）
    g.appendChild(P(FLOAT, '#1e2e3a'));
    g.appendChild(P('M22 46.6 L40 45.8 L70 45.2 L100 45.0 L124 45.4 L140 46.4', null,
      { stroke: LIT, 'stroke-width': .8, fill: 'none', opacity: .5 }));                            // 浮筒甲板棱
    g.appendChild(P('M21 51.6 L36 53.0 L62 53.8 L94 54.2', null, { stroke: '#0b131a', 'stroke-width': 1, fill: 'none', opacity: .55 })); // 龙骨（后段）
    g.appendChild(P('M97 57.0 L112 57.0 L130 55.9 L144 54.0', null, { stroke: '#0b131a', 'stroke-width': 1, fill: 'none', opacity: .5 })); // 龙骨（前段）
    g.appendChild(P('M94 54.2 L96 57.2 L98 54.3 Z', SHAD, { opacity: .9 }));                       // 断阶（真浮筒记号：底缘一处抬升）
    g.appendChild(P('M96 57.2 L94 54.2', null, { stroke: '#04090d', 'stroke-width': 1.2, opacity: .5 }));
    g.appendChild(L(46, 45.8, 46, 53.2, .45, SHAD, .3));                                          // 浮筒横舱壁
    g.appendChild(L(112, 45.2, 112, 57.0, .45, SHAD, .3));
    g.appendChild(P('M30 48.4 L60 47.6 L100 47.0 L136 47.6', null,
      { stroke: WARM, 'stroke-width': .7, fill: 'none', opacity: .12 }));                          // 甲板一点暖反光

    /* ———— 8. 机头第三台：罩径 11.6 的鼓面罩装在艏的**上半部**，艏下巴从罩底露出来
       （真机：发动机在吃水线以上，艏底一路压到水里）+ 端面格栅 + 缸头鼓包 + 排气 */
    g.appendChild(P('M177.6 17.6 Q181 16.6 185.4 16.8 Q190 17.2 192.2 19.0 '
      + 'Q193.6 20.4 193.6 22.2 Q193.6 24.2 192.2 25.8 Q190 27.6 185.4 28.0 '
      + 'Q181 28.0 177.6 27.2 Z', DET));
    g.appendChild(P('M178.8 18.0 Q182.6 16.8 186.6 17.1 Q190 17.6 191.6 19.2', null,
      { stroke: LIT, 'stroke-width': .6, fill: 'none', opacity: .34 }));                          // 罩背受光弧
    g.appendChild(L(177.6, 17.6, 177.6, 27.2, .7, SHAD, .4));                                     // 罩后缘台阶
    g.appendChild(L(180.4, 16.8, 180.4, 27.8, .5, SHAD, .3));                                     // 整流罩鱼鳞片缝
    g.appendChild(P('M184.6 16.8 Q185.6 22.2 184.6 28.0', null,
      { stroke: SHAD, 'stroke-width': .6, fill: 'none', opacity: .3 }));                          // 蒙皮排缝
    g.appendChild(P('M192.4 19.0 Q193.4 22.2 192.2 25.8', null,
      { stroke: SHAD, 'stroke-width': .9, fill: 'none', opacity: .5 }));                          // 端面环形格栅
    g.appendChild(E('ellipse', { cx: 192.2, cy: 22.2, rx: 1.9, ry: 5.4, fill: '#22323e' }));       // 罩口
    g.appendChild(E('ellipse', { cx: 192, cy: 22.2, rx: 1.4, ry: 4.4, fill: SHAD, opacity: .85 }));
    g.appendChild(E('ellipse', { cx: 192, cy: 22.2, rx: 1.4, ry: 4.4, fill: 'none', stroke: MET, 'stroke-width': .4, opacity: .42 }));
    [[180.8, 16.7], [183.8, 16.6], [186.8, 16.8]].forEach(function (b) {                          // 缸头顶部鼓包
      g.appendChild(P('M' + (b[0] - 1.3) + ' ' + (b[1] + 1.2) + ' Q' + b[0] + ' ' + (b[1] - .5) + ' '
        + (b[0] + 1.3) + ' ' + (b[1] + 1.1) + ' Z', DET));
    });
    g.appendChild(P('M192.2 18.6 L198.4 22.2 L192.2 25.8 Z', '#16232e'));                         // 桨毂整流锥
    g.appendChild(P('M192.6 19.1 L196.4 21.6', null, { stroke: LIT, 'stroke-width': .5, opacity: .45 }));
    g.appendChild(P('M192.4 25.2 L196.6 22.8', null, { stroke: WARM, 'stroke-width': .45, opacity: .16 }));
    g.appendChild(E('ellipse', { cx: 196.6, cy: 22.2, rx: 2.8, ry: 10.4, fill: WARM, opacity: .05 })); // 桨盘
    g.appendChild(E('ellipse', { cx: 196.6, cy: 22.2, rx: 1.7, ry: 9.4, fill: WARM, opacity: .06 }));
    g.appendChild(P('M194.8 11.8 Q195.6 17.2 196.6 32.6', null,
      { stroke: '#eedcbf', 'stroke-width': .95, fill: 'none', opacity: .28 }));                   // 桨叶
    g.appendChild(P('M197.8 12.2 Q197.2 17.4 196.2 32.2', null,
      { stroke: '#eedcbf', 'stroke-width': .7, fill: 'none', opacity: .13 }));                    // 另一叶
    g.appendChild(L(186.4, 27.8, 182.6, 28.4, .85, MET, .42));                                    // 排气（前）
    g.appendChild(L(182, 27.9, 178.8, 28.2, .65, MET, .3));                                       // 排气（后）
    g.appendChild(E('circle', { cx: 196.6, cy: 22.2, r: .7, fill: WARM, opacity: .4 }));

    /* ———— 9. 座舱：Z.506B 的温室在**翼前缘之前**、紧贴机头罩，是全机最高的结构
       （舱盖顶 10.5 高出翼带顶 0.9）——矮成一块"帽檐"就分不出"座舱"和"翼根"。
       一级风挡 + 四道框 + 两枚头影 + 后整流 */
    g.appendChild(P('M145 20.2 L147.6 17.2 L151 12.4 Q153 10.9 156.4 10.7 L166.6 10.5 '
      + 'Q170.2 10.7 172.2 12.0 L175.6 19.6 L175.8 20.4 Z', DET));
    g.appendChild(P('M151 12.4 Q153 10.9 156.4 10.7 L166.6 10.5 Q170.2 10.7 172.2 12.0 '
      + 'L171.4 14.2 L166.6 13.4 L156 13.6 L152.8 14.4 Z', GLASS, { opacity: .17 }));            // 玻璃带
    g.appendChild(P('M151 12.4 Q153 10.9 156.4 10.7 L166.6 10.5 Q170.2 10.7 172.2 12.0', null,
      { stroke: GLASS, 'stroke-width': .55, fill: 'none', opacity: .4 }));                        // 罩顶冷光
    g.appendChild(P('M152.8 12.2 L166.6 12.0 L170.8 12.8 L166.6 12.7 L152.9 12.9 Z', SHAD, { opacity: .5 })); // 罩内暗带
    [[156.6, 10.6, 15.4], [161.4, 10.5, 15.4], [166.2, 10.5, 15.6]].forEach(function (f) {
      g.appendChild(L(f[0], f[1], f[0], f[2], .5, '#2a3a44', .46));                               // 座舱框
    });
    g.appendChild(E('ellipse', { cx: 158.4, cy: 14.0, rx: 2.1, ry: 1.7, fill: SHAD, opacity: .9 })); // 驾驶员头影
    g.appendChild(E('ellipse', { cx: 164.8, cy: 13.9, rx: 2, ry: 1.6, fill: SHAD, opacity: .72 })); // 副驾驶头影
    g.appendChild(P('M172.2 12.0 L175.6 19.6 L173.4 20.2 L170.6 13.6 Z', GLASS, { opacity: .2 })); // 风挡
    g.appendChild(L(172.2, 12.0, 175.6, 19.6, .55, '#2a3a44', .55));                               // 风挡框
    g.appendChild(P('M173.2 13.4 L174.6 16.6', null,
      { stroke: GLASS, 'stroke-width': .5, fill: 'none', opacity: .4 }));                          // 风挡一道冷光
    g.appendChild(L(146.4, 19.8, 145.4, 16.4, .8, DET, .85));                                      // 电台桅杆
    g.appendChild(E('circle', { cx: 145.3, cy: 16.1, r: .55, fill: WARM, opacity: .18 }));

    /* ———— 10. 受光：翼上缘暖光（高置翼的顶线＝全机的顶线）+ 艏下巴 / 尾锥 / 罩背 */
    g.appendChild(P('M48 15.6 L58 13.4 L72 12.2 L86 11.6 L100 11.2 L120 11.1 L134 11.2 Q143 11.5 147.8 12.6', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .24, 'stroke-linecap': 'round' }));
    g.appendChild(P('M177 21.6 Q181 23.0 184 25.6', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .26 }));                          // 艏甲板
    g.appendChild(P('M184.4 26.4 Q186.4 28.8 185.2 31.4', null,
      { stroke: WARM, 'stroke-width': .9, fill: 'none', opacity: .3 }));                           // 艏下巴（吃水的反照）
    g.appendChild(P('M0 26.6 L10 24.4 L24 22.4', null,
      { stroke: WARM, 'stroke-width': .85, fill: 'none', opacity: .3 }));                          // 尾锥
    return g;
  }


  window.TARANTO.art.def('hw.cpu.plane.patrol', planePatrol);
})();
