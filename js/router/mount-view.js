/*
文件：js/router/mount-view.js
状态：已实现。
单一职责：路由切换后的视图挂载分发器，只决定当前视图需要启动什么行为。

计划导出（默认）：export default function mountView(routeId)
输入：resolveRoute 返回的 route.id（'zy' | 'xm' | 'kfzrz'）。
行为：
  - 'xm'：调用 js/repos/mount-projects-view.js 的默认导出，挂载/刷新项目列表（它自行处理缓存、加载态、错误与重试）。
  - 'zy'：无运行时行为，主页句子以后是静态内容或由内容填写者放 HTML；不动态拉取。
  - 'kfzrz'：无运行时行为，日志已由工具静态生成进 HTML。
  - 未知 id：不抛错也不挂载任何东西。
  - 不修改 DOM 本身、不取数、不写历史；只做分发。

生命周期注意：
  初始直接打开 xm 时由 startRouter 调用一次；之后每次 navigate 替换成 xm 都调用，由 mountProjectsView 自行保证并发/重入安全。
*/

import mountProjectsView from '../repos/mount-projects-view.js';

export default function mountView(routeId) {
  if (routeId === 'xm') {
    return mountProjectsView();
  }
  return undefined;
}
