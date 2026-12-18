/*
文件：js/repos/normalize-repo.js
状态：已实现。
单一职责：将一个 GitHub 原始仓库对象纯函数映射为站点规范化对象；不做 I/O、不格式化展示、不排序。

计划导出（默认）：export default function normalizeRepo(raw)
输入：GitHub /users/{owner}/repos 返回数组中的一项。
输出：新对象，字段固定且只包含：
  {
    name: raw.name,                          // 必须是非空字符串，否则抛 TypeError（整批取数失败）
    description: 原始字符串或 null,           // 非 string 一律 null；不在此处显示兜底文案
    language: 原始字符串或 null,              // 同上
    stars: 非负整数,                           // raw.stargazers_count 有限正整数/0；异常归 0
    updatedAt: 原始 updated_at 字符串,        // 非 string 归空串 ''，排序与展示模块处理未知
    url: 合规原 html_url 或 ''                // 仅接受以 https://github.com/ 开头的 string，其余 ''
  }
规则：
  - 不修改 raw；不把 description/language 空白在这里替换成中文文案；不做 HTML 转义（渲染用 textContent）。
  - 不把星数格式化成字符串，不把时间转 Date 或本地化，那是独立格式化模块的职责。
  - raw 不是对象或 name 缺失抛 TypeError，让 poller 按失败处理且不缓存半套数据。

验收：null 字段、缺失字段、0 Star、异常 URL 均有确定结果且输入不被改动。
*/

const GITHUB_PREFIX = 'https://github.com/';

const asNullableString = (value) => (typeof value === 'string' ? value : null);

const asStars = (value) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;

const asUpdatedAt = (value) => (typeof value === 'string' ? value : '');

const asUrl = (value) =>
  typeof value === 'string' && value.startsWith(GITHUB_PREFIX) ? value : '';

export default function normalizeRepo(raw) {
  if (raw === null || typeof raw !== 'object') {
    throw new TypeError('normalizeRepo: raw must be an object');
  }
  if (typeof raw.name !== 'string' || raw.name.trim().length === 0) {
    throw new TypeError('normalizeRepo: raw.name must be a non-empty string');
  }
  return {
    name: raw.name,
    description: asNullableString(raw.description),
    language: asNullableString(raw.language),
    stars: asStars(raw.stargazers_count),
    updatedAt: asUpdatedAt(raw.updated_at),
    url: asUrl(raw.html_url),
  };
}
