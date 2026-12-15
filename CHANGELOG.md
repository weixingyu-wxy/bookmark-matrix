# Changelog

All notable changes to Bookmark Matrix are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.4.1] - 2026-12-15

### Fixed — 分类准确度

重写 `src/classifier.js` 的打分引擎（多信号打分 + 词边界 + 域名路径规则）：

- **拉丁关键词无词边界** — `ui` 命中 `build`、`ide` 命中 `video`/`guide`、`mod` 命中 `model`/`module`、`paper` 命中 `newspaper`、`book` 命中 `booking` 等大量误判。现在拉丁关键词必须落在词边界上，中文关键词保持子串匹配。
- **根域匹配压过具体 host** — `music.youtube.com` 被 `youtube.com` 的根域规则判成「视频」。现在改为按信号打分：host 精确(95) > 根域(90)，host 命中优先。
- **带路径的域名规则是死数据** — `amazon.com/kindle`、`openai.com/research`、`bing.com/maps`、`kaggle.com/learn`、`apple.com/shop` 等此前永远不会命中（只拿 host 比对）。现在按 host + 路径前缀匹配（权重 100，最高）。
- **门户根域误判成邮箱** — `163.com`、`qq.com`、`126.com`、`live.com`、`naver.com` 从邮箱域名表移除，只保留真实邮箱 host；搜索引擎（google/baidu/bing/duckduckgo/sogou/so）归入「工具」。
- **ccTLD 根域启发式** — 换成常见的二级公共后缀表（com.cn / co.uk / com.hk 等）。
- **新增 URL 路径模式** — `/watch`、`/video`、`/cart`、`/checkout`、`/tutorial`、`/course`、`/book`、`/news`、`/maps` 等路径前缀信号。
- **信号优先级** — 覆盖 > 域名+路径(100) > host 精确(95) > 根域(90) > 路径模式(40) > URL 关键词(20) > 标题关键词(15) > fallback。

### Added
- `tools/test_classifier_regression.js` — 17 条回归测试，锁定上述误判。

### Changed
- Total tests: 228 → 245

## [1.4.0] - 2026-08-05

### Added
- **Quick Switcher** (`Ctrl+Shift+B` / `Cmd+Shift+B` on Mac)
  - Full-screen popup window, opens on any tab via `chrome.commands`
  - Fuzzy search across title / URL / domain / tags / notes
  - Smart ranking: exact (1000) > starts (500) > contains (200) > URL (100) > domain exact (150) > tags (80) > fuzzy (30) > star (+5)
  - Keyboard nav: Up/Down move, Enter open, Ctrl+Enter background open, Esc close
  - Mouse hover changes active item
  - Window reuse: focuses existing window instead of opening duplicate
  - 17 unit tests covering fuzzyMatch, extractDomain, scoreBookmark, search, highlight
- New files: `src/quickswitcher.html`, `src/quickswitcher.css`, `src/quickswitcher.js`
- New test: `tools/test_quickswitcher.js` (17 tests)

### Changed
- Total tests: 211 → 228
- `src/background.js` added `chrome.commands.onCommand` handler
- `src/manifest.json` added `commands.open-quick-switcher` binding

### Fixed
- `quickswitcher.js`: `b.meta.tags` no longer throws when `b.meta` is undefined (default to empty)
- `extractDomain` test now correctly handles `URL` global in VM sandbox

## [1.3.0] - 2026-08-04

### Added
- Smart favicon system (`src/favicon.js`): offline LRU cache + multi-source fallback + base64 inline
- 4 themes: Dark, Light, Solarized, Nord (`src/themes.js`)
- 6 promo images for Edge Add-ons store (300x300 / 440x280 / 1400x560 + 6 screenshots)
- Privacy policy on GitHub Pages: `weixingyu-wxy.github.io/bookmark-matrix/privacy.html`
- Full store submission materials: `store/listing-zh-CN.txt`, `store/listing-en.txt`

### Changed
- Total tests: 176 → 211 (35 new in `test_themes_favicon.js`)
- Stats sidebar now fixed in DOM (no longer swapped during view mode change)
- Manifest `default_locale: "en"` (was removed for v1.2.0, re-added)
- Manifest `homepage_url` corrected to bookmark-matrix (was xiuxian-world placeholder)

### Fixed
- Multiple favicon race conditions under concurrent loads
- Stats card flickering on theme switch
- Manifest validation: `default_locale` mismatch with `_locales/en/messages.json`

## [1.2.0] - 2026-08-02

### Added
- **Health check** (`src/health.js`): dead link detection via HEAD request, RSS feed discovery + validation
- **Periodic review** (`src/notify.js`): `chrome.alarms` + `chrome.notifications` to remind about stale bookmarks
- **Kanban view** (`src/board.js`): drag-and-drop status (inbox/reading/todo/done/archive) + priority (high/med/low)
- **PWA standalone** (`standalone/`): full HTML app deployable to Netlify/GitHub Pages, with chrome.* API polyfill
- **Edge bookmark import** (Netscape Bookmark File Format parser)

### Changed
- Total tests: 73 → 176 (103 new tests in test_health_board_notify.js + test_io_meta.js + test_stats.js)

## [1.1.0] - 2026-07-30

### Added
- Tags / notes / starred per bookmark (stored in `chrome.storage.local`)
- Full-screen matrix page (new tab override)
- Statistics: bar chart (by category), donut (by host), timeline (by dateAdded), top domains
- JSON import / export for cross-device sync
- Drag-to-reorder categories

## [1.0.0] - 2026-07-28

### Added
- 18-category auto-classifier (offline, keyword + domain rules)
- Popup UI (800x600) with search, filter, sort
- Initial release: 73 classifier tests, 100% pass
