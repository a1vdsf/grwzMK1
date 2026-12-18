/* zones/hardware/cpu/plane-bomber.js —— 三发轰炸机 CANT Z.1007bis Alcione「翠鸟」
   入参：无
   出参：<g>（局部系，机头朝右，基线 y≈24，bbox 208.5×50.7）
   依赖：lib/kit.js（只取图元与配色）

   第六版（12-09 · 与战斗机 v5、侦察机 v4f 同一套笔法；比例按 Z.1007bis 三视图对过表）。
   旧版是"一块压扁的长板 + 三个贴在边上的小圆"：机长 181 一条几乎水平的直线、主翼是一块
   等厚梯形、发动机只有两个椭圆加一根桨叶、座舱是一枚玻璃色四边形，2.4× 下读不出
   "三发 / 长玻璃舱 / 双垂尾"这三条记号。这一版不改这四条剪影记号（三发、长玻璃舱、
   双垂尾、腹下吊舱），只把结构补进去：

   ① 机身深度 16（机长 182 → 1:11.4；真机 18.35m / 1.9m 收到侧视 1:9.6，轰炸机比巡逻机
      艇身瘦、比战斗机厚一档，1× 下不会和战斗机糊成一档）。明暗三段：背脊受光带
      LIT .5 / 中腰本色 / 机腹 AO 带 SHAD .55 —— 1.9× 下是"筒"不是"板"。
   ② **主翼在侧视里是一条两头收尖、整条贴死在机腹上的透镜，不是一条等厚长板**（v6a 犯的
      就是后者的病：两端和翼根一样厚、还悬在机腹曲线底下，1× 下读成"机身下面另一条船"；
      v6b 改成"平顶 + 两头薄片"，两端仍悬空、右尖伸到桨前，读成一片翘在机头下的刀片）。
      真机侧视里机翼几乎只剩一条线：所以翼带上缘**全程**等于机腹轮廓（x 4..188 贴死，不留缝），
      两端厚度收成零，翼根最厚 5.3（33.2..38.5）—— 也就是"从尾锥下缘一路胀到翼根、
      再收进机头下缘"的一条透镜。翼上表面给 1.6 深的一**面** LIT .3（亮线会读成装饰条），
      接缝一条 SHAD .9 暗缝，下缘 SHAD 1.0 当翼缘阴影，主梁 LIT .3 一条。
   ③ 三台发动机，这个视角只画得见两台：机头 1（罩径 14.8，端面环形格栅 + 三处缸头鼓包 +
      两道排气，后缘一道台阶收进机身）+ 近侧翼下 1（椭圆短舱，**在翼带下面真垂出来 5 个单位**，
      两端都收口，与巡逻机 Z.506 同一套画法：圆口 + 桨毂锥 + 桨盘 + 两叶）。
      **远侧那台正落在机身背后，正侧视里就是看不见的**：两台短舱沿翼带排开、再夹上腹舱，
      1× 下成了"机腹下面一列发动机"，读成四发（v6 第一版正是这个毛病）。机头那台已经足够
      说明"这是三发"，第二台只画近侧；短舱必须比翼带亮一档并压到翼下，否则只剩浅色贴片。
   ④ 双垂尾侧视本来只差一线，两层暗色叠在一起是读不出来的：远尾上移 1.2、左移 4.4，
      再单给它一道 LIT .24 的轮廓线；近尾压在它上面，各自一道方向舵铰链、尾顶一道暖光，
      近尾加一小段白识别条。平尾左端要探出尾锥 6 个单位，否则整块埋在机身侧影里只剩两条边线。
   ⑤ 长玻璃舱是 Z.1007 最好认的一条，但**舱段只占机身长两成**（真机三视：两名飞行员
      前后坐，温室就在翼根上方，不是一条贯穿半个机身的玻璃条）。罩子长出背脊 3 个单位，
      四道框 + 顶缘冷光 + 罩内暗带 + 窗下暗槽 + 两枚头影，前端一道后倾风挡。
   ⑥ 腹下吊舱挂在翼带底下，落在近侧短舱**之后**（x 70..106）—— 桨盘按真机前移到机长 26%
      以后，吊舱只能往后让，两者之间留 9 个单位天空，贴着短舱就会连成"第四台发动机"。
      没有支柱、贴着翼底、尾部带后射机枪。浮筒是巡逻机的记号，两者不能混。吊舱比翼带
      亮一档（#16242e vs #080f16），同色会被翼底吞掉，1× 下就看不见"肚子"了。
   细节层压在 1 个单位以下或低透明度（张线 13%、翼肋 26%、蒙皮缝 30%）：
   2.4× 看得见骨架，1× 下不脏剪影。机背暖光沿真实背脊走折线，不是一条直尺线。 */
