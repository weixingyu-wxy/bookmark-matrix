# Traceability — Bookmark Matrix

**Every version of Bookmark Matrix is fully traceable.** This document is the
master index mapping every released version to its source code state, build
artifact, and distribution channels.

Last updated: 2026-12-15
Maintained by: Xingyu Wei (single-author)

---

## Quick reference: how to recover any version

| Want to... | Command |
|------------|---------|
| Get the latest stable source | `git clone git@github.com:weixingyu-wxy/bookmark-matrix.git` |
| Get a specific version's source | `git clone … && git checkout v1.4.2` |
| See what changed between versions | `git log --oneline v1.4.1..v1.4.2` |
| Download a specific version's ZIP | Go to https://github.com/weixingyu-wxy/bookmark-matrix/releases/tag/v1.4.0 |
| Verify a ZIP hasn't been tampered with | `Get-FileHash <zip> -Algorithm SHA256` and compare to table below |
| Roll back to an older version | `git checkout v1.4.0` (then re-load `src/` in `edge://extensions/`) |

---

## Version index

### v1.4.2 — 2026-12-15 (Prepared — not yet committed/published)

| Field | Value |
|-------|-------|
| **Trigger** | v1.4.1 解压试用 + 全面测试发现 6 处问题 |
| **Git commit** | _pending — working tree changes, not yet committed_ |
| **Git tag** | _pending (will be `v1.4.2`)_ |
| **GitHub release** | _pending_ |
| **Source ZIP** | `edge-bookmark-matrix-v1.4.2-src.zip` |
| **ZIP path** | `D:\AI_Agents\deliverables\edge-bookmark-matrix-v1.4.2-src.zip` |
| **ZIP size** | 72,528 bytes |
| **ZIP SHA256** | `fc4fd94821b0dc5c9e220dd70234b7b9fcc04250fcbec2a309aa6adbd80dc95d` |
| **Tests** | 270/270 passing (73 classifier + 23 io/meta + 25 stats + 71 health/board/notify + 42 themes/favicon + 19 quickswitcher + 17 classifier regression) |
| **Status** | Prepared locally; v1.4.1 still **In review** at Edge Partner Center (Live remains 1.3.0) |

**Fixes (see CHANGELOG [1.4.2]):**
- `notify.js`: `sample.map(b, i => …)` ReferenceError → notifications never fired
- `quickswitcher.js`: starred bookmarks matched every non-empty query
- `favicon.js`: inline `onload`/`onerror` violated MV3 CSP; fallback chain dead
- `notify.js`: out-of-window alarms were dropped forever instead of rescheduled
- `notify.js`: "还有 N 个" branch unreachable due to pre-truncation
- `background.js`: `onInstalled` now warms `review_cache`

---

### v1.4.1 — 2026-12-15 (previous — hotfix)

| Field | Value |
|-------|-------|
| **Trigger** | 用户反馈「分类不准确」；真实场景 28 例审计 17 例误判 |
| **Git commit** | `183ee89` |
| **Git tag** | `v1.4.1` (annotated, pushed → 183ee89) |
| **GitHub release** | https://github.com/weixingyu-wxy/bookmark-matrix/releases/tag/v1.4.1 (published 2026-12-15, notes = CHANGELOG v1.4.1) |
| **Source ZIP** | `edge-bookmark-matrix-v1.4.1-src.zip` |
| **ZIP path** | `D:\AI_Agents\deliverables\edge-bookmark-matrix-v1.4.1-src.zip` |
| **ZIP size** | 71,167 bytes |
| **ZIP SHA256** | `5c6592af0e562c69dde6f3f3d4666d1f6f0d25e51429d548e64014c21b1d55e7` |
| **Tests** | 245/245 passing (+17 classifier regression) |
| **Status** | Submitted to Edge Partner Center — **In review** (submitted 2026-12-15; package v1.4.1 verified Complete; Live remains 1.3.0) |
| **Edge Add-ons Product ID** | `83a53564-6b44-45b4-b53b-73c238e00519` |
| **Store ID** | `0RDCKFVBH1GM` |
| **CRX ID** | `ghbipolancdilbhcmcnlebafjpjhapam` |
| **Privacy policy URL** | `https://github.com/weixingyu-wxy/bookmark-matrix/blob/main/docs/privacy.md` (changed from unreachable `weixingyu-wxy.github.io/...` — GitHub Pages not enabled) |

