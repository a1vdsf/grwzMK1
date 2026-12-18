/*
文件：js/wallpaper/reveal-foreground.js
状态：已实现。
单一职责：切换 html[data-wallpaper-state] 以触发前景淡入；不等待、不加载壁纸、不写内联样式。

导出（默认）：export default function revealForeground(state)
输入：state 仅接受 'ready' 或 'fallback'；其他值抛 RangeError。
行为：
  1. 设置 document.documentElement 的 data-wallpaper-state 属性。
  2. 幂等：当前已是 'ready' 时保持 'ready'，不回退为 'fallback'；重复调用无副作用。
  3. 只改状态属性，不改 opacity、不删 iframe、不加 class。
返回：最终生效的状态字符串（'ready' 或 'fallback'）。
*/

const ATTRIBUTE = 'data-wallpaper-state';
const ALLOWED = ['ready', 'fallback'];

export default function revealForeground(state) {
  if (!ALLOWED.includes(state)) {
    throw new RangeError(`revealForeground: state must be 'ready' or 'fallback', got ${String(state)}`);
  }
  const root = document.documentElement;
  const current = root.getAttribute(ATTRIBUTE);
  if (current === 'ready') {
    return 'ready';
  }
  if (current !== state) {
    root.setAttribute(ATTRIBUTE, state);
  }
  return state;
}
