/*
文件：js/router/start-router.js
状态：已实现。
单一职责：路由系统的一次性启动与事件接线；不做数据取数、不操作壁纸门控。

导出（默认）：export default function startRouter()
输入：无；无返回值。模块级 started 保证同一页面只执行一次，重复调用直接返回。
依赖：config、resolve-route、sync-nav、mount-view、handle-link-click、handle-popstate、activate-page-styles。
行为（只执行一次）：
  1. 读取 location.pathname，用 resolveRoute 得到当前 route；未知路径回退到 config.defaultRouteId 的导航与挂载，
     不改地址栏。
  2. 当前静态 HTML 已是首屏内容，不调用 navigate 重新 fetch，不替换首屏；只调用 syncNav(route.id)
     设置激活态/aria-current 与 body data-page，再调用 mountView(route.id) 启动首屏视图行为（xm 会挂载项目列表）。
     mountView 若返回 Promise，其拒绝只记录到控制台。
  2a. 首屏页面专用样式：初始 HTML 已有本页 <link>，activatePageStyles(route.id) 复用它（不重复插入），
     并禁用其它页专用样式。首屏不等待样式（已由静态 HTML 加载），调用结果从不 reject，这里仍挂 catch 兜底。
  3. 绑定 document click → handleLinkClick（冒泡阶段）；绑定 window popstate → handlePopstate。
  4. 不绑定 hashchange 做路由（hash 不参与三页解析）；不拦截表单/滚动恢复。
  5. 无清理函数；正常页面生命周期内监听一直存在。

验收：直接打开三页各启动合适行为；任一页初始激活态与 body data-page 正确；事件只绑定一次；
      与 main.js 的调用顺序无关安全。
*/

import config from '../config.js';
import resolveRoute from './resolve-route.js';
import syncNav from './sync-nav.js';
import mountView from './mount-view.js';
import handleLinkClick from './handle-link-click.js';
import handlePopstate from './handle-popstate.js';
import activatePageStyles from './activate-page-styles.js';

let started = false;

export default function startRouter() {
  if (started) return;
  started = true;

  const route = resolveRoute(location.pathname) ?? config.routes[config.defaultRouteId];
  syncNav(route.id);

  activatePageStyles(route.id).catch((error) => {
    console.error('startRouter: 首屏页面样式激活失败', error);
  });

  try {
    const mounted = mountView(route.id);
    if (mounted && typeof mounted.catch === 'function') {
      mounted.catch((error) => {
        console.error('startRouter: 首屏视图挂载失败', error);
      });
    }
  } catch (error) {
    console.error('startRouter: 首屏视图挂载失败', error);
  }

  document.addEventListener('click', handleLinkClick);
  window.addEventListener('popstate', handlePopstate);
}
