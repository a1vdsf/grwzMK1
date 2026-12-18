/*
文件：js/repos/format-language.js
状态：已实现。
单一职责：把仓库 language 值转为显示文字；纯函数，不碰 DOM。

计划导出（默认）：export default function formatLanguage(language)
规则：
  - 非空字符串返回去除首尾空白后的语言名，大小写与符号保持 GitHub 原值（如 C++、C#、Jupyter Notebook）。
  - null、undefined、非字符串、纯空白 → 固定文案「未识别」。
  - 不做语言颜色映射、不加图标、不推断主要语言。

验收：正常语言原样；空值全部「未识别」；不抛错。
*/

import config from '../config.js';

export default function formatLanguage(language) {
  if (typeof language !== 'string') return config.uiText.unknownLanguage;
  const trimmed = language.trim();
  return trimmed.length > 0 ? trimmed : config.uiText.unknownLanguage;
}
