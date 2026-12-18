/*
文件：js/config.js
状态：已实现（纯数据配置，已导出冻结对象）。
性质：纯数据配置模块（不是函数，原子化约定中的配置例外）。

只默认导出一个深冻结对象；所有会跨模块共用的固定口径集中在这里，禁止各模块另写一份：
  siteName: 'jgdx'
  routes: 以 zy / xm / kfzrz 为键，每项含 { id, href, title, viewFile }
    zy    → href 'zy.html'，title 'jgdx'
    xm    → href 'xm.html'，title '项目 · jgdx'
    kfzrz → href 'kfzrz.html'，title '开发者日志 · jgdx'
    viewFile 即对应入口 HTML，供路由拉取同源目标页。
  defaultRouteId: 'zy'
  repos:
    owner: 'jgdx'
    endpoint: 'https://api.github.com/users/jgdx/repos?type=owner&sort=updated&direction=desc&per_page=100'
    perPage: 100
    cacheKey: 'grwz.repos.v1'      // sessionStorage；键名带版本便于失效
    cacheVersion: 1
    cacheStorage: 'sessionStorage'
    apiAccept: 'application/vnd.github+json'
  wallpaper:
    frameId: 'wallpaper-frame'
    loadTimeoutMs: 10000           // 超时进入 fallback，绝不无限隐藏前景
    states: loading / ready / fallback
  dom:
    viewRootId: 'view-root'；projectsStatusId: 'projects-status'；projectsListId: 'projects-list'
  uiText（全站只能有一处）：
    项目加载中「正在获取项目…」、空列表「暂无公开仓库」、重试「重试」、
    空描述「暂无描述」、未知语言「未识别」、未知时间「未知时间」、错误前缀「项目列表加载失败」等。

约束：
  - 不写任何密钥、Token、Cookie 或账号凭据；GitHub 用户端只做未登录公开读取。
  - 远程仓库名/地址暂不确定，本文件不填写仓库 URL 或部署域名；只使用相对路径。
  - 只做数据与常量，函数一律放各自单函数模块里（deepFreeze 仅为本文件私有的冻结辅助）。
*/

const deepFreeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
};

const config = {
  siteName: 'jgdx',
  routes: {
    zy: { id: 'zy', href: 'zy.html', title: 'jgdx', viewFile: 'zy.html' },
    xm: { id: 'xm', href: 'xm.html', title: '项目 · jgdx', viewFile: 'xm.html' },
    kfzrz: { id: 'kfzrz', href: 'kfzrz.html', title: '开发者日志 · jgdx', viewFile: 'kfzrz.html' },
  },
  defaultRouteId: 'zy',
  repos: {
    owner: 'jgdx',
    endpoint: 'https://api.github.com/users/jgdx/repos?type=owner&sort=updated&direction=desc&per_page=100',
    perPage: 100,
    cacheKey: 'grwz.repos.v1',
    cacheVersion: 1,
    cacheStorage: 'sessionStorage',
    apiAccept: 'application/vnd.github+json',
  },
  wallpaper: {
    frameId: 'wallpaper-frame',
    loadTimeoutMs: 10000,
    states: ['loading', 'ready', 'fallback'],
  },
  dom: {
    viewRootId: 'view-root',
    projectsStatusId: 'projects-status',
    projectsListId: 'projects-list',
  },
  uiText: {
    projectsLoading: '正在获取项目…',
    projectsEmpty: '暂无公开仓库',
    retry: '重试',
    emptyDescription: '暂无描述',
    unknownLanguage: '未识别',
    unknownTime: '未知时间',
    projectsErrorPrefix: '项目列表加载失败',
  },
};

export default deepFreeze(config);
