/**
 * 国内外主流影视/动画评分站点适配器
 * 供 content/inject.js 识别页面、提取片名/年份/别名并定位注入锚点。
 */
(function (root) {
  "use strict";

  var TITLE_SCRIPT_PATTERNS = [
    { kind: "han", re: /\p{Script=Han}/u },
    { kind: "hiragana", re: /\p{Script=Hiragana}/u },
    { kind: "katakana", re: /\p{Script=Katakana}/u },
    { kind: "hangul", re: /\p{Script=Hangul}/u },
    { kind: "latin", re: /\p{Script=Latin}/u },
    { kind: "thai", re: /\p{Script=Thai}/u },
    { kind: "cyrillic", re: /\p{Script=Cyrillic}/u },
    { kind: "greek", re: /\p{Script=Greek}/u },
    { kind: "arabic", re: /\p{Script=Arabic}/u },
    { kind: "hebrew", re: /\p{Script=Hebrew}/u },
    { kind: "devanagari", re: /\p{Script=Devanagari}/u },
    { kind: "bengali", re: /\p{Script=Bengali}/u },
    { kind: "myanmar", re: /\p{Script=Myanmar}/u },
    { kind: "khmer", re: /\p{Script=Khmer}/u },
    { kind: "lao", re: /\p{Script=Lao}/u },
  ];

  var TRADITIONAL_TO_SIMPLIFIED = {
    戰: "战",
    臺: "台",
    灣: "湾",
    與: "与",
    國: "国",
    學: "学",
    電: "电",
    門: "门",
    車: "车",
    體: "体",
    發: "发",
    現: "现",
    後: "后",
    來: "来",
    語: "语",
    華: "华",
    龍: "龙",
    風: "风",
    雲: "云",
    麗: "丽",
    劇: "剧",
    邊: "边",
    萬: "万",
    歲: "岁",
    這: "这",
    個: "个",
    們: "们",
    為: "为",
    時: "时",
    機: "机",
    報: "报",
    書: "书",
    頭: "头",
    見: "见",
    長: "长",
    東: "东",
    號: "号",
    經: "经",
    線: "线",
    過: "过",
    從: "从",
    開: "开",
    關: "关",
    難: "难",
    對: "对",
    實: "实",
    氣: "气",
    製: "制",
    標: "标",
    題: "题",
    簡: "简",
    單: "单",
    網: "网",
    絡: "络",
    歡: "欢",
    樂: "乐",
    復: "复",
    習: "习",
    環: "环",
    廣: "广",
    場: "场",
    張: "张",
    強: "强",
    傷: "伤",
    雙: "双",
    傳: "传",
    統: "统",
    總: "总",
    組: "组",
    織: "织",
    紀: "纪",
    錄: "录",
    將: "将",
    讓: "让",
    變: "变",
    動: "动",
    輸: "输",
    讀: "读",
    寫: "写",
    視: "视",
    訊: "讯",
    節: "节",
    點: "点",
    續: "续",
    錯: "错",
    誤: "误",
    還: "还",
    沒: "没",
    進: "进",
    選: "选",
    擇: "择",
    優: "优",
    質: "质",
    資: "资",
    預: "预",
    覽: "览",
    譯: "译",
    畫: "画",
    夢: "梦",
    觀: "观",
    聽: "听",
    聲: "声",
    戲: "戏",
    戀: "恋",
    愛: "爱",
    會: "会",
    說: "说",
    話: "话",
    誰: "谁",
    別: "别",
    異: "异",
    種: "种",
    問: "问",
    檢: "检",
    測: "测",
    確: "确",
    認: "认",
    義: "义",
    頻: "频",
    頁: "页",
    專: "专",
    業: "业",
    級: "级",
    無: "无",
    內: "内",
    漢: "汉",
    紅: "红",
    藍: "蓝",
    綠: "绿",
    黃: "黄",
    殺: "杀",
    導: "导",
    叢: "丛",
  };

  function cleanText(value) {
    return String(value || "")
      .replace(/[\u200e\u200f\ufeff\u200b]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripTrailingYear(value) {
    return cleanText(value)
      .replace(/\s*[（(]\s*(?:18|19|20)\d{2}(?:\s*[-–—]\s*(?:\d{4})?)?\s*[）)]\s*$/, "")
      .trim();
  }

  function extractYear(value) {
    var m = cleanText(value).match(/(?:^|[^\d])((?:18[89]\d|19\d{2}|20\d{2}))(?:[^\d]|$)/);
    return m ? m[1] : "";
  }

  function titleScriptOf(ch) {
    for (var i = 0; i < TITLE_SCRIPT_PATTERNS.length; i += 1) {
      if (TITLE_SCRIPT_PATTERNS[i].re.test(ch)) return TITLE_SCRIPT_PATTERNS[i].kind;
    }
    return "";
  }

  function isTitleSeparator(ch) {
    return /[:：·•|｜/／\\\-—–_、,，;；&＆+＋()[\]（）【】]/.test(ch || "");
  }

  function normalizeTitleForCompare(value) {
    return Array.from(cleanText(value))
      .map(function (ch) {
        return TRADITIONAL_TO_SIMPLIFIED[ch] || ch;
      })
      .join("")
      .replace(/[\s\p{P}\p{S}]/gu, "")
      .toLowerCase();
  }

  function leadingTitlePart(value) {
    return cleanText(value)
      .split(/\s+/)[0]
      .split(/[/／|｜:：·•—–-]/)[0]
      .trim();
  }

  function hasTraditionalChinese(value) {
    return Array.from(value || "").some(function (ch) {
      return Object.prototype.hasOwnProperty.call(TRADITIONAL_TO_SIMPLIFIED, ch);
    });
  }

  function isSameTitleAlias(main, remainder) {
    var mainKey = normalizeTitleForCompare(main);
    var aliasKey = normalizeTitleForCompare(leadingTitlePart(remainder));
    return mainKey.length >= 2 && mainKey === aliasKey;
  }

  function isEnglishTitle(value) {
    var s = stripTrailingYear(value);
    if (!s || s.length < 2) return false;
    return /\p{Script=Latin}/u.test(s) && !/\p{Script=Han}/u.test(s);
  }

  function extractTrailingTitle(full, leading) {
    var s = stripTrailingYear(full);
    var head = cleanText(leading);
    if (!s || !head || s.length <= head.length) return "";
    if (!s.startsWith(head)) return "";
    return cleanText(s.slice(head.length).replace(/^[:：·•|｜/／\\\-—–\s]+/, ""));
  }

  function extractEnglishTitle(candidates, excludeList) {
    var list = Array.isArray(candidates) ? candidates : [candidates];
    var excluded = (excludeList || []).map(normalizeTitleForCompare).filter(Boolean);
    for (var i = 0; i < list.length; i += 1) {
      var candidate = stripTrailingYear(list[i]);
      if (!isEnglishTitle(candidate)) continue;
      var key = normalizeTitleForCompare(candidate);
      if (!key || excluded.indexOf(key) !== -1) continue;
      return candidate;
    }
    return "";
  }

  // 豆瓣默认把中文名和外文/繁体副标题拼在同一个 span 里；此处截出最前面的主标题。
  function extractLeadingTitle(full) {
    var s = stripTrailingYear(full);
    if (!s) return "";

    var chars = Array.from(s);
    var firstScript = "";
    for (var i = 0; i < chars.length; i += 1) {
      firstScript = titleScriptOf(chars[i]);
      if (firstScript) break;
    }
    if (!firstScript) return s;

    for (var j = 1; j < chars.length; j += 1) {
      var script = titleScriptOf(chars[j]);
      if (!script) continue;

      var previous = j - 1;
      var separated = false;
      while (previous >= 0 && /\s/.test(chars[previous])) {
        separated = true;
        previous -= 1;
      }
      if (previous >= 0 && isTitleSeparator(chars[previous])) separated = true;
      if (!separated) continue;

      var end = j;
      while (end > 0 && /\s/.test(chars[end - 1])) end -= 1;
      while (end > 0 && isTitleSeparator(chars[end - 1])) end -= 1;
      var main = chars.slice(0, end).join("").trim();
      if (!main) continue;

      if (script !== firstScript) {
        return main.replace(/\s+/g, " ");
      }

      var remainder = chars.slice(j).join("");
      if (
        firstScript === "han" &&
        script === "han" &&
        (isSameTitleAlias(main, remainder) ||
          (!hasTraditionalChinese(main) && hasTraditionalChinese(remainder)) ||
          /\p{Script=Hiragana}|\p{Script=Katakana}/u.test(remainder) ||
          /\d{4}$/.test(main))
      ) {
        return main.replace(/\s+/g, " ");
      }
    }

    return s;
  }

  function textWithoutInjected(el, extraExcludeSelector) {
    if (!el) return "";
    var clone = el.cloneNode(true);
    var removeSelector = "#dbpanso-bar" + (extraExcludeSelector ? ", " + extraExcludeSelector : "");
    clone.querySelectorAll(removeSelector).forEach(function (node) {
      node.remove();
    });
    return cleanText(clone.textContent);
  }

  function queryText(doc, selectors, extraExcludeSelector) {
    for (var i = 0; i < selectors.length; i += 1) {
      var el = doc.querySelector(selectors[i]);
      if (!el) continue;
      var text = textWithoutInjected(el, extraExcludeSelector);
      if (text) return text;
    }
    return "";
  }

  function readMeta(doc, selector) {
    var el = doc.querySelector(selector);
    return el ? cleanText(el.getAttribute("content")) : "";
  }

  function parseJsonSafe(raw) {
    if (!raw) return null;
    var cleaned = String(raw)
      .trim()
      .replace(/^\/\*\s*<!\[CDATA\[\s*\*\//, "")
      .replace(/\/\*\s*\]\]>\s*\*\/$/, "")
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      return null;
    }
  }

  function isMediaSchemaType(typeVal) {
    var types = Array.isArray(typeVal) ? typeVal : [typeVal];
    return types.some(function (t) {
      return /^(?:Movie|TVSeries|TVMiniSeries|TVSeason|VideoObject|CreativeWork|Anime)$/i.test(
        String(t || "")
      );
    });
  }

  function readMediaJsonLd(doc) {
    var scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    for (var i = 0; i < scripts.length; i += 1) {
      var parsed = parseJsonSafe(scripts[i].textContent);
      if (!parsed) continue;
      var list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed["@graph"])
          ? parsed["@graph"]
          : [parsed];
      for (var j = 0; j < list.length; j += 1) {
        var item = list[j];
        if (item && typeof item === "object" && isMediaSchemaType(item["@type"])) {
          return item;
        }
      }
    }
    return null;
  }

  function extractYearFromJsonLd(ld) {
    if (!ld || typeof ld !== "object") return "";
    var candidates = [
      ld.datePublished,
      ld.dateCreated,
      ld.startDate,
      ld.releaseDate,
      Array.isArray(ld.releasedEvent) && ld.releasedEvent[0]
        ? ld.releasedEvent[0].startDate
        : "",
    ];
    for (var i = 0; i < candidates.length; i += 1) {
      var y = extractYear(candidates[i]);
      if (y) return y;
    }
    return "";
  }

  function distinctTitle(candidate, existingList) {
    var cleaned = stripTrailingYear(candidate);
    if (!cleaned) return "";
    var key = normalizeTitleForCompare(cleaned);
    if (!key) return "";
    for (var i = 0; i < existingList.length; i += 1) {
      if (normalizeTitleForCompare(existingList[i]) === key) return "";
    }
    return cleaned;
  }

  function parseUrl(input) {
    try {
      return new URL(String(input || ""));
    } catch (e) {
      return null;
    }
  }

  function firstAnchor(doc, candidates) {
    for (var i = 0; i < candidates.length; i += 1) {
      var c = candidates[i];
      var el = doc.querySelector(c.selector);
      if (el && el.parentElement) {
        return {
          element: el,
          position: c.position || "after",
          layout: c.layout || "block",
        };
      }
    }
    return null;
  }

  var TRAKT_EXCLUDED_SLUGS = {
    trending: true,
    popular: true,
    favorited: true,
    watched: true,
    collected: true,
    anticipated: true,
    boxoffice: true,
    recommended: true,
    streaming: true,
    updates: true,
    new: true,
    search: true,
    calendar: true,
  };

  var METACRITIC_EXCLUDED_SLUGS = {
    browse: true,
    explore: true,
    news: true,
    pictures: true,
    trailers: true,
    reviews: true,
  };

  var SITE_ADAPTERS = [
    {
      id: "douban",
      name: "豆瓣",
      match: function (url) {
        return (
          (url.hostname === "movie.douban.com" || url.hostname === "www.douban.com") &&
          /^\/subject\/\d+\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var titleSpan =
          doc.querySelector('#content h1 span[property="v:itemreviewed"]') ||
          doc.querySelector("h1 span[property='v:itemreviewed']");
        var full = titleSpan
          ? cleanText(titleSpan.textContent)
          : stripTrailingYear(
              textWithoutInjected(doc.querySelector("#content h1") || doc.querySelector("h1"))
            );
        var cn = extractLeadingTitle(full);
        var year =
          extractYear(queryText(doc, ["#content h1 span.year"])) ||
          extractYear(textWithoutInjected(doc.querySelector("#content h1")));
        var original = "";
        var akaList = [];
        var info = doc.querySelector("#info");
        if (info) {
          var m = (info.innerText || info.textContent || "").match(/又名[：:]\s*([^\n]+)/);
          if (m && m[1]) {
            akaList = m[1].split("/").map(cleanText).filter(Boolean);
            original = akaList[0] || "";
          }
        }
        var kw = cn || full;
        var trailing = extractTrailingTitle(full, kw);
        var englishTitle = extractEnglishTitle([trailing].concat(akaList), [kw]);
        return {
          kw: kw,
          fullTitle: full,
          year: year,
          altTitle: englishTitle,
          original: original,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: "#content h1", position: "append", layout: "inline" },
          { selector: "h1", position: "append", layout: "inline" },
        ]);
      },
    },
    {
      id: "tmdb",
      name: "TMDB",
      match: function (url) {
        return (
          (url.hostname === "www.themoviedb.org" || url.hostname === "themoviedb.org") &&
          /^\/(?:movie|tv)\/\d+(?:-[^/]*)?\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var title = stripTrailingYear(
          queryText(
            doc,
            [
              "section.header div.title h2 a",
              ".header_poster_wrapper div.title h2 a",
              "section.header h2 a",
              "section.header div.title h2",
            ],
            "span.release_date"
          )
        );
        if (!title) {
          title = stripTrailingYear(
            readMeta(doc, 'meta[property="og:title"]').replace(
              /\s*[—–\-|]\s*The Movie Database.*$/i,
              ""
            )
          );
        }

        var year =
          extractYear(
            queryText(doc, [
              "section.header div.title span.release_date",
              ".header_poster_wrapper .release_date",
              "section.header .facts .release",
            ])
          ) || extractYear(doc.title);

        var original = "";
        var factRows = doc.querySelectorAll("section.facts p, .facts p");
        for (var i = 0; i < factRows.length; i += 1) {
          var strong = factRows[i].querySelector("strong");
          if (!strong) continue;
          var label = cleanText(strong.textContent);
          if (/^(?:Original Title|Original Name|原标题|原始片名|原始名称|原名)$/i.test(label)) {
            original = textWithoutInjected(factRows[i], "strong");
            break;
          }
        }
        if (!original) {
          original = textWithoutInjected(
            doc.querySelector(".header_info .original_title"),
            "span"
          );
        }

        var altTitle = distinctTitle(original, [title]);
        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: altTitle,
          original: original,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: "section.header div.title", position: "after", layout: "block" },
          { selector: ".header_poster_wrapper div.title", position: "after", layout: "block" },
          { selector: "section.header h2", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "rottentomatoes",
      name: "烂番茄",
      match: function (url) {
        return (
          (url.hostname === "www.rottentomatoes.com" || url.hostname === "rottentomatoes.com") &&
          /^\/(?:m|tv)\/[^/]+(?:\/s\d+)?\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var heroJson = parseJsonSafe(
          doc.querySelector('script#media-hero-json, script[data-json="mediaHero"]')?.textContent
        );
        var vanityJson = parseJsonSafe(
          doc.querySelector('script[data-json="vanity"]')?.textContent
        );
        var ld = readMediaJsonLd(doc);

        var title = stripTrailingYear(
          (heroJson && heroJson.content && heroJson.content.title) ||
            (vanityJson && vanityJson.title) ||
            queryText(doc, [
              'media-hero [slot="title"]',
              "#media-hero-label",
              'h1[data-qa="score-panel-title"]',
              "h1",
            ]) ||
            (ld && ld.name) ||
            readMeta(doc, 'meta[property="og:title"]').replace(/\s*\|\s*Rotten Tomatoes.*$/i, "")
        );

        var year = "";
        if (heroJson && heroJson.content && Array.isArray(heroJson.content.metadataProps)) {
          for (var i = 0; i < heroJson.content.metadataProps.length; i += 1) {
            year = extractYear(heroJson.content.metadataProps[i]);
            if (year) break;
          }
        }
        if (!year) {
          var props = doc.querySelectorAll('media-hero [slot="metadata-prop"]');
          for (var j = 0; j < props.length; j += 1) {
            year = extractYear(props[j].textContent);
            if (year) break;
          }
        }
        if (!year && vanityJson && vanityJson.lifecycleWindow) {
          year = extractYear(vanityJson.lifecycleWindow.date);
        }
        if (!year) year = extractYearFromJsonLd(ld) || extractYear(doc.title);

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: "",
          original: "",
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: "#modules-wrap .media-scorecard", position: "before", layout: "block" },
          { selector: ".media-scorecard", position: "before", layout: "block" },
          { selector: ".media-hero-wrap", position: "after", layout: "block" },
          { selector: "media-hero", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "letterboxd",
      name: "Letterboxd",
      match: function (url) {
        return (
          (url.hostname === "letterboxd.com" || url.hostname === "www.letterboxd.com") &&
          /^\/film\/[^/]+(?:\/(?:crew|details|genres|releases))?\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var ld = readMediaJsonLd(doc);
        var title = stripTrailingYear(
          queryText(doc, [
            ".production-masthead h1.primaryname .name",
            "h1.headline-1.primaryname .name",
            "h1.primaryname",
            ".production-masthead h1",
            "#featured-film-header h1",
          ]) ||
            (ld && ld.name) ||
            readMeta(doc, 'meta[property="og:title"]')
        );

        var year =
          extractYear(
            queryText(doc, [
              ".production-masthead .releasedate a",
              ".production-masthead .releasedate",
              "#featured-film-header .number a",
              ".productioninfo .releasedate",
            ])
          ) ||
          extractYearFromJsonLd(ld) ||
          extractYear(doc.title);

        var original = stripTrailingYear(
          queryText(doc, [
            ".production-masthead h2.originalname",
            ".productioninfo h2.originalname",
            "#featured-film-header em",
          ])
        );

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: distinctTitle(original, [title]),
          original: original,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: ".production-masthead .details", position: "append", layout: "block" },
          { selector: "#featured-film-header", position: "append", layout: "block" },
          { selector: "h1.primaryname", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "imdb",
      name: "IMDb",
      match: function (url) {
        return (
          (url.hostname === "www.imdb.com" ||
            url.hostname === "m.imdb.com" ||
            url.hostname === "imdb.com") &&
          /^\/(?:[a-z]{2,3}(?:-[a-z0-9]{2,4})?\/)?title\/tt\d+\/?$/i.test(url.pathname)
        );
      },
      extract: function (doc) {
        var ld = readMediaJsonLd(doc);
        var title = stripTrailingYear(
          queryText(doc, [
            'h1[data-testid="hero__pageTitle"] [data-testid="hero__primary-text"]',
            '[data-testid="hero__primary-text"]',
            'h1[data-testid="hero__pageTitle"]',
            '[data-testid="hero-title-block__title"]',
            'section[data-testid="hero-parent"] h1',
            "main h1",
            "h1",
          ]) ||
            (ld && (ld.alternateName || ld.name)) ||
            readMeta(doc, 'meta[property="og:title"]').replace(/\s*[-–—|]\s*IMDb.*$/i, "")
        );

        var original = "";
        var heroHeading =
          doc.querySelector('h1[data-testid="hero__pageTitle"]') ||
          doc.querySelector('[data-testid="hero-title-block__title"]') ||
          doc.querySelector('section[data-testid="hero-parent"] h1');
        if (heroHeading && heroHeading.parentElement) {
          var siblings = heroHeading.parentElement.children;
          for (var i = 0; i < siblings.length; i += 1) {
            if (siblings[i] === heroHeading) continue;
            var txt = cleanText(siblings[i].textContent);
            var origMatch = txt.match(
              /^(?:Original title|原名|原始片名|原标题|Titre original|Originaltitel|Título original|Titolo originale|原題)[：:\s]+(.+)$/i
            );
            if (origMatch && origMatch[1]) {
              original = cleanText(origMatch[1]);
              break;
            }
          }
        }
        if (!original && ld) {
          original =
            distinctTitle(ld.name, [title]) || distinctTitle(ld.alternateName, [title]);
        }

        var year = "";
        var metaLis = doc.querySelectorAll(
          'h1[data-testid="hero__pageTitle"] ~ ul li, ul[data-testid="hero-title-block__metadata"] li, section[data-testid="hero-parent"] ul li'
        );
        for (var j = 0; j < metaLis.length; j += 1) {
          year = extractYear(metaLis[j].textContent);
          if (year) break;
        }
        if (!year) {
          year =
            extractYear(queryText(doc, ['a[href*="/releaseinfo"]'])) ||
            extractYearFromJsonLd(ld) ||
            extractYear(doc.title);
        }

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: distinctTitle(original, [title]),
          original: original,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: 'h1[data-testid="hero__pageTitle"] ~ ul', position: "after", layout: "block" },
          { selector: 'ul[data-testid="hero-title-block__metadata"]', position: "after", layout: "block" },
          { selector: 'h1[data-testid="hero__pageTitle"]', position: "after", layout: "block" },
          { selector: '[data-testid="hero-title-block__title"]', position: "after", layout: "block" },
          { selector: 'section[data-testid="hero-parent"] h1', position: "after", layout: "block" },
          { selector: "main h1", position: "after", layout: "block" },
          { selector: "h1", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "metacritic",
      name: "Metacritic",
      match: function (url) {
        if (url.hostname !== "www.metacritic.com" && url.hostname !== "metacritic.com") {
          return false;
        }
        var m = url.pathname.match(/^\/(?:movie|tv)\/([^/]+)\/?$/);
        if (!m) return false;
        return !METACRITIC_EXCLUDED_SLUGS[m[1].toLowerCase()];
      },
      extract: function (doc) {
        var ld = readMediaJsonLd(doc);
        var title = stripTrailingYear(
          queryText(doc, [
            '[data-testid="hero-title"] h1',
            ".c-productHero_title h1",
            "main h1",
            "h1",
          ]) ||
            (ld && ld.name) ||
            readMeta(doc, 'meta[property="og:title"]').replace(
              /\s*(?:Reviews)?\s*[-–—|]\s*Metacritic.*$/i,
              ""
            )
        );

        var year =
          extractYearFromJsonLd(ld) ||
          extractYear(
            queryText(doc, [
              '[data-testid="hero-metadata"]',
              ".c-heroMetadata",
              ".c-productDetails_section",
            ])
          ) ||
          extractYear(doc.title);

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: "",
          original: "",
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: '[data-testid="hero-title"]', position: "after", layout: "block" },
          { selector: ".c-productHero_title", position: "after", layout: "block" },
          { selector: "main h1", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "trakt",
      name: "Trakt",
      match: function (url) {
        if (
          url.hostname !== "trakt.tv" &&
          url.hostname !== "www.trakt.tv" &&
          url.hostname !== "app.trakt.tv"
        ) {
          return false;
        }
        var m = url.pathname.match(/^\/(?:movies|shows)\/([^/]+)\/?$/);
        if (!m) return false;
        return !TRAKT_EXCLUDED_SLUGS[m[1].toLowerCase()];
      },
      extract: function (doc, url) {
        var ld = readMediaJsonLd(doc);
        var title = stripTrailingYear(
          queryText(
            doc,
            [
              "#summary-wrapper h1",
              'h1[itemprop="name"]',
              "section.summary h1",
              "main h1",
              "h1",
            ],
            ".year, .certification"
          ) ||
            (ld && ld.name) ||
            readMeta(doc, 'meta[property="og:title"]').replace(/\s*[-–—|]\s*Trakt.*$/i, "")
        );

        var year =
          extractYear(queryText(doc, ["#summary-wrapper h1 .year", "h1 .year", ".summary .year"])) ||
          extractYearFromJsonLd(ld) ||
          (url ? extractYear((url.pathname.match(/-((?:19|20)\d{2})\/?$/) || [])[1] || "") : "") ||
          extractYear(doc.title);

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: "",
          original: "",
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: "#summary-wrapper h1", position: "after", layout: "block" },
          { selector: 'h1[itemprop="name"]', position: "after", layout: "block" },
          { selector: "main h1", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "bangumi",
      name: "Bangumi",
      match: function (url) {
        return (
          (url.hostname === "bgm.tv" ||
            url.hostname === "bangumi.tv" ||
            url.hostname === "chii.in") &&
          /^\/subject\/\d+\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var link = doc.querySelector('h1.nameSingle a[property="v:itemreviewed"], h1.nameSingle a');
        var origTitle = link
          ? cleanText(link.textContent)
          : textWithoutInjected(doc.querySelector("h1.nameSingle"), "small");
        var cnTitle = link ? cleanText(link.getAttribute("title")) : "";
        var year = "";

        var items = doc.querySelectorAll("#infobox li");
        for (var i = 0; i < items.length; i += 1) {
          var line = cleanText(items[i].textContent);
          if (!cnTitle && /^中文名[：:]\s*(.+)/.test(line)) {
            cnTitle = cleanText(line.replace(/^中文名[：:]\s*/, ""));
          }
          if (
            !year &&
            /^(?:上映年度|放送开始|开始|发售日|发售日期|首播)[：:]/.test(line)
          ) {
            year = extractYear(line);
          }
        }

        var primary = cnTitle || origTitle;
        var altTitle = distinctTitle(origTitle, [primary]);
        return {
          kw: primary,
          fullTitle: primary,
          year: year,
          altTitle: altTitle,
          original: origTitle,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: "h1.nameSingle", position: "append", layout: "inline" },
          { selector: "h1", position: "append", layout: "inline" },
        ]);
      },
    },
    {
      id: "myanimelist",
      name: "MyAnimeList",
      match: function (url) {
        return (
          (url.hostname === "myanimelist.net" || url.hostname === "www.myanimelist.net") &&
          /^\/anime\/\d+(?:\/[^/]+)?\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var title = stripTrailingYear(
          queryText(doc, ["h1.title-name", '[itemprop="name"] h1', "h1"])
        );
        var englishTitle = stripTrailingYear(queryText(doc, ["p.title-english"]));
        var japaneseTitle = "";
        var year = "";

        var infoRows = doc.querySelectorAll(".leftside .spaceit_pad");
        for (var i = 0; i < infoRows.length; i += 1) {
          var rowText = cleanText(infoRows[i].textContent);
          if (!englishTitle && /^English:\s*/i.test(rowText)) {
            englishTitle = cleanText(rowText.replace(/^English:\s*/i, ""));
          } else if (!japaneseTitle && /^Japanese:\s*/i.test(rowText)) {
            japaneseTitle = cleanText(rowText.replace(/^Japanese:\s*/i, ""));
          } else if (!year && /^Aired:\s*/i.test(rowText)) {
            year = extractYear(rowText);
          }
        }
        if (!year) year = extractYear(doc.title);

        var altTitle =
          distinctTitle(englishTitle, [title]) || distinctTitle(japaneseTitle, [title]);
        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: altTitle,
          original: japaneseTitle || englishTitle,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: ".h1-title", position: "append", layout: "block" },
          { selector: "h1.title-name", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "anilist",
      name: "AniList",
      match: function (url) {
        return (
          (url.hostname === "anilist.co" || url.hostname === "www.anilist.co") &&
          /^\/anime\/\d+(?:\/[^/]*)?\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var title = stripTrailingYear(queryText(doc, [".header .content h1", "h1"]));
        var english = "";
        var nativeTitle = "";
        var romaji = "";
        var year = "";

        var sets = doc.querySelectorAll(".data .data-set, .sidebar .data-set");
        for (var i = 0; i < sets.length; i += 1) {
          var typeEl = sets[i].querySelector(".type");
          var valEl = sets[i].querySelector(".value");
          if (!typeEl || !valEl) continue;
          var label = cleanText(typeEl.textContent);
          var value = cleanText(valEl.textContent);
          if (/^English$/i.test(label)) english = value;
          else if (/^Native$/i.test(label)) nativeTitle = value;
          else if (/^Romaji$/i.test(label)) romaji = value;
          else if (!year && /^(?:Start Date|Release Date|Season)$/i.test(label)) {
            year = extractYear(value);
          }
        }

        var altTitle =
          distinctTitle(english, [title]) ||
          distinctTitle(nativeTitle, [title]) ||
          distinctTitle(romaji, [title]);
        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: altTitle,
          original: nativeTitle || romaji,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: ".header .content h1", position: "after", layout: "block" },
          { selector: "h1", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "maoyan",
      name: "猫眼电影",
      match: function (url) {
        return (
          (url.hostname === "www.maoyan.com" || url.hostname === "maoyan.com") &&
          /^\/films\/\d+\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var title = stripTrailingYear(
          queryText(doc, [
            ".movie-brief-container h1.name",
            ".movie-brief-container h3.name",
            ".movie-brief-container .name",
            "h1",
          ])
        );
        var ename = stripTrailingYear(
          queryText(doc, [".movie-brief-container .ename"])
        );
        var year = "";
        var metaItems = doc.querySelectorAll(".movie-brief-container li.ellipsis");
        for (var i = 0; i < metaItems.length; i += 1) {
          year = extractYear(metaItems[i].textContent);
          if (year) break;
        }
        if (!year) year = extractYear(doc.title);

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: distinctTitle(ename, [title]),
          original: ename,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: ".movie-brief-container", position: "append", layout: "block" },
          { selector: "h1", position: "after", layout: "block" },
        ]);
      },
    },
    {
      id: "mtime",
      name: "时光网",
      match: function (url) {
        return (
          (url.hostname === "movie.mtime.com" || url.hostname === "film.mtime.com") &&
          /^\/(?:movie\/)?\d+\/?$/.test(url.pathname)
        );
      },
      extract: function (doc) {
        var title = stripTrailingYear(
          queryText(doc, [
            ".film_introduce_box h1",
            ".m_n_box h1",
            ".db_head h1",
            "h1",
          ])
        );
        var ename = stripTrailingYear(
          queryText(doc, [
            ".film_introduce_box .enname",
            ".m_n_box .enname",
            ".db_head .enname",
            ".db_head h1 + p",
          ])
        );
        var year =
          extractYear(
            queryText(doc, [
              ".film_introduce_box .year",
              ".db_head .db_year",
              ".m_n_box .year",
            ])
          ) || extractYear(doc.title);

        return {
          kw: title,
          fullTitle: title,
          year: year,
          altTitle: distinctTitle(ename, [title]),
          original: ename,
        };
      },
      getAnchor: function (doc) {
        return firstAnchor(doc, [
          { selector: ".film_introduce_box h1", position: "after", layout: "block" },
          { selector: ".m_n_box h1", position: "after", layout: "block" },
          { selector: ".db_head h1", position: "after", layout: "block" },
          { selector: "h1", position: "after", layout: "block" },
        ]);
      },
    },
  ];

  function matchSite(urlString) {
    var parsed = typeof urlString === "string" ? parseUrl(urlString) : urlString;
    if (!parsed) return null;
    for (var i = 0; i < SITE_ADAPTERS.length; i += 1) {
      if (SITE_ADAPTERS[i].match(parsed)) return SITE_ADAPTERS[i];
    }
    return null;
  }

  function extractFromPage(doc, urlString) {
    var parsed = parseUrl(urlString);
    var site = matchSite(parsed);
    if (!site) return null;

    var info = site.extract(doc, parsed) || {};
    var kw = cleanText(info.kw);
    var fullTitle = cleanText(info.fullTitle) || kw;
    var year = cleanText(info.year);
    var altTitle = distinctTitle(info.altTitle, [kw, fullTitle]);
    var original = cleanText(info.original);

    var payload = {
      kw: kw,
      fullTitle: fullTitle,
      year: year,
      altTitle: altTitle,
      original: original,
      source: site.id,
      siteName: site.name,
      pageUrl: parsed ? parsed.href : String(urlString || ""),
    };
    if (site.id === "douban") {
      payload.doubanUrl = payload.pageUrl;
    }
    return {
      site: site,
      payload: payload,
      anchor: site.getAnchor(doc),
    };
  }

  var api = {
    SITE_ADAPTERS: SITE_ADAPTERS,
    matchSite: matchSite,
    extractFromPage: extractFromPage,
    extractLeadingTitle: extractLeadingTitle,
    extractTrailingTitle: extractTrailingTitle,
    extractEnglishTitle: extractEnglishTitle,
    normalizeTitleForCompare: normalizeTitleForCompare,
    cleanText: cleanText,
    stripTrailingYear: stripTrailingYear,
    extractYear: extractYear,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else if (root) {
    root.__dbPansoSites = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
