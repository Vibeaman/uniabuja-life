// The drop-down at the top: everything waiting for you in one list, so the world stays clear.
// Rows are { key, icon, title, sub, label, art, quiet }. `label` puts a button on the row; without one the row opens.
// `quiet` rows are always there (missions, streak) and are not counted on the arrow.
export const trayCount = (rows) => rows.reduce((n, r) => n + (r.quiet ? 0 : r.n ?? 1), 0);
export function trayHtml(esc, rows, { time, line }) {
  const row = (r) => {
    const inner = `<i aria-hidden="true"${r.style ? ` style="${r.style}"` : ''}>${r.icon}</i><span><b>${esc(r.title)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span>`;
    return r.label ? `<li>${inner}<button class="tr-go" data-tray="${esc(r.key)}">${esc(r.label)}</button></li>` : `<li><button class="tr-row" data-tray="${esc(r.key)}">${inner}<em aria-hidden="true">›</em></button></li>`;
  };
  return `<header><div><b>${esc(time)}</b><small>${esc(line)}</small></div><button class="tr-x" data-tray="close" aria-label="Close">✕</button></header><ul>${rows.map(row).join('')}</ul>`;
}
