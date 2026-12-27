/**
 * 全局图标库 — DBP Precision Icons
 * 参考 Linear / Vercel / Cursor / Twenty 暗色工具界面重绘的 24x24 精密几何双色轻填充图标集。
 * 离线内置、统一光学线宽（1.75–2.0）与柔和玻璃感内腔填充（.dbp-icon-tone）。
 *
 * 用法:
 *   import { iconHtml } from './icon-library.js'
 *   iconHtml('search', { size: 16 })
 *   iconHtml('cloud-download', { size: 18, color: '#3b82f6' })
 */

/** 24x24 精密几何图标内层路径 */
export const ICON_PATHS = {
  archive:
    '<rect class="dbp-icon-tone" x="4" y="8" width="16" height="12.5" rx="2.5" /><rect x="2.75" y="3.5" width="18.5" height="4.5" rx="1.75" /><path d="M4.5 8v10a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5V8" /><path d="M9.75 12.5h4.5" />',
  "arrow-down-to-line":
    '<path d="M12 4v11.5" /><path d="m7.25 11.25 4.75 4.75 4.75-4.75" /><path d="M5 19.75h14" />',
  bolt:
    '<path class="dbp-icon-tone" d="M12 3.25 19.5 7.5v9L12 20.75 4.5 16.5v-9L12 3.25Z" /><path d="M19.5 15.6V8.4a2 2 0 0 0-1-1.73l-5.5-3.17a2 2 0 0 0-2 0L5.5 6.67a2 2 0 0 0-1 1.73v7.2a2 2 0 0 0 1 1.73l5.5 3.17a2 2 0 0 0 2 0l5.5-3.17a2 2 0 0 0 1-1.73Z" /><circle cx="12" cy="12" r="3" />',
  box:
    '<path class="dbp-icon-tone" d="M12 12 4.5 7.75v8.5L12 20.5V12Z" /><path d="M19.5 15.6V8.4a2 2 0 0 0-1-1.73l-5.5-3.17a2 2 0 0 0-2 0L5.5 6.67a2 2 0 0 0-1 1.73v7.2a2 2 0 0 0 1 1.73l5.5 3.17a2 2 0 0 0 2 0l5.5-3.17a2 2 0 0 0 1-1.73Z" /><path d="M4.8 7.6 12 11.8l7.2-4.2" /><path d="M12 20.7V11.8" />',
  calendar:
    '<path class="dbp-icon-tone" d="M4 8.5A3 3 0 0 1 7 5.5h10a3 3 0 0 1 3 3V10H4V8.5Z" /><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M8 3v3.5M16 3v3.5M3.5 10h17" />',
  check: '<path d="m5.5 12.5 4.25 4.25L18.75 7.25" />',
  "chevron-down": '<path d="m6.5 9.25 5.5 5.5 5.5-5.5" />',
  "circle-dot":
    '<circle class="dbp-icon-tone" cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />',
  clapperboard:
    '<rect class="dbp-icon-tone" x="3.5" y="10" width="17" height="10" rx="2.5" /><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17" /><path d="m8.5 5-2 5M14.5 5l-2 5" />',
  cloud:
    '<path class="dbp-icon-tone" d="M17.5 18.5H7.25a4.5 4.5 0 0 1-.6-8.96 5.75 5.75 0 0 1 11.08-1.26A4.1 4.1 0 0 1 17.5 18.5Z" /><path d="M17.5 18.5H7.25a4.5 4.5 0 0 1-.6-8.96 5.75 5.75 0 0 1 11.08-1.26A4.1 4.1 0 0 1 17.5 18.5Z" />',
  "cloud-download":
    '<path class="dbp-icon-tone" d="M17.5 16.75H7.25a4.25 4.25 0 0 1-.58-8.46 5.5 5.5 0 0 1 10.6-1.2 3.9 3.9 0 0 1 .23 9.66Z" /><path d="M7 16.75a4.25 4.25 0 0 1-.33-8.46 5.5 5.5 0 0 1 10.6-1.2 3.9 3.9 0 0 1 .73 7.66" /><path d="M12 12.25v7.75" /><path d="m9 17 3 3 3-3" />',
  "cloud-upload":
    '<path class="dbp-icon-tone" d="M17.5 16.75H7.25a4.25 4.25 0 0 1-.58-8.46 5.5 5.5 0 0 1 10.6-1.2 3.9 3.9 0 0 1 .23 9.66Z" /><path d="M7 16.75a4.25 4.25 0 0 1-.33-8.46 5.5 5.5 0 0 1 10.6-1.2 3.9 3.9 0 0 1 .73 7.66" /><path d="M12 20V12.25" /><path d="m9 15.25 3-3 3 3" />',
  copy:
    '<rect class="dbp-icon-tone" x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" /><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" /><path d="M5.75 15.5h-.25A2 2 0 0 1 3.5 13.5V6a2.5 2.5 0 0 1 2.5-2.5h7.5a2 2 0 0 1 2 2v.25" />',
  close: '<path d="m6.75 6.75 10.5 10.5M17.25 6.75l-10.5 10.5" />',
  database:
    '<ellipse class="dbp-icon-tone" cx="12" cy="6" rx="7.75" ry="2.75" /><ellipse cx="12" cy="6" rx="7.75" ry="2.75" /><path d="M4.25 6v12c0 1.52 3.47 2.75 7.75 2.75s7.75-1.23 7.75-2.75V6" /><path d="M4.25 12c0 1.52 3.47 2.75 7.75 2.75s7.75-1.23 7.75-2.75" />',
  download:
    '<path d="M12 4.25v10.5" /><path d="m7.75 10.75 4.25 4.25 4.25-4.25" /><path d="M4.5 15.5v2a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5v-2" />',
  ellipsis:
    '<circle cx="6.25" cy="12" r="1.35" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none" /><circle cx="17.75" cy="12" r="1.35" fill="currentColor" stroke="none" />',
  "external-link":
    '<path d="M14.25 4.5h5.25v5.25" /><path d="M11 13 19.5 4.5" /><path d="M18.5 13.75v3.25a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 17V8A2.5 2.5 0 0 1 7 5.5h3.25" />',
  film:
    '<rect class="dbp-icon-tone" x="7.5" y="4" width="9" height="16" rx="1" /><rect x="3.5" y="4" width="17" height="16" rx="3" /><path d="M7.5 4v16M16.5 4v16M3.5 8.5h4M3.5 12h17M3.5 15.5h4M16.5 8.5h4M16.5 15.5h4" />',
  "folder-open":
    '<path class="dbp-icon-tone" d="M3.75 19h14.5a2 2 0 0 0 1.94-1.52l1.2-4.88a1.75 1.75 0 0 0-1.7-2.17H7.35a2 2 0 0 0-1.92 1.44L3.75 19Z" /><path d="M3.75 19V7a2.25 2.25 0 0 1 2.25-2.25h3.5a2 2 0 0 1 1.56.75l.88 1.1a2 2 0 0 0 1.56.75h4.25A2 2 0 0 1 19.75 9.35v1.08" /><path d="M3.75 19h14.5a2 2 0 0 0 1.94-1.52l1.2-4.88a1.75 1.75 0 0 0-1.7-2.17H7.35a2 2 0 0 0-1.92 1.44L3.75 19Z" />',
  folders:
    '<rect class="dbp-icon-tone" x="7" y="5.5" width="13.5" height="10" rx="2.25" /><path d="M18.5 5.5a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-7.5a2 2 0 0 1 2-2h2.3a1.75 1.75 0 0 1 1.4.7l.55.7a1.5 1.5 0 0 0 1.2.6h4.05Z" /><path d="M3.75 9.25V17.5A2.25 2.25 0 0 0 6 19.75h10.25" />',
  "hard-drive":
    '<rect class="dbp-icon-tone" x="3.5" y="12.5" width="17" height="7" rx="2.5" /><path d="M3.5 12.5h17" /><path d="M5.75 5.65 3.5 12.5v4.5a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5v-4.5l-2.25-6.85A2.25 2.25 0 0 0 16.1 4.25H7.9a2.25 2.25 0 0 0-2.15 1.4Z" /><circle cx="7.25" cy="16" r="1" fill="currentColor" stroke="none" /><circle cx="10.75" cy="16" r="1" fill="currentColor" stroke="none" />',
  "hard-drive-download":
    '<rect class="dbp-icon-tone" x="3.25" y="13.5" width="17.5" height="6.75" rx="2.25" /><path d="M12 3.5v7" /><path d="m8.75 7.25 3.25 3.25 3.25-3.25" /><rect x="3.25" y="13.5" width="17.5" height="6.75" rx="2.25" /><circle cx="7" cy="16.88" r=".95" fill="currentColor" stroke="none" /><circle cx="10.25" cy="16.88" r=".95" fill="currentColor" stroke="none" />',
  "hard-drive-upload":
    '<rect class="dbp-icon-tone" x="3.25" y="13.5" width="17.5" height="6.75" rx="2.25" /><path d="M12 10.5v-7" /><path d="m8.75 6.75 3.25-3.25 3.25 3.25" /><rect x="3.25" y="13.5" width="17.5" height="6.75" rx="2.25" /><circle cx="7" cy="16.88" r=".95" fill="currentColor" stroke="none" /><circle cx="10.25" cy="16.88" r=".95" fill="currentColor" stroke="none" />',
  hash: '<path d="M5 9.25h14M5 14.75h14M10.25 4.25l-1.75 15.5M15.5 4.25l-1.75 15.5" />',
  "layout-grid":
    '<rect class="dbp-icon-tone" x="4" y="4" width="6.5" height="6.5" rx="2" /><rect class="dbp-icon-tone" x="13.5" y="13.5" width="6.5" height="6.5" rx="2" /><rect x="4" y="4" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="2" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="2" />',
  link:
    '<path d="M10.25 13.75a4.5 4.5 0 0 0 6.36 0l2.14-2.14a4.5 4.5 0 0 0-6.36-6.36l-1.14 1.14" /><path d="M13.75 10.25a4.5 4.5 0 0 0-6.36 0l-2.14 2.14a4.5 4.5 0 0 0 6.36 6.36l1.14-1.14" />',
  magnet:
    '<path class="dbp-icon-tone" d="m6.5 14.25-3-3 5.75-5.75a6.5 6.5 0 0 1 9.2 9.2L12.7 20.45l-3-3 5.3-5.3a2.25 2.25 0 0 0-3.18-3.18l-5.32 5.28Z" /><path d="m6.5 14.25-3-3 5.75-5.75a6.5 6.5 0 0 1 9.2 9.2L12.7 20.45l-3-3 5.3-5.3a2.25 2.25 0 0 0-3.18-3.18l-5.32 5.28Z" /><path d="m6 8.75 3 3M12.25 15l3 3" />',
  minus: '<path d="M5.5 12h13" />',
  package:
    '<path class="dbp-icon-tone" d="M12 12 4.5 7.75v8.5L12 20.5V12Z" /><path d="M19.5 15.6V8.4a2 2 0 0 0-1-1.73l-5.5-3.17a2 2 0 0 0-2 0L5.5 6.67a2 2 0 0 0-1 1.73v7.2a2 2 0 0 0 1 1.73l5.5 3.17a2 2 0 0 0 2 0l5.5-3.17a2 2 0 0 0 1-1.73Z" /><path d="M4.8 7.6 12 11.8l7.2-4.2" /><path d="M12 20.7V11.8" /><path d="m8.25 5.3 7.5 4.35" />',
  "panel-right-open":
    '<rect class="dbp-icon-tone" x="14.25" y="4.5" width="5.75" height="15" rx="1.75" /><rect x="3.5" y="4" width="17" height="16" rx="3" /><path d="M14.25 4v16" /><path d="m8.5 9.5 2.5 2.5-2.5 2.5" />',
  plus: '<path d="M12 5.5v13M5.5 12h13" />',
  radio:
    '<path d="M15.8 8.2a5.4 5.4 0 0 1 0 7.6" /><path d="M18.6 5.4a9.2 9.2 0 0 1 0 13.2" /><path d="M5.4 18.6a9.2 9.2 0 0 1 0-13.2" /><path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6" /><circle cx="12" cy="12" r="2" />',
  "refresh-cw":
    '<path d="M19.75 11.75a7.75 7.75 0 0 0-13.2-5.5L4.25 8.5" /><path d="M4.25 4.25V8.5h4.25" /><path d="M4.25 12.25a7.75 7.75 0 0 0 13.2 5.5l2.3-2.25" /><path d="M19.75 19.75V15.5H15.5" />',
  "rotate-ccw":
    '<path d="M4.25 12a7.75 7.75 0 1 0 2.5-5.7L4.5 8.5" /><path d="M4.5 4.25V8.5h4.25" />',
  search:
    '<circle class="dbp-icon-tone" cx="10.5" cy="10.5" r="7" /><circle cx="10.5" cy="10.5" r="7" /><path d="m15.75 15.75 4.75 4.75" />',
  server:
    '<rect class="dbp-icon-tone" x="3.5" y="4" width="17" height="6.5" rx="2.5" /><rect class="dbp-icon-tone" x="3.5" y="13.5" width="17" height="6.5" rx="2.5" /><rect x="3.5" y="4" width="17" height="6.5" rx="2.5" /><rect x="3.5" y="13.5" width="17" height="6.5" rx="2.5" /><circle cx="7.25" cy="7.25" r=".95" fill="currentColor" stroke="none" /><circle cx="7.25" cy="16.75" r=".95" fill="currentColor" stroke="none" />',
  settings:
    '<circle class="dbp-icon-tone" cx="12" cy="12" r="6" /><path d="M10.4 3.45a1.65 1.65 0 0 1 3.2 0l.22 1.15a6.8 6.8 0 0 1 1.66.69l.98-.66a1.65 1.65 0 0 1 2.26 2.26l-.66.98c.29.52.52 1.08.69 1.66l1.15.22a1.65 1.65 0 0 1 0 3.2l-1.15.22a6.8 6.8 0 0 1-.69 1.66l.66.98a1.65 1.65 0 0 1-2.26 2.26l-.98-.66a6.8 6.8 0 0 1-1.66.69l-.22 1.15a1.65 1.65 0 0 1-3.2 0l-.22-1.15a6.8 6.8 0 0 1-1.66-.69l-.98.66a1.65 1.65 0 0 1-2.26-2.26l.66-.98a6.8 6.8 0 0 1-.69-1.66l-1.15-.22a1.65 1.65 0 0 1 0-3.2l1.15-.22a6.8 6.8 0 0 1 .69-1.66l-.66-.98a1.65 1.65 0 0 1 2.26-2.26l.98.66a6.8 6.8 0 0 1 1.66-.69l.22-1.15Z" /><circle cx="12" cy="12" r="2.75" />',
  "settings-2":
    '<path d="M4.25 7.5h4.25M14.5 7.5h5.25M4.25 16.5h7.25M17.5 16.5h2.25" /><circle class="dbp-icon-tone" cx="11.5" cy="7.5" r="2.75" /><circle cx="11.5" cy="7.5" r="2.75" /><circle class="dbp-icon-tone" cx="14.5" cy="16.5" r="2.75" /><circle cx="14.5" cy="16.5" r="2.75" />',
  "share-2":
    '<circle class="dbp-icon-tone" cx="17.5" cy="5.75" r="2.5" /><circle class="dbp-icon-tone" cx="6.5" cy="12" r="2.5" /><circle class="dbp-icon-tone" cx="17.5" cy="18.25" r="2.5" /><circle cx="17.5" cy="5.75" r="2.5" /><circle cx="6.5" cy="12" r="2.5" /><circle cx="17.5" cy="18.25" r="2.5" /><path d="m8.7 13.25 6.6 3.75M15.3 7l-6.6 3.75" />',
  smartphone:
    '<rect class="dbp-icon-tone" x="6" y="3" width="12" height="18" rx="3" /><rect x="6" y="3" width="12" height="18" rx="3" /><path d="M10.25 17.5h3.5" />',
  sparkles:
    '<path class="dbp-icon-tone" d="M11.2 3.8a.85.85 0 0 1 1.6 0l1.15 4.2a2.2 2.2 0 0 0 1.55 1.55l4.2 1.15a.85.85 0 0 1 0 1.6l-4.2 1.15a2.2 2.2 0 0 0-1.55 1.55l-1.15 4.2a.85.85 0 0 1-1.6 0l-1.15-4.2a2.2 2.2 0 0 0-1.55-1.55l-4.2-1.15a.85.85 0 0 1 0-1.6l4.2-1.15a2.2 2.2 0 0 0 1.55-1.55L11.2 3.8Z" /><path d="M11.2 3.8a.85.85 0 0 1 1.6 0l1.15 4.2a2.2 2.2 0 0 0 1.55 1.55l4.2 1.15a.85.85 0 0 1 0 1.6l-4.2 1.15a2.2 2.2 0 0 0-1.55 1.55l-1.15 4.2a.85.85 0 0 1-1.6 0l-1.15-4.2a2.2 2.2 0 0 0-1.55-1.55l-4.2-1.15a.85.85 0 0 1 0-1.6l4.2-1.15a2.2 2.2 0 0 0 1.55-1.55L11.2 3.8Z" /><path d="M19 3.25v3M20.5 4.75h-3" />',
  "text-search":
    '<path d="M4.25 6.5h9.5M4.25 11.25h6M4.25 16h5.5" /><circle class="dbp-icon-tone" cx="16.25" cy="15.5" r="3.25" /><circle cx="16.25" cy="15.5" r="3.25" /><path d="m18.65 17.9 2.1 2.1" />',
  type: '<path d="M5 7V4.75h14V7M12 4.75V19.25M9 19.25h6" />',
  "type-outline":
    '<path d="M5 7V4.75h14V7M12 4.75V19.25M9 19.25h6" />',
  "volume-2":
    '<path class="dbp-icon-tone" d="M10.75 6 6.75 9.25H4.25A1.25 1.25 0 0 0 3 10.5v3a1.25 1.25 0 0 0 1.25 1.25h2.5L10.75 18a.85.85 0 0 0 1.4-.65V6.65a.85.85 0 0 0-1.4-.65Z" /><path d="M10.75 6 6.75 9.25H4.25A1.25 1.25 0 0 0 3 10.5v3a1.25 1.25 0 0 0 1.25 1.25h2.5L10.75 18a.85.85 0 0 0 1.4-.65V6.65a.85.85 0 0 0-1.4-.65Z" /><path d="M15.5 9.15a4.25 4.25 0 0 1 0 5.7" /><path d="M18.25 6.65a7.8 7.8 0 0 1 0 10.7" />',
  "volume-off":
    '<path class="dbp-icon-tone" d="M10.75 6 6.75 9.25H4.25A1.25 1.25 0 0 0 3 10.5v3a1.25 1.25 0 0 0 1.25 1.25h2.5L10.75 18a.85.85 0 0 0 1.4-.65V6.65a.85.85 0 0 0-1.4-.65Z" /><path d="M10.75 6 6.75 9.25H4.25A1.25 1.25 0 0 0 3 10.5v3a1.25 1.25 0 0 0 1.25 1.25h2.5L10.75 18a.85.85 0 0 0 1.4-.65V6.65a.85.85 0 0 0-1.4-.65Z" /><path d="m16 9.5 4.75 4.75M20.75 9.5 16 14.25" />',
  zap:
    '<path class="dbp-icon-tone" d="M13.25 3.5 5.25 13h5.75l-1 7.5 8.75-9.5H13l.25-7.5Z" /><path d="M13.25 3.5 5.25 13h5.75l-1 7.5 8.75-9.5H13l.25-7.5Z" />',
};

function opticalStrokeWidth(size) {
  if (size <= 12) return 2.05;
  if (size <= 14) return 1.9;
  if (size <= 17) return 1.8;
  return 1.75;
}

/**
 * @param {string} name 图标名
 * @param {{ size?: number, color?: string, strokeWidth?: number, className?: string }} [opts]
 * @returns {string} SVG HTML
 */
export function iconHtml(name, opts = {}) {
  const size = opts.size ?? 16;
  const color = opts.color ?? "currentColor";
  const strokeWidth = opts.strokeWidth ?? opticalStrokeWidth(size);
  const className = ` dbp-icon--round${opts.className ? ` ${opts.className}` : ""}`;
  const paths = ICON_PATHS[name] || ICON_PATHS.link;

  return `<svg class="dbp-icon${className}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
}

/** 列出可用图标名 */
export function listIcons() {
  return Object.keys(ICON_PATHS);
}

export function hasIcon(name) {
  return Boolean(ICON_PATHS[name]);
}
