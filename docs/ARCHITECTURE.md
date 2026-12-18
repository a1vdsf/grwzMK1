# grwz 个人博客：统一口径与实现规格

> 本文是实现依据。源码已按本文实现；修改代码时须让代码行为与这里及各文件注释一致。

## 1. 交付与部署

- 目标是 GitHub Pages 的 `Deploy from a branch`：分支 `main`，目录 `/ (root)`。
- 账号按 `jgdx` 处理；仓库名、远程地址在项目完成后再定，不写死在不可配置的位置。
- 不用后端、不用框架、不做构建步骤；浏览器直接加载 ES Modules 和原生 CSS。
- 所有站内资源用相对路径，保证用户站根路径与项目页子路径都能工作。
- 远程仓库建立前不初始化 `.git`、不提交、不推送。
- 开发者日志工具独立放在 `devlog-tool/`（可运行 `pythonw.exe`、快捷方式 `开发者日志工具.lnk`、源码 `devlog-tool/source/`）。该目录被 `.gitignore` 的 `/devlog-tool/` 忽略，不随网站发布；原 `tool/` 目录已不存在。

## 2. 页面与常驻外壳

### 2.1 四个入口

| 文件 | 职责 | 标题 |
|---|---|---|
| `index.html` | 唯一的根跳转页，立刻去 `zy.html`，无导航、无壁纸、无可见内容 | `jgdx` |
| `zy.html` | 主页外壳；正文只保留一个空句子容器，文案未定前不放任何占位句 | `jgdx` |
| `xm.html` | 项目列表外壳 | `项目 · jgdx` |
| `kfzrz.html` | 开发者日志外壳；最终是工具生成的整份静态文件 | `开发者日志 · jgdx` |

### 2.2 三份完全相同的导航

- `zy.html`、`xm.html`、`kfzrz.html` 各自静态写出同一套页头与导航标记，不靠 JS 注入导航，也不共用模板。
- 导航固定为：站名 `jgdx`（回主页的站内链接）与「主页」「项目」「开发者日志」三项，分别指向 `zy.html`、`xm.html`、`kfzrz.html`。
- 站内链接统一带 `data-route-link`，导航项带 `data-nav="zy|xm|kfzrz"`；初始 HTML 不硬编码激活态，由 `syncNav` 设置 `aria-current="page"` 与 `.is-active`；无 JS 时由 `body[data-page]` 选择器兜底。

### 2.3 多入口外壳的运行时

1. 直接打开、刷新或从外部进入任一路径时，该路径对应的 HTML 就是当前外壳文档，由静态标记与 `js/main.js` 启动。
2. `js/main.js` 启动三件事：壁纸门控、路由、项目数据预取（失败静默，不阻塞页面）。
3. 站内点击由 `handleLinkClick` 拦截普通左键点击（带修饰键、新标签、下载、外链等一律放行给浏览器）。
4. `navigate` 重新解析目标路由，`loadDocument` 用同源 `fetch` 取目标 HTML，`replaceView` 只替换 `#view-root` 的内容与 `data-view`、同步 `document.title`，`syncNav` 更新激活态，随后 `pushState` 到目标 `.html`。
   - 动态样式模块 `js/router/activate-page-styles.js`（导出 `activatePageStyles(routeId, { isCurrent })`）与视图替换同步处理本页专用样式 `zy.css` / `xm.css` / `kfzrz.css`。
   - 初始：外壳已有的当前页样式链接按解析后的绝对地址复用，不重复插入；未命中才以相对文件名新建 `<link>` 并懒加载。
   - SPA 切换：目标页样式加载成功后启用，其它两份页专用样式只置 `disabled`（不删节点，便于回切复用）。
   - 失败与超时（超时 8 秒）：失败时移除该次失败链接；超时保留链接；两者都保留旧页样式、只记录告警，不阻塞导航，函数不 reject。
   - 只有本次导航仍是最新意图时才切换启用状态；被取代的调用不改样式、不删链接。
   - `syncNav` 同时把 `document.body.dataset.page` 同步为当前 routeId，与导航激活态一致，使 `navbar.css` 中 `body[data-page]` 的兜底选择器与 JS 状态相符。
