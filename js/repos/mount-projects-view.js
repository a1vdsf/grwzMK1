/*
文件：js/repos/mount-projects-view.js
状态：已实现。
单一职责：项目视图的挂载控制器：管理加载/成功/失败/重试状态与最新挂载优先，渲染委托各渲染模块。

计划导出（默认）：export default async function mountProjectsView({ force = false } = {})
依赖：poller.js、config.dom、render-repos-loading.js、render-repo-list.js、render-repos-error.js。
模块私有：let generation = 0（递增渲染令牌）。
流程：
  1. 每次调用先 generation += 1 并捕获 token；按 id（config.dom.projectsListId / projectsStatusId）
     从当前文档取得 #projects-list 与 #projects-status；任一缺失直接返回 false，不发请求。
  2. 立即 renderReposLoading(list, status)。
  3. try：await pollRepos({ force })；若 token !== generation 直接返回 false（旧请求不得覆盖后一次挂载）。
     否则 renderRepoList(list, status, repos)，返回 true。
  4. catch(error)：若 token 仍最新，renderReposError(list, status, error, () => mountProjectsView({ force: true }))；
     不让异常逃逸成未处理拒绝，返回 false。只有 force 重试会再次经 poller 请求（poller 决定是否真发网络）。
  5. 正常进入项目页 force=false：命中内存/缓存零请求；若启动预取仍在途则等待同一 Promise；若预取已失败则拿到同一错误显示。
  6. 不直接 fetch、不直接拼卡片、不写历史/导航/壁纸。

验收：首屏直接开 xm、站内反复进出、预取成功/失败/在途三种竞态、点击重试成功或再失败，最终 DOM 都只反映最后一次挂载。
*/

import config from '../config.js';
import pollRepos from '../../poller.js';
import renderReposLoading from './render-repos-loading.js';
import renderRepoList from './render-repo-list.js';
import renderReposError from './render-repos-error.js';

let generation = 0;

export default async function mountProjectsView({ force = false } = {}) {
  generation += 1;
  const token = generation;

  const list = document.getElementById(config.dom.projectsListId);
  const status = document.getElementById(config.dom.projectsStatusId);
  if (!list || !status) return false;

  renderReposLoading(list, status);

  try {
    const repos = await pollRepos({ force });
    if (token !== generation) return false;
    renderRepoList(list, status, repos);
    return true;
  } catch (error) {
    if (token !== generation) return false;
    renderReposError(list, status, error, () => {
      mountProjectsView({ force: true });
    });
    return false;
  }
}
