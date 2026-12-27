import { formatLinkDisplay, formatRelativeTime, highlightKeyword, simplifyResultTitle, escapeHtml } from "./format.js";
import { iconHtml } from "./icon-library.js?v=20260809-dbpanso-1";
import { panIconBadgeHtml } from "./icons.js?v=20260809-dbpanso-1";
import { extractQualityFromItem, qualityBadgesHtml, qualityHighlight } from "./quality.js?v=20260806-cuelume-1";

const escapeAttr = value => escapeHtml(String(value || ""));

function sourceMeta(item) {
  const sourceLinkIcon = iconHtml("external-link", {
    size: 11,
    color: "currentColor",
    strokeWidth: 2.05,
    className: "card-meta-icon",
  });
  const metaParts = [
    `<span>${escapeAttr(item.channel)}</span>`,
    `<span>${escapeAttr(formatRelativeTime(item.datetime))}</span>`,
  ];
  metaParts.push(
    `<a class="source-link" href="${escapeAttr(item.messageUrl)}" target="_blank" rel="noopener noreferrer">${sourceLinkIcon}<span>来源</span></a>`
  );

  return `<div class="card-meta">${metaParts.join(" ")}</div>`;
}

export function createResultCard(item, opts = {}) {
  const { kw, staggerIndex = 0, compact = false, onQuality, onLink, getCheck } = opts;
  const qualityTags = extractQualityFromItem(item);
  const qualityBadge = qualityHighlight(qualityTags);
  const revealSticker = opts.revealSticker === true;

  const card = document.createElement("article");
  card.className =
    "card" +
    (qualityBadge ? " card--featured" : "") +
    (revealSticker && qualityBadge ? " card--sticker-after-card" : "") +
    (staggerIndex >= 0 ? " card-enter" : "");
  if (staggerIndex >= 0) {
    card.style.setProperty("--i", String(Math.min(staggerIndex, 10)));
  }

  const rawTitle = String(item.title || "").replace(/\s+/g, " ").trim();
  const displayTitle = compact ? simplifyResultTitle(rawTitle) : rawTitle;
  const canExpandTitle = Boolean(compact && rawTitle && displayTitle !== rawTitle);
  const shortTitleHtml = highlightKeyword(displayTitle, kw);
  const fullTitleHtml = canExpandTitle ? highlightKeyword(rawTitle, kw) : shortTitleHtml;
  const qualityHtml = qualityBadgesHtml(qualityTags, {
    max: 6,
    activeIds: opts.activeIds,
    interactive: Boolean(onQuality),
  });
  const meta = item.messageUrl ? sourceMeta(item) : "";
  const linksHtml = item.links
    .map((link) => {
      const label = compact && item.links.length > 1 ? link.pan : formatLinkDisplay(link.url, 48);
      const pwd = link.password
        ? `<span class="link-pwd" aria-label="提取码 ${escapeAttr(link.password)}">${escapeAttr(link.password)}</span>`
        : "";
      const check = getCheck?.(link);
      const checkAttr = check ? ` data-link-check-key="${escapeAttr(check.key)}"` : "";
      return `
        <a class="link-row"${checkAttr} href="${escapeAttr(link.url)}" target="_blank" rel="noopener noreferrer" title="${escapeAttr(link.url)}">
          ${panIconBadgeHtml(link.type, { size: 18 })}
          <span class="link-url">${escapeHtml(label)}</span>
          ${pwd}
          ${check?.html || ""}
        </a>
      `;
    })
    .join("");

  const titleAttrs = canExpandTitle
    ? ' class="card-title is-expandable" role="button" tabindex="0" aria-expanded="false"'
    : ' class="card-title"';

  card.innerHTML = `
    <h3${titleAttrs}>${shortTitleHtml}</h3>
    ${qualityHtml}
    ${meta}
    <div class="links">${linksHtml}</div>
  `;
  if (compact) {
    if (item.links.length > 1) card.querySelector(".links").classList.add("links--group");
  }

  if (canExpandTitle) {
    const titleEl = card.querySelector(".card-title");
    let expanded = false;
    const toggleTitle = () => {
      expanded = !expanded;
      titleEl.classList.toggle("is-expanded", expanded);
      titleEl.setAttribute("aria-expanded", String(expanded));
      titleEl.innerHTML = expanded ? fullTitleHtml : shortTitleHtml;
    };
    titleEl.addEventListener("click", () => {
      if (window.getSelection?.()?.toString()) return;
      toggleTitle();
    });
    titleEl.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleTitle();
    });
  }

  const firstRevealSticker = card.querySelector(".q-featured");
  if (revealSticker && firstRevealSticker) {
    const clearFirstReveal = (event) => {
      if (
        event?.type === "animationend" ||
        event?.type === "animationcancel"
      ) {
        if (event.animationName !== "sticker-first-reveal") return;
      }
      firstRevealSticker.removeEventListener("animationend", clearFirstReveal);
      firstRevealSticker.removeEventListener("animationcancel", clearFirstReveal);
      firstRevealSticker.removeEventListener("pointerenter", clearFirstReveal);
      firstRevealSticker.classList.add("is-first-complete");
      card.classList.remove("card--sticker-after-card");
    };
    firstRevealSticker.addEventListener("animationend", clearFirstReveal);
    firstRevealSticker.addEventListener("animationcancel", clearFirstReveal);
    firstRevealSticker.addEventListener("pointerenter", clearFirstReveal, {
      once: true,
    });
  }

  card.querySelectorAll("button.q-tag[data-q]").forEach((tagButton) => {
    tagButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      onQuality(
        tagButton.dataset.q,
        tagButton.dataset.label || tagButton.textContent.trim(),
        tagButton.dataset.qCat,
        tagButton.classList.contains("q-tag--premium")
      );
    });
  });

  card.addEventListener("click", (event) => {
    const link = event.target.closest?.(".link-row, .source-link");
    if (link) onLink?.();
  });

  return card;
}
