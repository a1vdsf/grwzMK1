/*
文件：js/router/handle-link-click.js
状态：已实现。
单一职责：document 级 click 事件的站内链接拦截与放行判定；只负责调用 navigate。

导出（默认）：export default function handleLinkClick(event)
输入：DOM click 事件；无返回值。
依赖：navigate。
判定顺序：
  1. event.defaultPrevented、非左键（button 非 0）、带 meta/ctrl/shift/alt 修饰键 → 放行（新标签/新窗口/复制等交浏览器）。
  2. event.target 向上 closest('a[data-route-link]') 找不到 → 放行；带 download 属性、或 target 为非 _self 的值 → 放行。
  3. 仅同源 http/https 链接由本函数接管；javascript:/mailto:/跨域都放行，不 preventDefault。
  4. 命中站内路由链接：event.preventDefault()；调用 navigate(绝对 URL)。
     navigate 的拒绝只记录到控制台，不放任未处理 Promise；失败时地址栏未变，浏览器保持当前页。
  5. 不直接改 DOM/历史；不拦普通外链（项目卡片 GitHub 链接）与非 data-route-link 链接。

验收：普通左键切换无整页刷新；中键/ctrl/外链/new-tab 仍按浏览器默认行为。
*/

import navigate from './navigate.js';

export default function handleLinkClick(event) {
  if (!event || event.defaultPrevented) return;
  if (event.button) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const source = event.target;
  const anchor =
    source && typeof source.closest === 'function' ? source.closest('a[data-route-link]') : null;
  if (!anchor) return;

  if (anchor.hasAttribute('download')) return;
  const targetAttr = anchor.getAttribute('target');
  if (targetAttr && targetAttr !== '_self') return;

  const href = anchor.getAttribute('href');
  if (!href) return;

  let url;
  try {
    url = new URL(href, location.href);
  } catch {
    return;
  }
  if (url.origin !== location.origin || (url.protocol !== 'http:' && url.protocol !== 'https:')) {
    return;
  }

  event.preventDefault();
  navigate(url.href).catch((error) => {
    console.error('handleLinkClick: 站内导航失败，保留当前页面', error);
  });
}
