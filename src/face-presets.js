// Ready-made faces. Each is a starting point: it sets the face, hair and skin tone and leaves
// the player's name, body and clothes alone.
import { portraitURL } from './preview.js';

const base = { hat: 'none', glasses: 'none', marks: 'none', hairColor: 'black', eyeColor: 'darkbrown', beard: 'none' };
const men = [
  ['Tunde', { hair: 'taper', skin: 'brown', faceShape: 'oval', eyes: 'almond', brows: 'natural', nose: 'medium', lips: 'full' }],
  ['Emeka', { hair: 'short', skin: 'cocoa', faceShape: 'square', eyes: 'hooded', brows: 'bold', nose: 'wide', lips: 'full', beard: 'boxed' }],
  ['Musa', { hair: 'short', skin: 'ebony', faceShape: 'long', eyes: 'narrow', brows: 'straight', nose: 'long', lips: 'natural', beard: 'goatee' }],
  ['Kelechi', { hair: 'cornrows', skin: 'warm', faceShape: 'heart', eyes: 'big', brows: 'natural', nose: 'button', lips: 'smile' }],
  ['Segun', { hair: 'afro', skin: 'deep', faceShape: 'oval', eyes: 'round', brows: 'natural', nose: 'wide', lips: 'smile' }],
  ['Ibrahim', { hair: 'fade', skin: 'deep', faceShape: 'diamond', eyes: 'almond', brows: 'bold', nose: 'medium', lips: 'natural', beard: 'beard' }],
  ['Chidi', { hair: 'twists', skin: 'brown', faceShape: 'round', eyes: 'round', brows: 'natural', nose: 'broad', lips: 'plump', beard: 'moustache' }],
  ['Femi', { hair: 'bald', skin: 'cocoa', faceShape: 'square', eyes: 'hooded', brows: 'straight', nose: 'broad', lips: 'full', beard: 'beard' }],
  ['Danjuma', { hair: 'locs', skin: 'ebony', faceShape: 'diamond', eyes: 'almond', brows: 'natural', nose: 'wide', lips: 'full' }],
  ['Osaze', { hair: 'freeform', skin: 'golden', faceShape: 'oval', eyes: 'downturned', brows: 'bold', nose: 'medium', lips: 'wide', beard: 'stubble' }],
  ['Bayo', { hair: 'dreadup', skin: 'warm', faceShape: 'long', eyes: 'almond', brows: 'natural', nose: 'medium', lips: 'full', beard: 'boxed' }],
  ['Tobi', { hair: 'mohawk', skin: 'brown', faceShape: 'heart', eyes: 'upturned', brows: 'straight', nose: 'small', lips: 'natural' }],
  ['Uche', { hair: 'short', skin: 'deep', faceShape: 'chubby', eyes: 'big', brows: 'soft', nose: 'button', lips: 'smile' }],
  ['Kunle', { hair: 'fade', skin: 'golden', faceShape: 'long', eyes: 'hooded', brows: 'natural', nose: 'long', lips: 'thin', beard: 'moustache', glasses: 'square' }],
];
const women = [
  ['Amaka', { hair: 'puff', skin: 'brown', faceShape: 'round', eyes: 'big', brows: 'soft', nose: 'button', lips: 'full' }],
  ['Zainab', { hair: 'bun', skin: 'deep', faceShape: 'heart', eyes: 'almond', brows: 'arched', nose: 'medium', lips: 'nude' }],
  ['Folake', { hair: 'boxbraids', skin: 'cocoa', faceShape: 'oval', eyes: 'upturned', brows: 'natural', nose: 'wide', lips: 'plump' }],
  ['Blessing', { hair: 'afro', skin: 'ebony', faceShape: 'diamond', eyes: 'big', brows: 'natural', nose: 'medium', lips: 'smile' }],
  ['Ngozi', { hair: 'bob', skin: 'warm', faceShape: 'heart', eyes: 'round', brows: 'arched', nose: 'small', lips: 'red' }],
  ['Halima', { hair: 'long', skin: 'golden', faceShape: 'long', eyes: 'almond', brows: 'arched', nose: 'long', lips: 'nude' }],
  ['Ebun', { hair: 'bantu', skin: 'deep', faceShape: 'round', eyes: 'round', brows: 'thin', nose: 'broad', lips: 'full' }],
  ['Chiamaka', { hair: 'fulani', skin: 'cocoa', faceShape: 'diamond', eyes: 'upturned', brows: 'natural', nose: 'medium', lips: 'full' }],
  ['Yetunde', { hair: 'curly', skin: 'brown', faceShape: 'oval', eyes: 'hooded', brows: 'bold', nose: 'wide', lips: 'plum' }],
  ['Adaeze', { hair: 'ponytail', skin: 'ebony', faceShape: 'heart', eyes: 'big', brows: 'arched', nose: 'small', lips: 'plump' }],
  ['Simi', { hair: 'puffs', skin: 'warm', faceShape: 'chubby', eyes: 'downturned', brows: 'soft', nose: 'button', lips: 'smile' }],
  ['Hauwa', { hair: 'braids', skin: 'deep', faceShape: 'long', eyes: 'narrow', brows: 'straight', nose: 'medium', lips: 'natural' }],
  ['Efe', { hair: 'cornrows', skin: 'golden', faceShape: 'square', eyes: 'almond', brows: 'bold', nose: 'wide', lips: 'full' }],
  ['Tari', { hair: 'curly', skin: 'cocoa', faceShape: 'round', eyes: 'big', brows: 'arched', nose: 'button', lips: 'red', glasses: 'round' }],
];
export const presetNames = [...men, ...women].map(([name]) => name);
export const portraits = [...men, ...women].map(([, face], i) => ({ ...base, ...face, gender: i < men.length ? 'male' : 'female' }));
export const presetsFor = gender => (gender === 'female' ? women : men).map((_, i) => i + (gender === 'female' ? men.length : 0));
export const wearing = (look, i) => Object.entries(portraits[i]).every(([key, id]) => key === 'gender' || look[key] === id);

export const presetButtons = (gender, look) => presetsFor(gender).map(i =>
  `<button type="button" data-portrait="${i}" aria-label="Face like ${presetNames[i]}" aria-pressed="${wearing(look, i)}"></button>`).join('');

// Fills in the face pictures one per frame, so opening a screen stays smooth.
export function paintPresets(root) {
  const cards = [...root.querySelectorAll('[data-portrait]')];
  let frame;
  function next() {
    const card = cards.shift();
    if (!card || !card.isConnected) return;
    const i = Number(card.dataset.portrait), src = portraitURL('preset-' + i, portraits[i], 168);
    if (src) {
      const img = new Image();
      img.src = src; img.alt = ''; card.replaceChildren(img);
    }
    if (cards.length) frame = requestAnimationFrame(next);
  }
  frame = requestAnimationFrame(next);
  return () => cancelAnimationFrame(frame);
}
