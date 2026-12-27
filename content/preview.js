import { createResultCard } from "../lib/result-card.js";
import { iconHtml } from "../lib/icon-library.js?v=20260809-dbpanso-1";

const styles = Promise.all([
  "styles/theme.css", "sidepanel/sidepanel.css", "content/preview.css",
].map(async path => {
  const response = await fetch(chrome.runtime.getURL(path));
  if (!response.ok) throw new Error(path);
  const sheet = new CSSStyleSheet();
  return sheet.replace(await response.text());
}));

// 同一标题只绘制一次，各网盘的地址和提取码仍各自保留。
export function groupLinks(links) {
  const groups = new Map();
  for (const link of links) {
    const key = link.title.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
    if (!groups.has(key)) {
      const { title, channel, datetime, messageUrl } = link;
      groups.set(key, { title, channel, datetime, messageUrl, links: [] });
    }
    const item = groups.get(key);
    if (item.messageUrl !== link.messageUrl) item.messageUrl = "";
    item.links.push(link);
  }
  return [...groups.values()];
}

export async function showPreview(root, payload, onLink, onTitle) {
  root.adoptedStyleSheets = await styles;
  if (!root.host.isConnected) return;
  const status = document.createElement("div");
  status.className = "preview-status";
  status.setAttribute("role", "status");
  status.textContent = "正在查找「" + payload.kw + "」的网盘资源…";
  root.append(status);
  root.host.style.removeProperty("display");
  const { kw } = payload;
  const res = await chrome.runtime.sendMessage({
    type: "QUICK_SEARCH", payload,
  });
  if (!root.host.isConnected) return;
  if (res?.chinese) onTitle?.(res.chinese);
  if (res?.hidden || res?.noChannels) return res;
  if (!res?.ok || !res.links.length) {
    status.textContent = res?.ok
      ? "精选频道暂无匹配，点击右上角放大镜搜索全部频道"
      : "精选频道暂时无法访问，点击右上角放大镜搜索全部频道";
    status.classList.add("done");
    return res;
  }
  const panel = document.createElement("div");
  panel.className = "preview-list";
  groupLinks(res.links).forEach((item, staggerIndex) => {
    panel.append(createResultCard(item, {
      kw: res.kw || kw, compact: true, staggerIndex, revealSticker: true, onLink,
    }));
  });
  root.replaceChildren(panel);
  return res;
}
