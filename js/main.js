/*
文件：js/main.js
状态：已实现。
单一职责：浏览器站点的唯一启动编排入口；只按顺序启动已拆好的系统，不承载任何业务实现。

加载方式：zy.html、xm.html 与工具生成的 kfzrz.html 末尾均只写
  <script type="module" src="js/main.js"></script>
ES Module 默认延迟执行，此时 DOM 已解析完成，不需要 DOMContentLoaded 包裹。

导出：无（顶层执行一次 boot，页面不需要引用）。
依赖：./wallpaper/start-wallpaper-gate.js、./router/start-router.js、../poller.js

行为（boot 只执行一次）：
  1. 第一时间调用壁纸门控默认导出；不 await，壁纸慢或失败不阻塞路由与预取。
     门控自身不会拒绝；这里仍挂 catch 作为诊断兜底。
  2. 调用路由启动默认导出；同步异常只记录到控制台，不中断后续系统。
  3. 调用 poller.js 默认导出做启动预取：pollRepos().catch(() => {})。
     失败由 poller 内部记住，项目页显示错误与重试；这里吞掉拒绝，避免未处理 Promise。
     startRouter 首屏为 xm 时也会调用 pollRepos，靠 poller 的在途复用只发一次请求。
  4. 各步骤互相隔离：任一步出错都不跳过后续步骤，也不整页跳转。
  5. 不直接操作 DOM、不写 fetch、不解析 API、不加载新脚本/CSS、不引第三方库。

验收：壁纸门控先于路由与预取调用；壁纸阻塞或失败不影响路由与项目请求；首屏只启动一次；
      预取失败不产生未处理拒绝。
*/

import startWallpaperGate from './wallpaper/start-wallpaper-gate.js';
import startRouter from './router/start-router.js';
import pollRepos from '../poller.js';

let booted = false;

function reportError(label, error) {
  console.error(`main: ${label}`, error);
}

function boot() {
  if (booted) return;
  booted = true;

  try {
    Promise.resolve(startWallpaperGate()).catch((error) => {
      reportError('壁纸门控启动失败', error);
    });
  } catch (error) {
    reportError('壁纸门控启动失败', error);
  }

  try {
    startRouter();
  } catch (error) {
    reportError('路由启动失败', error);
  }

  try {
    Promise.resolve(pollRepos()).catch(() => {
      // 预取失败由 poller 记住，项目页显示错误与重试；此处只吞掉拒绝，避免未处理拒绝。
    });
  } catch {
    // pollRepos 为 async，正常不会同步抛出；这里仅防御性兜底。
  }
}

boot();
