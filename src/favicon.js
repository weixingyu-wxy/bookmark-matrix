// favicon.js — 网站图标获取
// 主方案: chrome-extension://<id>/_favicon/?pageUrl=...&size=32
// 回退 1: https://<host>/favicon.ico
// 回退 2: 字母占位

(function (global) {
  'use strict';

  const FAVICON_SIZE = 32;

  // 主 URL — Chrome / Edge 110+ 支持 chrome-extension://<id>/_favicon/
  function getFaviconUrl(pageUrl, size) {
    if (!pageUrl) return null;
    try {
      const extId = (global.chrome && chrome.runtime && chrome.runtime.id) || 'unknown';
      return `chrome-extension://${extId}/_favicon/?pageUrl=${encodeURIComponent(pageUrl)}&size=${size || FAVICON_SIZE}`;
    } catch (e) {
      return null;
    }
  }

  // 回退 URL — 直接读 host 的 /favicon.ico
  function getHostFaviconUrl(pageUrl) {
    try {
      const u = new URL(pageUrl);
      return `${u.protocol}//${u.host}/favicon.ico`;
    } catch (e) {
      return null;
    }
  }

  // 首字母 (用于失败回退)
  function getLetter(title, url) {
    const source = (title || url || '').trim();
    if (!source) return '?';
    // 优先中文首字
    const first = source[0];
    return first.toUpperCase();
  }

  // 字母颜色 (从字符串 hash)
  function getLetterColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 60%, 55%)`;
  }

  // 渲染 favicon HTML (img + 回退 letter)
  // pageUrl / title / host 用于回退
  // 注意: 不写内联 onload/onerror —— MV3 扩展页 CSP (script-src 'self') 会拦截内联事件处理器
  function renderFaviconHtml(pageUrl, title, opts = {}) {
    const size = opts.size || 18;
    const main = getFaviconUrl(pageUrl, size) || '';
    const fallback = getHostFaviconUrl(pageUrl) || '';
    const letter = getLetter(title, pageUrl);
    const letterColor = getLetterColor(pageUrl || title || 'x');
    return `<span class="favicon-wrap" style="width:${size}px;height:${size}px;background:${letterColor};" data-letter="${escapeAttr(letter)}">
      <img class="favicon" src="${escapeAttr(main)}" data-fallback="${escapeAttr(fallback)}" alt="" loading="lazy" />
    </span>`;
  }

  // 隐藏 img 并显示首字母占位
  function showLetterFallback(img) {
    if (!img) return;
    img.style.display = 'none';
    const wrap = img.parentNode;
    if (wrap && wrap.classList) wrap.classList.add('letter-shown');
  }

  // 图片加载失败/空图时的回退链: host favicon.ico -> 首字母
  function handleFaviconError(img) {
    if (!img) return;
    if (img._fallbackTried) { showLetterFallback(img); return; }
    const fb = img.dataset && img.dataset.fallback;
    if (fb) {
      img._fallbackTried = true;
      img.src = fb;
    } else {
      showLetterFallback(img);
    }
  }

  // 事件委托: 在 document 捕获阶段监听 img 的 load/error (资源事件不冒泡, 但可被捕获)
  function handleFaviconEvent(e) {
    const img = e && e.target;
    if (!img || !img.classList || !img.classList.contains('favicon')) return;
    if (e.type === 'load') {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) handleFaviconError(img);
    } else if (e.type === 'error') {
      handleFaviconError(img);
    }
  }

  function installFaviconListeners(doc) {
    const d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || typeof d.addEventListener !== 'function') return false;
    if (d.__bmFaviconListeners) return true;
    d.addEventListener('error', handleFaviconEvent, true);
    d.addEventListener('load', handleFaviconEvent, true);
    d.__bmFaviconListeners = true;
    return true;
  }

  // favicon.js 在 popup.js/newtab.js 之前加载且早于任何卡片渲染, 此时安装委托即可覆盖后续所有卡片
  installFaviconListeners();

  function escapeAttr(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  global.BookmarkFavicon = {
    getFaviconUrl,
    getHostFaviconUrl,
    getLetter,
    getLetterColor,
    renderFaviconHtml,
    handleFaviconError,
    installFaviconListeners,
  };
})(typeof window !== 'undefined' ? window : this);
