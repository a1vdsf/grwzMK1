/*
文件：js/repos/sort-repos-by-updated.js
状态：已实现。
单一职责：按 updatedAt 从新到旧稳定排序仓库数组；不修改入参、不取数、不格式化。

计划导出（默认）：export default function sortReposByUpdated(repos)
行为：
  - 返回新数组，元素引用可复用但原数组顺序不变。
  - 用 Date.parse(updatedAt) 降序；时间戳更大的在前。
  - updatedAt 空/无效得到 NaN：全部排在有效时间之后，不抛错；多个无效项保持原相对顺序，
    有效时间相同的项也保持原相对顺序（用索引作次键或依赖稳定排序）。
  - 不在排序时改写 updatedAt 字符串；不做倒序第二次点击等交互。

验收：乱序输入输出新到旧且原数组不变；同时间稳定；空/坏时间不崩不排到前面。
*/

const timestampOf = (repo) => {
  const value = repo && typeof repo.updatedAt === 'string' ? Date.parse(repo.updatedAt) : NaN;
  return Number.isNaN(value) ? null : value;
};

export default function sortReposByUpdated(repos) {
  if (!Array.isArray(repos)) return [];
  return repos
    .map((repo, index) => ({ repo, index, time: timestampOf(repo) }))
    .sort((a, b) => {
      if (a.time === null && b.time === null) return a.index - b.index;
      if (a.time === null) return 1;
      if (b.time === null) return -1;
      if (a.time !== b.time) return b.time - a.time;
      return a.index - b.index;
    })
    .map((entry) => entry.repo);
}