5. `mountView` 负责初始化目标视图：只有 `xm` 需要挂载项目列表；`zy` 与 `kfzrz` 为静态内容。
6. `popstate` 不再写历史，按 `location` 重新加载并替换视图。
7. 导航结果是“最新一次意图优先”：连续快速点击时旧请求的结果不得覆盖新视图；加载失败时保留当前视图和地址栏，不写入坏历史。
8. 只有刷新 F5、重新打开、新标签或直接进入才会重新加载外壳文档，壁纸动画随之重新开始；站内切页不得重新加载壁纸 `iframe`。

### 2.4 三页静态主体

- `zy.html`：`.home-view` 里只有空的 `#home-sentence`，不写任何示例句、标题、按钮或页脚；以后由用户给出唯一一句话。
- `xm.html`：`.projects-view` 含可见标题「项目」、状态区 `#projects-status` 与列表 `#projects-list`。
- `kfzrz.html`：`.devlog-view` 含可见标题「开发者日志」与日志容器；由工具根据数据库整份生成。

## 3. 壁纸层与前景

- HTML 中 `<iframe id="wallpaper-frame" class="wallpaper-frame" src="taranto/index.html" aria-hidden="true" tabindex="-1">` 是 `body` 的第一个节点，不等待前景脚本。
- `taranto/` 是另一个 AI 交付的 Lively Web 动态壁纸工程，壁纸是实时动态画面，不抽成静态图。2026-12-18 按用户要求撤下立绘：删除 `#char` DOM、立绘样式、`zones/static/char.js`、`zones/compose/char-poller.js`、`boot.js` 的立绘启动/属性分支、`assets/character/` 与 `立绘.ico`，并移除对它们的 script 引用；其余港口场景与壁纸尺寸/运行方式不变。
- 前景 `.site-shell` 初始不可见且不可交互；`html[data-wallpaper-state]` 取 `loading | ready | fallback`。
- `startWallpaperGate` 等待 `iframe` 的 `load`（含脚本和资源完成）后调用 `revealForeground('ready')`；超过 10 秒仍无结果、`iframe` 缺失或等待出错时调用 `revealForeground('fallback')`。
- 两种结果都让 `.site-shell` 淡入，区别只是兜底时 `iframe` 后可能仍未完成。`fallback` 下页面背景是同色系黄昏渐变；壁纸如果稍后自己加载出来，仍在其后显示，不隐藏已出现的前景，也不再重新淡入。
- 壁纸层 `position: fixed` 铺满视口、`pointer-events: none`、在所有前景之下；内容滚动时它保持不动。禁用动画偏好下取消淡入过渡，直接显示。

## 4. 项目列表

### 4.1 取数口径

- 只列 `jgdx` 个人名下的公开仓库，未登录、不带 Token；不列组织仓库、协作仓库、私有仓库。
- 一次请求：`GET https://api.github.com/users/jgdx/repos?type=owner&sort=updated&direction=desc&per_page=100`，不翻页。前提是公开仓库不超过 100 个；包含 Fork、归档仓库，也包含这个博客仓库自身。
- 每次完整加载最多一次网络请求；同一标签页整个浏览会话最多成功请求一次。用 `sessionStorage` 跨同源文档、跨 F5 缓存；关闭标签页或新开标签页是新会话。
- `poller.js` 是“会话级只拉一次”的编排入口：先读本页内存，再读 `sessionStorage`，无可用缓存才请求；同页并发调用复用同一在途 Promise；失败不写缓存并在本页记住失败，后续普通调用直接得到同一错误，不自动重试。
- 外壳一启动就调用 `poller.js` 预取（主页、日志页也预取），不等进入项目页。预取失败时，进入项目页显示错误与“重试”按钮；只有用户点击“重试”传 `{ force: true }` 才重新请求，成功后覆盖本页失败状态并写缓存。
- 若浏览器禁用或写满 `sessionStorage`，本页仍用内存结果；跨文档缓存失效时只能重新请求，属可接受降级。

