export function formatRelativeTime(iso) {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return iso;

  const now = Date.now();
  const diff = Math.max(0, now - t);
  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hour = Math.floor(min / 60);
  const day = Math.floor(hour / 24);

  if (sec < 60) return "刚刚";
  if (min < 60) return `${min} 分钟前`;
  if (hour < 24) return `${hour} 小时前`;
  if (day < 7) return `${day} 天前`;

  const d = new Date(t);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export function formatLinkDisplay(url, maxLen = 42) {
  let s = url.replace(/^https?:\/\//i, "");
  if (s.length <= maxLen) return s;
  const keep = Math.floor((maxLen - 1) / 2);
  return s.slice(0, keep) + "…" + s.slice(-keep);
}

export function highlightKeyword(title, kw) {
  if (!kw.trim()) return escapeHtml(title);
  const escaped = escapeHtml(title);
  const re = new RegExp(`(${escapeRegExp(kw.trim())})`, "gi");
  return escaped.replace(re, '<mark class="hl">$1</mark>');
}

const LEADING_PREFIX_RE =
  /^(?:(?:电影|剧集|电视剧|动漫|动画|纪录片|综艺|短剧|资源|片名|名称|剧名)[：:\s]+)+/;
const SPEC_CUTOFF_RE =
  /(?:[\s.]+)(?:8k|4k|2160p|1080p|720p|uhd|fhd|web-?dl|web-?rip|blu-?ray|bdremux|remux|hdr10\+?|hdr|dolby(?:\s*vision|\s*atmos)?|dovi|dv(?:\b|\.)|atmos|dts(?:-?hd|:?x)?|truehd|h\.?26[45]|x26[45]|hevc|av1|10bit|60fps|杜比(?:视界|全景声)?|高码率?|内封|内嵌|外挂|中英双字|中文字幕|简繁英|国粤英|国粤双语|国英双语|国日双语|蓝光|原盘|无损|未删减|导演剪辑|导剪版|加长版)(?:[\s.\-_/|]|$)/i;
const SCENE_YEAR_RE =
  /^(.*?)[\s.]+((?:19|20)\d{2})(?=[\s.]+(?:8k|4k|2160p|1080p|720p|uhd|web|blu|bd|remux|hdr|dv|dovi|dolby|h\.?26[45]|x26[45]|hevc|av1|atmos|dts|aac|ddp|truehd|高码|内封|内嵌|中字|简繁|国英|国粤|杜比))/i;
const GENRE_TAIL_RE =
  /\s+(?:科幻|惊悚|恐怖|悬疑|剧情|喜剧|动作|爱情|动画|犯罪|奇幻|冒险|战争|历史|纪录|传记|音乐|歌舞|家庭|西部|武侠|古装|灾难|运动|同性|情色|伦理|短片|电影|剧集|恐怖片|动作片|科幻片|喜剧片|剧情片|悬疑片|爱情片|动画片)(?:[/／、\s]+(?:科幻|惊悚|恐怖|悬疑|剧情|喜剧|动作|爱情|动画|犯罪|奇幻|冒险|战争|历史|纪录|传记|音乐|歌舞|家庭|西部|武侠|古装|灾难|运动|同性|情色|伦理|短片|电影|剧集|恐怖片|动作片|科幻片|喜剧片|剧情片|悬疑片|爱情片|动画片))*\s*$/;

function cleanTitleTail(s) {
  return s
    .replace(GENRE_TAIL_RE, "")
    .replace(/[\s\-—–_/|｜:：·•.,，]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function unDotSceneTitle(s) {
  // Dot-separated release names like "Dune.Part.Two" -> "Dune Part Two"
  if (!/\s/.test(s) && /\.[A-Za-z0-9]/.test(s)) {
    return s.replace(/\.+/g, " ").trim();
  }
  return s;
}

/**
 * 方案 B：把 TG 原始资源标题简化为干净片名 + 年份（hover 保留原帖全文）。
 * @param {string} rawTitle
 */
export function simplifyResultTitle(rawTitle) {
  const original = String(rawTitle || "").replace(/\s+/g, " ").trim();
  if (!original) return "";

  let s = original
    .replace(/^[\p{Extended_Pictographic}\uFE0F\s•·▪▸▶]+/gu, "")
    .replace(LEADING_PREFIX_RE, "")
    .trim();

  // 去掉开头用于标规格的 【...】 / [...]（如果剥掉后仍有正文）
  while (/^(?:【[^】]*】|\[[^\]]*\])\s*/.test(s)) {
    const rest = s.replace(/^(?:【[^】]*】|\[[^\]]*\])\s*/, "").trim();
    if (!rest) break;
    s = rest;
  }

  // 去掉正文里的所有 【...】 / [...] 规格与类型块
  const withoutBrackets = s.replace(/\s*(?:【[^】]*】|\[[^\]]*\])\s*/g, " ").replace(/\s+/g, " ").trim();
  if (withoutBrackets) s = withoutBrackets;

  // 情况 1：带括号年份，如 "泥面人 (2026) ..." 或 "痴迷 Obsession (2025) 恐怖片"
  const parenYear = s.match(/^(.*?)\s*[（(]\s*((?:19|20)\d{2})\s*[）)]\s*(.*)$/);
  if (parenYear && cleanTitleTail(parenYear[1])) {
    const base = cleanTitleTail(unDotSceneTitle(parenYear[1]));
    const year = parenYear[2];
    const after = parenYear[3] || "";
    const seasonMatch = after.match(
      /^(第[一二三四五六七八九十\d]+季|Season\s*\d+|S\d{1,2}(?:\s*[-–]\s*S\d{1,2})?)(?=\s|$|[·/—–\-])/i
    );
    const season = seasonMatch ? ` ${seasonMatch[1].trim()}` : "";
    return `${base}${season} (${year})`;
  }

  // 情况 2：场景发布名带点号/空格年份，如 "Clayface.2026.2160p.WEB-DL..."
  const sceneYear = s.match(SCENE_YEAR_RE);
  if (sceneYear && cleanTitleTail(sceneYear[1])) {
    const base = cleanTitleTail(unDotSceneTitle(sceneYear[1]));
    return `${base} (${sceneYear[2]})`;
  }

  // 情况 3：无年份时在首个技术规格词处截断
  const specIdx = s.search(SPEC_CUTOFF_RE);
  if (specIdx > 0) {
    s = s.slice(0, specIdx);
  }

  s = cleanTitleTail(unDotSceneTitle(s));
  return s.length >= 2 ? s : original;
}

export function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 从豆瓣完整标题提取主标题，便于 TG 搜索命中。
 * 以首个文字脚本为基准，在切换到另一种语言且存在空格/分隔符时截断。
 */
const TITLE_SCRIPT_PATTERNS = [
  {
    kind: "cjk",
    re: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u,
  },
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

function titleScriptOf(ch) {
  for (const pattern of TITLE_SCRIPT_PATTERNS) {
    if (pattern.re.test(ch)) return pattern.kind;
  }
  return "";
}

function isTitleSeparator(ch) {
  return /[:：·•|｜/／\\\-—–_、,，;；&＆+＋()[\]（）【】]/.test(ch || "");
}

export function extractChineseTitle(full) {
  const s = String(full || "")
    .trim()
    .replace(/\s*[（(]\s*\d{4}\s*[）)]\s*$/, "")
    .trim();
  if (!s) return "";

  const chars = Array.from(s);
  let firstScript = "";
  for (const ch of chars) {
    firstScript = titleScriptOf(ch);
    if (firstScript) break;
  }
  if (!firstScript) return s.replace(/\s+/g, " ");

  for (let i = 1; i < chars.length; i += 1) {
    const script = titleScriptOf(chars[i]);
    if (!script || script === firstScript) continue;

    let previous = i - 1;
    let separated = false;
    while (previous >= 0 && /\s/.test(chars[previous])) {
      separated = true;
      previous -= 1;
    }
    if (previous >= 0 && isTitleSeparator(chars[previous])) separated = true;
    if (!separated) continue;

    let end = i;
    while (end > 0 && /\s/.test(chars[end - 1])) end -= 1;
    while (end > 0 && isTitleSeparator(chars[end - 1])) end -= 1;
    const main = chars.slice(0, end).join("").trim();
    if (main) return main.replace(/\s+/g, " ");
  }

  return s.replace(/\s+/g, " ");
}

export function panTypeLabel(type) {
  const map = {
    baidu: "百度",
    quark: "夸克",
    aliyun: "阿里",
    "115": "115",
    xunlei: "迅雷",
    tianyi: "天翼",
    uc: "UC",
    "123": "123",
    mobile: "移动",
    pikpak: "PikPak",
    magnet: "磁力",
    ed2k: "电驴",
    others: "其他",
  };
  return map[type] || type;
}
