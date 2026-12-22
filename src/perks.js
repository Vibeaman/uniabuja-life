// Earned once per character. Keep these separate from selectable traits.
export const hasPerk = (s, id) => !!s.perks?.[id];
const goals = [
  ['book', '📚 Bookworm', 'Earn an A', 1, s => Number(s.grades?.some(g => g.grade === 'A') || false), 'Spend 25% less time reading and studying.'],
  ['market', '🛍️ Street Smart', 'Earn ₦25,000 from work', 25000, s => s.memoryBook?.earned || 0, 'Save another 10% at market stalls that allow bargaining.'],
  ['friends', '🦋 Social Butterfly', 'Have 3 friends at once', 3, s => Object.values(s.rel || {}).filter(r => r.pts >= 30).length, 'Get 1 extra point each time a friendship grows.'],
  ['morning', '🌤️ Early Bird', 'Play any time between 6 and 9 am in Lagos on 3 days', 3, s => s.earlyDays?.count || 0, 'Get 10 extra energy every day at 6 am.'],
  ['fame', '⭐ Campus Celebrity', 'Reach 40 clout', 40, s => Math.floor(s.clout || 0), 'Gain 1 extra clout from festivals and friendship milestones.'],
  ['profit', '💼 Entrepreneur', 'Collect ₦10,000 from current businesses', 10000, s => Object.values(s.biz || {}).reduce((sum,b) => sum + (b.total || 0), 0), 'Earn 10% more from daily business payouts.'],
  ['skill', '⚡ Fast Learner', 'Reach 100 XP in one skill', 100, s => Math.max(0, ...Object.values(s.skills || {})), 'Earn 20% more skill XP, rounded to whole points.']
];

export function syncPerks(s, liveMorning = false) {
  const unlocked = [];
  if (liveMorning && !s.perks?.morning && s.minutes >= 360 && s.minutes < 540 && s.earlyDays?.day !== s.day) {
    s.earlyDays = { day: s.day, count: (s.earlyDays?.count || 0) + 1 };
  }
  for (const [id, name, , target, value] of goals) {
    if (hasPerk(s,id) || (id === 'market' && s.task?.delta?.money > 0)) continue;
    if (value(s) >= target) {
      (s.perks ??= {})[id] = s.day;
      unlocked.push(name);
    }
  }
  return unlocked;
}

export function rewards(s) {
  const count = goals.filter(([id]) => hasPerk(s,id)).length;
  return `<details class="perk-list"><summary>🏆 Achievements · ${count} / ${goals.length}</summary>
    <p>Rewards activate automatically and stay with this character.</p>
    ${goals.map(([id, name, goal, target, value, effect]) => {
      const active = hasPerk(s,id);
      const n = active ? target : Math.min(target, value(s));
      return `<article><strong>${name}</strong><small>${active ? '✓ Active' : goal}</small>
        <p>${effect}</p>${active ? '' : `<progress aria-label="${goal}" value="${n}" max="${target}"></progress>
        <small>${n.toLocaleString('en-NG')} / ${target.toLocaleString('en-NG')}${n === target ? ' · Pending completion' : ''}</small>`}</article>`;
    }).join('')}</details>`;
}
