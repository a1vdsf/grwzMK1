# grwz 个人博客

> 当前状态：**站点与开发者日志工具源码已实现**；站点已在真实浏览器中完成 E2E 验证（mock GitHub 数据），开发者日志工具 `devlog-tool/pythonw.exe` 已在本机启动验证。
> 真实 GitHub API 联网、GitHub Pages 上线、真实远端推送、真实项目封面下载**尚未验证**，见下文“验证现状”。
> `taranto/` 是另一个 AI 交付的动态壁纸工程；2026-12-18 按用户要求撤下了立绘（DOM、样式、脚本、轮询器、立绘素材与图标均已移除），其余场景保持原样。

## 已锁定的方向

- 托管目标：GitHub Pages，`jgdx` 账号，`main` 分支根目录；远程仓库等项目完成后再建。
- 根入口 `index.html` 只立刻跳转到 `zy.html`，不显示导航。
- `zy.html`、`xm.html`、`kfzrz.html` 是三个独立外壳入口，各自带一份完全相同的导航标记。
- 站内切换采用 History API 的多入口外壳：只替换视图，常驻的 `taranto/` 实时壁纸不重载。
- 先启动壁纸；就绪后前景淡入；失败或超时使用同色系兜底背景，绝不让内容永久隐藏。
- 项目列表只读 `jgdx` 名下公开仓库，一次 API 请求最多 100 个；`sessionStorage` 按标签页会话缓存。
- 开发者日志由本机 Windows 桌面工具维护：本地 SQLite 是底稿，点“发布/上传”时工具整份生成 `kfzrz.html`，只提交并覆盖远端这一份文件。

## 本地预览

页面使用 ES Modules（`js/main.js`），必须通过 HTTP 访问，不能直接双击 HTML（`file://` 下模块与站内 `fetch` 不可用）。在项目根目录执行：

```powershell
python -m http.server 8765
```

然后在浏览器打开 `http://localhost:8765/`（会跳到 `zy.html`），或直接访问 `http://localhost:8765/xm.html`、`http://localhost:8765/kfzrz.html`。
项目列表需要联网才能取到 GitHub 数据；断网时页面会显示错误与“重试”按钮，属预期行为。

## 站点预览

以下截图保存在 [`docs/screenshots/`](docs/screenshots/)，由真实浏览器 E2E 运行产生（数据源为 mock GitHub 响应）：

- 壁纸无立绘预览：[wallpaper.png](docs/screenshots/wallpaper.png)
- 主页：[home.png](docs/screenshots/home.png)
- 项目列表：[projects.png](docs/screenshots/projects.png)
- 项目列表失败状态：[projects-error.png](docs/screenshots/projects-error.png)
- 项目列表失败后重试：[projects-retry.png](docs/screenshots/projects-retry.png)
- 项目列表移动端（390px）：[projects-mobile.png](docs/screenshots/projects-mobile.png)
- 开发者日志：[devlog.png](docs/screenshots/devlog.png)
- 开发者日志带内容示例（真实生成页，示例数据）：[devlog-sample.png](docs/screenshots/devlog-sample.png)
- 开发者日志移动端（390px）：[devlog-mobile.png](docs/screenshots/devlog-mobile.png)

## 目录

| 路径 | 用途 |
|---|---|
| `index.html`、`zy.html`、`xm.html`、`kfzrz.html` | 四个页面入口；`kfzrz.html` 发布后由日志工具整份生成覆盖 |
| `reset.css`、`theme.css`、`layout.css`、`navbar.css`、`wallpaper-layer.css` | 公共样式模块 |
| `zy.css`、`xm.css`、`kfzrz.css` | 三个页面自己的组件样式（站内切页时按需懒加载） |
| `poller.js` | 浏览器项目列表取数入口（会话级一次的编排） |
| `js/` | 原子化 ES 模块：启动、路由（含 `js/router/activate-page-styles.js` 页面样式懒加载）、壁纸门控、仓库取数/缓存/格式化/渲染 |
| `devlog-tool/` | 开发者日志本机工具（独立目录，不随网站发布）：可运行 `pythonw.exe`、快捷方式 `开发者日志工具.lnk`、源码 `source/`，说明见 [devlog-tool/README.md](devlog-tool/README.md) |
| `docs/ARCHITECTURE.md` | 口径、运行流程、模块边界与验收要点 |
| `docs/COVER_STANDARD.md` | 项目封面文件标准（`blog-cover.webp`，1280×720） |
| `docs/screenshots/` | 站点与日志页的 E2E 截图 |
| `taranto/` | 已交付的 Lively Web 动态壁纸工程；按用户要求移除立绘后保留纯场景（云、浪、舰机、城市、灯塔等） |

