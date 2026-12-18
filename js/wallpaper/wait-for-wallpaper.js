/*
文件：js/wallpaper/wait-for-wallpaper.js
状态：已实现。
单一职责：等待壁纸 iframe 就绪或超时，不修改 DOM，不写样式，不做淡入。

导出（默认）：export default function waitForWallpaper(frame, timeoutMs)
输入：
  frame：iframe 元素（由调用方从 config.wallpaper.frameId 查询后传入）。
  timeoutMs：正有限数（毫秒），默认由调用方传 config.wallpaper.loadTimeoutMs。
输出：Promise<'ready' | 'timeout'>，只兑现一次。
异常：frame 为空或不是 IFRAME、timeoutMs 非法时同步抛 TypeError，由调用方走 fallback。

实现要点：
  - 监听 frame 的 load；若调用时 iframe 已加载完成（同源可读 contentDocument.readyState 为 complete
    且 location 不是 about:blank），立即兑现 'ready'。跨域读取异常视为未知，继续等待。
  - 一次性定时器在 timeoutMs 后兑现 'timeout'；两个出口竞争，先到者生效，并清理监听与定时器。
  - 不监听 error，不解析跨域内容；定时兜底保证有限等待。
*/

const readyNow = (frame) => {
  try {
    const doc = frame.contentDocument;
    const href = frame.contentWindow && frame.contentWindow.location
      ? frame.contentWindow.location.href
      : 'about:blank';
    return Boolean(doc) && doc.readyState === 'complete' && href !== 'about:blank';
  } catch {
    return false;
  }
};

export default function waitForWallpaper(frame, timeoutMs) {
  if (!frame || String(frame.tagName).toUpperCase() !== 'IFRAME') {
    throw new TypeError('waitForWallpaper: frame must be an iframe element');
  }
  if (typeof timeoutMs !== 'number' || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError('waitForWallpaper: timeoutMs must be a positive number');
  }

  return new Promise((resolve) => {
    let settled = false;
    let timer = null;

    const settle = (result) => {
      if (settled) return;
      settled = true;
      frame.removeEventListener('load', onLoad);
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      resolve(result);
    };

    const onLoad = () => settle('ready');

    frame.addEventListener('load', onLoad);
    timer = setTimeout(() => settle('timeout'), timeoutMs);

    if (readyNow(frame)) {
      settle('ready');
    }
  });
}
