// Answering one message: the small quote above a reply, the bar over the box you type in, and the swipe.
// `re` is { id, who?, text?, mine }. Without text, the message it answered has been deleted or hidden.
export function quoteHtml(esc, re, other = '') {
  if (!re) return '';
  const gone = !re.text, who = re.mine ? 'You' : '@' + (re.who || other);
  return `<button type="button" class="rp-q${gone ? ' gone' : ''}" ${gone ? 'disabled' : `data-jump="${esc(String(re.id))}" aria-label="Reply to ${esc(who)}: ${esc(re.text)}. Show that message"`}>${gone ? '' : `<b>${esc(who)}</b>`}<span>${gone ? 'That message is no longer there' : esc(re.text)}</span></button>`;
}
export const barHtml = (esc, a) => (a ? `<div class="rp-bar"><span><b>Replying to ${esc(a.who)}</b><small>${esc(a.text)}</small></span><button type="button" data-reply="0" aria-label="Stop replying">✕</button></div>` : '');

export const FAR = 56; // how far a message is pulled before letting go replies
// Is this drag a sideways pull (true), a scroll (false), or too small to say (null)?
export const pulling = (dx, dy) => (Math.hypot(dx, dy) < 9 ? null : dx > 0 && dx > Math.abs(dy) * 1.4);
export function swipeToReply(root, reply) {
  let s = null, swallow = 0;
  const let_go = (go) => {
    if (!s) return; const { el, id, on, dx } = s; s = null; if (!on) return;
    el.classList.remove('rp-pull', 'rp-far'); el.style.transform = ''; swallow = Date.now() + 350;
    if (go && dx >= FAR) reply(id);
  };
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button) return;
    const line = e.target.closest?.('[data-line]'); if (!line) return;
    s = { id: line.dataset.line, el: line.querySelector('.ct-bub') || line, x: e.clientX, y: e.clientY, dx: 0, on: false, pointer: e.pointerId };
  });
  root.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.pointer) return; const dx = e.clientX - s.x;
    if (!s.on) { const p = pulling(dx, e.clientY - s.y); if (p === null) return; if (!p || e.pointerType === 'mouse') { s = null; return; } s.on = true; s.el.classList.add('rp-pull'); }
    // The messages may be drawn again during a pull: carry on with the new copy.
    if (!s.el.isConnected) { const line = root.querySelector(`[data-line="${CSS.escape(s.id)}"]`); if (!line) { s = null; return; } s.el = line.querySelector('.ct-bub') || line; s.el.classList.add('rp-pull'); }
    s.dx = Math.max(0, dx); const far = s.dx >= FAR; if (far !== s.el.classList.contains('rp-far')) { s.el.classList.toggle('rp-far', far); if (far) navigator.vibrate?.(10); }
    s.el.style.transform = `translateX(${Math.min(s.dx, FAR + (s.dx - FAR) * .2, 84)}px)`;
  });
  addEventListener('pointerup', () => let_go(true)); addEventListener('pointercancel', () => let_go(false));
  // Letting go of a pull is not also a tap.
  root.addEventListener('click', (e) => { if (Date.now() < swallow && e.target.closest?.('[data-line]')) { e.stopImmediatePropagation(); e.preventDefault(); } swallow = 0; }, true);
}