## 开发者日志工具

工具独立位于 `devlog-tool/`，整个目录被 `.gitignore` 的 `/devlog-tool/` 忽略，不随网站发布。原 `tool/` 目录已不存在。接手测试说明见 [devlog-tool/README.md](devlog-tool/README.md)。

- 运行：双击 `devlog-tool/开发者日志工具.lnk`，或直接运行 `devlog-tool/pythonw.exe`。已验证窗口标题为「开发者日志 · jgdx」。
- 源码运行（需要 Python 3 与标准库 Tkinter，无第三方运行依赖）：进入 `devlog-tool/source/` 执行 `python entry.py`。
- 打包（仅构建时需要 PyInstaller，在 `devlog-tool/source/` 执行）：

  ```powershell
  python -m PyInstaller --noconfirm --distpath dist --workpath build devlog.spec
  ```

  中间文件在 `devlog-tool/source/build/`，产物在 `devlog-tool/source/dist/`，两者均已列入 `.gitignore`。本机运行时需把产物放到 `devlog-tool/` 下并命名为 `pythonw.exe`，详见 [devlog-tool/source/README.md](devlog-tool/source/README.md)。
- 数据位置：`%LOCALAPPDATA%\jgdx-devlog\devlog.sqlite`（环境变量不可用时为 `~/.jgdx-devlog/devlog.sqlite`），首次启动自动建库。该数据库不进入仓库、不随网站发布。
- 发布：工具先保存当前表单，再把全部日志整份生成项目根的 `kfzrz.html`，只提交并推送这一份文件到远端 `main`。认证交给本机 Git Credential Manager，源码与数据库中不含任何 Token。当前项目还不是 git 仓库、远端未配置，因此发布尚未做真实推送。

## 封面标准

项目封面文件标准见 [`docs/COVER_STANDARD.md`](docs/COVER_STANDARD.md)：仓库根目录固定文件名 `blog-cover.webp`，静态 WebP，恰为 1280×720，体积不超过 300 KiB。缺失或不合格时工具给出具体提示并使用黄昏渐变兜底封面，不阻断发布。

## 验证现状

已实测：

- 真实浏览器 E2E **12/12 通过**（mock GitHub 响应）：覆盖页面样式懒加载、单导航高亮、回退/前进、F5 会话缓存、390px 移动端、失败重试；过程中 0 异常、0 错误日志。截图见 `docs/screenshots/`。
- 开发者日志工具最终产物 `devlog-tool/pythonw.exe` 已启动，显示主窗口「开发者日志 · jgdx」；首次启动创建 `devlog.sqlite`（`user_version=1`，含 `entries` 表）；窗口可正常关闭。

未验证（请勿视为已完成）：

- 真实 GitHub API 联网取数（站点 E2E 使用 mock 数据）。
- GitHub Pages 上线与线上访问效果。
- 真实远端推送：项目目前没有 `.git` 仓库，远程仓库名与地址未定，尚未建仓、尚未推送。
- 真实项目封面下载与校验（工具的封面链路未对真实仓库验证）。

## 下一步（由用户执行）

1. 录入主页那一句话（`zy.html` 的 `#home-sentence` 目前为空）。
2. 确定远程仓库名与地址，建仓后在本机配置远端与 Git 凭据。
3. 在工具中完成一次完整界面操作，并运行一次发布流程，验证推送与线上页面。
