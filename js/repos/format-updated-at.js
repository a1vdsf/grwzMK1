/*
文件：js/repos/format-updated-at.js
状态：已实现。
单一职责：把 ISO 更新时间格式化为访客本地时间展示文本；纯函数，不写 DOM，不改时区设置。

计划导出（默认）：export default function formatUpdatedAt(updatedAt)
规则：
  - new Date(updatedAt) 解析；空串、非字符串、非法日期（NaN）→ 固定文案「未知时间」。
  - 有效时用运行环境本地时区的 getFullYear/getMonth/getDate/getHours/getMinutes，
    零填充输出 `YYYY-MM-DD HH:mm`（24 小时制，分钟无秒）；跨年/夏令时由 Date 本地方法处理。
  - 不依赖固定 +08:00，不手写 UTC 偏移；不在本函数改原始 ISO 字符串。

验收：有效 ISO 在 Asia/Shanghai 等环境正确本地化并零填充；无效值返回「未知时间」。
*/

import config from '../config.js';

const pad = (value) => String(value).padStart(2, '0');

export default function formatUpdatedAt(updatedAt) {
  const unknown = config.uiText.unknownTime;
  if (typeof updatedAt !== 'string' || updatedAt.trim().length === 0) return unknown;
  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) return unknown;
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}
