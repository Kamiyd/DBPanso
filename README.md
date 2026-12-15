# 豆瓣盘搜（DBPanso）

一个开源的 Chromium 浏览器扩展。它可以自动识别豆瓣、IMDb、TMDB、烂番茄、Letterboxd 等国内外主流影视评分页的片名，搜索 Telegram 公开频道中的相关网盘链接，并在浏览器侧边栏展示结果。

![豆瓣盘搜侧边栏搜索结果预览](assets/dbpanso-readme-preview.webp)

> 本项目仅供学习和技术研究。请遵守目标站点的服务条款、版权要求及所在地法律法规，请勿用于传播未经授权的内容或谋利。

## 功能

- 自动识别国内外主流影视/动画评分页的片名、年份与原名，一键搜索；也可在扩展弹窗或侧边栏输入关键词
  - 支持站点：豆瓣、IMDb、TMDB、烂番茄（Rotten Tomatoes）、Letterboxd、Metacritic、Trakt、Bangumi 番组计划、MyAnimeList、AniList、猫眼电影、时光网
- 并发搜索已启用的 Telegram 公开频道，并在侧边栏聚合结果
- 识别网盘、磁力、电驴链接及部分提取码，并合并跨频道重复结果
- 按网盘类型、时间、相关度和 4K、HDR、REMUX 等规格筛选排序
- 管理搜索频道及频道搜索并发数

## 安装

扩展需要支持 `chrome.sidePanel` 的 Chromium 浏览器，建议使用 Chrome 114+ 或较新版本的 Edge。

1. 从 [Releases](https://github.com/kamiyd/DBPanso/releases/latest) 下载名称为 `DBPanso-v*-chrome.zip` 的安装包。
2. 解压 ZIP，保留解压后的扩展目录。
3. 打开 `chrome://extensions/`；Edge 用户打开 `edge://extensions/`。
4. 开启「开发者模式」。
5. 点击「加载已解压的扩展程序」。
6. 选择解压后包含 `manifest.json` 的目录。

GitHub 自动附带的 `Source code (zip)` 是源码快照；安装时请下载文件名带有 `-chrome` 的 Release 包。

## 使用

1. 确保当前网络可以访问 `t.me`。扩展使用浏览器的网络环境和系统代理。
2. 打开豆瓣、IMDb、TMDB、烂番茄、Letterboxd 等已支持站点的影片详情页。
3. 点击标题附近的片名搜索按钮；需要时可在悬停菜单中选择带年份、完整片名或原名/别名的搜索词。
4. 在右侧侧边栏查看、筛选和排序结果。
5. 点击结果中的网盘链接直接打开目标页面。

扩展弹窗和侧边栏都可以手动发起搜索。频道设置入口位于扩展弹窗和侧边栏右上角。

## 搜索与数据

1. 扩展对每个已启用频道请求 `https://t.me/s/<channel>?q=<keyword>`。
2. 在扩展内解析 Telegram 公开预览页，提取消息标题、时间、标签和链接。
3. 在本地完成关键词过滤、链接分类、提取码识别、去重和排序。

搜索由浏览器扩展直接完成，不使用 Telegram Bot API 或额外的搜索服务。频道配置、并发数、排序和音效偏好等设置保存在 `chrome.storage.local` 中。

## 链接状态说明

扩展只会选取部分候选网盘链接，通过 HTTP 响应检测其页面当时是否可访问。「可达」不等于网盘内的资源一定未过期；需要登录、遇到限流或无法确定时，会显示「需验证」、「暂不可用」或「无法判断」。磁力和电驴链接不进行页面状态检测。

## 频道来源

打开频道设置页时，扩展会读取 [PanSou Issue #4](https://github.com/fish2018/pansou/issues/4) 正文中维护的 Telegram 频道清单。本地缓存在 6 小时内有效，也可在设置页手动点击「更新」。

同步会向本地列表追加新频道，不会删除已有频道或覆盖用户设置的启停状态。

## 开源依赖与致谢

- [PanSou](https://github.com/fish2018/pansou) — Telegram 公开频道搜索、预览页解析、网盘链接识别和结果去重等功能设计的参考项目，MIT License
- [Cuelume](https://github.com/Danilaa1/cuelume) v0.2.2 — 扩展交互音效，MIT License；许可证位于 `vendor/cuelume/LICENSE`

## 开发

源码无需构建。克隆仓库后，可在浏览器扩展管理页开启开发者模式并加载项目根目录。

生成发布用 ZIP：

```bash
npm run package
```

输出位于 `dist/DBPanso-v<version>/` 和 `dist/DBPanso-v<version>-chrome.zip`。正式版本会在 GitHub Releases 中提供生产 ZIP 和 SHA-256 校验文件。

## 限制

- 只能读取 Telegram 公开频道的网页预览内容。
- Telegram 的频道搜索页只返回有限数量的结果。
- 频道过多或并发过高可能触发 `t.me` 的 HTTP 429 限流。
- 豆瓣热门列表、Telegram 搜索和链接状态都依赖相应站点当时可访问。
- 扩展需要访问豆瓣、Telegram、GitHub API 和已支持的网盘域名，具体权限以 `manifest.json` 为准。

## License

本项目以 [MIT License](LICENSE) 开源。第三方代码保留各自的版权和许可声明，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