**Root causes fixed:**

- Latin keywords matched without word boundaries → `ui`⊂build, `ide`⊂video,
  `mod`⊂model, `paper`⊂newspaper, `book`⊂booking
- Root-domain match overrode host-exact → `music.youtube.com` judged as video
- Domain+path entries were dead data (`amazon.com/kindle`, `openai.com/research`, `bing.com/maps`)
- Portal roots (`163.com`/`qq.com`/`126.com`/`live.com`/`naver.com`) in mail table
- ccTLD root heuristic broken for `www.gov.cn`

**Fix**: multi-signal scoring engine in `src/classifier.js` (see CHANGELOG [1.4.1]).

**Commits since v1.4.0:**

```
183ee89  v1.4.1: fix classifier accuracy (word boundaries + multi-signal scoring)
```

---

### v1.4.0 — 2026-08-05 (previous)

| Field | Value |
|-------|-------|
| **Git commit** | `3d45389` |
| **Git tag** | `v1.4.0` (annotated) |
| **GitHub release** | https://github.com/weixingyu-wxy/bookmark-matrix/releases/tag/v1.4.0 |
| **Source ZIP** | `edge-bookmark-matrix-v1.4.0-src.zip` |
| **ZIP path** | `D:\AI_Agents\deliverables\edge-bookmark-matrix-v1.4.0-src.zip` |
| **ZIP size** | 69,495 bytes |
| **ZIP SHA256** | _(see file: `releases/v1.4.0.sha256`)_ |
| **Tests** | 228/228 passing (73 classifier + 23 io/meta + 25 stats + 55 health/board/notify + 35 themes/favicon + 17 quickswitcher) |
| **Edge Add-ons Product ID** | `83a53564-6b44-45b4-b53b-73c238e00519` |
| **Store ID** | `0RDCKFVBH1GM` |
| **CRX ID** | `ghbipolancdilbhcmcnlebafjpjhapam` |
| **Status** | Never published — left **In draft** in Partner Center, superseded by v1.4.1 (2026-12-15) |

**Key changes since v1.3.0:**

- ⌨️ **Quick Switcher** (`Ctrl+Shift+B` / `Cmd+Shift+B`) — full-screen popup, fuzzy search
- 🌐 **i18n infrastructure** — `_locales/en/` + `_locales/zh_CN/` with `__MSG_*__` placeholders
- 📊 17 new unit tests for Quick Switcher
- 🐛 Fixed manifest `default_locale` validation (added `_locales/` directory)
- 🐛 Trimmed `_locales/en/extensionDescription` to fit Edge 132-char limit
- 📄 Added `docs/privacy.html` for GitHub Pages privacy policy
- 📝 Added `CHANGELOG.md` (this traceability system)

**Commits in this release (newest first):**

```
3d45389  v1.4.0: Quick Switcher (Ctrl+Shift+B) + 17 tests + CHANGELOG
9e627a9  Fix manifest: add _locales/ for default_locale=en validation
21cfada  Fix manifest: correct homepage_url to bookmark-matrix, add default_locale=en
```

---

### v1.3.0 — 2026-08-05 (Initial release)

| Field | Value |
|-------|-------|
| **Git commit** | `1b2432d` |
| **Git tag** | `v1.3.0` (annotated) |
| **GitHub release** | https://github.com/weixingyu-wxy/bookmark-matrix/releases/tag/v1.3.0 |
| **Source ZIP** | `edge-bookmark-matrix-v1.3.0-src.zip` |
| **ZIP path** | `D:\AI_Agents\deliverables\edge-bookmark-matrix-v1.3.0-src.zip` |
| **ZIP size** | 63,475 bytes |
| **ZIP SHA256** | _(see file: `releases/v1.3.0.sha256`)_ |
| **Tests** | 211/211 passing |
| **Status** | First public release; v1.4.0 supersedes |

