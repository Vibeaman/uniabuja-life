// On-screen extras: the place card, clean-screen mode, photo mode and the semester Wrapped card.
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (n) => '₦' + Math.round(n).toLocaleString('en-NG');

// ---------- place card ----------
const card = el('section', 'place-card hidden'); card.id = 'place-card'; card.setAttribute('aria-live', 'polite');
document.body.append(card);
let cardKey = '', lineTimer = 0;
export function showPlaceCard(info) {
  if (!info) { clearInterval(lineTimer); card.classList.add('hidden'); cardKey = ''; document.body.classList.remove('place-near'); return; }
  const key = JSON.stringify([info.name, info.line, info.mode, info.buttons.map((b) => b.label)]);
  document.body.classList.add('place-near');
  card.classList.remove('hidden'); card.classList.toggle('inside', info.mode === 'inside');
  if (key === cardKey) return;
  cardKey = key;
  card.innerHTML = `<div class="pc-icon" aria-hidden="true">${info.icon}</div><div class="pc-text"><b>${esc(info.name)}</b><small>${esc(info.sub)}${info.line ? ` · <i>${esc(info.speaker)}: “${esc(info.line)}”</i>` : ''}</small></div><div class="pc-buttons"></div>`;
  // Cycle the subtitle through what is going on inside, every few seconds.
  clearInterval(lineTimer);
  const lines = [info.line ? `${info.speaker}: “${info.line}”` : null, ...(info.lines || [])].filter(Boolean);
  if (lines.length > 1) {
    let n = 0; const small = card.querySelector('.pc-text small');
    lineTimer = setInterval(() => {
      n = (n + 1) % lines.length; small.classList.add('swap');
      setTimeout(() => { small.innerHTML = `${esc(info.sub)} · <i>${esc(lines[n])}</i>`; small.classList.remove('swap'); }, 250);
    }, 5500);
  }
  const box = card.querySelector('.pc-buttons');
  for (const b of info.buttons) { const btn = el('button', b.primary ? 'primary' : '', esc(b.label)); btn.onclick = b.onClick; box.append(btn); }
}

// ---------- clean screen + photo buttons ----------
export function setupScreenTools({ snapshot, caption }) {
  const tools = el('div', 'screen-tools hidden'); tools.id = 'screen-tools';
  const photo = el('button', '', '📷'); photo.setAttribute('aria-label', 'Take a photo of the scene');
  const clean = el('button', '', '👁'); clean.setAttribute('aria-label', 'Clean screen: hide the panels');
  tools.append(photo, clean); document.body.append(tools);
  const setClean = (on) => {
    document.body.classList.toggle('clean', on);
    clean.textContent = on ? '↩︎' : '👁'; clean.setAttribute('aria-label', on ? 'Show the panels again' : 'Clean screen: hide the panels');
    clean.classList.toggle('active', on);
  };
  clean.onclick = () => setClean(!document.body.classList.contains('clean'));
  photo.onclick = async () => {
    const shot = snapshot(); if (!shot) return;
    flash();
    showImage(await compose(shot, caption()), 'Photo saved for sharing', 'uniabuja-life-photo.jpg');
  };
  return { show(on) { tools.classList.toggle('hidden', !on); if (!on) setClean(false); }, setClean, photo: () => photo.onclick() };
}
function flash() { const f = el('div', 'photo-flash'); document.body.append(f); setTimeout(() => f.remove(), 450); }

// Add a caption band to a screenshot.
async function compose(dataUrl, text) {
  const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = dataUrl; });
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const band = Math.max(46, Math.round(c.height * 0.08)), grad = g.createLinearGradient(0, c.height - band * 1.6, 0, c.height);
  grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,.7)'); g.fillStyle = grad; g.fillRect(0, c.height - band * 1.6, c.width, band * 1.6);
  g.fillStyle = '#fff'; g.font = `800 ${Math.round(band * 0.42)}px system-ui, sans-serif`; g.textBaseline = 'bottom';
  g.fillText('UniAbuja Life', band * 0.4, c.height - band * 0.45);
  g.font = `600 ${Math.round(band * 0.3)}px system-ui, sans-serif`; g.textAlign = 'right'; g.fillStyle = '#d1fae5';
  g.fillText(text, c.width - band * 0.4, c.height - band * 0.48);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
}

