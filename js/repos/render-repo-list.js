/*
文件：js/repos/render-repo-list.js
状态：已实现。
单一职责：把已取到的仓库数组渲染进项目列表区及空态；不取数、不处理加载/错误、不绑定重试。

计划导出（默认）：export default function renderRepoList(listElement, statusElement, repos)
输入：当前页面的 ul#projects-list、p#projects-status，以及规范化且排好序的数组。
行为：
  - 清空 listElement 现有子节点与 statusElement 的文本/子节点，清理状态 dataset.state。
  - repos.length === 0：statusElement.dataset.state = 'empty'，textContent 设为「暂无公开仓库」；列表保持空。
  - 非空：删除 statusElement 的 data-state 属性，textContent 置空且不留隐藏占位高度；
    按给定顺序对每项调用 renderRepoCard，经 DocumentFragment 一次性 append 到 listElement。
  - 不修改 repos 顺序，不发网络，不注册点击事件；非数组输入按空数组处理。
  - 不访问 wallpaper、导航、路由或全局其它 DOM。

依赖：js/config.js、js/repos/render-repo-card.js。
验收：列表恰好 N 张卡片并替换旧内容；空数组只出现正确空态；不残留“加载中”/错误按钮。
*/

import config from '../config.js';
import renderRepoCard from './render-repo-card.js';

export default function renderRepoList(listElement, statusElement, repos) {
  listElement.replaceChildren();
  statusElement.replaceChildren();
  statusElement.textContent = '';
  delete statusElement.dataset.state;

  const items = Array.isArray(repos) ? repos : [];

  if (items.length === 0) {
    statusElement.dataset.state = 'empty';
    statusElement.textContent = config.uiText.projectsEmpty;
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const repo of items) {
    fragment.appendChild(renderRepoCard(repo));
  }
  listElement.appendChild(fragment);
}
