/*
文件：poller.js（架构图中的「轮询器」，浏览器端会话级取数入口）
状态：已实现。
单一职责：编排“每个标签页会话最多一次成功获取 jgdx 仓库列表”；不渲染 DOM、不直接解析字段。

导出（唯一）：export default async function pollRepos({ force = false } = {})
  返回：规范化、按 updatedAt 新到旧排序后的仓库数组（每次返回新的浅拷贝数组）。
  失败：抛出错误（不返回空数组冒充成功）。

依赖（各自只做一件事）：
  js/config.js、js/repos/read-repos-cache.js、js/repos/fetch-repos.js、
  js/repos/normalize-repo.js、js/repos/sort-repos-by-updated.js、js/repos/write-repos-cache.js

模块私有状态（闭包）：memoryRepos（成功结果）、lastError（本页最近一次失败）、inflight（在途 Promise）。
行为顺序：
  1. force 为 false 时：有 memoryRepos 直接返回；有 lastError 直接重新抛出同一错误，绝不自动重发。
  2. 有 inflight（在途）时：返回同一个在途 Promise，并发调用不产生第二次 fetch（force 也复用）。
  3. force 为 false：readReposCache() 有合法值 → 放入 memoryRepos 并返回（零网络请求）。
  4. 否则（无缓存，或 force 为 true 的手动重试）：清旧错 → fetchRepos() 取原始数组 →
     逐条 normalizeRepo → sortReposByUpdated 得到新数组 → writeReposCache 尽力写 →
     写 memoryRepos、清 lastError、返回结果。
  5. 任一步失败：不写缓存、不把失败写进 sessionStorage；记录 lastError 并抛出；
     请求结束无论成败清 inflight（仅当 inflight 仍是本次请求）。

口径：
  - 不翻页、不带 Token、不做定时器、不做间隔轮询；只按需/启动触发。
  - 首次进入任一页面时由 main.js 调用一次做预取；失败在这里被内部记录，main 负责吞掉未处理拒绝。
  - 项目视图挂载时也调用同一函数；只有重试按钮显式传 { force: true } 才会再次发网络请求。
  - 跨完整刷新仍靠 sessionStorage 保留成功结果；失败结果永不写入 sessionStorage。

验收：同页并发多次调用只发一次 fetch；成功后切页/刷新（同标签）不再请求；失败自动不重试、手动可重试；
      新标签页或关闭重开为新会话可再请求；最多接受 100 条。
*/

import config from './js/config.js';
import readReposCache from './js/repos/read-repos-cache.js';
import fetchRepos from './js/repos/fetch-repos.js';
import normalizeRepo from './js/repos/normalize-repo.js';
import sortReposByUpdated from './js/repos/sort-repos-by-updated.js';
import writeReposCache from './js/repos/write-repos-cache.js';

let memoryRepos = null;
let lastError = null;
let inflight = null;

async function fetchAndNormalize() {
  const raw = await fetchRepos();
  const repos = sortReposByUpdated(raw.map((item) => normalizeRepo(item)));
  writeReposCache(repos);
  return repos;
}

function requestRepos() {
  lastError = null;
  const request = fetchAndNormalize()
    .then(
      (repos) => {
        memoryRepos = repos;
        lastError = null;
        return repos;
      },
      (error) => {
        lastError = error;
        throw error;
      },
    )
    .finally(() => {
      if (inflight === request) inflight = null;
    });
  inflight = request;
  return request;
}

export default async function pollRepos({ force = false } = {}) {
  if (!force) {
    if (memoryRepos) return memoryRepos.slice();
    if (lastError) throw lastError;
  }

  if (inflight) return (await inflight).slice();

  if (!force) {
    const cached = readReposCache();
    if (cached) {
      memoryRepos = cached.repos;
      return memoryRepos.slice();
    }
  }

  const repos = await requestRepos();
  return repos.slice();
}
