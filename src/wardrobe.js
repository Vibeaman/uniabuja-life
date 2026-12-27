// Saved appearance data and purchase rules. No rendering or browser dependencies.
export const OUTFITS = [
  { id: 'campus', name: 'Campus Green', price: 0, shirt: '#15803d', pants: '#1f2937', bag: '#f8fafc', pattern: null },
  { id: 'casual', name: 'Casual Navy', price: 0, shirt: '#2563eb', pants: '#475569', bag: '#f59e0b', pattern: null },
  { id: 'ankara', name: 'Ankara Friday', price: 2500, shirt: '#e87924', pants: '#312e81', bag: '#fef3c7', pattern: 'ankara' },
  { id: 'adire', name: 'Adire Indigo', price: 2200, shirt: '#3730a3', pants: '#0f172a', bag: '#cbd5e1', pattern: 'adire' },
  { id: 'asooke', name: 'Aso-oke Celebration', price: 4500, shirt: '#9f1239', pants: '#9f1239', bag: '#fbbf24', pattern: 'asooke' },
];
export const HAIRSTYLES = [
  { id: 'short', name: 'Low cut' }, { id: 'bald', name: 'Bald' }, { id: 'fade', name: 'High-top fade' }, { id: 'afro', name: 'Afro' },
  { id: 'puff', name: 'Afro puff' }, { id: 'cornrows', name: 'Cornrows' }, { id: 'braids', name: 'Braids' }, { id: 'boxbraids', name: 'Long box braids' },
  { id: 'locs', name: 'Locs (dada)' }, { id: 'freeform', name: 'Freeform locs' }, { id: 'twists', name: 'Twists' }, { id: 'bantu', name: 'Bantu knots' }, { id: 'ponytail', name: 'Ponytail' },
  { id: 'bun', name: 'Bun' }, { id: 'long', name: 'Long straight' }, { id: 'bob', name: 'Bob' },
  { id: 'taper', name: 'Curly taper' }, { id: 'mohawk', name: 'Frohawk' }, { id: 'dreadup', name: 'Locs tied up' },
  { id: 'curly', name: 'Big curls' }, { id: 'puffs', name: 'Two puffs' }, { id: 'fulani', name: 'Fulani braids' },
];
// Face and style features: all free. Each has a list of options and a default.
export const FACE_FEATURES = [
  { key: 'hairColor', label: 'Hair colour', def: 'black', options: [
    { id: 'black', name: 'Black', color: '#141414' }, { id: 'darkbrown', name: 'Dark brown', color: '#3b2314' }, { id: 'brown', name: 'Brown', color: '#6b4226' },
    { id: 'auburn', name: 'Auburn', color: '#8a3324' }, { id: 'blonde', name: 'Blonde dye', color: '#d9b25f' }, { id: 'burgundy', name: 'Burgundy', color: '#6d1a36' }, { id: 'grey', name: 'Grey', color: '#9ca3af' }] },
  { key: 'faceShape', label: 'Face shape', def: 'oval', options: [{ id: 'oval', name: 'Oval' }, { id: 'round', name: 'Round' }, { id: 'long', name: 'Long' }, { id: 'square', name: 'Square jaw' }, { id: 'heart', name: 'Heart' }, { id: 'diamond', name: 'Diamond' }, { id: 'chubby', name: 'Full cheeks' }] },
  { key: 'eyes', label: 'Eye shape', def: 'round', options: [{ id: 'round', name: 'Round' }, { id: 'almond', name: 'Almond' }, { id: 'narrow', name: 'Relaxed' }, { id: 'big', name: 'Big' }, { id: 'hooded', name: 'Hooded' }, { id: 'upturned', name: 'Upturned' }, { id: 'downturned', name: 'Downturned' }] },
  { key: 'eyeColor', label: 'Eye colour', def: 'darkbrown', options: [
    { id: 'darkbrown', name: 'Dark brown', color: '#2b1608' }, { id: 'brown', name: 'Brown', color: '#5c3317' }, { id: 'hazel', name: 'Hazel', color: '#8e7618' },
    { id: 'amber', name: 'Amber', color: '#b8860b' }, { id: 'grey', name: 'Grey', color: '#6b7280' }] },
  { key: 'brows', label: 'Eyebrows', def: 'natural', options: [{ id: 'thin', name: 'Thin' }, { id: 'natural', name: 'Natural' }, { id: 'bold', name: 'Bold' }, { id: 'arched', name: 'Arched' }, { id: 'straight', name: 'Straight' }, { id: 'soft', name: 'Soft' }] },
  { key: 'nose', label: 'Nose', def: 'medium', options: [{ id: 'small', name: 'Small' }, { id: 'medium', name: 'Medium' }, { id: 'wide', name: 'Wide' }, { id: 'long', name: 'Long' }, { id: 'button', name: 'Button' }, { id: 'broad', name: 'Broad' }] },
  { key: 'lips', label: 'Lips', def: 'natural', options: [{ id: 'natural', name: 'Natural' }, { id: 'full', name: 'Full' }, { id: 'smile', name: 'Smile' }, { id: 'red', name: 'Red lipstick' }, { id: 'nude', name: 'Nude gloss' }, { id: 'plump', name: 'Extra full' }, { id: 'wide', name: 'Wide' }, { id: 'thin', name: 'Thin' }, { id: 'plum', name: 'Plum lipstick' }] },
  { key: 'beard', label: 'Facial hair', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'moustache', name: 'Moustache' }, { id: 'goatee', name: 'Goatee' }, { id: 'beard', name: 'Full beard' }, { id: 'stubble', name: 'Stubble' }, { id: 'boxed', name: 'Boxed beard' }] },
  { key: 'glasses', label: 'Glasses', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'round', name: 'Round' }, { id: 'gold', name: 'Gold rims' }, { id: 'square', name: 'Square' }, { id: 'shades', name: 'Sunglasses' }] },
  { key: 'earrings', label: 'Earrings', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'studs', name: 'Studs' }, { id: 'hoops', name: 'Hoops' }, { id: 'drops', name: 'Pearl drops' }, { id: 'coral', name: 'Coral drops' }] },
  { key: 'marks', label: 'Facial marks', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'pele', name: 'Pele (three lines)' }, { id: 'abaja', name: 'Abaja' }, { id: 'gombo', name: 'Gombo' }, { id: 'beauty', name: 'Beauty spot' }] },
  { key: 'necklace', label: 'Necklace', def: 'none', options: [
    { id: 'none', name: 'None' }, { id: 'chain', name: 'Gold chain' }, { id: 'coin', name: 'Sun pendant' }, { id: 'coral', name: 'Coral beads' },
  ] },
  { key: 'wrist', label: 'Wristwear', def: 'none', options: [
    { id: 'none', name: 'None' }, { id: 'gold', name: 'Gold watch' }, { id: 'sport', name: 'Smartwatch' }, { id: 'beads', name: 'Beaded stack' }, { id: 'bangles', name: 'Bangles' },
  ] },
  { key: 'tattoo', label: 'Tattoo', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'wrist', name: 'Wrist' }, { id: 'forearm', name: 'Forearm' }, { id: 'sleeve', name: 'Full sleeve' }, { id: 'neck', name: 'Neck' }] },
  { key: 'hat', label: 'Headwear', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'cap', name: 'Face cap' }, { id: 'beanie', name: 'Beanie' }, { id: 'bucket', name: 'Bucket hat' }, { id: 'kufi', name: 'Kufi' }, { id: 'hula', name: 'Hula cap' }, { id: 'gele', name: 'Gele' }, { id: 'hijab', name: 'Hijab' }, { id: 'khimar', name: 'Khimar (long hijab)' }] },
];
export const featureOption = (key, id) => FACE_FEATURES.find((f) => f.key === key)?.options.find((o) => o.id === id);
export const SKIN_TONES = [
  { id: 'ebony', name: 'Ebony', color: '#432512' }, { id: 'deep', name: 'Deep', color: '#5a3418' }, { id: 'cocoa', name: 'Cocoa', color: '#734520' },
  { id: 'chestnut', name: 'Chestnut', color: '#7f4a28' }, { id: 'brown', name: 'Brown', color: '#8d5524' }, { id: 'warm', name: 'Warm', color: '#a0672f' }, { id: 'honey', name: 'Honey', color: '#b4773a' }, { id: 'golden', name: 'Golden', color: '#c68642' }, { id: 'light', name: 'Light', color: '#d6a06c' },
];
// ---------- Clothing you mix and match ----------
// Colours are free; each piece of clothing, shoe, bag and fabric pattern is bought once.
export const COLOURS = [
  { id: 'black', name: 'Black', color: '#1f2023' }, { id: 'white', name: 'White', color: '#f4f4f2' }, { id: 'grey', name: 'Grey', color: '#8a8f98' },
  { id: 'navy', name: 'Navy', color: '#1e2a5a' }, { id: 'royal', name: 'Royal blue', color: '#2563eb' }, { id: 'sky', name: 'Sky', color: '#7dd3fc' },
  { id: 'green', name: 'Green', color: '#15803d' }, { id: 'olive', name: 'Olive', color: '#5b6b2f' }, { id: 'red', name: 'Red', color: '#dc2626' },
  { id: 'maroon', name: 'Maroon', color: '#7f1d1d' }, { id: 'mustard', name: 'Mustard', color: '#d4a017' }, { id: 'orange', name: 'Orange', color: '#ea580c' },
  { id: 'pink', name: 'Pink', color: '#f472b6' }, { id: 'purple', name: 'Purple', color: '#7c3aed' }, { id: 'brown', name: 'Brown', color: '#6b4226' },
  { id: 'cream', name: 'Cream', color: '#efe3c8' }, { id: 'denim', name: 'Denim', color: '#3b5b8c' }, { id: 'khaki', name: 'Khaki', color: '#b8a074' },
];
export const colourOf = (id) => COLOURS.find((c) => c.id === id)?.color || '#888888';
export const CLOTHES = {
  top: [
    { id: 'tee', name: 'T-shirt', price: 0, sleeves: 'short' }, { id: 'singlet', name: 'Singlet', price: 0, sleeves: 'none' },
    { id: 'polo', name: 'Polo', price: 1200, sleeves: 'short' }, { id: 'shirt', name: 'Button-up shirt', price: 1500, sleeves: 'long' },
    { id: 'jersey', name: 'Football jersey', price: 1800, sleeves: 'short' }, { id: 'blouse', name: 'Blouse', price: 1500, sleeves: 'puff' },
    { id: 'sweatshirt', name: 'Sweatshirt', price: 2000, sleeves: 'long' }, { id: 'hoodie', name: 'Hoodie', price: 2500, sleeves: 'long' },
    { id: 'jacket', name: 'Bomber jacket', price: 3500, sleeves: 'long' },
  ],
  bottom: [
    { id: 'jeans', name: 'Jeans', price: 0 }, { id: 'trousers', name: 'Chinos', price: 1500 }, { id: 'joggers', name: 'Joggers', price: 1800 },
    { id: 'sweatpants', name: 'Sweatpants', price: 1600 }, { id: 'shorts', name: 'Shorts', price: 1000 }, { id: 'skirt', name: 'Short skirt', price: 1500 },
    { id: 'longskirt', name: 'Long skirt', price: 1800 },
  ],
  full: [
    { id: 'none', name: 'None (top + bottom)', price: 0 }, { id: 'senator', name: 'Senator kaftan', price: 5000 }, { id: 'buba', name: 'Buba & sokoto', price: 4500 },
    { id: 'agbada', name: 'Agbada', price: 8000 }, { id: 'iro', name: 'Iro & buba', price: 4500 }, { id: 'gown', name: 'Gown', price: 4000 },
    { id: 'suit', name: 'Suit', price: 6000 }, { id: 'jalabiya', name: 'Jalabiya (long kaftan)', price: 4500 }, { id: 'abaya', name: 'Abaya', price: 5000 },
  ],
  pattern: [{ id: 'plain', name: 'Plain', price: 0 }, { id: 'ankara', name: 'Ankara', price: 1500 }, { id: 'adire', name: 'Adire', price: 1500 }, { id: 'asooke', name: 'Aso-oke', price: 2500 }],
  shoes: [
    { id: 'sneakers', name: 'Sneakers', price: 0 }, { id: 'slides', name: 'Palm slippers', price: 0 }, { id: 'sandals', name: 'Sandals', price: 1200 },
    { id: 'loafers', name: 'Loafers', price: 2500 }, { id: 'boots', name: 'Boots', price: 3000 }, { id: 'heels', name: 'Heels', price: 3000 },
  ],
  bag: [
    { id: 'backpack', name: 'Backpack', price: 0 }, { id: 'none', name: 'No bag', price: 0 }, { id: 'sling', name: 'Sling bag', price: 1200 },
    { id: 'tote', name: 'Tote bag', price: 1500 }, { id: 'laptop', name: 'Laptop bag', price: 2500 }, { id: 'handbag', name: 'Handbag', price: 3000 },
  ],
};
export const SLOTS = Object.keys(CLOTHES);
export const COLOUR_SLOTS = { topColor: 'top', bottomColor: 'bottom', fullColor: 'full', shoeColor: 'shoes', bagColor: 'bag' };
export const itemOf = (slot, id) => CLOTHES[slot]?.find((i) => i.id === id);
// The five ready-made looks (bought as one) and what they put on.
const LOOKS = {
  campus: { top: 'tee', topColor: 'green', bottom: 'jeans', bottomColor: 'black', full: 'none', fullColor: 'white', pattern: 'plain', shoes: 'sneakers', shoeColor: 'white', bag: 'backpack', bagColor: 'white' },
  casual: { top: 'tee', topColor: 'royal', bottom: 'trousers', bottomColor: 'grey', full: 'none', fullColor: 'white', pattern: 'plain', shoes: 'sneakers', shoeColor: 'black', bag: 'backpack', bagColor: 'mustard' },
  ankara: { top: 'shirt', topColor: 'orange', bottom: 'trousers', bottomColor: 'navy', full: 'none', fullColor: 'white', pattern: 'ankara', shoes: 'loafers', shoeColor: 'brown', bag: 'backpack', bagColor: 'cream' },
  adire: { top: 'shirt', topColor: 'navy', bottom: 'trousers', bottomColor: 'black', full: 'none', fullColor: 'white', pattern: 'adire', shoes: 'loafers', shoeColor: 'black', bag: 'backpack', bagColor: 'grey' },
  asooke: { top: 'tee', topColor: 'maroon', bottom: 'trousers', bottomColor: 'maroon', full: 'senator', fullColor: 'maroon', pattern: 'asooke', shoes: 'loafers', shoeColor: 'brown', bag: 'none', bagColor: 'mustard' },
};
export const lookOf = (id) => LOOKS[id] || LOOKS.campus;
const lookItems = (id) => { const L = lookOf(id); return SLOTS.map((k) => `${k}:${L[k]}`); };

