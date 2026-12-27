import test from "node:test";
import assert from "node:assert/strict";
import { selectPreview } from "../lib/preview.js";
import { quickSearch } from "../lib/quick.js";
import { DEFAULT_CHANNELS } from "../lib/types.js";

function post(title, id, type = "quark") {
  const domain = type === "quark" ? "pan.quark.cn" : "pan.baidu.com";
  return { title, links: [{ type, url: "https://" + domain + "/s/" + id }] };
}

test("排除续集、不同年份、无关标题和伪装的网盘地址", () => {
  const fake = post("沙丘", "x");
  fake.links[0].url = "https://example.org/?next=" + fake.links[0].url;
  const rows = selectPreview([fake, post("沙丘2", "a"), post("沙丘 (1984)", "b"),
    post("另一部电影", "c"), post("沙丘 4K", "d")], "沙丘", "2021");
  assert.deepEqual(rows.map(r => r.title), ["沙丘 4K"]);
});

test("同年优先、跨频道去重、优先不同网盘且最多三条", () => {
  const best = post("沙丘 (2021)", "a");
  const rows = selectPreview([post("沙丘 4K HDR", "b"), best, best,
    post("沙丘", "c"), post("沙丘", "d", "baidu")], "沙丘", "2021");
  assert.equal(rows.length, 3);
  assert.equal(rows[0].title, best.title);
  assert.equal(rows[1].pan, "百度");
  assert.equal(new Set(rows.map(r => r.url)).size, 3);
});

test("合并同名并发，复用缓存，尊重开关和频道配置，失败可重试", async () => {
  const session = {};
  const local = { channels: DEFAULT_CHANNELS };
  const calls = [];
  globalThis.self = { clients: { matchAll: async () => [{ url: "lib/parser.html" }] } };
  globalThis.chrome = {
    storage: {
      local: { get: async () => local },
      session: { get: async () => session, set: async data => Object.assign(session, data) },
    },
    runtime: {
      getURL: path => path,
      sendMessage: async msg => {
        calls.push(msg);
        return { ok: msg.kw !== "失败", links: [] };
      },
    },
  };
  const query = { kw: "沙丘", year: "2021" };
  await Promise.all([quickSearch(query), quickSearch(query)]);
  await quickSearch(query);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].slugs.length, 4);
  Object.values(session.previews)[0].expires = 0;
  await quickSearch(query);
  assert.equal(calls.length, 2);
  local.channels = DEFAULT_CHANNELS.map(c => ({ ...c, enabled: c.slug === "gotopan" }));
  await quickSearch(query);
  assert.deepEqual(calls[2].slugs, ["gotopan"]);
  await quickSearch({ kw: "失败" });
  await quickSearch({ kw: "失败" });
  local.autoPreview = false;
  await quickSearch({ kw: "其他" });
  assert.equal(calls.length, 5);
});

import { extractQualityTags, qualityBadgesHtml } from "../lib/quality.js";

test("网页画质标签只读，侧边栏保留可点击筛选和选中状态", () => {
  const tags = extractQualityTags("4K HDR");
  const inline = qualityBadgesHtml(tags, { interactive: false });
  assert.match(inline, /data-q="4k"/);
  assert.doesNotMatch(inline, /button|筛选/);
  const side = qualityBadgesHtml(tags, { activeIds: ["4k"] });
  assert.match(side, /<button .*aria-pressed="true"/);
});
