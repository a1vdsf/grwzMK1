/*
文件：js/repos/render-repos-error.js
状态：已实现。
单一职责：把项目视图 DOM 切到“失败可重试”状态；不发请求、不自己直接调用 poller。

计划导出（默认）：export default function renderReposError(listElement, statusElement, error, onRetry)
输入：列表、状态区、捕获到的 Error/值、用户点击重试时的无参回调。
行为：
  - 清空 listElement 与 statusElement；statusElement.dataset.state = 'error'。
  - 用 textContent 写入可读错误摘要：基础「项目列表加载失败」；如 error 有简短 message 可附「：」+ message，
    不写堆栈、不写 HTML、不外泄响应头。过长消息截断到 120 字符并压缩空白。
  - 用 createElement('button') 创建 button.retry-button，type='button'，文字「重试」，附加 click 监听：
    click 时调用 onRetry() 一次；不直接 fetch，不在本模块禁/恢复按钮（由 mount 重渲染新状态）。
  - 重试按钮与错误文本作为 statusElement 的子节点（span.projects-status__text + button），保持 aria-live 可读。
  - 清空旧节点会自然移除旧监听；不保留对旧按钮引用。

依赖：js/config.js。
验收：失败后列表为空、错误可见、键盘可 Tab 到重试并 Enter/空格触发一次回调；无 XSS、无未处理拒绝。
*/

import config from '../config.js';

const MAX_MESSAGE_LENGTH = 120;

function describeError(error) {
  const prefix = config.uiText.projectsErrorPrefix;
  const raw = error && typeof error.message === 'string' ? error.message : '';
  const message = raw.replace(/\s+/g, ' ').trim();
  if (message.length === 0) return prefix;
  const short = message.length > MAX_MESSAGE_LENGTH ? `${message.slice(0, MAX_MESSAGE_LENGTH)}…` : message;
  return `${prefix}：${short}`;
}

export default function renderReposError(listElement, statusElement, error, onRetry) {
  listElement.replaceChildren();
  statusElement.replaceChildren();
  statusElement.textContent = '';
  statusElement.dataset.state = 'error';

  const text = document.createElement('span');
  text.className = 'projects-status__text';
  text.textContent = describeError(error);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'retry-button';
  button.textContent = config.uiText.retry;
  button.addEventListener('click', () => {
    if (typeof onRetry === 'function') onRetry();
  });

  statusElement.appendChild(text);
  statusElement.appendChild(button);
}