**Key features:**

- 18-category auto-classifier (73 unit tests, 100% accuracy)
- Tags / Notes / Starred per bookmark
- Full-screen matrix page (new tab)
- Drag-to-sort categories
- Statistics (bar / donut / timeline / top domains)
- Health check (dead link + RSS feed detection)
- Periodic review (browser notifications)
- Kanban view (status + priority)
- 4 theme presets
- Smart favicon (LRU + base64 inline)
- Cross-device JSON sync
- Full-text search
- Optional PWA standalone version

**Commits in this release:**

```
1b2432d  v1.3.0: initial release with src, docs, and store assets
7615a68  v1.3.0: add DEPLOY.md, push.ps1, release.ps1 (release tooling)
3ef21d8  Add DEVELOPER_GUIDE.md (full lifecycle guide) + README links
```

---

## Update flow (for future versions)

Every future update follows this 6-step pipeline, designed so no step is
ambiguous and every artifact is independently verifiable:

```
┌──────────────────────────────────────────────────────────────────────┐
│  1. Code changes in src/                                            │
│     ↓                                                                │
│  2. Tests added/updated in tools/                                   │
│     ↓ (CI: node --test tools/test_*.js → all pass)                  │
│  3. Update CHANGELOG.md + TRACEABILITY.md (pre-release section)     │
│     ↓ (one commit: "v1.5.0: feature X + Y")                         │
│  4. git tag -a v1.5.0 <commit-sha> -m "..."                          │
│     ↓ (git push origin v1.5.0)                                      │
│  5. .\release.ps1 -Version "1.5.0"                                   │
│     - builds ZIP (scripts/build_zip.py, forward-slash)              │
│     - computes SHA256                                               │
│     - saves releases/v1.5.0.sha256                                  │
│     - gh release create v1.5.0 (clobber if exists)                  │
│  6. Update TRACEABILITY.md final section                            │
│     - commit "v1.5.0: traceability index updated"                   │
│     - push                                                           │
└──────────────────────────────────────────────────────────────────────┘
```

**Invariants guaranteed by this process:**

1. **Every release is git-tagged** with an annotated tag pointing to the exact commit.
2. **Every release has a SHA256 hash** stored in `releases/v<Version>.sha256` for tamper detection.
3. **Every release ZIP is in two places**:
   - `D:\AI_Agents\deliverables\edge-bookmark-matrix-v<Version>-src.zip` (local backup)
   - GitHub Release asset (public distribution)
4. **Every version's code can be checked out** via `git checkout v<Version>`.
5. **No orphan changes**: every local commit is either pushed or removed before the next release.

---

## Hotfix process (v1.4.1+)

When a tagged release has a bug that must be fixed in users' installed
extensions quickly, follow this discipline. **A hotfix is not a rewrite —
it is the smallest possible change that resolves a specific blocker.**

### When to hotfix (vs. defer to next minor)

| Severity | Example | Action |
|----------|---------|--------|
| **Critical** | Edge Partner Center rejects v1.4.0 with required changes | **hotfix v1.4.1** |
| **Critical** | Security/CSP/permission violation surfaced in review | **hotfix v1.4.1** |
| **Critical** | Extension crashes on startup, blocks all users | **hotfix v1.4.1** |
| **High** | Data loss or silent corruption reported by users | **hotfix v1.4.1** |
| **Medium** | Feature works but a UX bug reported by multiple users | defer to v1.5.0 |
| **Low** | Typo, cosmetic, single-user-only report | defer to v1.5.0+ |

### Hotfix rules (MUST follow)

1. **Minimal diff**. Hotfix commit only contains the fix. No refactors, no
   "while I'm in here" cleanups, no new features. This makes the diff
   auditable and reduces risk of new regressions.
2. **NEVER amend a tagged commit.** `git tag v1.4.0` is a fixed historical
   marker. The hotfix gets a new commit and a new tag `v1.4.1`.
3. **NEVER delete v1.4.0.** Old release stays on GitHub so users who
   already installed v1.4.0 can still download it (e.g. for offline install
   or downgrade testing).
