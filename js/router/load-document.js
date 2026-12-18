/*
文件：js/router/load-document.js
状态：已实现。
单一职责：同源拉取一个目标 HTML 并抽取外壳中需要替换的内容；不改当前文档、不写历史。

计划导出（默认）：export default async function loadDocument(route)
输入：resolveRoute 返回的 route 对象（含 href、viewFile 或同值），或等价 href 字符串。
输出：Promise<{ title: string, main: HTMLElement, viewId: string }>
实现要点：
  - 以相对/同源 URL 构造 new URL(target, document.baseURI)；只允许 location.origin 同源，否则抛错。
  - fetch(url, { cache: 'no-cache' }) 或默认缓存策略；非 2xx 抛含状态码的 Error；网络错误原样向上抛。
  - response.text() 后交给 DOMParser 的 'text/html'；不把整页 HTML 直接 innerHTML 进当前文档（避免重复执行脚本）。
  - 在解析文档中取 main#view-root；缺失或 data-view 非预期时抛格式错误；返回 title 文本（缺失回退 route.title）。
  - 只读取、不正式插入任何节点；返回的 main 可以是导入节点或需要在 replaceView 中导入的节点，文档中明确约定。
  - 不触发路由初始化、不调用 mountView、不修改导航；不发第二个请求。

验收：拉三份目标页都能拿到 main 与标题；404/网络错误明确拒绝；无脚本重复执行、无 XSS 注入路径。
*/

export default async function loadDocument(route) {
  const target = typeof route === 'string' ? route : route?.viewFile || route?.href;
  if (typeof target !== 'string' || target === '') {
    throw new TypeError('loadDocument: 缺少目标路由');
  }

  const url = new URL(target, document.baseURI);
  if (url.origin !== location.origin) {
    throw new Error(`loadDocument: 拒绝非同源目标 ${url.href}`);
  }

  const response = await fetch(url.href, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`loadDocument: ${url.pathname} 返回 HTTP ${response.status}`);
  }

  const html = await response.text();
  const parsed = new DOMParser().parseFromString(html, 'text/html');

  const main = parsed.querySelector('main#view-root');
  if (!main) {
    throw new Error(`loadDocument: ${url.pathname} 缺少 main#view-root`);
  }

  const viewId = main.getAttribute('data-view');
  if (!viewId) {
    throw new Error(`loadDocument: ${url.pathname} 的 main#view-root 缺少 data-view`);
  }

  const expectedId = route && typeof route === 'object' ? route.id : undefined;
  if (expectedId && viewId !== expectedId) {
    throw new Error(`loadDocument: ${url.pathname} 的 data-view 为 ${viewId}，期望 ${expectedId}`);
  }

  const titleText = parsed.querySelector('title')?.textContent?.trim();
  const title = titleText || (route && typeof route === 'object' ? route.title : '') || '';

  return { title, main: document.importNode(main, true), viewId };
}
