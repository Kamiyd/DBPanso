import { mapPool } from "./pool.js";
import { searchChannel } from "./telegram.js";
import { selectPreview } from "./preview.js";
import { resolveChineseTitle } from "./douban-title.js";

async function searchPreview({ slugs, year, concurrency }, kw) {
  const stats = await mapPool(slugs.map(slug => () => searchChannel(slug, kw)), concurrency);
  const ok = stats.some(s => ["ok", "empty"].includes(s.status));
  return { ok, kw, links: selectPreview(stats.flatMap(s => s.results), kw, year) };
}

// 菜单和精选搜索可能同时请求同一部影片，共用一次豆瓣查询。
const titles = new Map();
async function runQuery(query) {
  let chinese = "";
  if (query.lookupChinese) {
    const key = JSON.stringify([query.kw, query.year, query.original, query.imdbId]);
    if (!titles.has(key)) {
      if (titles.size >= 80) titles.delete(titles.keys().next().value);
      titles.set(key, resolveChineseTitle(query));
    }
    chinese = await titles.get(key);
    if (!chinese) titles.delete(key);
  }
  if (query.type === "PARSE_TITLE") return { chinese };
  let result = await searchPreview(query, chinese || query.kw);
  if (chinese && result.ok && !result.links.length) {
    result = await searchPreview(query, query.kw);
  }
  return { ...result, chinese };
}

let active = 0;
let idle;
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (!["PARSE_PREVIEW", "PARSE_TITLE"].includes(msg?.type) || sender.tab) return false;
  clearTimeout(idle);
  active++;
  runQuery(msg)
    .then(reply)
    .catch(() => reply({ ok: false }))
    .finally(() => {
      if (--active === 0) idle = setTimeout(() => window.close(), 60000);
    });
  return true;
});