4. **Tests must pass before tagging.** Run `node --test tools/test_*.js`
   and confirm all green. The hotfix test count is **at least** v1.4.0's
   count; ideally +1 new regression test for the bug being fixed.
5. **Version bump in manifest** (`src/manifest.json` `version` field) **AND**
   in `package.json` if present. Edge validates the manifest version
   matches the ZIP name, so both must agree.
6. **CHANGELOG.md gets a new entry** under a new "## [1.4.1] - YYYY-MM-DD"
   section, with a clear "Hotfix" tag and a reference to the original bug
   (Edge review note, GitHub issue, user report, etc.).
7. **TRACEABILITY.md gets a new section** documenting v1.4.1 the same way
   v1.4.0 is documented: commit SHA → tag → release → ZIP → SHA256.

### Hotfix workflow (6 steps)

```
┌──────────────────────────────────────────────────────────────────────┐
│  1. Reproduce & document                                            │
│     - Capture the Edge review note (or user report) verbatim        │
│     - Create a failing test that reproduces the bug                 │
│     - Add it to tools/test_<module>.js                              │
│     ↓                                                                │
│  2. Fix the bug (minimal change)                                    │
│     - Write the smallest fix that makes the new test pass           │
│     - Do NOT refactor unrelated code                                │
│     ↓ (CI: node --test tools/test_*.js → all pass, count ≥ v1.4.0)  │
│  3. Bump version in src/manifest.json (+package.json if any)        │
│     ↓                                                                │
│  4. Update CHANGELOG.md + add hotfix section                        │
│     ↓ (one commit: "v1.4.1: <one-line fix description>")            │
│  5. git tag -a v1.4.1 <commit-sha> -m "Hotfix: <what & why>"        │
│     ↓ (git push origin v1.4.1)                                      │
│  6. .\release.ps1 -Version "1.4.1"                                  │
│     - builds new ZIP, computes SHA256                               │
│     - gh release create v1.4.1 --notes-file releases/v1.4.1-notes.md│
│     - updates TRACEABILITY.md (new section, v1.4.1 row)              │
│     - commit "v1.4.1: traceability index updated"                   │
│     ↓                                                                │
│  7. Edge Partner Center                                              │
│     - Go to extension listing, click "Update"                       │
│     - Upload new ZIP                                                │
│     - In "What's new" field, summarize the hotfix in 1-2 sentences  │
│     - Click "Submit" (user does this manually, see project rule)    │
└──────────────────────────────────────────────────────────────────────┘
```

### Edge Partner Center-specific hotfix notes

- **Update vs. New submission**: For an existing listing, use the "Update"
  action — this skips the full review queue and uses the fast-track
  certification path. Available in Partner Center under
  "Extension overview" → "Update" button.
- **"What's new" field is mandatory** for updates. Without it, the
  submission fails validation. Keep it factual: "Fixed X. See CHANGELOG."
- **Version must increase** semver-wise. v1.4.0 → v1.4.1 = patch bump
  (bug fix). v1.4.0 → v1.5.0 = minor bump (new feature, even if it's
  small). v1.4.0 → v2.0.0 = major bump (breaking change).
- **Store description, screenshots, etc. can stay unchanged** in a hotfix.
  Only change what the bug requires.
- **Cert notes field** may need an updated entry explaining the fix. If
  Edge asked for a specific change, quote the original review note and
  describe exactly what was changed.

### Quick recovery if a hotfix is bad

If v1.4.1 itself has a bug discovered after release:

1. **Do NOT delete v1.4.1 from GitHub or amend its tag.** It stays.
2. Release v1.4.2 with the additional fix following the same hotfix flow.
3. In Partner Center, submit v1.4.2 as another update.

If a hotfix needs to be **withdrawn** (e.g. causes data loss in production):

1. In Partner Center, use "Unpublish" to take v1.4.1 off the store.
   v1.4.0 (the last known-good version) becomes the active listing.
2. Fix the bug → release v1.4.2 → resubmit.
3. Document the withdrawal in CHANGELOG.md so users understand why
   v1.4.1 was skipped.

