import test from "node:test";
import assert from "node:assert/strict";
import { matchDoubanTitle, resolveChineseTitle } from "../lib/douban-title.js";

const films = [
  { title: "沙丘3", original: "Dune: Part Three", year: "2026" },
  { title: "沙丘", original: "Dune", year: "2021" },
  { title: "沙丘", original: "Dune", year: "1984" },
];

test("同名影片按年份选择，不把续集或第一项当作匹配", () => {
  assert.equal(matchDoubanTitle(films, { kw: "Dune", year: "2021" }), "沙丘");
  assert.equal(matchDoubanTitle(films, { kw: "Dune", year: "2026" }), "");
  assert.equal(matchDoubanTitle(films, { kw: "Dune" }), "");
  assert.equal(matchDoubanTitle(films, { kw: "Dune – Part Three", year: "2026" }), "沙丘3");
});

test("IMDb 编号或已知原名可匹配非英语作品，年份冲突时放弃", () => {
  const rows = [{ title: "寄生虫", original: "기생충", year: "2019" }];
  const q = { kw: "Parasite", year: "2019" };
  assert.equal(matchDoubanTitle(rows, q), "");
  assert.equal(matchDoubanTitle(rows, { ...q, original: "기생충" }), "寄生虫");
  assert.equal(matchDoubanTitle(rows, { ...q, imdbId: "tt6751668" }), "寄生虫");
  assert.equal(matchDoubanTitle(rows, { ...q, imdbId: "tt6751668", year: "2020" }), "");
});

test("中文页不查询豆瓣，英文页网络失败时允许沿用原名", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  assert.equal(await resolveChineseTitle({ kw: "星际穿越" }), "");
  assert.equal(request.mock.callCount(), 0);
  assert.equal(await resolveChineseTitle({ kw: "Interstellar", lookupChinese: true }), "");
  assert.equal(request.mock.callCount(), 1);
});
