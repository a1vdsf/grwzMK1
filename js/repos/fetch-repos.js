/*
文件：js/repos/fetch-repos.js
状态：已实现。
单一职责：发一次未登录 GitHub 仓库列表 HTTP 请求并返回原始 JSON 数组；不缓存、不规范化、不排序、不渲染。

导出（默认）：export default async function fetchRepos()
依赖：js/config.js 的 repos.endpoint 与 repos.apiAccept。
实现要点：
  - 只发一次 GET 到 config.repos.endpoint（jgdx、type=owner、sort=updated、direction=desc、per_page=100）。
  - headers 仅有 Accept: application/vnd.github+json；不带 Authorization、Cookie、Token；credentials: 'omit'。
  - 不跟随 Link 翻页、不循环、不重试、不设自动定时；不处理 403/429 重试（口径为项目少不触发）。
  - 响应非 2xx：抛 Error，message 含状态码与简短状态文本（不输出响应头/cookie）。
  - 读取 response.json()；结果不是数组时抛格式 Error。成功原样返回数组，不剥离字段。
  - 网络层错误原样向上抛；调用方 poller 决定是否记忆失败，本函数不 catch 后返回空数组（空数组只代表账号确实没有仓库）。

验收：只产生一个网络请求；403/断网/非 JSON 都能拒绝并传递；成功数组长度 0 是合法成功。
*/

import config from '../config.js';

export default async function fetchRepos() {
  const response = await fetch(config.repos.endpoint, {
    method: 'GET',
    headers: { Accept: config.repos.apiAccept },
    credentials: 'omit',
  });

  if (!response.ok) {
    const statusText = typeof response.statusText === 'string' && response.statusText
      ? ` ${response.statusText}`
      : '';
    throw new Error(`GitHub 仓库列表请求失败：HTTP ${response.status}${statusText}`);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('GitHub 仓库列表响应不是合法 JSON');
  }

  if (!Array.isArray(data)) {
    throw new Error('GitHub 仓库列表响应格式不正确：不是数组');
  }

  return data;
}
