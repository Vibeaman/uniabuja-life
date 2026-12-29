// Which fingers are on the screen. Phones sometimes never report a finger lifting (a screenshot, a
// swipe home, a notification), and a finger we still believe in turns every later tap into a pinch.
// A "primary" touch only happens when no other finger is down, so it always starts a clean count.
export function fingerDown(fingers, e) {
  if (e.isPrimary) fingers.clear();
  if (e.pointerType === 'touch') fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  return fingers.size;
}
// How far a tap may slide and still be a tap: thumbs roll, a mouse does not.
export const tapSlop = (e) => (e.pointerType === 'touch' ? 14 : 8);
