/*
文件：js/repos/format-description.js
状态：已实现。
单一职责：把仓库 description 值转为卡片显示文字；纯函数，不碰 DOM。

计划导出（默认）：export default function formatDescription(description)
规则：
  - 仅当是非空字符串（trim 后长度大于 0）时显示其去除首尾空白后的原文；
  - null、undefined、非字符串、纯空白 → 固定文案「暂无描述」。
  - 不截断正文到不可读、不加省略号截断原文（换行由 CSS/卡片布局处理）；不解析 Markdown/HTML、不转义（textContent 负责安全）。

验收：空、空白、0、false 等脏值都得到「暂无描述」；正常中文/emoji/长文本原样（仅 trim）。
*/

import config from '../config.js';

export default function formatDescription(description) {
  if (typeof description !== 'string') return config.uiText.emptyDescription;
  const trimmed = description.trim();
  return trimmed.length > 0 ? trimmed : config.uiText.emptyDescription;
}
