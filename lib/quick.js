import { loadChannels, loadConcurrency } from "./storage.js";

// 按日更活跃度、标题命中率和多网盘覆盖选取，末尾两项在首选被禁用时补位。
const preferred = [
  "yunpanx",
  "Quark_Movies",
  "bdwpzhpd",
  "Aliyun_4K_Movies",
  "Oscar_4Kmovies",
  "QukanMovie",
  "Lsp115",
  "SharePanFilms",
  "PanjClub",
  "gotopan",
];
const PREVIEW_CACHE_VERSION = 2;
const PREVIEW_HIT_TTL_MS = 30 * 60000;
const PREVIEW_EMPTY_TTL_MS = 5 * 60000;
const internationalSites = new Set([
  "imdb", "tmdb", "rottentomatoes", "letterboxd", "metacritic",
  "trakt", "myanimelist", "anilist",
]);
const pending = new Map();
let creating;
let saving = Promise.resolve();

async function ensureParser() {
  const url = chrome.runtime.getURL("lib/parser.html");
  // Chrome 114 尚无 runtime.getContexts。
  const contexts = await self.clients.matchAll({ includeUncontrolled: true });
  if (contexts.some(client => client.url === url)) return;
  await chrome.offscreen.createDocument({
    url,
    reasons: ["DOM_PARSER"],
    justification: "在后台解析豆瓣的影片名称和 Telegram 公开搜索页面中的网盘链接。",
  });
}

function titleQuery(payload) {
  const kw = payload?.kw?.trim();
  if (!kw || kw.length > 200) return null;
  const query = { kw, year: String(payload.year || "") };
  if (internationalSites.has(payload.source) && /[a-z]/i.test(kw) && !/\p{Script=Han}/u.test(kw)) {
    query.lookupChinese = true;
    query.original = String(payload.original || payload.altTitle || "").slice(0, 200);
    if (payload.source === "imdb" && /^tt\d+$/.test(payload.imdbId)) {
      query.imdbId = payload.imdbId;
    }
  }
  return query.lookupChinese ? query : null;
}

async function readyParser() {
  creating ??= ensureParser().finally(() => { creating = null; });
  await creating;
}

export async function menuTitle(payload) {
  const query = titleQuery(payload);
  if (!query) return "";
  await readyParser();
  const result = await chrome.runtime.sendMessage({ type: "PARSE_TITLE", ...query });
  return result?.chinese || "";
}

async function lookup(key, query) {
  const { previews = {} } = await chrome.storage.session.get("previews");
  if (previews[key]?.expires > Date.now()) return previews[key].result;

  await readyParser();
  const result = await chrome.runtime.sendMessage({
    type: "PARSE_PREVIEW", ...query, concurrency: await loadConcurrency(),
  });
  if (!result?.ok) return { ok: false, chinese: result?.chinese };

  // 跨标签页写入串行化。空结果短暂缓存，网络失败不缓存。
  saving = saving.then(async () => {
    const { previews = {} } = await chrome.storage.session.get("previews");
    const now = Date.now();
    const recent = Object.entries(previews)
      .filter(([k, v]) => k !== key && v.expires > now)
      .sort(([, a], [, b]) => a.saved - b.saved).slice(-79);
    const expires = now + (result.links.length ? PREVIEW_HIT_TTL_MS : PREVIEW_EMPTY_TTL_MS);
    await chrome.storage.session.set({
      previews: { ...Object.fromEntries(recent), [key]: { saved: now, expires, result } },
    });
  }).catch(() => {});
  await saving;
  return result;
}

export async function quickSearch(payload) {
  const kw = payload?.kw?.trim();
  if (!kw || kw.length > 200) return { ok: false };
  const { autoPreview } = await chrome.storage.local.get("autoPreview");
  if (autoPreview === false) return { hidden: true };
  const enabled = new Set((await loadChannels())
    .filter(c => c.enabled && /^\w+$/.test(c.slug))
    .map(c => c.slug.toLowerCase()));
  const priority = preferred.map(s => s.toLowerCase()).filter(s => enabled.has(s));
  const slugs = [...new Set([...priority, ...enabled])].slice(0, 8);
  if (!slugs.length) return { noChannels: true };
  const query = { kw, year: String(payload.year || ""), slugs };
  Object.assign(query, titleQuery(payload));
  const key = JSON.stringify({ v: PREVIEW_CACHE_VERSION, ...query });
  if (!pending.has(key)) {
    pending.set(key, lookup(key, query).finally(() => pending.delete(key)));
  }
  return pending.get(key);
}
