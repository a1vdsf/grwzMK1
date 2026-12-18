/*
文件：js/router/handle-popstate.js
状态：已实现。
单一职责：浏览器前进/后退事件适配器；不改写历史、不解析业务数据。

导出（默认）：export default function handlePopstate()
输入：无（读取当前 location）；无返回值。
依赖：navigate。
行为：
  - 由 startRouter 绑定到 window 'popstate'；触发时读取当前 location.pathname/search/hash。
  - 调用 navigate(location.pathname + location.search + location.hash, { historyMode: 'none' })，
    让加载/替换/导航激活/挂载全部复用同一路径；不得 pushState/replaceState 以免破坏前进后退栈。
  - 处理拒绝：目标加载失败时保持当前显示，错误只记录到控制台；不无限重定向、不刷新整页。
  - 事件参数不使用 event.state 存业务数据；状态以真实 URL 为准。

验收：任意站内跳转多次后前进/后退逐条正确恢复视图、标题、激活态，历史栈长度不变且壁纸不重启。
*/

import navigate from './navigate.js';

export default function handlePopstate() {
  const path = location.pathname + location.search + location.hash;
  navigate(path, { historyMode: 'none' }).catch((error) => {
    console.error('handlePopstate: 历史回退加载失败，保留当前显示', error);
  });
}
