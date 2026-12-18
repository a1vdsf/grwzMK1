/*
文件：js/wallpaper/start-wallpaper-gate.js
状态：已实现。
单一职责：启动壁纸门控：找到 iframe、等它就绪/超时、揭示前景；不写页面其它启动逻辑。

导出（默认）：export default function startWallpaperGate()
依赖：js/config.js、wait-for-wallpaper.js、reveal-foreground.js
返回：Promise<'ready' | 'fallback'>，永不因内部错误而拒绝。
行为：
  1. 同步读取 config.wallpaper.frameId 与 loadTimeoutMs，立即调用 waitForWallpaper。
  2. 'ready' → revealForeground('ready')；'timeout' → revealForeground('fallback')。
  3. iframe 缺失、等待同步抛错或异步拒绝 → revealForeground('fallback')。
  4. 超时后壁纸再加载完成：前景已以 fallback 显示，不再改动状态，不重新淡入。
不直接改样式，不记录壁纸内部统计。
*/

import config from '../config.js';
import waitForWallpaper from './wait-for-wallpaper.js';
import revealForeground from './reveal-foreground.js';

const reveal = (state) => {
  try {
    return revealForeground(state);
  } catch {
    return state;
  }
};

export default function startWallpaperGate() {
  let pending;
  try {
    const frame = document.getElementById(config.wallpaper.frameId);
    pending = waitForWallpaper(frame, config.wallpaper.loadTimeoutMs);
  } catch {
    pending = Promise.resolve('timeout');
  }

  return Promise.resolve(pending).then(
    (result) => reveal(result === 'ready' ? 'ready' : 'fallback'),
    () => reveal('fallback'),
  );
}
