// Ready-made faces. Each is a starting point: it sets the face, hair and skin tone and leaves
// the player's name, body and clothes alone.
import { portraitURL } from './preview.js';

const base = { hat: 'none', glasses: 'none', marks: 'none', hairColor: 'black', eyeColor: 'darkbrown', beard: 'none' };
const men = [
  ['Tunde', { hair: 'fade', skin: 'deep', faceShape: 'square', eyes: 'round', brows: 'bold', nose: 'wide', lips: 'full', beard: 'stubble' }],
  ['Emeka', { hair: 'short', skin: 'brown', faceShape: 'oval', eyes: 'almond', brows: 'natural', nose: 'medium', lips: 'natural' }],
  ['Musa', { hair: 'short', skin: 'ebony', faceShape: 'long', eyes: 'round', brows: 'natural', nose: 'long', lips: 'full', beard: 'goatee' }],
  ['Kelechi', { hair: 'cornrows', skin: 'warm', faceShape: 'round', eyes: 'big', brows: 'natural', nose: 'medium', lips: 'smile' }],
  ['Segun', { hair: 'afro', skin: 'cocoa', faceShape: 'oval', eyes: 'round', brows: 'bold', nose: 'wide', lips: 'smile' }],
  ['Ibrahim', { hair: 'fade', skin: 'deep', faceShape: 'oval', eyes: 'almond', brows: 'bold', nose: 'long', lips: 'natural', beard: 'beard' }],
  ['Chidi', { hair: 'twists', skin: 'brown', faceShape: 'square', eyes: 'round', brows: 'natural', nose: 'wide', lips: 'full', beard: 'moustache' }],
  ['Femi', { hair: 'bald', skin: 'cocoa', faceShape: 'round', eyes: 'round', brows: 'bold', nose: 'wide', lips: 'full', beard: 'beard' }],
  ['Danjuma', { hair: 'locs', skin: 'ebony', faceShape: 'square', eyes: 'almond', brows: 'natural', nose: 'medium', lips: 'full' }],
  ['Osaze', { hair: 'freeform', skin: 'golden', faceShape: 'oval', eyes: 'big', brows: 'bold', nose: 'medium', lips: 'natural', beard: 'stubble' }],
];
const women = [
  ['Amaka', { hair: 'puff', skin: 'brown', faceShape: 'round', eyes: 'big', brows: 'arched', nose: 'medium', lips: 'full' }],
  ['Zainab', { hair: 'bun', skin: 'deep', faceShape: 'oval', eyes: 'almond', brows: 'arched', nose: 'long', lips: 'natural' }],
  ['Folake', { hair: 'boxbraids', skin: 'cocoa', faceShape: 'oval', eyes: 'round', brows: 'natural', nose: 'wide', lips: 'full' }],
  ['Blessing', { hair: 'afro', skin: 'ebony', faceShape: 'round', eyes: 'big', brows: 'natural', nose: 'medium', lips: 'smile' }],
  ['Ngozi', { hair: 'bob', skin: 'warm', faceShape: 'oval', eyes: 'round', brows: 'arched', nose: 'small', lips: 'red' }],
  ['Halima', { hair: 'long', skin: 'golden', faceShape: 'long', eyes: 'almond', brows: 'arched', nose: 'medium', lips: 'nude' }],
  ['Ebun', { hair: 'bantu', skin: 'deep', faceShape: 'round', eyes: 'round', brows: 'thin', nose: 'wide', lips: 'full' }],
  ['Chiamaka', { hair: 'cornrows', skin: 'cocoa', faceShape: 'long', eyes: 'big', brows: 'natural', nose: 'medium', lips: 'natural' }],
  ['Yetunde', { hair: 'braids', skin: 'brown', faceShape: 'square', eyes: 'almond', brows: 'bold', nose: 'wide', lips: 'red' }],
  ['Adaeze', { hair: 'ponytail', skin: 'ebony', faceShape: 'oval', eyes: 'big', brows: 'arched', nose: 'small', lips: 'full' }],
];
export const presetNames = [...men, ...women].map(([name]) => name);
export const portraits = [...men, ...women].map(([, face]) => ({ ...base, ...face }));
export const presetsFor = gender => (gender === 'female' ? women : men).map((_, i) => i + (gender === 'female' ? men.length : 0));
export const wearing = (look, i) => Object.entries(portraits[i]).every(([key, id]) => look[key] === id);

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
