// Campus Ballers (the rich list): real players ranked by what their student is worth (cash, savings, businesses, car).
import { netWorth } from './economy.js';
import { ico } from './phone-social.js';
import { statusText } from './away-sims.js';

export const shortMoney = (n) => (n >= 1e9 ? `₦${+(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `₦${+(n / 1e6).toFixed(2)}M` : `₦${Math.round(n).toLocaleString('en-NG')}`);
export const worthOf = (s) => Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.round(netWorth(s)) || 0));

export function richApp(s, head, esc, { signedIn, board, failed, status = () => null }) {
  let h = head('Campus Ballers');
  if (!signedIn) return h + '<div class="rl-note"><b>Sign in to see the richest students</b><p>Real players, ranked by what they are worth.</p><button data-app="account">Sign in</button></div>';
  if (!board) return h + `<p class="ph-sub" role="status">${failed ? 'Could not load the list. Check your connection.' : 'Counting everybody’s money…'}</p>${failed ? '<button class="ph-row ph-btn" data-rich="again"><span>Try again</span><b>›</b></button>' : ''}`;
  const { top, me, players } = board, hour = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), hidden = me && !me.shown;
  const line = !me ? 'Choose a username to join the list' : hidden ? 'You are off the list' : me.held ? 'Being checked. Your total is higher than anyone could have earned by now' : me.place ? `Number ${me.place} of ${players}` : `You join the list at ${hour(board.next)}`;
  h += `<div class="rl-me"><small>You are worth</small><b>${shortMoney(worthOf(s))}</b><span>${line}</span></div>`;
  if (!top.length) h += '<div class="rl-note"><b>Nobody is here yet</b><p>The first name on the list could be yours.</p></div>';
  const mine = (p) => me && p.username === me.username, seen = (p) => { const s = status(p.username); return s ? `<small class="${s.on ? 'on' : ''}">${statusText(s)}</small>` : ''; }, name = (p) => (mine(p) ? `<b>@${esc(p.username)}</b>` : `<button class="rl-name" data-player="${esc(p.username)}">@${esc(p.username)}${seen(p)}</button>`);
  if (top.length) h += '<ol class="rl-podium">' + top.slice(0, 3).map((p, i) => `<li class="p${i + 1}${mine(p) ? ' me' : ''}"><span>${ico(['crown', 'trophy', 'medal'][i])}</span>${name(p)}<em>${shortMoney(p.worth)}</em><strong>${p.place}</strong></li>`).join('') + '</ol>';
  if (top.length > 3) h += `<ol class="rl-rows">${top.slice(3).map((p) => `<li class="${mine(p) ? 'me' : ''}"><strong>${p.place}</strong>${name(p)}<em>${shortMoney(p.worth)}</em></li>`).join('')}</ol>`;
  h += `<p class="ph-sub">Updated ${hour(board.made)}. Next update ${hour(board.next)}. Tap a name to message them.</p>` + '<p class="ph-sub">The 100 richest. Counts cash, savings, businesses and car. Players away for 30 days drop off.</p>';
  if (!me) h += '<button class="ph-row ph-btn" data-app="account"><span>Choose a username</span><b>›</b></button>';
  else h += `<button class="ph-row ph-btn" data-rich="${hidden ? 'show' : 'hide'}"><span>${hidden ? 'Put me on the list' : 'Take me off the list'}<small>${hidden ? 'Players will see your username and worth' : 'Nobody will see your username or worth here'}</small></span><b>›</b></button>`;
  return h;
}