### 4.2 数据契约

GitHub 原始字段到规范化对象的映射：

| 输出字段 | 来源 | 规则 |
|---|---|---|
| `name` | `name` | 原样字符串，渲染时只用 `textContent` |
| `description` | `description` | 可为 `null`；展示时空白或非字符串显示「暂无描述」 |
| `language` | `language` | 可为 `null`；展示时空值显示「未识别」 |
| `stars` | `stargazers_count` | 非负整数，默认 0；显示为不缩写的十进制整数 |
| `updatedAt` | `updated_at` | 保留原始 ISO 字符串；展示为访客本地时间 `YYYY-MM-DD HH:mm`，无效时「未知时间」 |
| `url` | `html_url` | 只接受 `https://github.com/...`，供仓名链接使用 |

排序：`updatedAt` 从新到旧，纯函数稳定排序。`sessionStorage` 值形如 `{ version: 1, savedAt: ISO 字符串, repos: NormalizedRepo[] }`，键名由 `js/config.js` 给出；读取时结构不合法就当作无缓存。

### 4.3 页面状态

- 加载中：清空列表，状态区显示「正在获取项目…」。
- 成功且非空：清空状态区，渲染卡片列表。
- 成功但为空：显示「暂无公开仓库」。
- 失败：清空列表，状态区显示错误摘要与“重试”按钮；不展示假数据、不显示旧缓存冒充新结果。
- 卡片展示名称（外链到仓库，新标签并 `rel="noopener noreferrer"`）、描述、语言、Star、更新时间，均由 DOM API 与 `textContent` 生成，不拼 `innerHTML`。

## 5. 开发者日志与本地工具

### 5.1 数据与界面

- 仅本机：`%LOCALAPPDATA%\jgdx-devlog\devlog.sqlite`（环境不可用时退回用户主目录下 `.jgdx-devlog`），绝不在仓库中。数据库由工具首次启动建表。
- 每条日志字段：`id`、标题、正文、发布时间、封面所属项目仓库名（可空）；`created_at`、`updated_at` 用于本地记录。正文是纯文本，保留换行，不支持 Markdown/HTML。发布时间默认当前本地时间，可在表单里修改。
- 工具是中文 Windows 桌面窗口程序，Tkinter 界面；左侧日志列表，右侧编辑标题、发布时间、封面项目下拉框、正文；操作有「新建」「保存」「删除」「刷新项目」「发布/上传」。状态栏给出结果。
- “保存”只写本地 SQLite；“发布/上传”自动先保存当前表单（校验失败则中止并提示；若当前只是全新空白表单则跳过保存），再把数据库里的全部日志按发布时间从新到旧整份生成上线页面并推送。删除日志后再次发布会从线上页面消失。
- 选择封面项目时，工具从 `jgdx` 公开仓库列表读取条目（含 Fork），用仓库名与默认分支拼接封面地址；原始 SQLite 与登录凭据不进仓库。

### 5.2 封面标准

详见 `docs/COVER_STANDARD.md`：仓库根目录固定文件名 `blog-cover.webp`，1280×720、静态 WebP、单文件不超过 300 KiB。工具下载并校验后内嵌为 `data:image/webp;base64,...`；缺失或不合格时给出警告并用项目名黄昏渐变兜底封面，不阻断发布。

### 5.3 发布流程

1. `buildDevlogPage` 从 SQLite 读取全部日志，读取 GitHub 仓库目录以取得各项目默认分支，逐条解析封面，生成完整 HTML 字符串与警告列表。
2. `writePageFile` 用 UTF-8、LF 换行原子写入项目根 `kfzrz.html`（先临时文件再替换）。
3. `commitAndPushPage` 只暂存并提交 `kfzrz.html`，普通推送到 `origin main`；没有差异就不产生空提交。任何一步失败都不强推、不改写其它文件，向界面返回明确错误。远程仓库与账号凭据建仓后配置，认证交给系统 Git Credential Manager，不在源码、数据库或配置中存 Token。

