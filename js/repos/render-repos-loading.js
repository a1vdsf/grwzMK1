/*
文件：js/repos/render-repos-loading.js
状态：已实现。
单一职责：把项目视图 DOM 切到“加载中”状态；不请求数据、不处理结果。

计划导出（默认）：export default function renderReposLoading(listElement, statusElement)
行为：
  - 清空 listElement 的子节点（不残留上次卡片）。
  - 清空 statusElement 后设 textContent 为「正在获取项目…」，dataset.state = 'loading'。
  - 不插入假骨架卡片/转圈外部图片，不修改 aria-live 属性（HTML 已有），不触碰路由与壁纸。
  - 幂等，可重复调用。

依赖：js/config.js。
验收：调用后只有加载文案与空列表；屏幕阅读器 live 区可播报。
*/

import config from '../config.js';

export default function renderReposLoading(listElement, statusElement) {
  listElement.replaceChildren();
  statusElement.replaceChildren();
  statusElement.textContent = config.uiText.projectsLoading;
  statusElement.dataset.state = 'loading';
}