// Body type and height are free choices and only change how your character looks.
export const BODY_TYPES = [
  { id: 'slim', name: 'Slim' }, { id: 'average', name: 'Average' }, { id: 'athletic', name: 'Athletic' },
  { id: 'muscular', name: 'Muscular', for: 'male' }, { id: 'stocky', name: 'Stocky', for: 'male' },
  { id: 'curvy', name: 'Curvy', for: 'female' }, { id: 'hourglass', name: 'Hourglass', for: 'female' },
  { id: 'plus', name: 'Plus-size' },
];
// The builds a player of this gender can pick.
export const buildsFor = (gender) => BODY_TYPES.filter((b) => !b.for || b.for === (gender === 'female' ? 'female' : 'male'));
export const HEIGHTS = [{ id: 'petite', name: 'Very short' }, { id: 'short', name: 'Short' }, { id: 'average', name: 'Average' }, { id: 'tall', name: 'Tall' }, { id: 'towering', name: 'Very tall' }];
// Roughly how tall that is, for the label beside the preview.
const FEET = { male: { petite: '5′0″', short: '5′4″', average: '5′9″', tall: '6′2″', towering: '6′6″' }, female: { petite: '4′9″', short: '5′1″', average: '5′6″', tall: '5′10″', towering: '6′2″' } };
export const feetOf = (gender, height) => (FEET[gender] || FEET.male)[height] || FEET.male.average;
export const outfitById = (id) => OUTFITS.find((o) => o.id === id);
export function normaliseAppearance(a = {}) {
  return {
    outfit: outfitById(a?.outfit)?.id || 'campus',
    hair: HAIRSTYLES.some((h) => h.id === a?.hair) ? a.hair : 'short',
    skin: SKIN_TONES.some((t) => t.id === a?.skin) ? a.skin : 'brown',
    body: BODY_TYPES.some((b) => b.id === a?.body) ? a.body : 'average',
    height: HEIGHTS.some((h) => h.id === a?.height) ? a.height : 'average',
    ...(a?.gender === 'female' || a?.gender === 'male' ? { gender: a.gender } : {}),
    ...Object.fromEntries(FACE_FEATURES.map((f) => [f.key, f.options.some((o) => o.id === a?.[f.key]) ? a[f.key] : f.def])),
    // Clothing: anything missing comes from the old outfit set, so older saves look the same.
    ...Object.fromEntries(SLOTS.map((k) => [k, itemOf(k, a?.[k]) ? a[k] : lookOf(a?.outfit)[k]])),
    ...Object.fromEntries(Object.keys(COLOUR_SLOTS).map((k) => [k, COLOURS.some((c) => c.id === a?.[k]) ? a[k] : lookOf(a?.outfit)[k]])),
  };
}
export function ensureWardrobe(s) {
  const owned = Array.isArray(s.ownedOutfits) ? s.ownedOutfits.filter((id) => outfitById(id)) : [];
  s.ownedOutfits = [...new Set([...OUTFITS.filter((o) => !o.price).map((o) => o.id), ...owned])];
  // A ready-made look you do not own goes back to the starter look (with its clothes).
  const raw = s.appearance && typeof s.appearance === 'object' ? s.appearance : {};
  s.appearance = normaliseAppearance(s.ownedOutfits.includes(raw.outfit) || raw.outfit === undefined ? raw
    : Object.fromEntries(Object.entries({ ...raw, outfit: 'campus' }).filter(([k]) => !SLOTS.includes(k) && !Object.hasOwn(COLOUR_SLOTS, k))));
  if (!s.ownedOutfits.includes(s.appearance.outfit)) s.appearance.outfit = 'campus';
  const items = Array.isArray(s.ownedItems) ? s.ownedItems.filter((k) => { const [slot, id] = String(k).split(':'); return !!itemOf(slot, id); }) : [];
  const free = SLOTS.flatMap((k) => CLOTHES[k].filter((i) => !i.price).map((i) => `${k}:${i.id}`));
  s.ownedItems = [...new Set([...free, ...s.ownedOutfits.flatMap(lookItems), ...items])];
  // Never wear something you do not own (e.g. edited saves).
  for (const k of SLOTS) if (!s.ownedItems.includes(`${k}:${s.appearance[k]}`)) s.appearance[k] = lookOf('campus')[k];
}
export function changeAppearance(s, category, id) {
  ensureWardrobe(s);
  if (category === 'outfit') {
    const outfit = outfitById(id);
    if (!outfit) return { ok: false, msg: 'That outfit is not available.' };
    if (s.appearance.outfit === id) return { ok: true, changed: false, cost: 0, msg: 'Already wearing this outfit.' };
    const cost = s.ownedOutfits.includes(id) ? 0 : outfit.price;
    if (cost > 0 && (!Number.isFinite(s.money) || s.money < cost)) return { ok: false, msg: 'Not enough money for this outfit.' };
    s.money -= cost;
    if (!s.ownedOutfits.includes(id)) s.ownedOutfits.push(id);
    s.appearance.outfit = id;
    for (const k of lookItems(id)) if (!s.ownedItems.includes(k)) s.ownedItems.push(k);
    Object.assign(s.appearance, lookOf(id));
    return { ok: true, changed: true, cost, msg: cost ? `${outfit.name} bought and equipped. It is yours to keep.` : `${outfit.name} equipped.` };
  }
  if (SLOTS.includes(category)) {
    const item = itemOf(category, id);
    if (!item) return { ok: false, msg: 'That item is not available.' };
    if (s.appearance[category] === id) return { ok: true, changed: false, cost: 0, msg: `Already wearing ${item.name}.` };
    const key = `${category}:${id}`, cost = s.ownedItems.includes(key) ? 0 : item.price;
    if (cost > 0 && (!Number.isFinite(s.money) || s.money < cost)) return { ok: false, msg: `Not enough money for ${item.name}.` };
    s.money -= cost;
    if (!s.ownedItems.includes(key)) s.ownedItems.push(key);
    s.appearance[category] = id;
    return { ok: true, changed: true, cost, item, msg: cost ? `${item.name} bought. Yours to keep.` : `${item.name} on.` };
  }
  if (Object.hasOwn(COLOUR_SLOTS, category)) {
    const c = COLOURS.find((x) => x.id === id);
    if (!c) return { ok: false, msg: 'That colour is not available.' };
    const changed = s.appearance[category] !== id; s.appearance[category] = id;
    return { ok: true, changed, cost: 0, msg: `${c.name} selected.` };
  }
  const lists = { hair: HAIRSTYLES, skin: SKIN_TONES, body: BODY_TYPES, height: HEIGHTS, ...Object.fromEntries(FACE_FEATURES.map((f) => [f.key, f.options])) };
  const options = Object.hasOwn(lists, category) ? lists[category] : [];
  const option = options.find((o) => o.id === id);
  if (!option) return { ok: false, msg: 'That style is not available.' };
  const changed = s.appearance[category] !== id;
  s.appearance[category] = id;
  return { ok: true, changed, cost: 0, msg: `${option.name} selected.` };
}