### 5.4 `kfzrz.html` 生成契约

- 生成结果必须是与 `zy.html`、`xm.html` 相同外壳的完整独立文档：相同样式与模块引用、相同壁纸 `iframe`、逐字相同的导航标记、标题「开发者日志 · jgdx」、`data-page="kfzrz"`、`data-view="kfzrz"`。
- 主体 `<section class="devlog-view">`：标题「开发者日志」、容器 `#devlog-list`。按发布时间从新到旧输出 `article.devlog-entry`。
- 每篇：`figure.devlog-cover`（有合法封面时为 `<img class="devlog-cover__image" alt="项目仓库名 封面">`；否则为 `.devlog-cover.devlog-cover--fallback` 内含项目名或 `jgdx` 的文字）；标题 `h2.devlog-entry__title`；`time.devlog-time` 的 `datetime` 为 ISO 值、文本为作者填写的 `YYYY-MM-DD HH:mm`；正文 `.devlog-entry__content` 为转义后的纯文本。
- 所有动态文字必须先转义；日志正文只做转义与 `white-space: pre-wrap`，不能当 HTML 插入。无日志时显示 `p.devlog-empty`「暂无日志」。
- 这是整份覆盖文件：任何导航或外壳变化都必须同步改工具里的 `render_devlog_page.py`，否则下次发布会回退页面结构。

## 6. 原子化约定

- 自写 JS/Python 文件原则上**一个文件只导出一个承担单一职责的函数**；能单独命名、单独测试的步骤不合并进调用方。纯配置数据、包标记 `__init__.py`、HTML、CSS、SQL 说明文件不属于函数模块。
- 每个文件顶部注释必须写明：职责、导出入口及签名、输入输出、依赖、边界/禁止事项、验收要点。
- 共用 DOM 标识与类名以本文件和各 HTML/CSS 注释为准，不在不同实现里另起名字。
- `taranto/` 不参与原子化改造；它是独立引入的壁纸工程，仅在用户明确要求下做过“移除立绘”裁剪。

## 7. 暂缓与未定

- 远程仓库的最终名字/URL、GitHub Pages 实际开启、真实推送认证：项目完成后再处理。
- 主页那一句文案：用户给出前不写例子、不写占位文案。
- 日志真实内容和封面仓库动作：由用户后续通过工具录入；当前已建标准与静态外壳。
- 样式已按深蓝黄昏、暖金、港口玻璃质感实现；真实浏览器 E2E 已通过（见第 8 节），截图存于 `docs/screenshots/`；逐页人工视觉复核未在本文档中记录。

## 8. 验证现状

已实测：

- 真实浏览器 E2E 12/12 通过（mock GitHub 响应）：样式懒加载、单导航高亮、回退/前进、F5 会话缓存、390px 移动端、失败重试；0 异常、0 错误日志。
- 移除立绘后真实 headless Edge 复核：壁纸启动自检 `audit=[]`、无 `#char`/立绘图片/立绘脚本/轮询器，壁纸与站点（mock API）均 0 异常、0 错误日志、无 4xx/5xx；站点截图已重新生成，`taranto/thumbnail.png` 已从无立绘画面重制。
- 开发者日志工具 `devlog-tool/pythonw.exe` 已启动，显示主窗口「开发者日志 · jgdx」；首次启动创建 `devlog.sqlite`（`user_version=1`，含 `entries` 表）；窗口可正常关闭。

未验证：

- 真实 GitHub API 联网取数（E2E 使用 mock）。
- GitHub Pages 上线与线上访问。
- 真实远端推送（项目尚非 git 仓库，远端未配置）。
- 真实项目封面下载与校验。
