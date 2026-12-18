/*
文件：js/router/replace-view.js
状态：已实现。
单一职责：只把 loadDocument 的结果落地到当前文档的视图区/标题；不请求、不写历史、不挂载视图行为。

导出（默认）：export default function replaceView(loaded, route)
输入：loaded = { title, main, viewId }；route 为路由对象。
行为：
  1. 取当前文档 main#view-root（config.dom.viewRootId）；找不到抛错，保持原内容不动。
  2. 清空旧子节点并把 loaded.main 的内容移入/导入当前文档（若 main 来自 DOMParser 文档，用 importNode 或 adoptNode）；
     更新当前 main 的 data-view 为 route.id（同时确保旧视图监听器不会作用到新 DOM，由 mountView 负责生命周期）。
  3. document.title = loaded.title || route.title；仅在变化时赋值。
  4. 成功替换后把页面滚动回顶部（window.scrollTo(0, 0)，尊重 reduced-motion 可立即而非平滑）；
      不移动键盘焦点到隐藏区域。可选在视图标题加 tabindex=-1 聚焦，此处不强制，但不得导致页面跳动。
  5. 不更新导航激活态（syncNav 专属），不 pushState，不调用 mountView，不碰壁纸 iframe 与 .site-shell 外 DOM。

验收：旧视图 DOM 完全移除；新视图节点属于当前 document；标题和 data-view 正确；壁纸 iframe 节点引用不变。
*/

import config from '../config.js';

export default function replaceView(loaded, route) {
  const root = document.getElementById(config.dom.viewRootId);
  if (!root) {
    throw new Error('replaceView: 当前文档缺少 #view-root，保持原内容不变');
  }
  if (!loaded || !loaded.main) {
    throw new TypeError('replaceView: 缺少已加载的视图');
  }

  const incoming =
    loaded.main.ownerDocument === document ? loaded.main : document.importNode(loaded.main, true);
  const children = Array.from(incoming.childNodes);

  while (root.firstChild) {
    root.removeChild(root.firstChild);
  }
  for (const child of children) {
    root.appendChild(child);
  }

  const viewId = route?.id ?? loaded.viewId;
  if (viewId) {
    root.setAttribute('data-view', viewId);
  }

  const title = loaded.title || route?.title;
  if (title && document.title !== title) {
    document.title = title;
  }

  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo(0, 0);
  }
}
