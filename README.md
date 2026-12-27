# 豆瓣盘搜（DBPanso）

一个开源的 Chromium 浏览器扩展。它可以自动识别豆瓣、IMDb、TMDB、烂番茄、Letterboxd 等国内外主流影视评分页的片名，搜索 Telegram 公开频道中的相关网盘链接，并在浏览器侧边栏展示结果。

![豆瓣盘搜侧边栏搜索结果预览](assets/dbpanso-readme-preview.webp)

> 本项目仅供学习和技术研究。请遵守目标站点的服务条款、版权要求及所在地法律法规，请勿用于传播未经授权的内容或谋利。

## 功能

- 自动识别国内外主流影视/动画评分页的片名、年份与原名，自动展示最多 3 条精选网盘链接；也可在扩展弹窗或侧边栏输入关键词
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
3. 标题附近会自动展示精选网盘链接，点击即可打开；点击标题可展开/收起完整原帖标题，点击「精选资源」可收起列表。点击右侧放大镜按钮即可直接打开侧边栏搜索全部已启用频道（优先搜索中文片名，无结果时自动改搜匹配英文名）。按钮和资源卡会跟随网页区域的亮暗配色。
4. 在右侧侧边栏查看、筛选和排序结果。
5. 点击结果中的网盘链接直接打开目标页面。

扩展弹窗和侧边栏都可以手动发起搜索。频道设置入口位于扩展弹窗和侧边栏右上角。

## 自动展示

默认开启，可在频道管理页关闭。打开支持的详情页后，插件会将片名发送给 Telegram，优先查询 yunpanx、Quark_Movies、bdwpzhpd、Aliyun_4K_Movies、Oscar_4Kmovies、QukanMovie、Lsp115、SharePanFilms 等活跃频道。若有频道未启用，会依次从其余已启用频道补足，最多查询 8 个。排除不同年份和续集后，按发布时间最新优先（降低失效概率），同时间再看同年匹配与画质，并优先展示不同网盘。相同标题的链接合并到同一张资源卡中。网页卡片上的画质标签用于展示，侧边栏中可点击标签筛选。链接未逐条验证，可能失效或匹配到同名作品。

IMDb、TMDB、烂番茄、Letterboxd、Metacritic、Trakt、MyAnimeList 和 AniList 的英文片名会先通过豆瓣电影搜索匹配中文名。IMDb 优先查询影片编号，其他情况下向豆瓣发送片名，在本地核对原名和网页提供的年份。匹配不唯一或豆瓣不可用时沿用原片名。中文查询成功但没有匹配链接时，会用英文再查一次。点击放大镜按钮搜索全部频道时，也会沿用同样的中文优先、无结果自动回退英文的策略。

同一浏览器会话内，片名、年份和所选频道一致时复用结果。最多缓存 80 条查询，有结果保留 30 分钟，无匹配保留 5 分钟，全部请求失败时不缓存。自动查询不会写入手动搜索历史。手动搜索始终重新查询所有已启用频道。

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
