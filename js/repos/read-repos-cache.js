/*
文件：js/repos/read-repos-cache.js
状态：已实现。
单一职责：从同标签页 sessionStorage 读取并验证仓库列表缓存；不发网络、不写存储、不渲染。

导出（默认）：export default function readReposCache()
输出：合法时返回 { savedAt, repos }（repos 为新数组，元素为新对象），否则返回 null。
行为：
  - 用 config.repos.cacheKey 读取 sessionStorage；存储不可用、安全异常、无值 → null。
  - JSON.parse 失败、不是对象、version !== config.repos.cacheVersion、savedAt 非字符串、repos 不是数组 → null。
  - 每项必须结构合法：name 字符串、description 为 string|null、language 为 string|null、
    stars 非负整数、updatedAt 字符串、url 字符串；任一项不合法则整个缓存作废返回 null。
  - 不负责 TTL（会话级无时间过期），不清除坏值（写缓存时覆盖即可），不抛出到调用方。

验收：坏 JSON、旧版本、半截数据、禁用存储都安全返回 null；合法缓存准确还原；读取零网络请求。
*/

import config from '../config.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNullableString(value) {
  return value === null || typeof value === 'string';
}

function isValidRepo(repo) {
  return isPlainObject(repo)
    && typeof repo.name === 'string'
    && isNullableString(repo.description)
    && isNullableString(repo.language)
    && Number.isInteger(repo.stars)
    && repo.stars >= 0
    && typeof repo.updatedAt === 'string'
    && typeof repo.url === 'string';
}

function copyRepo(repo) {
  return {
    name: repo.name,
    description: repo.description,
    language: repo.language,
    stars: repo.stars,
    updatedAt: repo.updatedAt,
    url: repo.url,
  };
}

export default function readReposCache() {
  try {
    const storage = globalThis.sessionStorage;
    if (!storage) return null;

    const raw = storage.getItem(config.repos.cacheKey);
    if (typeof raw !== 'string') return null;

    const payload = JSON.parse(raw);
    if (!isPlainObject(payload)) return null;
    if (payload.version !== config.repos.cacheVersion) return null;
    if (typeof payload.savedAt !== 'string') return null;
    if (!Array.isArray(payload.repos)) return null;
    if (!payload.repos.every(isValidRepo)) return null;

    return {
      savedAt: payload.savedAt,
      repos: payload.repos.map(copyRepo),
    };
  } catch {
    return null;
  }
}