(function () {
  var K = window.TARANTO.art.k;
  var E = K.E, P = K.P, L = K.L, WARM = K.WARM, GLASS = K.GLASS;
  function planeBomber() {
    const g = E('g');
    const LIT = '#16232e', BODY = '#0b141b', SHAD = '#070d12', DET = '#0f1a21', MET = '#2b3a44';

    /* ———— 0. 电台拉线 + 近侧翼下桨盘（桨在机翼之前，盘只当一层模糊） */
    g.appendChild(P('M107.1 12.3 L12.2 20.2', null, { stroke: '#9fb0b8', 'stroke-width': .4, fill: 'none', opacity: .13 }));
    g.appendChild(E('ellipse', { cx: 140.6, cy: 40.3, rx: 2.4, ry: 10.8, fill: WARM, opacity: .05 }));

    /* ———— 1. 平尾（左端探出尾锥 6 个单位）+ 远侧垂尾 + 近侧垂尾 */
    g.appendChild(P('M-3.2 23.3 L28.6 22.8 Q31.2 23.4 30.4 24.8 L27.8 27.2 L-2.4 27.4 '
      + 'Q-4.8 26.8 -4.2 25.4 Q-4.0 24.2 -3.2 23.3 Z', BODY));
    g.appendChild(P('M-3.2 23.3 L28.6 22.8', null, { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .38 }));
    g.appendChild(P('M-2.4 27.4 L27.8 27.2', null, { stroke: SHAD, 'stroke-width': .8, fill: 'none', opacity: .5 }));
    g.appendChild(P('M-2.4 27.4 L20 27.4', null, { stroke: SHAD, 'stroke-width': .45, opacity: .3 })); // 平尾落在尾锥上的影子
    g.appendChild(L(24.4, 23.2, 24.6, 27.2, .55, SHAD, .45));                                    // 升降舵铰链
    g.appendChild(L(20.0, 26.6, 25.4, 26.5, .4, SHAD, .3));                                     // 配平片

    g.appendChild(P('M18.2 24.0 L10.4 2.4 Q9.4 .6 7.2 .5 L2.6 1.2 Q.9 2.0 .6 4.2 L-1.2 24.2 Z', DET));  // 远侧垂尾：比近尾亮一档（同一色叠同一色是读不出"两片"的）
    g.appendChild(P('M18.2 24.0 L10.4 2.4 Q9.4 .6 7.2 .5 L2.6 1.2 Q.9 2.0 .6 4.2', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .26 }));                        // 远尾轮廓线（两层暗色叠着，只靠这一线分得开）
    g.appendChild(P('M22.8 25.2 L16.8 6.8 Q16.0 5.2 14.0 5.0 L9.4 5.7 Q7.8 6.5 7.4 8.7 L5.6 24.7 Z', BODY));  // 近侧垂尾
    g.appendChild(P('M5.6 24.7 L7.4 8.7 Q7.8 6.5 9.4 5.7 L10.1 6.3 Q8.8 8.2 8.4 24.9 Z', SHAD, { opacity: .34 })); // 舵面暗边
    g.appendChild(P('M16.8 6.8 Q16.0 5.2 14.0 5.0', null,
      { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .3 }));                        // 垂尾前缘暖边
    g.appendChild(L(13.7, 6.1, 10.9, 24.2, .6, SHAD, .45));                                     // 方向舵铰链
    g.appendChild(P('M10.7 11.0 L14.2 10.6 L14.0 13.5 L10.5 13.8 Z', '#cfdee2', { opacity: .46 })); // 垂尾白识别条
    g.appendChild(P('M20.8 24.2 Q19.4 24.4 18.2 24.5', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .3 }));                          // 背鳍整流亮线

    /* ———— 2. 机身：深度 16 的筒（长中段 / 背脊受光带 / 机腹 AO 带 / 白识别带）
       机头前脸压到 31.2 是与机头罩底缘对齐（罩底 31.2）—— 罩不能悬在机腹下面当"下巴" */
    g.appendChild(P('M3.4 24.4 L14 21.8 L28 19.8 L44 18.4 L62 17.4 L80 16.9 L96 16.7 L112 16.9 '
      + 'L130 17.4 L150 18.3 L168 19.6 L180 21.4 L186 23.2 L186 31.2 L184 31.2 L174 31.8 '
      + 'L164 32.6 L152 33.2 L56 33.2 L44 32.4 L28 30.4 L14 27.6 L3.4 24.4 Z', BODY));
    g.appendChild(P('M20 21.4 L44 18.4 L62 17.4 L80 16.9 L96 16.7 L112 16.9 L130 17.4 L150 18.3 '
      + 'L168 19.6 L180 21.4 L186 23.2 L186 25.4 L180 24.6 L168 23.0 L150 21.9 L130 21.0 '
      + 'L112 20.5 L96 20.3 L80 20.5 L62 21.1 L44 22.4 L20 24.2 Z', LIT, { opacity: .5 }));       // 背脊受光带
    g.appendChild(P('M3.4 24.4 L14 27.6 L28 30.4 L44 32.4 L56 33.2 L152 33.2 L164 32.6 L174 31.8 '
      + 'L184 31.2 L186 31.2 L186 28.8 L184 28.8 L174 29.4 L164 30.4 L152 30.9 L56 30.9 '
      + 'L44 30.0 L28 27.8 L14 25.4 Z', SHAD, { opacity: .55 }));                                  // 机腹 AO 带
    g.appendChild(P('M14 21.8 L44 18.4 L80 16.9 L96 16.7 L112 16.9', null,
      { stroke: LIT, 'stroke-width': .9, fill: 'none', opacity: .46, 'stroke-linecap': 'round' })); // 背脊棱线
    g.appendChild(P('M58 30.3 L152 30.6', null,
      { stroke: LIT, 'stroke-width': .7, fill: 'none', opacity: .17 }));                          // 中腰天光（筒的下弧面）
    g.appendChild(P('M58 31.6 L152 31.8', null,
      { stroke: SHAD, 'stroke-width': .5, fill: 'none', opacity: .3 }));                          // 中腰暗缝
    g.appendChild(L(34, 19.4, 34, 32.4, .45, SHAD, .32));                                       // 蒙皮缝
    g.appendChild(L(74, 17.1, 74, 32.9, .45, SHAD, .3));
    g.appendChild(L(106, 16.8, 106, 33.1, .45, SHAD, .32));
    g.appendChild(L(168, 19.8, 168, 30.4, .4, SHAD, .28));
    g.appendChild(L(178.4, 21.0, 178.4, 29.8, .45, SHAD, .4));                                  // 发动机舱隔框
    g.appendChild(P('M42 18.5 L50 18.1 L50 32.7 L42 32.0 Z', '#cfdee2', { opacity: .46 }));       // 机身白识别带
    g.appendChild(P('M42 18.5 L42 32.0', null, { stroke: SHAD, 'stroke-width': .4, opacity: .4 }));

    /* ———— 3. 长玻璃舱：舱段只占机身长 20%（真机三视：两名飞行员前后坐，温室就在翼根上方），
       顶缘冷光 / 罩内暗带 / 窗下暗槽 / 四道框 / 两枚头影 / 后倾风挡 —— 不是一块贴背的玻璃条 */
    g.appendChild(P('M117.8 17.1 L120.6 14.6 L136.0 14.2 L143.2 14.0 L151.4 14.4 L157.6 18.9 '
      + 'L151.4 18.3 L143.2 17.9 L136.0 17.7 L120.6 17.2 Z', GLASS, { opacity: .15 }));
    g.appendChild(P('M117.8 17.1 L120.6 14.6 L136.0 14.2 L143.2 14.0 L151.4 14.4 L157.6 18.9', null,
      { stroke: GLASS, 'stroke-width': .55, fill: 'none', opacity: .4 }));                      // 罩顶冷光
    g.appendChild(P('M120.6 14.6 L136.0 14.2 L143.2 14.0 L151.4 14.4 L153.0 15.6 L143.4 15.3 '
      + 'L136.0 15.4 L120.8 15.9 Z', SHAD, { opacity: .5 }));                                    // 罩内暗带
    g.appendChild(P('M120.6 16.2 L136.0 16.8 L143.2 17.1 L151.4 17.5 L157.6 18.0 L157.6 18.9 '
      + 'L151.4 18.3 L143.2 17.9 L136.0 17.7 L120.6 17.2 Z', SHAD, { opacity: .45 }));            // 窗下暗槽
    g.appendChild(P('M117.8 17.1 L120.4 14.7', null, { stroke: LIT, 'stroke-width': .45, opacity: .3 })); // 舱后整流
    g.appendChild(P('M110.4 17.2 Q114.2 16.2 117.8 17.1', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .26 }));                        // 舱后脊线抬升
    [[127, 15.0, 17.35], [135, 14.55, 17.7], [143, 14.4, 18.0], [150.6, 14.7, 18.3]]
      .forEach(function (f) { g.appendChild(L(f[0], f[1], f[0], f[2], .5, '#2a3a44', .46)); });   // 座舱框
    g.appendChild(E('ellipse', { cx: 145.2, cy: 17.75, rx: 1.65, ry: 1.4, fill: SHAD, opacity: .9 })); // 驾驶员头影
    g.appendChild(E('ellipse', { cx: 132.6, cy: 17.8, rx: 1.5, ry: 1.3, fill: SHAD, opacity: .72 })); // 副驾驶头影
    g.appendChild(L(157.2, 14.7, 157.5, 18.8, .55, '#2a3a44', .55));                             // 风挡框
    g.appendChild(P('M152.0 14.9 L156.8 18.4', null,
      { stroke: GLASS, 'stroke-width': .55, fill: 'none', opacity: .44 }));                     // 风挡一道冷光
    g.appendChild(P('M127.6 15.4 L127.2 17.2', null,
      { stroke: GLASS, 'stroke-width': .45, fill: 'none', opacity: .2 }));                      // 第 1 格反射
    g.appendChild(P('M144.2 14.7 L143.8 16.5', null,
      { stroke: GLASS, 'stroke-width': .45, fill: 'none', opacity: .18 }));

    /* ———— 4. 低置主翼：翼带**整条贴死在机腹上**——上缘就是机腹轮廓，两端厚度收成零，
       侧视里它是一条从尾锥下缘一路"胀"到翼根、再收进机头下缘的透镜。
       v6a 的等厚长板和 v6b 的"平顶＋两头薄片"都试过：只要上缘离开机腹，1× 下要么
       是一条悬空的板（读成"机身下面另一条船"），要么是一片翘在机头底下的刀片。
       真机侧视里翼是长在机腹上的，不是挂在下面的；翼根的受光只给贴死那一段的上表面
       （1.6 深一条**面**），不给一条贯穿全机的亮线 —— 亮线会读成"板子上的装饰条"。 */
    g.appendChild(P('M4 24.5 L14 27.6 L28 30.4 L44 32.4 L56 33.2 L152 33.2 '
      + 'L164 32.6 L174 31.8 L184 31.2 L188 31.0 L188 31.5 L184 32.6 L174 34.9 '
      + 'L164 37.1 L152 38.5 L56 38.5 L44 36.3 L28 33.1 L14 29.3 L4 24.9 Z', '#080f16'));
    g.appendChild(P('M14 27.6 L28 30.4 L44 32.4 L56 33.2 L152 33.2 L164 32.6 L174 31.8 L180 31.4 '
      + 'L180 33.0 L174 33.4 L164 34.2 L152 34.8 L56 34.8 L44 34.0 L28 32.0 L14 29.2 Z', LIT, { opacity: .3 })); // 翼上表面天光
    // 翼根与机腹的接缝：一条暗线，把"机身深度 16"和"翼带"分清楚（不画这条，二者会连成一艘船）
    g.appendChild(P('M8 25.6 L14 27.6 L28 30.4 L44 32.4 L56 33.2 L152 33.2 L164 32.6 L174 31.8 L184 31.2', null,
      { stroke: SHAD, 'stroke-width': .9, fill: 'none', opacity: .5 }));
    g.appendChild(P('M188 31.0 L188 31.5 L184 32.6 L174 34.9 L164 37.1 L152 38.5 L56 38.5 '
      + 'L44 36.3 L28 33.1 L14 29.3 L4 24.9', null,
      { stroke: SHAD, 'stroke-width': 1.0, fill: 'none', opacity: .58 }));                       // 翼缘阴影
    g.appendChild(P('M20 30.5 L44 34.1 L56 35.0 L152 35.0 L170 33.6 L184 32.4', null,
      { stroke: LIT, 'stroke-width': .5, fill: 'none', opacity: .3 }));                         // 主梁
    g.appendChild(L(164, 32.7, 164, 37.0, .5, SHAD, .4));                                        // 副翼缝
    g.appendChild(L(38, 31.7, 38, 35.5, .45, SHAD, .3));                                          // 襟翼缝
    [[20, 28.7, 31.9], [34, 31.4, 34.0], [48, 32.8, 37.2], [86, 33.3, 38.4], [120, 33.3, 38.4],
     [150, 33.3, 38.4], [170, 32.0, 35.4], [184, 31.3, 32.5]]
      .forEach(function (r) { g.appendChild(L(r[0], r[1], r[0], r[2], .38, LIT, .26)); });         // 翼肋

    /* ———— 5. 翼下发动机：**只画近侧那一台**（远侧的短舱正落在机身背后，正侧视看不见，
       两台并排会在机腹下连成一列、读成四发）。位置按真机对表：桨盘落在机长的 26%
       （x≈141，机头 186、机长 182）—— 桨在舱盖前缘一带，不是机身中段（v6 第一版放在 90，
       读成"发动机挂在机翼后段"）。短舱是"筒"不是"翼上的鼓包"：上缘只探到翼带的下缘一带
       （35.2，翼带 33.2..38.5），往下真垂到 45.4 —— 垂出 7 个单位才读得出一台发动机；
       脊线一道 LIT、下腹一道 SHAD、前端环形罩口 + 桨毂锥 + 桨盘 + 两叶（方盒子会读成挂块砖，
       这里与巡逻机 Z.506 同一套）。参数块留着，加机位只改这一个数。 */
    [114].forEach(function (x) {
      // 短舱：前端是罩（鼓面，最厚的一头）、身子一路收到翼底里 —— 前端收尖会读成副油箱
      g.appendChild(P('M' + (x + 21.2) + ' 35.2 Q' + (x + 25.2) + ' 40.4 ' + (x + 21.2) + ' 45.4 ' +
        'L' + (x + 8.0) + ' 45.4 Q' + (x + 2.0) + ' 44.6 ' + (x + 1.0) + ' 40.4 Q' + (x + 1.4) + ' 37.0 ' +
        (x + 4.6) + ' 36.0 L' + (x + 21.2) + ' 35.2 Z', '#101b23'));
      g.appendChild(P('M' + (x + 4.6) + ' 36.0 L' + (x + 21.2) + ' 35.2 L' + (x + 21.2) + ' 36.8 ' +
        'L' + (x + 4.6) + ' 37.6 Z', LIT, { opacity: .32 }));                                      // 短舱脊线受光
      g.appendChild(P('M' + (x + 8.0) + ' 45.4 L' + (x + 21.0) + ' 45.4 Q' + (x + 23.6) + ' 43.6 ' +
        (x + 23.0) + ' 41.8 Q' + (x + 14.0) + ' 44.0 ' + (x + 8.6) + ' 43.9 Z', SHAD, { opacity: .5 })); // 短舱下腹背光
      g.appendChild(P('M' + (x + 4.6) + ' 36.0 L' + (x + 21.2) + ' 35.2', null,
        { stroke: SHAD, 'stroke-width': .5, fill: 'none', opacity: .45 }));                        // 与翼底的交界
      g.appendChild(P('M' + (x + 23.2) + ' 35.6 Q' + (x + 25.0) + ' 40.3 ' + (x + 23.0) + ' 45.0', null,
        { stroke: MET, 'stroke-width': .55, fill: 'none', opacity: .45 }));                        // 罩口前缘
      g.appendChild(P('M' + (x + 23.0) + ' 36.4 Q' + (x + 24.6) + ' 40.3 ' + (x + 22.8) + ' 44.4', null,
        { stroke: WARM, 'stroke-width': .8, fill: 'none', opacity: .3 }));                         // 罩口金属唇（1× 下读出"这是发动机"的那道亮边）
      g.appendChild(L(x + 5.2, 44.0, x + 5.2, 36.4, .5, SHAD, .4));                                // 短舱后缘收口
      g.appendChild(E('ellipse', { cx: x + 23.2, cy: 40.3, rx: 1.5, ry: 4.6, fill: '#22323e' }));   // 环形整流罩口
      g.appendChild(E('ellipse', { cx: x + 23.1, cy: 40.3, rx: 1.05, ry: 3.7, fill: SHAD, opacity: .82 }));
      g.appendChild(E('ellipse', { cx: x + 23.1, cy: 40.3, rx: 1.05, ry: 3.7, fill: 'none', stroke: MET, 'stroke-width': .45, opacity: .48 }));
      g.appendChild(P('M' + (x + 22.6) + ' 38.2 L' + (x + 28.4) + ' 40.3 L' + (x + 22.6) + ' 42.4 Z', MET, { opacity: .68 })); // 桨毂锥
      g.appendChild(P('M' + (x + 23.2) + ' 38.8 L' + (x + 26.8) + ' 39.9', null,
        { stroke: LIT, 'stroke-width': .45, opacity: .4 }));
      g.appendChild(E('ellipse', { cx: x + 26.6, cy: 40.3, rx: 2.4, ry: 10.6, fill: WARM, opacity: .07 }));
      g.appendChild(P('M' + (x + 25.0) + ' 29.6 L' + (x + 28.8) + ' 51.2', null,
        { stroke: '#f0dfc4', 'stroke-width': 1.05, fill: 'none', opacity: .5 }));                // 桨叶
      g.appendChild(P('M' + (x + 28.2) + ' 30.1 L' + (x + 26.0) + ' 50.8', null,
        { stroke: '#f0dfc4', 'stroke-width': .7, fill: 'none', opacity: .24 }));                  // 另一叶
      g.appendChild(L(x + 7.0, 42.4, x + 18.0, 42.6, .5, MET, .32));                               // 排气总管
      g.appendChild(L(x + 3.0, 44.8, x + 14.0, 45.6, .7, SHAD, .45));                              // 短舱与翼面交接阴影
    });

    /* ———— 6. 机头第三台：整流罩鼓面（罩径 14.7，上下各探出机头一线）+ 端面环形格栅 + 缸头鼓包
       罩底压到 31.9（机头前脸的下缘 31.2 收在罩里）—— 罩底悬在机腹之上会读成"一颗蛋趴在下巴上" */
    g.appendChild(P('M178.6 22.4 Q180.4 17.9 186.4 17.2 Q194.8 17.4 196.8 21.4 L196.8 28.4 '
      + 'Q194.6 31.6 186.6 31.9 Q180.6 31.4 178.6 28.8 Z', DET));
    g.appendChild(P('M180.4 19.6 Q184.4 17.1 190.6 17.0 Q193.8 17.3 195.4 18.4', null,
      { stroke: LIT, 'stroke-width': .6, fill: 'none', opacity: .34 }));                        // 罩背受光弧
    g.appendChild(P('M178.6 22.4 L178.6 28.8', null, { stroke: SHAD, 'stroke-width': .7, opacity: .4 })); // 罩后缘台阶
    g.appendChild(L(180.6, 18.6, 180.6, 31.2, .5, SHAD, .3));                                    // 整流罩鱼鳞片缝
    g.appendChild(P('M185.4 17.3 Q186.8 24.3 185.4 31.7', null,
      { stroke: SHAD, 'stroke-width': .6, fill: 'none', opacity: .3 }));                        // 蒙皮排缝
    g.appendChild(P('M196.4 18.8 Q198.0 24.3 196.2 30.4', null,
      { stroke: SHAD, 'stroke-width': .9, fill: 'none', opacity: .5 }));                        // 端面环形格栅
    g.appendChild(E('ellipse', { cx: 195.9, cy: 24.3, rx: 2.4, ry: 7.6, fill: '#22323e' }));      // 罩口
    g.appendChild(E('ellipse', { cx: 195.6, cy: 24.3, rx: 1.8, ry: 6.2, fill: SHAD, opacity: .85 }));
    g.appendChild(E('ellipse', { cx: 195.6, cy: 24.3, rx: 1.8, ry: 6.2, fill: 'none', stroke: MET, 'stroke-width': .4, opacity: .42 }));
    [[182.4, 17.9], [186.2, 17.5], [190.0, 17.4]].forEach(function (b) {                          // 缸头顶部鼓包（顶出轮廓一线）
      g.appendChild(P('M' + (b[0] - 1.5) + ' ' + (b[1] + 1.3) + ' Q' + b[0] + ' ' + (b[1] - .8) + ' ' + (b[0] + 1.5) + ' ' + (b[1] + 1.1) + ' Z',
        DET));
      g.appendChild(P('M' + (b[0] - 1.0) + ' ' + (b[1] + 1.2) + ' Q' + b[0] + ' ' + (b[1] - .2) + ' ' + (b[0] + 1.0) + ' ' + (b[1] + 1.0), null,
        { stroke: SHAD, 'stroke-width': .4, fill: 'none', opacity: .3 }));
    });
    g.appendChild(P('M196.0 20.6 L204.2 24.3 L196.0 28.2 Z', '#16232e'));                          // 桨毂整流锥
    g.appendChild(P('M196.4 21.1 L202.0 23.8', null, { stroke: LIT, 'stroke-width': .5, opacity: .45 }));
    g.appendChild(P('M196.2 27.6 L202.4 25.0', null, { stroke: WARM, 'stroke-width': .45, opacity: .16 }));
    g.appendChild(E('ellipse', { cx: 200.2, cy: 24.3, rx: 2.6, ry: 11.4, fill: WARM, opacity: .05 })); // 桨盘
    g.appendChild(E('ellipse', { cx: 200.2, cy: 24.3, rx: 1.6, ry: 10.4, fill: WARM, opacity: .06 }));
    g.appendChild(P('M198.8 13.0 Q199.4 19 200.2 35.6', null,
      { stroke: '#eedcbf', 'stroke-width': .95, fill: 'none', opacity: .24 }));                  // 桨叶
    g.appendChild(P('M201.6 13.4 Q201.0 19 200.0 35.2', null,
      { stroke: '#eedcbf', 'stroke-width': .7, fill: 'none', opacity: .13 }));                   // 另一叶
    g.appendChild(L(190.2, 31.6, 186.4, 32.3, .85, MET, .42));                                   // 排气管（前）
    g.appendChild(L(185.0, 31.9, 181.4, 32.6, .65, MET, .3));                                    // 排气管（后）
    g.appendChild(E('circle', { cx: 200.0, cy: 24.3, r: .7, fill: WARM, opacity: .4 }));

    /* ———— 7. 腹下吊舱（贴着翼底、没有支柱、尾部带机枪；浮筒是巡逻机的记号，不许混）
       落在翼带中段、近侧短舱**之后**（x 70..106）：短舱前移到桨盘 26% 之后，吊舱只能往后让，
       两者之间留 9 个单位天空 —— 贴着短舱会连成一列、读成"第四台发动机"。
       吊舱比翼带亮一档（#16242e vs #080f16）：同色会被翼底吞掉，1× 下看不出"肚子" */
    g.appendChild(P('M70.0 38.4 Q69.8 43.4 75.2 45.6 L99.0 45.9 Q105.2 44.8 105.8 39.0 '
      + 'L105.8 38.4 Z', '#16242e'));
    g.appendChild(P('M67.6 37.9 L107.6 37.8', null, { stroke: SHAD, 'stroke-width': 1.3, fill: 'none', opacity: .3 })); // 吊舱投在翼底的影
    g.appendChild(P('M70.0 38.4 L105.8 38.4', null, { stroke: SHAD, 'stroke-width': 1.1, opacity: .6 })); // 与翼底的接缝
    g.appendChild(P('M75.2 45.6 L99.0 45.9', null, { stroke: LIT, 'stroke-width': .6, fill: 'none', opacity: .45 })); // 吊舱底棱
    g.appendChild(P('M75.6 42.6 L101.6 42.7', null, { stroke: MET, 'stroke-width': .4, fill: 'none', opacity: .3 })); // 弹舱铰链
    g.appendChild(L(79.6, 45.7, 79.6, 42.7, .45, SHAD, .55));                                     // 弹舱门缝
    g.appendChild(L(89.6, 45.8, 89.6, 42.7, .45, SHAD, .55));
    g.appendChild(L(99.6, 45.9, 99.6, 42.7, .45, SHAD, .5));
    g.appendChild(E('circle', { cx: 74.2, cy: 43.0, r: 1.4, fill: '#04090d' }));                   // 后座枪口
    g.appendChild(L(74.0, 42.4, 66.8, 40.2, .5, MET, .55));                                        // 机枪管
    g.appendChild(E('circle', { cx: 66.8, cy: 40.2, r: .45, fill: MET, opacity: .4 }));
    g.appendChild(E('circle', { cx: 102.0, cy: 42.4, r: 1.25, fill: GLASS, opacity: .16 }));        // 吊舱窗

    /* ———— 8. 电台桅杆 + 背部舱盖 + 蒙皮细节 */
    g.appendChild(L(66, 17.5, 66, 31.4, .4, SHAD, .26));
    g.appendChild(P('M82 17.6 Q86 17.4 91 17.7 L91 19.9 Q86 20.1 82 20.0 Z', DET, { opacity: .5 })); // 背部舱盖
    g.appendChild(P('M82 17.7 L91 17.7', null, { stroke: LIT, 'stroke-width': .4, fill: 'none', opacity: .3 }));
    g.appendChild(L(109, 17.0, 107.2, 12.4, .8, DET, .85));
    g.appendChild(E('circle', { cx: 107.0, cy: 12.1, r: .55, fill: WARM, opacity: .18 }));
    g.appendChild(P('M152 33.15 L152 31.0', null, { stroke: SHAD, 'stroke-width': .4, opacity: .4 }));
    g.appendChild(L(196.2, 31.4, 199.6, 31.4, .45, MET, .26));                                    // 机头空速管

    /* ———— 9. 受光：机背折线暖光（跟着包络起伏）+ 机头亮边 + 翼根下缘一点反照 */
    g.appendChild(P('M14 21.8 L44 18.4 L62 17.4 L80 16.9 L96 16.7 L112 16.9 L130 17.4 L150 18.3', null,
      { stroke: WARM, 'stroke-width': .95, fill: 'none', opacity: .34, 'stroke-linecap': 'round' }));
    g.appendChild(P('M179.4 20.8 Q182 17.9 188 17.5 Q192 17.7 194.6 18.6', null,
      { stroke: WARM, 'stroke-width': .75, fill: 'none', opacity: .26, 'stroke-linecap': 'round' }));
    g.appendChild(P('M56 38.4 L44 36.2 L28 33.0', null,
      { stroke: WARM, 'stroke-width': .55, fill: 'none', opacity: .14 }));                        // 翼根下缘（水面反照）
    return g;
  }


  window.TARANTO.art.def('hw.cpu.plane.bomber', planeBomber);
})();