// A modal showing an image with Share / Save buttons, plus WhatsApp and X links when `text` is given.
export function showImage(blob, title, filename, { text = 'My UniAbuja Life 🎓', links = false, onClose = null, tall = false } = {}) {
  const url = URL.createObjectURL(blob);
  const enc = encodeURIComponent(text);
  const modal = el('div', 'share-modal', `<div class="share-card glass ${tall ? 'tall' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><b>${esc(title)}</b><img alt="${esc(title)}"><div class="share-buttons">` +
    `<button class="primary" data-share>Share image</button><a class="button" download="${esc(filename)}">Save image</a>` +
    (links ? `<a class="button wa" href="https://wa.me/?text=${enc}" target="_blank" rel="noopener">WhatsApp</a><a class="button x" href="https://twitter.com/intent/tweet?text=${enc}" target="_blank" rel="noopener">Post on X</a>` : '') +
    `<button data-close>Close</button></div>${links ? '<small class="share-tip">For WhatsApp status or TikTok: save the image, then post it from your gallery.</small>' : ''}</div>`);
  modal.querySelector('img').src = url; modal.querySelector('a[download]').href = url;
  const close = () => { modal.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); onClose?.(); };
  modal.querySelector('[data-close]').onclick = close;
  modal.onclick = (e) => { if (e.target === modal) close(); };
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  const file = new File([blob], filename, { type: blob.type });
  const share = modal.querySelector('[data-share]');
  if (!navigator.canShare?.({ files: [file] })) share.remove();
  else share.onclick = () => navigator.share({ files: [file], title: 'UniAbuja Life', text }).catch(() => {});
  document.body.append(modal);
  modal.querySelector('button, a')?.focus();
}

// ---------- semester Wrapped ----------
export function wrappedImage(w, name) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 1080, 1350); bg.addColorStop(0, '#0f5132'); bg.addColorStop(0.55, '#3b1d6e'); bg.addColorStop(1, '#b45309');
  g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + (i % 5) * 0.01})`; g.beginPath(); g.arc((i * 263) % 1080, (i * 431) % 1350, 20 + (i % 7) * 18, 0, 7); g.fill(); }
  g.fillStyle = '#fef08a'; g.font = '800 40px system-ui, sans-serif'; g.fillText(`UNIABUJA LIFE · SEMESTER ${w.semester} WRAPPED`, 70, 110);
  g.fillStyle = '#fff'; g.font = '900 92px system-ui, sans-serif'; g.fillText(name, 70, 220);
  g.font = '700 46px system-ui, sans-serif'; g.fillStyle = '#d9f99d'; g.fillText(`You were a ${w.title}`, 70, 295);
  g.font = '600 30px system-ui, sans-serif'; g.fillStyle = '#e5e7eb'; g.fillText(`Days ${w.from}–${w.to}${w.done ? '' : ' (so far)'}`, 70, 345);
  const tiles = [
    ['Lectures attended', w.lectures], ['Hours studied', w.studyHours], ['CGPA this semester', w.cgpa === null ? '—' : w.cgpa.toFixed(2)],
    ['Money earned', money(w.earned)], ['Money spent', money(w.spent)], ['Keke rides', w.rides],
    ['Favourite food spot', w.favFood || '—'], ['Best gist partner', w.bestFriend || '—'], ['Jobs done for people', w.jobs],
  ];
  tiles.forEach(([label, value], i) => {
    const x = 70 + (i % 3) * 320, y = 410 + Math.floor(i / 3) * 280;
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.roundRect(x, y, 300, 250, 28); g.fill();
    g.fillStyle = '#fde68a'; g.font = '600 26px system-ui, sans-serif'; g.fillText(label, x + 24, y + 52);
    g.fillStyle = '#fff'; const v = String(value); g.font = `900 ${v.length > 9 ? 44 : 72}px system-ui, sans-serif`; g.fillText(v.length > 16 ? v.slice(0, 15) + '…' : v, x + 24, y + 160);
  });
  g.fillStyle = '#fff'; g.font = '700 34px system-ui, sans-serif'; g.fillText(w.favPlace ? `Most time spent at ${w.favPlace}` : 'Your story is just starting', 70, 1300);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
export async function showWrapped(w, name) {
  showImage(await wrappedImage(w, name), `Semester ${w.semester} Wrapped${w.done ? '' : ' (so far)'}`, `uniabuja-semester-${w.semester}-wrapped.png`);
}
