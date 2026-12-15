// test_classifier_regression.js — classifier v2 回归测试
// 锁定 2026-08 修复的三类误判:
//   1) 拉丁关键词无词边界 → 'ui'⊂build / 'ide'⊂video / 'mod'⊂model / 'paper'⊂newspaper / 'book'⊂booking
//   2) 根域匹配压过具体 host → music.youtube.com 被判成 video
//   3) 带路径的域名规则成了死数据 → amazon.com/kindle、openai.com/research、bing.com/maps
// 运行: node --test tools/test_classifier_regression.js

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'classifier.js'), 'utf8');
const ctx = {
  window: {},
  URL: require('url').URL,
  URLSearchParams: require('url').URLSearchParams,
};
vm.createContext(ctx);
vm.runInContext(code, ctx);
const C = ctx.window.BookmarkClassifier;

function cls(title, url) {
  return C.classify({ id: 'r', title, url });
}

test('word boundary: "ui" in "build" must not trigger design', () => {
  const r = cls('Release notes', 'https://example.com/build/2026');
  assert.notStrictEqual(r.category, 'design');
});

test('word boundary: "ide" in "video" must not trigger dev', () => {
  const r = cls('Video editor', 'https://example.com/video-editor');
  assert.notStrictEqual(r.category, 'dev');
});

test('word boundary: "mod" in "model"/"module" must not trigger game', () => {
  assert.notStrictEqual(cls('Product model', 'https://example.com/model/123').category, 'game');
  assert.notStrictEqual(cls('API module', 'https://example.com/module/api').category, 'game');
});

test('word boundary: "paper" in "newspaper" must not trigger learning', () => {
  const r = cls('Newspaper', 'https://example.com/newspaper');
  assert.notStrictEqual(r.category, 'learning');
});

test('word boundary: "book" in "booking" must not trigger reading', () => {
  const r = cls('Hotel', 'https://www.booking.com/hotel/abc');
  assert.notStrictEqual(r.category, 'reading');
});

test('word boundary: "guide" must not trigger dev via "ide"', () => {
  const r = cls('Tutorial guide', 'https://example.com/guide/dev');
  assert.strictEqual(r.category, 'learning');
});

test('host-exact beats root-domain: music.youtube.com → music', () => {
  assert.strictEqual(cls('YouTube Music', 'https://music.youtube.com/watch?v=abc').category, 'music');
});

test('domain+path rules are live: amazon.com/kindle → reading', () => {
  assert.strictEqual(cls('Kindle ebook', 'https://www.amazon.com/kindle/dp/B001').category, 'reading');
});

test('domain+path rules are live: openai.com/research → learning', () => {
  assert.strictEqual(cls('OpenAI Research', 'https://openai.com/research/gpt-5').category, 'learning');
});

test('domain+path rules are live: bing.com/maps → map', () => {
  assert.strictEqual(cls('Bing maps', 'https://www.bing.com/maps?q=x').category, 'map');
});

test('portal root domains are no longer mislabeled as mail', () => {
  assert.notStrictEqual(cls('网易新闻', 'https://www.163.com/').category, 'mail');
  assert.notStrictEqual(cls('腾讯', 'https://www.qq.com/').category, 'mail');
});

test('search engines classify as tools', () => {
  assert.strictEqual(cls('百度', 'https://www.baidu.com/').category, 'tools');
  assert.strictEqual(cls('Google', 'https://www.google.com/search?q=book').category, 'tools');
});

test('extractRootDomain handles common second-level ccTLD suffixes', () => {
  assert.strictEqual(C.extractRootDomain('www.bbc.co.uk'), 'bbc.co.uk');
  assert.strictEqual(C.extractRootDomain('www.example.com.cn'), 'example.com.cn');
  assert.strictEqual(C.extractRootDomain('news.sina.com.cn'), 'sina.com.cn');
});

test('hasKeyword is boundary-aware', () => {
  assert.strictEqual(C.hasKeyword('https://example.com/build', 'ui'), false);
  assert.strictEqual(C.hasKeyword('某 UI 设计', 'ui'), true);
  assert.strictEqual(C.hasKeyword('https://example.com/model', 'mod'), false);
  assert.strictEqual(C.hasKeyword('https://example.com/video', 'ide'), false);
});

test('path pattern: /play/video/123 → video', () => {
  assert.strictEqual(cls('播放页', 'https://example.com/play/video/123').category, 'video');
});

test('unknown site without signals falls back to other', () => {
  const r = cls('', 'https://weird-site-12345.xyz/');
  assert.strictEqual(r.category, 'other');
  assert.strictEqual(r.source, 'fallback');
  assert.strictEqual(r.confidence, 0);
});

test('user override still wins over everything', () => {
  const r = C.classify({ id: 'ov', title: 'GitHub', url: 'https://github.com/' }, { ov: 'learning' });
  assert.strictEqual(r.category, 'learning');
  assert.strictEqual(r.source, 'override');
  assert.strictEqual(r.confidence, 1.0);
});
