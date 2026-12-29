// The seasons in Gwagwalada, from the real date. Harmattan dust, the hot months, then the rains.
export const CLIMATES = {
  harmattan: { name: 'Harmattan', icon: '🌫️', dust: 1, showers: 0 },
  heat: { name: 'Hot season', icon: '🥵', dust: 0, showers: 1 },
  rains: { name: 'Rainy season', icon: '🌧️', dust: 0, showers: 2 },
};
const month = (day) => new Date(day * 864e5).getUTCMonth();
export const climateOn = (day) => { const m = month(day); return m >= 10 || m <= 1 ? 'harmattan' : m <= 3 ? 'heat' : 'rains'; };
// Older saves have no real date: they keep the rainy season.
export const climateNow = (s) => (s?.epochDay == null ? 'rains' : climateOn(s.epochDay + (s.day || 1) - 1));
