/*
文件：js/repos/render-repo-card.js
状态：已实现。
单一职责：把一个规范化仓库对象渲染成一张 LI 卡片元素并返回；不取数、不排序、不挂列表。

计划导出（默认）：export default function renderRepoCard(repo)
输出：一个新的 HTMLLIElement（ownerDocument 为当前 document），全部通过 createElement/textContent 构建，禁止 innerHTML。

DOM 结构合同（类名供 xm.css 使用）：
  li.repo-card
    h2.repo-card__name
      若 repo.url 非空：a.repo-card__link href=repo.url target="_blank" rel="noopener noreferrer"，
        文字为 repo.name；否则 span.repo-card__link 纯文字 repo.name（不生成危险链接）
    p.repo-card__description → formatDescription(repo.description)
    dl.repo-card__meta
      div.repo-meta__item > dt.repo-meta__label「语言」+ dd.repo-card__language
      div.repo-meta__item > dt.repo-meta__label「Star」+ dd.repo-card__stars
      div.repo-meta__item > dt.repo-meta__label「更新时间」+ dd 内含 time.repo-card__updated
  - time 元素：datetime 属性仅在 updatedAt 非空时设置；文本为 formatUpdatedAt(repo.updatedAt)。
  - 语言文本 formatLanguage；Star 文本 formatStars；描述文本 formatDescription。
  - 不显示 Fork、归档、话题、首页、Star 按钮等未约定字段；不写内联样式/事件处理器。
  - 所有用户可见文本以 textContent 写入，不把 repo 内容拼标签；不依赖第三方图标库。

依赖：js/repos/format-description.js、format-language.js、format-stars.js、format-updated-at.js。
验收：给定各异常字段都生成结构稳定、无 XSS、文本正确的卡片；返回节点尚未插入文档。
*/

import formatDescription from './format-description.js';
import formatLanguage from './format-language.js';
import formatStars from './format-stars.js';
import formatUpdatedAt from './format-updated-at.js';

// 仅接受 GitHub 仓库外链作为可点击地址（与 normalize 口径一致的防御性检查）。
const GITHUB_REPO_URL = /^https:\/\/github\.com\//;

function createMetaItem(labelText, dd) {
  const item = document.createElement('div');
  item.className = 'repo-meta__item';

  const dt = document.createElement('dt');
  dt.className = 'repo-meta__label';
  dt.textContent = labelText;

  item.appendChild(dt);
  item.appendChild(dd);
  return item;
}

function createNameNode(repo) {
  const heading = document.createElement('h2');
  heading.className = 'repo-card__name';

  const name = typeof repo.name === 'string' ? repo.name : '';
  const url = typeof repo.url === 'string' ? repo.url.trim() : '';

  if (url && GITHUB_REPO_URL.test(url)) {
    const link = document.createElement('a');
    link.className = 'repo-card__link';
    link.setAttribute('href', url);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    link.textContent = name;
    heading.appendChild(link);
  } else {
    const span = document.createElement('span');
    span.className = 'repo-card__link';
    span.textContent = name;
    heading.appendChild(span);
  }

  return heading;
}

function createUpdatedNode(repo) {
  const dd = document.createElement('dd');
  const time = document.createElement('time');
  time.className = 'repo-card__updated';
  if (typeof repo.updatedAt === 'string' && repo.updatedAt.trim().length > 0) {
    time.setAttribute('datetime', repo.updatedAt);
  }
  time.textContent = formatUpdatedAt(repo.updatedAt);
  dd.appendChild(time);
  return dd;
}

export default function renderRepoCard(repo) {
  const card = document.createElement('li');
  card.className = 'repo-card';

  const description = document.createElement('p');
  description.className = 'repo-card__description';
  description.textContent = formatDescription(repo.description);

  const languageDd = document.createElement('dd');
  languageDd.className = 'repo-card__language';
  languageDd.textContent = formatLanguage(repo.language);

  const starsDd = document.createElement('dd');
  starsDd.className = 'repo-card__stars';
  starsDd.textContent = formatStars(repo.stars);

  const meta = document.createElement('dl');
  meta.className = 'repo-card__meta';
  meta.appendChild(createMetaItem('语言', languageDd));
  meta.appendChild(createMetaItem('Star', starsDd));
  meta.appendChild(createMetaItem('更新时间', createUpdatedNode(repo)));

  card.appendChild(createNameNode(repo));
  card.appendChild(description);
  card.appendChild(meta);
  return card;
}