### Hotfix record template (for the next hotfix — v1.4.2+)

`v1.4.1` used this template already (see the v1.4.1 section above). For the
next hotfix, fill in this block:

```
### v1.4.2 — YYYY-MM-DD (Hotfix)

| Field | Value |
|-------|-------|
| **Trigger** | <quote of Edge review note or user report> |
| **Git commit** | <sha> |
| **Git tag** | v1.4.1 (annotated) |
| **GitHub release** | https://github.com/weixingyu-wxy/bookmark-matrix/releases/tag/v1.4.1 |
| **Source ZIP** | edge-bookmark-matrix-v1.4.1-src.zip |
| **ZIP SHA256** | (see file: releases/v1.4.1.sha256) |
| **Tests** | N/N passing (was M/M in v1.4.0) |
| **Diff vs v1.4.0** | <one-line description of the change> |
| **Status** | <In Review / In Store / Withdrawn> |

**Commits since v1.4.0:**
<git log --oneline v1.4.0..v1.4.1>
```

---

## File layout for traceability artifacts

```
edge-bookmark-matrix/
├── TRACEABILITY.md                  ← this file (master index)
├── CHANGELOG.md                     ← human-readable change log
├── README.md                        ← project overview
│
├── releases/                        ← per-version artifacts
│   ├── v1.3.0.sha256                ← SHA256 of v1.3.0 ZIP
│   ├── v1.3.0-notes.md              ← release notes for v1.3.0
│   ├── v1.4.0.sha256                ← SHA256 of v1.4.0 ZIP
│   └── v1.4.0-notes.md              ← release notes for v1.4.0
│
├── src/                             ← extension source (this version)
├── tools/                           ← tests + generators
├── store/                           ← Edge Add-ons store materials
├── docs/                            ← privacy policy + GitHub Pages
├── standalone/                      ← PWA standalone version
│
├── .git/                            ← full git history (every commit)
└── push.ps1, release.ps1            ← release automation
```

---

## How to verify a downloaded ZIP

```powershell
# 1. Compute SHA256
Get-FileHash "D:\path\to\edge-bookmark-matrix-v1.4.0-src.zip" -Algorithm SHA256

# 2. Compare to the official hash in releases/v1.4.0.sha256
Get-Content "D:\path\to\repo\releases\v1.4.0.sha256"

# 3. If they match → ZIP is authentic
# 4. If they don't match → ZIP was tampered with, do not use
```

---

## Source-of-truth precedence

When in doubt, **the order of authority is**:

1. **Git commit SHA** (canonical — what the code actually is)
2. **Git tag** (human-friendly name pointing to commit)
3. **GitHub Release** (artifact + notes + ZIP)
4. **Local ZIP in `D:\AI_Agents\deliverables\`** (offline backup)
5. **CHANGELOG.md** (human-readable narrative, not authoritative)
6. **TRACEABILITY.md** (this file — index of above)
7. **README.md** (current state, not history)

If any of these disagree, the higher number wins. Most commonly this happens when
a ZIP was rebuilt without re-tagging — always re-tag the source commit and
re-compute the hash.

---

## Maintenance rules (MUST follow for every new version)

1. **NEVER** edit a tagged commit. If a tagged release has a bug, release a new
   patch version (v1.4.1) with the fix, not amend the old tag.
2. **NEVER** delete a tag. Tags are immutable historical markers.
3. **NEVER** delete a release on GitHub. Old releases stay for users on older
   Edge versions.
4. **ALWAYS** run all tests before tagging. A tagged commit with failing tests
   is a corrupted version.
5. **ALWAYS** update TRACEABILITY.md before tagging, so the tag points to a
   commit that already references itself in the index.
6. **ALWAYS** keep `D:\AI_Agents\deliverables\` ZIPs — they're the only
   offline-copy of every version that doesn't require GitHub to be online.

---

Author: Xingyu Wei
AI Use Statement: This traceability system was designed with assistance from
Mavis (MiniMax Code AI assistant) and reviewed by the author.