// ---------- Gender ----------
// Chosen on the ID card. It decides which hostels you can live in and the starting look;
// every hairstyle, outfit and feature stays available to everyone in the wardrobe.
export const GENDERS = [{ id: 'male', name: 'Male' }, { id: 'female', name: 'Female' }];
export const HOSTEL_GENDER = { 'hostel-og': 'female', 'hostel-ng': 'female', 'hostel-ig': 'female', 'hostel-pgg': 'female',
  'hostel-ob': 'male', 'hostel-nb': 'male', 'hostel-int': 'male', 'hostel-pg': 'male' };
// The matching hostel for the other gender. The International and Postgraduate hostels used to be shared.
const HOSTEL_PAIR = { 'hostel-og': 'hostel-ob', 'hostel-ng': 'hostel-nb', 'hostel-ig': 'hostel-int', 'hostel-pgg': 'hostel-pg' };
export const matchingHostel = (id) => HOSTEL_PAIR[id] || Object.keys(HOSTEL_PAIR).find((k) => HOSTEL_PAIR[k] === id);
// Older saves had no gender on the ID card: guess it from a look that is clearly a girl's.
const GIRL_HAIR = ['braids', 'boxbraids', 'bun', 'ponytail', 'puff', 'bantu', 'long', 'bob', 'curly', 'puffs', 'fulani'];
export function looksFemale(a = {}) {
  if (!a || (a.beard && a.beard !== 'none')) return false;
  return GIRL_HAIR.includes(a.hair) || ['gele', 'hijab', 'khimar'].includes(a.hat) || ['abaya', 'iro', 'gown'].includes(a.full) || ['skirt', 'longskirt'].includes(a.bottom) || ['curvy', 'hourglass'].includes(a.body);
}
export const residenceAllowed = (id, gender) => !HOSTEL_GENDER[id] || HOSTEL_GENDER[id] === gender;
const LOOK_POOL = {
  male: { hair: ['short', 'short', 'fade', 'bald', 'afro', 'locs', 'cornrows', 'twists', 'freeform', 'taper', 'taper', 'mohawk', 'dreadup'], body: ['slim', 'average', 'average', 'athletic', 'muscular', 'stocky', 'plus'], beard: ['none', 'none', 'stubble', 'moustache', 'goatee', 'beard'], earrings: ['none', 'none', 'none', 'studs'], hat: ['none', 'none', 'none', 'none', 'cap', 'beanie', 'kufi', 'hula'] },
  female: { hair: ['braids', 'boxbraids', 'bun', 'ponytail', 'puff', 'bantu', 'long', 'bob', 'cornrows', 'twists', 'afro', 'curly', 'puffs', 'fulani'], body: ['slim', 'average', 'average', 'athletic', 'curvy', 'hourglass', 'plus'], beard: ['none'], earrings: ['studs', 'hoops', 'none'], hat: ['none', 'none', 'none', 'none', 'none', 'gele', 'beanie', 'hijab', 'hijab', 'khimar'] },
};
// A random starting look that fits the gender. `rnd` returns 0..1.
export function lookFor(gender = 'male', rnd = Math.random) {
  const P = LOOK_POOL[gender] || LOOK_POOL.male, pick = (l) => l[Math.floor(rnd() * l.length)];
  const opts = (key) => FACE_FEATURES.find((f) => f.key === key).options.map((o) => o.id);
  return normaliseAppearance({
    gender: gender === 'female' ? 'female' : 'male',
    hair: pick(P.hair), body: pick(P.body), beard: pick(P.beard), earrings: pick(P.earrings), hat: pick(P.hat),
    skin: pick(SKIN_TONES).id, height: pick(['petite', 'short', 'short', 'average', 'average', 'average', 'tall', 'tall', 'towering']), topColor: pick(COLOURS).id,
    hairColor: rnd() < 0.75 ? 'black' : pick(opts('hairColor')), eyes: pick(opts('eyes')), nose: pick(opts('nose')), lips: gender === 'female' && rnd() < 0.4 ? pick(['red', 'nude', 'natural']) : pick(['natural', 'full', 'smile']),
    faceShape: pick(opts('faceShape')), brows: pick(opts('brows')), glasses: rnd() < 0.2 ? pick(opts('glasses')) : 'none',
    marks: rnd() < 0.12 ? pick(opts('marks')) : 'none', tattoo: rnd() < 0.08 ? pick(opts('tattoo')) : 'none',
  });
}
