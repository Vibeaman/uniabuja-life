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
  { id: 'locs', name: 'Locs' }, { id: 'twists', name: 'Twists' }, { id: 'bantu', name: 'Bantu knots' }, { id: 'ponytail', name: 'Ponytail' },
  { id: 'bun', name: 'Bun' }, { id: 'long', name: 'Long straight' }, { id: 'bob', name: 'Bob' },
];
// Face and style features: all free. Each has a list of options and a default.
export const FACE_FEATURES = [
  { key: 'hairColor', label: 'Hair colour', def: 'black', options: [
    { id: 'black', name: 'Black', color: '#141414' }, { id: 'darkbrown', name: 'Dark brown', color: '#3b2314' }, { id: 'brown', name: 'Brown', color: '#6b4226' },
    { id: 'auburn', name: 'Auburn', color: '#8a3324' }, { id: 'blonde', name: 'Blonde dye', color: '#d9b25f' }, { id: 'burgundy', name: 'Burgundy', color: '#6d1a36' }, { id: 'grey', name: 'Grey', color: '#9ca3af' }] },
  { key: 'faceShape', label: 'Face shape', def: 'oval', options: [{ id: 'oval', name: 'Oval' }, { id: 'round', name: 'Round' }, { id: 'long', name: 'Long' }, { id: 'square', name: 'Square jaw' }] },
  { key: 'eyes', label: 'Eye shape', def: 'round', options: [{ id: 'round', name: 'Round' }, { id: 'almond', name: 'Almond' }, { id: 'narrow', name: 'Narrow' }, { id: 'big', name: 'Big' }] },
  { key: 'eyeColor', label: 'Eye colour', def: 'darkbrown', options: [
    { id: 'darkbrown', name: 'Dark brown', color: '#2b1608' }, { id: 'brown', name: 'Brown', color: '#5c3317' }, { id: 'hazel', name: 'Hazel', color: '#8e7618' },
    { id: 'amber', name: 'Amber', color: '#b8860b' }, { id: 'grey', name: 'Grey', color: '#6b7280' }] },
  { key: 'brows', label: 'Eyebrows', def: 'natural', options: [{ id: 'thin', name: 'Thin' }, { id: 'natural', name: 'Natural' }, { id: 'bold', name: 'Bold' }, { id: 'arched', name: 'Arched' }] },
  { key: 'nose', label: 'Nose', def: 'medium', options: [{ id: 'small', name: 'Small' }, { id: 'medium', name: 'Medium' }, { id: 'wide', name: 'Wide' }, { id: 'long', name: 'Long' }] },
  { key: 'lips', label: 'Lips', def: 'natural', options: [{ id: 'natural', name: 'Natural' }, { id: 'full', name: 'Full' }, { id: 'smile', name: 'Smile' }, { id: 'red', name: 'Red lipstick' }, { id: 'nude', name: 'Nude gloss' }] },
  { key: 'beard', label: 'Facial hair', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'moustache', name: 'Moustache' }, { id: 'goatee', name: 'Goatee' }, { id: 'beard', name: 'Full beard' }, { id: 'stubble', name: 'Stubble' }] },
  { key: 'glasses', label: 'Glasses', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'round', name: 'Round' }, { id: 'square', name: 'Square' }, { id: 'shades', name: 'Sunglasses' }] },
  { key: 'earrings', label: 'Earrings', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'studs', name: 'Studs' }, { id: 'hoops', name: 'Hoops' }] },
  { key: 'hat', label: 'Headwear', def: 'none', options: [{ id: 'none', name: 'None' }, { id: 'cap', name: 'Face cap' }, { id: 'beanie', name: 'Beanie' }, { id: 'kufi', name: 'Kufi' }, { id: 'gele', name: 'Gele' }] },
];
export const featureOption = (key, id) => FACE_FEATURES.find((f) => f.key === key)?.options.find((o) => o.id === id);
export const SKIN_TONES = [
  { id: 'deep', name: 'Deep', color: '#5a3418' }, { id: 'brown', name: 'Brown', color: '#8d5524' },
  { id: 'warm', name: 'Warm', color: '#a0672f' }, { id: 'golden', name: 'Golden', color: '#c68642' },
];
// Body type and height are free choices and only change how your character looks.
export const BODY_TYPES = [
  { id: 'slim', name: 'Slim' }, { id: 'average', name: 'Average' }, { id: 'athletic', name: 'Athletic' },
  { id: 'curvy', name: 'Curvy' }, { id: 'plus', name: 'Plus-size' },
];
export const HEIGHTS = [{ id: 'short', name: 'Short' }, { id: 'average', name: 'Average' }, { id: 'tall', name: 'Tall' }];
export const outfitById = (id) => OUTFITS.find((o) => o.id === id);
export function normaliseAppearance(a = {}) {
  return {
    outfit: outfitById(a?.outfit)?.id || 'campus',
    hair: HAIRSTYLES.some((h) => h.id === a?.hair) ? a.hair : 'short',
    skin: SKIN_TONES.some((t) => t.id === a?.skin) ? a.skin : 'brown',
    body: BODY_TYPES.some((b) => b.id === a?.body) ? a.body : 'average',
    height: HEIGHTS.some((h) => h.id === a?.height) ? a.height : 'average',
    ...Object.fromEntries(FACE_FEATURES.map((f) => [f.key, f.options.some((o) => o.id === a?.[f.key]) ? a[f.key] : f.def])),
  };
}
export function ensureWardrobe(s) {
  const owned = Array.isArray(s.ownedOutfits) ? s.ownedOutfits.filter((id) => outfitById(id)) : [];
  s.ownedOutfits = [...new Set([...OUTFITS.filter((o) => !o.price).map((o) => o.id), ...owned])];
  s.appearance = normaliseAppearance(s.appearance);
  if (!s.ownedOutfits.includes(s.appearance.outfit)) s.appearance.outfit = 'campus';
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
    return { ok: true, changed: true, cost, msg: cost ? `${outfit.name} bought and equipped. It is yours to keep.` : `${outfit.name} equipped.` };
  }
  const lists = { hair: HAIRSTYLES, skin: SKIN_TONES, body: BODY_TYPES, height: HEIGHTS, ...Object.fromEntries(FACE_FEATURES.map((f) => [f.key, f.options])) };
  const options = Object.hasOwn(lists, category) ? lists[category] : [];
  const option = options.find((o) => o.id === id);
  if (!option) return { ok: false, msg: 'That style is not available.' };
  const changed = s.appearance[category] !== id;
  s.appearance[category] = id;
  return { ok: true, changed, cost: 0, msg: `${option.name} selected.` };
}
