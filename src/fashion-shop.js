// The clothes shop and your wardrobe on the phone: pictures of your own student in every piece,
// try before you buy, and everything you own in one place.
import { CLOTHES, COLOURS, OUTFITS, STYLES, colourSlotOf, itemOf, lookOf, priceOf, saleOn, wearLook } from './wardrobe.js';
import { optionThumb } from './preview.js';

export const SECTIONS = [['full', 'Outfits'], ['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['bag', 'Bags'], ['pattern', 'Fabrics']];
// Where you are in the shop. Not saved: it starts fresh each visit.
export const shop = { slot: 'full', style: 'all', others: false, trial: null };

const suits = (item, gender) => !item.g || item.g === (gender === 'female' ? 'f' : 'm');
const owns = (s, slot, id) => s.ownedItems.includes(`${slot}:${id}`);
export const colourKey = (a, slot) => (slot === 'pattern' ? (a.full !== 'none' ? 'fullColor' : 'topColor') : colourSlotOf(slot));
export const forSale = (s, slot, { style = 'all', others = false } = {}) => CLOTHES[slot].filter((i) => i.price > 0 && !owns(s, slot, i.id) && (others || slot === 'pattern' || suits(i, s.gender)) && (style === 'all' || slot === 'pattern' || i.style === style));

// What the mirror shows: your own clothes, plus the piece you are trying on.
export function trialLook(s) {
  const a = s.appearance, t = shop.trial;
  if (!t || !itemOf(t.slot, t.id) || owns(s, t.slot, t.id)) return a;
  const look = wearLook(a, t.slot, t.id);
  if (t.colour) look[colourKey(look, t.slot)] = t.colour;
  return look;
}
export function tryOn(s, slot, id) {
  if (!itemOf(slot, id)) return false;
  shop.trial = { slot, id };
  return true;
}

// ---------- Pictures ----------
const VIEW = { full: 'body', top: 'top', bottom: 'legs', shoes: 'feet', bag: 'body', pattern: 'top' };
const BACK = ['backpack', 'drawstring', 'minibag'];
const pictures = new Map();
const thumbLook = (a, slot, id) => {
  const look = wearLook({ ...a, height: 'average', ...(slot === 'bag' ? {} : { bag: 'none' }) }, slot, id);
  if (slot === 'top' || slot === 'bottom' || slot === 'shoes') look.full = 'none';
  if (slot === 'top') look.pattern = 'plain';
  if (slot === 'shoes') look.bottom = 'shorts';
  if (slot === 'pattern' && look.full === 'none') look.top = 'shirt';
  return look;
};
const thumbKey = (a, slot, id) => slot + id + JSON.stringify(thumbLook(a, slot, id));
let painting = 0;
export function paintShop(root, a) {
  cancelAnimationFrame(painting);
  const box = root.getBoundingClientRect(), far = (b) => { const r = b.getBoundingClientRect(); return r.bottom < box.top ? 1e4 : Math.max(0, r.top - box.bottom); };
  const queue = [...root.querySelectorAll('.shop-card img:not([src])')].map((i) => [far(i), i]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const next = () => {
    const img = queue.shift();
    if (!img?.isConnected) return;
    const { slot, id } = img.dataset, tall = slot === 'full' || slot === 'bag', key = thumbKey(a, slot, id);
    let src = pictures.get(key);
    if (!src) {
      src = optionThumb(thumbLook(a, slot, id), VIEW[slot], 150, tall ? 230 : 170, slot === 'bag' ? (BACK.includes(id) ? 2.5 : -.4) : slot === 'full' ? .3 : 0);
      if (pictures.size > 260) pictures.clear();
      if (src) pictures.set(key, src);
    }
    if (src) img.src = src;
    if (queue.length) painting = requestAnimationFrame(next);
  };
  if (queue.length) painting = requestAnimationFrame(next);
}

// ---------- Screens ----------
// Sits over the mirror while you try something on.
export function tryHtml(s, fmt) {
  const t = shop.trial;
  if (!t || owns(s, t.slot, t.id)) return '';
  const item = itemOf(t.slot, t.id), price = priceOf(s, item), short = price - s.money;
  return `<div class="shop-try" role="status"><small>Trying on</small><b>${item.name}</b></div><div class="shop-pay"><button class="shop-buy" data-shop-buy="${t.slot}" data-value="${t.id}" ${short > 0 ? 'disabled' : ''}>${short > 0 ? `Need ${fmt(short)} more` : `Buy · ${fmt(price)}`}</button><button data-shop-untry="1">Take off</button></div>`;
}
export function shopHtml(s, mode, fmt) {
  const a = s.appearance, buying = mode === 'shop', { slot } = shop, sale = saleOn(s), t = buying && shop.trial && !owns(s, shop.trial.slot, shop.trial.id) ? shop.trial : null;
  const sections = [...(buying ? [] : [['looks', 'Sets']]), ...SECTIONS], here = slot === 'looks' && buying ? 'full' : slot;
  let h = '';
  h += `<div class="ph-chips shop-slots" role="group" aria-label="Kind of clothes">${sections.map(([id, n]) => `<button data-shop-slot="${id}" class="${here === id ? 'on' : ''}" aria-pressed="${here === id}">${n}</button>`).join('')}</div>`;
  if (buying && here !== 'pattern') h += `<div class="ph-chips shop-styles" role="group" aria-label="Style">${STYLES.map((x) => `<button data-shop-style="${x.id}" class="${shop.style === x.id ? 'on' : ''}" aria-pressed="${shop.style === x.id}">${x.name}</button>`).join('')}</div>`;
  if (buying) h += `<p class="ph-sub">${sale ? 'Okrika day: 25% off everything until midnight. ' : ''}You have ${fmt(s.money)}. Tap anything to try it on first.</p>`;
  if (here === 'looks') {
    return h + '<p class="ph-sub">Complete sets, put on in one tap.</p>' + OUTFITS.map((o) => {
      const have = s.ownedOutfits.includes(o.id), wearing = a.outfit === o.id && a.full === lookOf(o.id).full && a.top === lookOf(o.id).top;
      return `<button class="ph-row ph-btn ${wearing ? 'selected' : ''}" data-outfit="${o.id}" ${!have && s.money < o.price ? 'disabled' : ''}><span><i class="fabric-swatch ${o.pattern || ''}" style="--fabric:${o.shirt}"></i>${o.name}<small>${have ? 'Yours · put on the whole look' : 'Buy the whole look'}</small></span><b>${have ? 'Wear' : fmt(o.price)}</b></button>`;
    }).join('');
  }
  const card = (i) => {
    const on = !t && a[here] === i.id && !(a.full !== 'none' && (here === 'top' || here === 'bottom')), trying = t?.slot === here && t.id === i.id, price = priceOf(s, i);
    const label = !buying ? (on ? 'Wearing' : 'Yours') : price < i.price ? `<s>${fmt(i.price)}</s> ${fmt(price)}` : fmt(price);
    const src = pictures.get(thumbKey(a, here, i.id));
    const none = i.id === 'none';
    return `<button class="shop-card ${here === 'full' || here === 'bag' ? 'tall' : ''} ${on || trying ? 'on' : ''}" ${buying ? `data-shop-try="${here}"` : `data-item="${here}"`} data-value="${i.id}" aria-pressed="${on || trying}">${none ? '<i class="shop-none" aria-hidden="true">✕</i>' : `<img alt="" data-slot="${here}" data-id="${i.id}" ${src ? `src="${src}"` : ''}>`}<b>${none ? (here === 'full' ? 'Top and bottom' : 'No bag') : i.name}</b><small>${trying ? 'Trying on' : label}</small></button>`;
  };
  const list = buying ? forSale(s, here, shop) : CLOTHES[here].filter((i) => owns(s, here, i.id));
  h += list.length ? `<div class="shop-grid">${list.map(card).join('')}</div>`
    : `<p class="ph-sub shop-empty">${shop.style !== 'all' ? 'Nothing left in this style. Try another one.' : 'You own everything here.'}</p>`;
  if (buying && here !== 'pattern') h += `<button class="ph-row ph-btn" data-shop-others="1" aria-pressed="${shop.others}"><span>${s.gender === 'female' ? 'Show men’s styles too' : 'Show women’s styles too'}<small>Everything in the shop fits every student</small></span><b>${shop.others ? 'On' : 'Off'}</b></button>`;
  // Colours follow what you are trying on, or what you are wearing.
  const look = trialLook(s), key = colourKey(look, here), names = { top: 'Top colour', bottom: 'Bottom colour', full: 'Outfit colour', shoes: 'Shoe colour', bag: 'Bag colour', pattern: 'Cloth colour' };
  h += `<h3 class="ph-section">${names[here]} · free</h3><div class="ph-swatches">${COLOURS.map((c) => `<button data-item-color="${key}" data-value="${c.id}" class="swatch ${look[key] === c.id ? 'on' : ''}" style="--c:${c.color}" aria-label="${c.name}" aria-pressed="${look[key] === c.id}" title="${c.name}"></button>`).join('')}</div>`;
  if (here === 'pattern') h += '<p class="ph-sub">Fabrics show on tops, dresses and native wear, and on wrappers, palazzos and maxi skirts. Ankara, adire, aso-oke and kente keep their own colours.</p>';
  return h;
}
