/*
文件：js/router/navigate.js
状态：已实现。
单一职责：一次站内路由导航的完整编排：解析 → 拉取 → 落视图 → 同步导航 → 写历史/或响应 popstate → 挂载；
          其中“目标页专用样式就绪”插在拉取之后、落视图之前；不加载壁纸、不直接发 GitHub 请求。

导出（默认）：export default async function navigate(hrefOrPath, { historyMode = 'push' } = {})
historyMode：'push' | 'replace' | 'none'（popstate 用 'none'；初始不需要调用）。
输入：相对或绝对 URL 字符串；解析基准为 location.href。
输出：Promise<boolean>。true = 已落地新视图；false = 被更新的导航意图取代，未修改任何 DOM 或历史。
依赖：resolve-route、load-document、replace-view、sync-nav、mount-view。
行为与并发：
  1. 解析新 URL = new URL(hrefOrPath, location.href)；只接受同源，外站抛错。
      resolveRoute(newUrl.pathname)；未知路由抛 Error。
  2. 模块私有自增序号作为最新意图令牌；本次请求完成后若序号已不是最新则丢弃结果，返回 false，不修改 DOM、导航或历史。
  3. await loadDocument(route)。失败：若为最新请求则抛出错误给调用方；否则返回 false。
      失败时保留旧视图、旧标题、旧导航、旧地址与旧滚动，不写坏历史、不清空页。
  4. 成功且仍为最新：await activatePageStyles(route.id, { isCurrent })，样式就绪（或降级）后再次确认仍为最新，
      然后 replaceView(loaded, route) → syncNav(route.id) → 按 historyMode 写历史 → mountView(route.id)。
      样式激活只在 isCurrent() 为真时切换启用状态；被取代的导航不会改动样式。
      若失败（加载或落视图出错）且仍为最新：fire-and-forget 地把页面专用样式恢复为 document.body.dataset.page
      （即当前真正显示的页面），保证“视图未换、样式也未换”。
      写历史：target.href 与当前 location.href 相同时使用 replaceState（不产生重复历史栈）；
      否则 'push' 用 pushState，'replace' 用 replaceState，'none' 不写历史。
  5. 不修改壁纸 iframe/.site-shell 外部节点；不调用 location.assign/reload。

验收：依次点 项目→日志→主页，地址栏/标题/激活态/视图/返回键全部正确；壁纸 iframe 节点从未重载；
      快速连点旧响应不覆盖新页面；静态文件缺失时停留在原页。
*/

import resolveRoute from './resolve-route.js';
import loadDocument from './load-document.js';
import replaceView from './replace-view.js';
import syncNav from './sync-nav.js';
import mountView from './mount-view.js';
import activatePageStyles from './activate-page-styles.js';

let latestIntent = 0;

function restoreCommittedStyles(isLatest) {
  const committed = document.body?.dataset?.page;
  if (!committed) return;
  activatePageStyles(committed, { isCurrent: isLatest }).catch(() => {});
}

export default async function navigate(hrefOrPath, { historyMode = 'push' } = {}) {
  if (historyMode !== 'push' && historyMode !== 'replace' && historyMode !== 'none') {
    throw new TypeError(`navigate: 未知 historyMode ${historyMode}`);
  }

  const target = new URL(hrefOrPath, location.href);
  if (target.origin !== location.origin) {
    throw new Error(`navigate: 拒绝非同源目标 ${target.href}`);
  }

  const route = resolveRoute(target.pathname);
  if (!route) {
    throw new Error(`navigate: 未知路由 ${target.pathname}`);
  }

  const intent = ++latestIntent;
  const isLatest = () => intent === latestIntent;
  let loaded;
  try {
    loaded = await loadDocument(route);
  } catch (error) {
    if (isLatest()) {
      restoreCommittedStyles(isLatest);
      throw error;
    }
    return false;
  }

  if (!isLatest()) {
    return false;
  }

  const stylesReady = await activatePageStyles(route.id, { isCurrent: isLatest });
  if (!stylesReady || !isLatest()) {
    return false;
  }

  try {
    replaceView(loaded, route);
  } catch (error) {
    restoreCommittedStyles(isLatest);
    throw error;
  }
  syncNav(route.id);

  if (historyMode !== 'none') {
    const url = target.pathname + target.search + target.hash;
    if (historyMode === 'replace' || target.href === location.href) {
      history.replaceState(null, '', url);
    } else {
      history.pushState(null, '', url);
    }
  }

  mountView(route.id);
  return true;
}
