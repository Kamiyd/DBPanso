// 仅匹配影视条目，不按字面翻译。无编号时不猜测同名作品。
function normalize(value) {
  return String(value || "").normalize("NFKC").toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function matchDoubanTitle(rows, { kw, original, year, imdbId }) {
  const names = new Set([kw, original].map(normalize).filter(Boolean));
  const matches = rows.filter(row => {
    if (year && row.year !== year) return false;
    return (imdbId && rows.length === 1) || names.has(normalize(row.original));
  });
  if (matches.length !== 1) return "";
  const title = matches[0].title.replace(/\s+/g, " ").trim();
  return title.length <= 150 && /\p{Script=Han}/u.test(title) ? title : "";
}

async function searchDouban(term, query, signal) {
  const url = new URL("https://www.douban.com/search");
  url.searchParams.set("cat", "1002");
  url.searchParams.set("q", term);
  const response = await fetch(url, { credentials: "omit", signal, referrerPolicy: "no-referrer" });
  if (!response.ok) return "";
  const doc = new DOMParser().parseFromString(await response.text(), "text/html");
  const rows = [...doc.querySelectorAll(".result")].map(node => {
    const cast = node.querySelector(".subject-cast")?.textContent.trim() || "";
    return {
      title: node.querySelector(".title h3 a")?.textContent || "",
      original: cast.match(/^原名[:：]\s*(.+?)(?:\s+\/\s+|$)/)?.[1] ||
        node.querySelector("a.nbg")?.title,
      year: cast.match(/\/\s*((?:19|20)\d{2})\s*$/)?.[1],
    };
  });
  return matchDoubanTitle(rows, query);
}

export async function resolveChineseTitle(query) {
  if (!query.lookupChinese) return "";
  const signal = AbortSignal.timeout(3000);
  try {
    if (query.imdbId) {
      const title = await searchDouban(query.imdbId, query, signal);
      if (title) return title;
    }
    return await searchDouban(query.kw, { ...query, imdbId: "" }, signal);
  } catch {
    return "";
  }
}
