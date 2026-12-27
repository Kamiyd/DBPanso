import { PAN_TAB_ORDER } from "./types.js";
import { PAN_PATTERNS, normalizeUrlKey } from "./patterns.js";
import { looseText, scoreRelevance } from "./relevance.js";
import { extractQualityTags, qualityScore } from "./quality.js";

export function selectPreview(results, kw, year) {
  const candidates = [];
  const query = looseText(kw);
  for (const item of results) {
    for (const link of item.links) {
      const pattern = PAN_PATTERNS[link.type];
      if (!pattern || !/^https?:\/\//i.test(link.url)) continue;
      pattern.lastIndex = 0;
      if (pattern.exec(link.url)?.index !== 0) continue;
      const title = [link.workTitle, item.title].find(t =>
        t && scoreRelevance({ title: t }, kw).titleHit);
      if (!title) continue;
      const normalized = looseText(title);
      const index = normalized.indexOf(query);
      const suffix = normalized.slice(index + query.length);
      // 避免将「沙丘2」当作「沙丘」，保留年份、4K 和集数描述。
      if (index >= 0 && /^\s*[1-9]\d?(?![\dKk季集部期])/.test(suffix)) continue;
      const years = normalized.replace(query, "").match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g);
      if (year && years && !years.includes(year)) continue;
      const tags = extractQualityTags(title);
      candidates.push({
        yearMatch: year && years?.includes(year) ? 1 : 0,
        quality: qualityScore(tags),
        date: Date.parse(item.datetime) || 0,
        link: {
          title: title.replace(/^(?:🗄\s*|【标题】[：:]?|资源名称[：:])+/u, "").slice(0, 150),
          type: link.type, datetime: item.datetime, messageUrl: item.messageUrl,
          pan: PAN_TAB_ORDER.find(p => p.key === link.type).label,
          url: link.url, password: link.password, channel: item.channel,
        },
      });
    }
  }
  // 冲突年份已过滤；直接按最新发布时间优先（降低网盘失效概率），同时间再看同年匹配和画质。
  candidates.sort((a, b) =>
    b.date - a.date || b.yearMatch - a.yearMatch || b.quality - a.quality
  );
  const seen = new Set();
  const pans = new Set();
  const first = [], rest = [];
  for (const { link } of candidates) {
    const key = normalizeUrlKey(link.url);
    if (seen.has(key)) continue;
    seen.add(key);
    (pans.has(link.pan) ? rest : first).push(link);
    pans.add(link.pan);
  }
  return first.concat(rest).slice(0, 3);
}
