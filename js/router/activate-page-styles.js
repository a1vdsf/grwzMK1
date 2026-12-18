/*
文件：js/router/activate-page-styles.js
状态：已实现（DOM 桩测试通过；真实浏览器验收待做）。
单一职责：按 routeId 管理三份页面专用样式（zy.css / xm.css / kfzrz.css）的复用、懒加载、启用与禁用；
          不取数、不替换视图、不写历史、不改导航激活态与 body data-page。

导出（默认）：export default function activatePageStyles(routeId, { isCurrent } = {}) → Promise<boolean>
  isCurrent：调用方提供的“本次意图是否仍是最新”判定函数（缺省视为始终最新）。
  行为：
    1. 复用：在 document 中按解析后的绝对地址查找已存在的 <link rel="stylesheet">（初始 HTML 里的本页 CSS）；
       命中则复用并补打 data-page-style 标记，不重复插入。未命中才新建。
    2. 新建的链接 href 用相对文件名（如 'xm.css'），按文档基准解析，子路径部署（GitHub Pages 的 /repo/）可用。
    3. 目标样式先 disabled=false 让其开始加载，然后等待 load / error，超时 STYLE_LOAD_TIMEOUT_MS。
    4. 若 isCurrent() 已为 false：只返回 false，不切换任何“启用/禁用”状态（被更新的导航接管）。
    5. 加载成功：目标保持启用，禁用其它两份页面专用样式（只改 disabled，不删除节点，便于回切复用）。返回 true。
    6. 加载失败（error）：移除这次失败的链接（下一次激活会重新插入，即恢复路径），保留旧页样式不禁用，
       记录告警，返回 true（降级：导航继续，不阻断）。
    7. 超时：保留链接（它可能稍后加载完成），保留旧页样式，记录告警，返回 true（降级）。
  从不 reject；所有异常都在本模块内被吞掉并记录到控制台。

同一时间只有最后一次意图的切换会生效；被取代的调用不会切换启用状态，也不会删除链接。
*/

const PAGE_STYLE_FILES = Object.freeze({
  zy: 'zy.css',
  xm: 'xm.css',
  kfzrz: 'kfzrz.css',
});

const MARK_ATTR = 'data-page-style';
const STYLE_LOAD_TIMEOUT_MS = 8000;

// link → { state: 'pending' | 'loaded' | 'error', waiters:Set<fn> }
const records = new WeakMap();

function styleUrl(file) {
  return new URL(file, document.baseURI).href;
}

function getRecord(link) {
  let record = records.get(link);
  if (record) return record;

  // 已加载过的链接（sheet 非空）直接视为 loaded；其余挂事件等待结果。
  record = { state: link.sheet ? 'loaded' : 'pending', waiters: new Set() };
  records.set(link, record);

  if (record.state === 'pending') {
    const settle = (state) => {
      record.state = state;
      const waiters = Array.from(record.waiters);
      record.waiters.clear();
      for (const waiter of waiters) waiter(state);
    };
    link.addEventListener('load', () => settle('loaded'), { once: true });
    link.addEventListener('error', () => settle('error'), { once: true });
  }
  return record;
}

function findStyleLink(routeId, file) {
  const expected = styleUrl(file);
  const links = document.querySelectorAll('link[rel~="stylesheet"]');
  for (const link of links) {
    const href = link.getAttribute('href');
    if (!href) continue;
    if (new URL(href, document.baseURI).href !== expected) continue;
    if (!link.hasAttribute(MARK_ATTR)) link.setAttribute(MARK_ATTR, routeId);
    getRecord(link);
    return link;
  }
  return null;
}

function createStyleLink(routeId, file) {
  const link = document.createElement('link');
  link.setAttribute('rel', 'stylesheet');
  link.setAttribute('href', file);
  link.setAttribute(MARK_ATTR, routeId);
  // 先挂事件记录再插入，避免错过 load / error。
  getRecord(link);
  (document.head || document.documentElement).appendChild(link);
  return link;
}

function waitForLink(link) {
  const record = getRecord(link);
  if (record.state !== 'pending') return Promise.resolve(record.state);

  return new Promise((resolve) => {
    let timer = null;
    const done = (state) => {
      if (timer !== null) clearTimeout(timer);
      resolve(state);
    };
    record.waiters.add(done);
    timer = setTimeout(() => {
      record.waiters.delete(done);
      resolve('timeout');
    }, STYLE_LOAD_TIMEOUT_MS);
  });
}

function setOthersDisabled(routeId) {
  for (const [id, file] of Object.entries(PAGE_STYLE_FILES)) {
    if (id === routeId) continue;
    const link = findStyleLink(id, file);
    if (link) link.disabled = true;
  }
}

export default async function activatePageStyles(routeId, { isCurrent } = {}) {
  const current = typeof isCurrent === 'function' ? isCurrent : () => true;
  try {
    const file = Object.prototype.hasOwnProperty.call(PAGE_STYLE_FILES, routeId)
      ? PAGE_STYLE_FILES[routeId]
      : null;

    if (!file) {
      // 未知路由：没有本页专用样式可加载，只禁用所有页专用样式。
      if (!current()) return false;
      setOthersDisabled(null);
      return true;
    }

    let link = findStyleLink(routeId, file);
    if (link && getRecord(link).state === 'error') {
      link.remove();
      link = null;
    }
    if (!link) {
      link = createStyleLink(routeId, file);
    }
    link.disabled = false;

    const state = await waitForLink(link);

    if (!current()) {
      return false;
    }

    if (state === 'error') {
      console.warn(`activatePageStyles: ${file} 加载失败，保留旧页样式并移除失败链接`);
      if (link.parentNode) link.parentNode.removeChild(link);
      return true;
    }

    if (state === 'timeout') {
      console.warn(`activatePageStyles: ${file} 加载超时，保留旧页样式，稍后仍可能生效`);
      return true;
    }

    setOthersDisabled(routeId);
    return true;
  } catch (error) {
    console.error('activatePageStyles: 页面样式激活异常，已降级', error);
    return current();
  }
}
