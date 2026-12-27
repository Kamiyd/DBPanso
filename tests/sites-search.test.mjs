import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { simplifyResultTitle } from "../lib/format.js";
import { extractQualityTags, qualityHighlight } from "../lib/quality.js";

const require = createRequire(import.meta.url);
const sites = require("../content/sites.js");

function makeNode(text) {
  return {
    textContent: text,
    innerText: text,
    cloneNode: () => ({ textContent: text, querySelectorAll: () => [] }),
  };
}

function makeDoubanDoc(titleText, infoText = "", yearText = "(2026)") {
  const titleSpan = makeNode(titleText);
  const yearSpan = makeNode(yearText);
  const info = infoText ? makeNode(infoText) : null;
  const h1 = makeNode(`${titleText} ${yearText}`);
  return {
    querySelector(sel) {
      if (sel.includes('v:itemreviewed')) return titleSpan;
      if (sel.includes("span.year")) return yearSpan;
      if (sel === "#info") return info;
      if (sel === "#content h1" || sel === "h1") return h1;
      return null;
    },
    querySelectorAll() {
      return [];
    },
  };
}

test("豆瓣中英混排标题拆出中文主标题和英文回退标题", () => {
  const doc = makeDoubanDoc("一切如你所见 You Can See Everything", "又名: 港译名", "(2026)");
  const { payload } = sites.extractFromPage(doc, "https://movie.douban.com/subject/36000001/");
  assert.equal(payload.kw, "一切如你所见");
  assert.equal(payload.altTitle, "You Can See Everything");
  assert.equal(payload.year, "2026");
});

test("豆瓣纯中文标题从又名中提取英文回退标题", () => {
  const doc = makeDoubanDoc("流浪地球2", "又名: 流浪地球Ⅱ / The Wandering Earth II", "(2023)");
  const { payload } = sites.extractFromPage(doc, "https://movie.douban.com/subject/35267208/");
  assert.equal(payload.kw, "流浪地球2");
  assert.equal(payload.altTitle, "The Wandering Earth II");
});

test("豆瓣日文原名标题跳过假名并从又名中提取英文回退标题", () => {
  const doc = makeDoubanDoc("千与千寻 千と千尋の神隠し", "又名: 神隐少女 / Spirited Away", "(2001)");
  const { payload } = sites.extractFromPage(doc, "https://movie.douban.com/subject/1291561/");
  assert.equal(payload.kw, "千与千寻");
  assert.equal(payload.altTitle, "Spirited Away");
});

test("豆瓣无英文名时不生成英文回退标题", () => {
  const doc = makeDoubanDoc("霸王别姬", "又名: 再见，我的妾", "(1993)");
  const { payload } = sites.extractFromPage(doc, "https://movie.douban.com/subject/1291546/");
  assert.equal(payload.kw, "霸王别姬");
  assert.equal(payload.altTitle, "");
});

test("方案 B 标题简化去除规格、方括号与冗余类型词，保留片名与年份", () => {
  assert.equal(
    simplifyResultTitle("泥面人 (2026) 【4K.DV.HDR】【高码率】【内封简繁英】【杜比全景声】【科幻/惊悚】"),
    "泥面人 (2026)"
  );
  assert.equal(
    simplifyResultTitle("电影：痴迷 Obsession (2025) 恐怖片"),
    "痴迷 Obsession (2025)"
  );
  assert.equal(
    simplifyResultTitle("【4K原盘】沙丘2 (2024) 杜比视界 国英双语 内封简繁英"),
    "沙丘2 (2024)"
  );
  assert.equal(
    simplifyResultTitle("Dune.Part.Two.2024.2160p.UHD.BluRay.REMUX.TrueHD.Atmos"),
    "Dune Part Two (2024)"
  );
  assert.equal(
    simplifyResultTitle("漫长的季节 (2023) 第一季 4K 高码率"),
    "漫长的季节 第一季 (2023)"
  );
});

test("提取字幕、高码率、双语等中性补充标签，且不影响画质亮点判断", () => {
  const tags = extractQualityTags(
    "泥面人 (2026) 【4K.DV.HDR】【高码率】【内封简繁英】【杜比全景声】"
  );
  const ids = tags.map((t) => t.id);
  assert.deepEqual(ids, ["dovi", "4k", "atmos", "high_bitrate", "sub_multi"]);
  assert.equal(tags.find((t) => t.id === "high_bitrate")?.cat, "meta");
  assert.equal(tags.find((t) => t.id === "sub_multi")?.label, "简繁英");
  assert.equal(qualityHighlight(tags)?.summary, "音画俱佳");

  const metaOnly = extractQualityTags("某老电影 高码率 中英双字 国粤双语");
  assert.equal(qualityHighlight(metaOnly), null);
});
