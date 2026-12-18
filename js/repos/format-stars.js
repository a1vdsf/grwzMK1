/*
文件：js/repos/format-stars.js
状态：已实现。
单一职责：把仓库 Star 数转为展示字符串；纯函数，不碰 DOM。

计划导出（默认）：export default function formatStars(stars)
规则：
  - 合法值（有限数字且 >= 0）取整（规范数据本应已是整数）后输出十进制完整数字字符串，不缩写为 k/w。
  - 0 → '0'；非法/负数/NaN/非数字 → '0'，保证字段总有值且不崩。
  - 不用本地化千分位或至少固定为不带分隔符；不显示 "Star" 标签（标签由卡片渲染负责）。

验收：0、1、999、123456 输出完整数字；异常值归 '0'。
*/

export default function formatStars(stars) {
  if (typeof stars !== 'number' || !Number.isFinite(stars) || stars < 0) return '0';
  return String(Math.floor(stars));
}
