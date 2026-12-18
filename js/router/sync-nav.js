/*
文件：js/router/sync-nav.js
状态：已实现。
单一职责：依据当前路由标记导航激活态；不负责取数、替换视图或写历史。
        同时把 document.body.dataset.page 同步为当前 routeId，使 navbar.css 中
        body[data-page] 的兜底选择器与 JS 激活态始终一致（避免切页后旧项仍高亮）。

计划导出（默认）：export default function syncNav(routeId)
输入：'zy' | 'xm' | 'kfzrz'（或 null 表示无匹配，此时清除所有激活）。
行为：
  - 遍历 document 中 a.nav-link[data-nav]（仅导航项，不含站名品牌链接）。
  - 与 routeId 相同的项：classList.add('is-active')，setAttribute('aria-current', 'page')；
    其它项：移除 .is-active 并删除 aria-current（不要留 aria-current="false" 的脏值）。
  - document.body.dataset.page = routeId；routeId 为 null 时删除该属性。
  - 可同步在 nav 或 body 上写 data-active-nav 辅助样式，但不是必须；不得改写链接 href 或文字。
  - 幂等，无匹配也不会抛错；只做 DOM 属性/类切换。

无 JS 兜底：CSS 同时支持 body[data-page="zy|xm|kfzrz"] 对应链接的激活外观；有 JS 后以 aria-current/.is-active 为准，两者视觉一致。
*/

export default function syncNav(routeId) {
  const links = document.querySelectorAll('a.nav-link[data-nav]');
  for (const link of links) {
    const isActive = routeId != null && link.getAttribute('data-nav') === routeId;
    if (isActive) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('is-active');
      link.removeAttribute('aria-current');
    }
  }

  const body = document.body;
  if (body) {
    if (routeId != null) {
      body.dataset.page = routeId;
    } else {
      delete body.dataset.page;
    }
  }
}
