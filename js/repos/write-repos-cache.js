/*
文件：js/repos/write-repos-cache.js
状态：已实现。
单一职责：把成功规范化后的仓库列表写入同标签页 sessionStorage；不读、不发网络、不渲染。

导出（默认）：export default function writeReposCache(repos)
输入：规范化仓库数组（非空合法成功结果；空数组合法，表示账号无公开仓库）。
行为：
  - 形成 { version: config.repos.cacheVersion, savedAt: new Date().toISOString(), repos }；
  - sessionStorage.setItem(config.repos.cacheKey, JSON.stringify(payload))；只写 session 存储，不写 localStorage。
  - 成功返回 true；非数组输入、存储缺失、被禁用、QuotaExceeded 等任何异常一律捕获返回 false
    （内存结果仍可用，不因写缓存失败让取数失败）。
  - 不写失败结果，不记录错误文本进存储，不向控制台输出内容；不主动清理其它键。

验收：正常可在同源新文档读出同形；超配额/禁存储不影响 poller 返回数据；不抛异常。
*/

import config from '../config.js';

export default function writeReposCache(repos) {
  try {
    if (!Array.isArray(repos)) return false;

    const storage = globalThis.sessionStorage;
    if (!storage) return false;

    const payload = {
      version: config.repos.cacheVersion,
      savedAt: new Date().toISOString(),
      repos,
    };
    storage.setItem(config.repos.cacheKey, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}
