/**
 * 多站点影视详情页注入脚本 v1.7.1
 * 依赖先加载的 content/sites.js；音效模块通过动态 import 加载。
 */
(function () {
  "use strict";

  if (window.__dbPansoInject) return;
  window.__dbPansoInject = true;
  window.__dbPansoDouban = true;
  document.documentElement.setAttribute("data-dbp", "1.7.1");

  var sites = window.__dbPansoSites;
  if (!sites) return;

  var contentSound = null;
  var contentSoundReady = null;

  function initContentSound() {
    if (contentSoundReady) return contentSoundReady;

    try {
      var soundUrl = chrome.runtime.getURL(
        "lib/sound.js?content=20260806-search-button-1"
      );
      contentSoundReady = import(soundUrl)
        .then(function (module) {
          return module.initSound();
        })
        .then(function (controller) {
          contentSound = controller;
          return controller;
        })
        .catch(function () {
          // 页面音效是增强项，模块加载失败不应影响页面按钮本身。
          return null;
        });
    } catch (e) {
      contentSoundReady = Promise.resolve(null);
    }

    return contentSoundReady;
  }

  function playContentSound(name, options) {
    if (contentSound) {
      contentSound.play(name, options);
      return;
    }

    initContentSound().then(function (controller) {
      if (controller) controller.play(name, options);
    });
  }

  /** 内联 DBP Precision Icons 路径 */
  var ICON_PATHS = {
    search:
      '<circle class="dbp-icon-tone" cx="10.5" cy="10.5" r="7" /><circle cx="10.5" cy="10.5" r="7" /><path d="m15.75 15.75 4.75 4.75" />',
    "chevron-down": '<path d="m6.5 9.25 5.5 5.5 5.5-5.5" />',
  };

  function iconHtml(name, opts) {
    opts = opts || {};
    var size = opts.size != null ? opts.size : 16;
    var color = opts.color || "currentColor";
    var strokeWidth = opts.strokeWidth != null ? opts.strokeWidth : (size <= 14 ? 1.9 : 1.8);
    var className = opts.className ? " " + opts.className : "";
    var paths = ICON_PATHS[name] || ICON_PATHS.search;
    return (
      '<svg class="dbp-icon dbp-icon--round' +
      className +
      '" xmlns="http://www.w3.org/2000/svg" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="' +
      color +
      '" stroke-width="' +
      strokeWidth +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      paths +
      "</svg>"
    );
  }

  function buildExtraction() {
    try {
      return sites.extractFromPage(document, location.href);
    } catch (e) {
      return null;
    }
  }

  function buildPayload() {
    var extracted = buildExtraction();
    return extracted ? extracted.payload : null;
  }

  function payloadSignature(payload) {
    if (!payload) return "";
    return [
      payload.source || "",
      location.pathname,
      payload.kw || "",
      payload.year || "",
      payload.fullTitle || "",
      payload.altTitle || "",
    ].join("|");
  }

  // 优先遵循标题所在区域，避免用系统深色偏好覆盖始终亮色的网站。
  function pageTheme(bar) {
    const darkDefault = ["letterboxd", "imdb", "trakt"].includes(bar.dataset.dbpSite);
    for (let node = bar.parentElement; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      const rgb = style.backgroundColor.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/);
      if (rgb && Number(rgb[4] ?? 1) >= 0.72) {
        const lightness = 0.213 * rgb[1] + 0.715 * rgb[2] + 0.072 * rgb[3];
        return lightness < 140 ? "dark" : "light";
      }
      const theme = node.dataset.theme || node.dataset.colorMode || style.colorScheme;
      if (theme === "dark" || theme === "light") return theme;
      if (style.backgroundImage !== "none") {
        const ink = style.color.match(/^rgb[a]?\((\d+), (\d+), (\d+)/);
        if (ink && Number(ink[1]) + Number(ink[2]) + Number(ink[3]) > 500) return "dark";
      }
    }
    return darkDefault ? "dark" : "light";
  }

  let themeTimer;
  function updateTheme() {
    const bar = document.getElementById("dbpanso-bar");
    if (!bar) return;
    const theme = pageTheme(bar);
    for (const el of [bar, document.getElementById("dbpanso-preview"), document.getElementById("dbpanso-toast")]) {
      if (el && el.dataset.dbpTheme !== theme) el.dataset.dbpTheme = theme;
    }
  }

  function scheduleTheme() {
    clearTimeout(themeTimer);
    themeTimer = setTimeout(updateTheme, 180);
  }

  const themeObserver = new MutationObserver(scheduleTheme);
  function trackTheme(bar) {
    themeObserver.disconnect();
    for (let node = bar.parentElement; node; node = node.parentElement) {
      themeObserver.observe(node, {
        attributes: true, attributeFilter: ["class", "style", "data-theme", "data-color-mode", "data-bs-theme"],
      });
    }
    updateTheme();
  }

  function removePreview() {
    document.getElementById("dbpanso-preview")?.remove();
  }

  function removeInjected() {
    themeObserver.disconnect();
    removePreview();
    var bar = document.getElementById("dbpanso-bar");
    if (bar) bar.remove();
  }

  function showToast(text, isError) {
    var el = document.getElementById("dbpanso-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "dbpanso-toast";
      document.body.appendChild(el);
    }
    updateTheme();
    el.textContent = text;
    el.className = "dbp-toast" + (isError ? " error" : "");
    el.classList.add("show");
    clearTimeout(el.__timer);
    el.__timer = setTimeout(function () {
      el.classList.remove("show");
    }, 2600);
  }

  function setButtonsBusy(busy) {
    document
      .querySelectorAll("#dbpanso-bar .dbp-btn")
      .forEach(function (btn) {
        btn.disabled = !!busy;
      });
  }

  function isExtensionAlive() {
    try {
      return Boolean(chrome.runtime && chrome.runtime.id);
    } catch (e) {
      return false;
    }
  }

  function isContextInvalidated(err) {
    var msg = err && err.message ? err.message : String(err || "");
    return /context invalidated|Extension context/i.test(msg);
  }

  function toastReloadPage() {
    showToast("插件已更新，请刷新本页后再试 (⌘R / F5)", true);
  }

  function search(payload) {
    if (!payload || !payload.kw) {
      showToast("未能识别影片标题", true);
      return;
    }

    if (!isExtensionAlive()) {
      toastReloadPage();
      return;
    }

    var finalPayload = Object.assign({}, payload, { fromPage: true });

    playContentSound("searchStart", { force: true });
    showToast(
      finalPayload.lookupTitlePayload
        ? "正在匹配片名并搜索…"
        : "正在搜索「" + finalPayload.kw + "」…"
    );
    setButtonsBusy(true);

    try {
      chrome.runtime.sendMessage(
        { type: "OPEN_SEARCH", payload: finalPayload },
        function (res) {
          setButtonsBusy(false);
          try {
            if (!isExtensionAlive()) {
              toastReloadPage();
              return;
            }
            var err = chrome.runtime.lastError;
            if (err) {
              if (isContextInvalidated(err.message)) {
                toastReloadPage();
                return;
              }
              showToast("扩展无响应，请刷新页面后重试", true);
              return;
            }
            if (!res || !res.ok) {
              showToast(
                res && res.error ? "打开失败: " + res.error : "无法打开搜索面板",
                true
              );
              return;
            }
            showToast(res.mode === "popup" ? "已打开搜索窗口" : "已打开侧边栏");
          } catch (e) {
            if (isContextInvalidated(e)) toastReloadPage();
            else showToast("扩展通信失败，请刷新页面", true);
          }
        }
      );
    } catch (e) {
      setButtonsBusy(false);
      if (isContextInvalidated(e)) toastReloadPage();
      else showToast("扩展通信失败，请刷新页面", true);
    }
  }

  function makeBtn(label, iconName, className, onClick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dbp-btn" + (className ? " " + className : "");
    var iconColor =
      className && className.indexOf("primary") !== -1
        ? "currentColor"
        : "#10b981";
    btn.innerHTML = iconHtml(iconName, {
      size: 14,
      color: iconColor,
      strokeWidth: 1.95,
      className: "dbp-btn-icon",
    });
    if (btn.classList.contains("primary")) {
      btn.setAttribute("aria-label", label);
    } else {
      const labelEl = document.createElement("span");
      labelEl.className = "dbp-btn-label";
      labelEl.textContent = label;
      btn.appendChild(labelEl);
    }
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function hasHan(value) {
    return /\p{Script=Han}/u.test(String(value || ""));
  }

  function hasLatin(value) {
    return /\p{Script=Latin}/u.test(String(value || ""));
  }

  function buildSearchPayload(payload, resolvedChinese) {
    if (!payload || !payload.kw) return null;
    var trailing =
      sites.extractTrailingTitle
        ? sites.extractTrailingTitle(payload.fullTitle, payload.kw)
        : "";
    var englishTitle = sites.extractEnglishTitle
      ? sites.extractEnglishTitle(
          [payload.altTitle, payload.original, trailing, payload.kw],
          []
        )
      : "";
    var chinese = sites.cleanText(resolvedChinese);

    if (chinese && hasHan(chinese)) {
      var fallback =
        englishTitle &&
        sites.normalizeTitleForCompare(englishTitle) !==
          sites.normalizeTitleForCompare(chinese)
          ? englishTitle
          : "";
      return Object.assign({}, payload, {
        kw: chinese,
        fallbackKw: fallback,
        lookupTitlePayload: null,
      });
    }

    if (hasHan(payload.kw)) {
      var cnFallback =
        englishTitle &&
        sites.normalizeTitleForCompare(englishTitle) !==
          sites.normalizeTitleForCompare(payload.kw)
          ? englishTitle
          : "";
      return Object.assign({}, payload, {
        kw: payload.kw,
        fallbackKw: cnFallback,
        lookupTitlePayload: null,
      });
    }

    // 英文/外文站尚未拿到豆瓣中文译名时，交由侧边栏先匹配中文、无结果再回退英文
    return Object.assign({}, payload, {
      kw: payload.kw,
      fallbackKw: englishTitle || (hasLatin(payload.kw) ? payload.kw : ""),
      lookupTitlePayload: hasLatin(payload.kw) ? titlePayload(payload) : null,
    });
  }

  function insertAtAnchor(bar, anchor) {
    if (!anchor || !anchor.element || !anchor.element.parentElement) return false;
    var el = anchor.element;
    if (anchor.position === "append") {
      el.appendChild(bar);
      return true;
    }
    if (anchor.position === "before") {
      el.parentElement.insertBefore(bar, el);
      return true;
    }
    el.parentElement.insertBefore(bar, el.nextSibling);
    return true;
  }

  function titlePayload(payload) {
    const { kw, year, source, original, altTitle } = payload;
    const imdbId = source === "imdb" ? location.pathname.match(/\/title\/(tt\d+)/i)?.[1] : undefined;
    return { kw, year, source, original, altTitle, imdbId };
  }

  const titleHandlers = new WeakMap();
  const resolvedChineseByBar = new WeakMap();

  function mountPreview(bar, payload) {
    if (!isExtensionAlive()) return;
    const host = document.createElement("div");
    host.id = "dbpanso-preview";
    const toggle = bar.querySelector(".dbp-collapse");
    if (toggle) {
      toggle.disabled = false;
      toggle.querySelector(".dbp-count").textContent = "";
      toggle.querySelector(".dbp-section").textContent = "精选资源";
    }
    bar.appendChild(host);
    trackTheme(bar);
    const root = host.attachShadow({ mode: "closed" });
    host.style.display = "none";
    function unavailable() {
      if (toggle && host.isConnected) {
        toggle.disabled = true;
        toggle.querySelector(".dbp-section").textContent = "网盘资源";
      }
      host.remove();
    }
    setTimeout(async function () {
      if (!host.isConnected) return;
      try {
        const { autoPreview } = await chrome.storage.local.get("autoPreview");
        if (!host.isConnected || autoPreview === false) return unavailable();
        const { showPreview } = await import(chrome.runtime.getURL("content/preview.js"));
        const result = await showPreview(root, titlePayload(payload), () => playContentSound("link"), titleHandlers.get(bar));
        if (!host.isConnected) return;
        if (result?.hidden || result?.noChannels) return unavailable();
        if (toggle && result?.links?.length) {
          toggle.querySelector(".dbp-count").textContent = result.links.length;
        }
      } catch (err) {
        console.warn("DBPanso 资源预览加载失败", err);
        unavailable();
      }
    }, 350);
  }

  function injectBar(extracted) {
    if (!extracted || !extracted.payload || !extracted.payload.kw) return false;

    var payload = extracted.payload;
    var site = extracted.site;
    var anchor = extracted.anchor;
    var signature = payloadSignature(payload);

    const floating = !anchor?.element?.parentElement;
    var existingBar = document.getElementById("dbpanso-bar");
    if (existingBar) {
      if (existingBar.dataset.dbpSignature === signature) {
        if (!floating && existingBar.hasAttribute("data-floating")) {
          existingBar.removeAttribute("data-floating");
          positionBar(existingBar, anchor);
          trackTheme(existingBar);
        }
        return true;
      }
      removePreview();
      existingBar.remove();
    }

    // 仅在真正注入搜索按钮的详情页初始化音效
    initContentSound();

    var bar = document.createElement("div");
    bar.id = "dbpanso-bar";
    bar.dataset.dbpSite = site.id;
    bar.toggleAttribute("data-floating", floating);
    bar.dataset.dbpSignature = signature;

    var searchMenu = document.createElement("span");
    searchMenu.className = "dbp-search-menu";

    const header = document.createElement("div");
    header.className = "dbp-header";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "dbp-collapse";
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-controls", "dbpanso-preview");
    toggle.innerHTML = iconHtml("chevron-down", { size: 14 }) +
      '<span class="dbp-section">精选资源</span><span class="dbp-count"></span>';
    toggle.addEventListener("click", () => {
      const collapsed = bar.classList.toggle("dbp-collapsed");
      toggle.setAttribute("aria-expanded", String(!collapsed));
    });
    let resolvedChinese = "";
    const primaryBtn = makeBtn("搜索全部", "search", "primary", () => {
      var latest = buildPayload() || payload;
      search(buildSearchPayload(latest, resolvedChinese));
    });
    primaryBtn.title = hasHan(payload.kw)
      ? "搜索「" + payload.kw + "」（无结果自动改搜英文）"
      : "搜索全部频道（优先匹配中文，无结果自动改搜英文）";
    primaryBtn.setAttribute("data-cuelume-hover", "chime");
    searchMenu.appendChild(primaryBtn);

    titleHandlers.set(bar, function (name) {
      var clean = sites.cleanText(name);
      if (!clean || !bar.isConnected) return;
      resolvedChinese = clean;
      resolvedChineseByBar.set(bar, clean);
      primaryBtn.title = "搜索「" + clean + "」（无结果自动改搜英文）";
    });

    header.append(toggle, searchMenu);
    bar.appendChild(header);
    if (floating) document.body.appendChild(bar);
    else positionBar(bar, anchor);
    removePreview();
    mountPreview(bar, payload);
    return true;
  }

  function isHorizontalContainer(el) {
    if (!el) return false;
    var style = getComputedStyle(el);
    var display = style.display;
    if (display === "flex" || display === "inline-flex") {
      return style.flexDirection.indexOf("column") === -1;
    }
    if (display === "grid" || display === "inline-grid") {
      var cols = style.gridTemplateColumns.trim().split(/\s+/).filter(Boolean);
      return cols.length > 1;
    }
    return display === "inline" || display === "inline-block";
  }

  function positionBar(bar, anchor) {
    const heading = anchor.element.closest("h1, h2");
    let resolved = heading ? { element: heading, position: "after" } : anchor;
    let cur = resolved.element;
    const minWidth = Math.min(440, Math.max(280, window.innerWidth * 0.65));

    if (resolved.position !== "append" && cur && cur.parentElement) {
      for (let depth = 0; depth < 6; depth += 1) {
        const parent = cur.parentElement;
        if (!parent || parent === document.body || parent === document.documentElement) break;
        const parentWidth = parent.getBoundingClientRect().width;
        const tooNarrow = parentWidth > 0 && parentWidth < minWidth;
        const horizontal = isHorizontalContainer(parent);
        if (!tooNarrow && !horizontal) break;
        cur = parent;
      }
      if (cur !== resolved.element && cur.parentElement) {
        resolved = { element: cur, position: "after" };
      }
    }

    insertAtAnchor(bar, resolved);
  }

  function tryInject() {
    try {
      var site = sites.matchSite(location.href);
      if (!site) {
        removeInjected();
        return;
      }

      var extracted = buildExtraction();
      if (!extracted || !extracted.payload || !extracted.payload.kw) return;

      injectBar(extracted);
    } catch (e) {
      // 不向上抛，避免 content script 中断
    }
  }

  var lastUrl = location.href;
  var pollTimer = null;
  var scheduleTimer = null;

  function startRetryPoll() {
    if (pollTimer) clearInterval(pollTimer);
    if (!sites.matchSite(location.href)) return;

    var tries = 0;
    pollTimer = setInterval(function () {
      tries += 1;
      tryInject();
      if (document.querySelector("#dbpanso-bar:not([data-floating])") && tries >= 4) {
        clearInterval(pollTimer);
        pollTimer = null;
        return;
      }
      if (tries >= 24) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }, 500);
  }

  function handleUrlChange() {
    if (location.href === lastUrl) return;
    lastUrl = location.href;
    removeInjected();
    tryInject();
    startRetryPoll();
  }

  function scheduleInject() {
    if (scheduleTimer) return;
    scheduleTimer = setTimeout(function () {
      scheduleTimer = null;
      if (location.href !== lastUrl) {
        handleUrlChange();
        return;
      }
      if (!sites.matchSite(location.href)) return;
      tryInject();
    }, 120);
  }

  function boot() {
    tryInject();
    startRetryPoll();

    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area !== "local" || (!changes.autoPreview && !changes.channels)) return;
      removePreview();
      const bar = document.getElementById("dbpanso-bar");
      const payload = buildPayload();
      if (bar && payload) mountPreview(bar, payload);
    });

    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", scheduleTheme);
    window.addEventListener("popstate", handleUrlChange);
    window.addEventListener("hashchange", handleUrlChange);
    // 兼容 Next.js / Vue / Turbo 等客户端路由在 DOM 变更前或后更新 URL 的情况
    setInterval(handleUrlChange, 600);

    var obs = new MutationObserver(function () {
      if (location.href !== lastUrl) {
        handleUrlChange();
        return;
      }
      if (!sites.matchSite(location.href)) return;
      if (!document.querySelector("#dbpanso-bar:not([data-floating])")) {
        scheduleInject();
      }
    });
    if (document.documentElement) {
      obs.observe(document.documentElement, { childList: true, subtree: true });
    }

    try {
      chrome.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
        try {
          if (!isExtensionAlive()) return false;
          if (msg && msg.type === "GET_MOVIE_INFO") {
            var payload = buildPayload();
            var bar = document.getElementById("dbpanso-bar");
            var resolved = bar ? resolvedChineseByBar.get(bar) || "" : "";
            var planned = payload ? buildSearchPayload(payload, resolved) : null;
            sendResponse({ ok: Boolean(planned && planned.kw), payload: planned });
            return true;
          }
        } catch (e) {
          /* 扩展上下文失效 */
        }
        return false;
      });
    } catch (e) {
      /* ignore */
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
