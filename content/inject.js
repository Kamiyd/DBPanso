/**
 * 多站点影视详情页注入脚本 v1.2.0
 * 依赖先加载的 content/sites.js；音效模块通过动态 import 加载。
 */
(function () {
  "use strict";

  if (window.__dbPansoInject) return;
  window.__dbPansoInject = true;
  window.__dbPansoDouban = true;
  document.documentElement.setAttribute("data-dbp", "1.2.0");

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

  /** 内联 DBP Round Icons 路径 */
  var ICON_PATHS = {
    search:
      '<circle cx="10.5" cy="10.5" r="6.75" /><path d="m16 16 4.5 4.5" />',
    "chevron-down": '<path d="m6 9 6 6 6-6" />',
  };

  function iconHtml(name, opts) {
    opts = opts || {};
    var size = opts.size != null ? opts.size : 16;
    var color = opts.color || "currentColor";
    var strokeWidth = opts.strokeWidth != null ? opts.strokeWidth : 2.6;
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

  function removeInjected() {
    var bar = document.getElementById("dbpanso-bar");
    if (bar) bar.remove();
    var fab = document.getElementById("dbpanso-fab");
    if (fab) fab.remove();
  }

  function showToast(text, isError) {
    var el = document.getElementById("dbpanso-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "dbpanso-toast";
      document.body.appendChild(el);
    }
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
      .querySelectorAll("#dbpanso-bar .dbp-btn, #dbpanso-fab")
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
    showToast("正在搜索「" + finalPayload.kw + "」…");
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
      strokeWidth: 2.7,
      className: "dbp-btn-icon",
    });
    var labelEl = document.createElement("span");
    labelEl.className = "dbp-btn-label";
    labelEl.textContent = label || "";
    btn.appendChild(labelEl);
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function buildOptionList(payload) {
    var options = [];
    var seen = {};
    var norm = sites.normalizeTitleForCompare;

    function addOption(label, kw, title, mode) {
      var cleanKw = sites.cleanText(kw);
      if (!cleanKw) return;
      var key = norm(cleanKw);
      if (!key || seen[key]) return;
      seen[key] = true;
      options.push({ label: label, kw: cleanKw, title: title, mode: mode });
    }

    seen[norm(payload.kw)] = true;

    if (payload.year) {
      var withYear = [payload.kw, payload.year].filter(Boolean).join(" ");
      addOption(withYear, withYear, "搜索「" + withYear + "」", "year");
    }

    if (payload.fullTitle && payload.fullTitle !== payload.kw) {
      addOption(
        payload.fullTitle,
        payload.fullTitle,
        "搜索完整片名「" + payload.fullTitle + "」",
        "fullTitle"
      );
    }

    if (payload.altTitle) {
      addOption(
        payload.altTitle,
        payload.altTitle,
        "搜索原名/别名「" + payload.altTitle + "」",
        "altTitle"
      );
    }

    return options;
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

  function injectBar(extracted) {
    if (!extracted || !extracted.payload || !extracted.payload.kw) return false;

    var payload = extracted.payload;
    var site = extracted.site;
    var anchor = extracted.anchor;
    var signature = payloadSignature(payload);

    var existingBar = document.getElementById("dbpanso-bar");
    if (existingBar) {
      if (existingBar.dataset.dbpSignature === signature) return true;
      existingBar.remove();
    }

    if (!anchor || !anchor.element || !anchor.element.parentElement) {
      return false;
    }

    // 锚点就绪后移除可能存在的浮动兜底按钮
    var existingFab = document.getElementById("dbpanso-fab");
    if (existingFab) existingFab.remove();

    // 仅在真正注入搜索按钮的详情页初始化音效
    initContentSound();

    var bar = document.createElement("span");
    bar.id = "dbpanso-bar";
    bar.dataset.dbpSite = site.id;
    bar.dataset.dbpLayout = anchor.layout || "block";
    bar.dataset.dbpSignature = signature;

    var searchMenu = document.createElement("span");
    searchMenu.className = "dbp-search-menu";

    var primaryLabel = payload.kw || payload.fullTitle || "搜索资源";
    var primaryBtn = makeBtn(primaryLabel, "search", "primary", function () {
      search(buildPayload() || payload);
    });
    primaryBtn.setAttribute("data-cuelume-hover", "chime");
    primaryBtn.title = "搜索「" + primaryLabel + "」相关网盘资源";
    primaryBtn.setAttribute("aria-haspopup", "menu");
    primaryBtn.setAttribute("aria-expanded", "false");
    searchMenu.appendChild(primaryBtn);

    var searchOptions = document.createElement("span");
    searchOptions.className = "dbp-search-options";
    searchOptions.setAttribute("role", "menu");
    var optionItems = buildOptionList(payload);

    optionItems.forEach(function (opt) {
      var btn = makeBtn(opt.label, "search", "", function () {
        var latest = buildPayload() || payload;
        var kw = opt.kw;
        if (opt.mode === "year" && latest.kw && latest.year) {
          kw = latest.kw + " " + latest.year;
        } else if (opt.mode === "fullTitle" && latest.fullTitle) {
          kw = latest.fullTitle;
        } else if (opt.mode === "altTitle" && latest.altTitle) {
          kw = latest.altTitle;
        }
        search(Object.assign({}, latest, { kw: kw }));
      });
      btn.title = opt.title;
      btn.classList.add("dbp-option");
      btn.setAttribute("role", "menuitem");
      searchOptions.appendChild(btn);
    });

    if (optionItems.length > 0) {
      searchMenu.classList.add("has-options");
      primaryBtn.insertAdjacentHTML(
        "beforeend",
        iconHtml("chevron-down", {
          size: 12,
          color: "currentColor",
          strokeWidth: 2.5,
          className: "dbp-menu-chevron",
        })
      );
      searchMenu.appendChild(searchOptions);

      function syncSearchMenuState() {
        var open =
          searchMenu.matches(":hover") ||
          searchMenu.contains(document.activeElement);
        searchMenu.classList.toggle("is-open", open);
        primaryBtn.setAttribute("aria-expanded", open ? "true" : "false");
      }

      searchMenu.addEventListener("mouseenter", syncSearchMenuState);
      searchMenu.addEventListener("mouseleave", syncSearchMenuState);
      searchMenu.addEventListener("focusin", syncSearchMenuState);
      searchMenu.addEventListener("focusout", function () {
        window.requestAnimationFrame(syncSearchMenuState);
      });
    }

    bar.appendChild(searchMenu);
    return insertAtAnchor(bar, anchor);
  }

  function injectFab(extracted) {
    if (!extracted || !extracted.payload || !extracted.payload.kw || !document.body) {
      return;
    }
    var payload = extracted.payload;
    var signature = payloadSignature(payload);
    var existing = document.getElementById("dbpanso-fab");
    if (existing) {
      if (existing.dataset.dbpSignature === signature) return;
      existing.remove();
    }

    initContentSound();

    var fab = document.createElement("button");
    fab.id = "dbpanso-fab";
    fab.type = "button";
    fab.dataset.dbpSite = extracted.site.id;
    fab.dataset.dbpSignature = signature;
    fab.innerHTML = iconHtml("search", {
      size: 15,
      color: "currentColor",
      strokeWidth: 2.7,
    });
    var fabLabel = document.createElement("span");
    fabLabel.textContent = payload.kw || payload.fullTitle || "搜索资源";
    fab.appendChild(fabLabel);
    fab.title = "搜索「" + payload.kw + "」相关网盘资源";
    fab.setAttribute("data-cuelume-hover", "chime");
    fab.addEventListener("click", function () {
      search(buildPayload() || payload);
    });
    document.body.appendChild(fab);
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

      if (!injectBar(extracted)) {
        injectFab(extracted);
      }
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
      if (document.getElementById("dbpanso-bar") && tries >= 4) {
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
      if (!document.getElementById("dbpanso-bar")) {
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
            sendResponse({ ok: Boolean(payload && payload.kw), payload: payload });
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
