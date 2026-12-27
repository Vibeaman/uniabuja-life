// Gifts of spending cash from the game's owner. The database says who has one; the student's own save
// remembers which have been added, so a gift counts once however often the network drops.
export const giftsFor = (s, list) => (Array.isArray(list) ? list : []).filter((g) => typeof g?.id === 'string' && Number.isSafeInteger(g.amount) && g.amount > 0 && !(s.gifts || []).includes(g.id));

// Asks for the gift, then adds the cash. Answers the amount added, or 0. `current` is the student playing now.
export async function collectGift(gift, call, current, credit) {
  const s = current(), sid = s.sid;
  const list = await call({ operation: 'collect', student_id: sid, gift_id: gift.id });
  if (current() !== s || s.sid !== sid) return 0; // someone else is playing by now
  const got = giftsFor(s, list).find((g) => g.id === gift.id && g.collected);
  if (!got) return 0;
  s.gifts = [...(s.gifts || []), got.id].slice(-200);
  credit(got.amount);
  return got.amount;
}
