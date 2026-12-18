/*
文件：js/router/resolve-route.js
状态：已实现。
单一职责：把路径解析为已知页面路由配置；不访问网络、不读 DOM、不修改历史。

计划导出（默认）：export default function resolveRoute(pathname)
输入：string 或 URL.pathname，例如 '/grwz/zy.html'、'/zy.html'、'./xm.html'、'/grwz/'、
      '/grwz/index.html' 以及末尾带 query/hash 的 URL 路径（query/hash 由调用方去掉或本函数忽略）。
行为：
  - 用 new URL(pathname, location.origin) 或安全等价方式规范化，只取 pathname，解码与否保持文件名 ASCII。
  - 取最后一个非空路径段；为空或 'index.html' 时视为默认路由 zy。
  - 文件名精确匹配 config.routes 中任一 href（大小写敏感），返回该路由配置的浅拷贝/只读引用。
  - 未知路径返回 null，不擅自替换地址栏，不当作 zy 偷偷渲染（根 '/' 与 index 已由规则归默认）。

验收：项目子路径、根路径、直开三 HTML、带 ?query 时都能完全正确解析；未知文件返回 null。
*/

import config from '../config.js';

const ROOT_NAME = 'index.html';
const RESOLVE_BASE = 'http://resolve.invalid/';

export default function resolveRoute(pathname) {
  if (typeof pathname !== 'string' || pathname === '') return null;

  let path;
  try {
    path = new URL(pathname, RESOLVE_BASE).pathname;
  } catch {
    return null;
  }

  const rawName = path.endsWith('/') ? '' : path.slice(path.lastIndexOf('/') + 1);
  let name;
  try {
    name = decodeURIComponent(rawName);
  } catch {
    return null;
  }

  if (name === '' || name === ROOT_NAME) {
    return config.routes[config.defaultRouteId];
  }

  return Object.values(config.routes).find((route) => route.href === name) ?? null;
}
