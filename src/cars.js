// Cars: what you can buy, your garage, and what driving costs. Pure rules, no DOM or 3D.
import { logTx } from './ledger.js';
const naira = (n) => '₦' + Math.round(n).toLocaleString('en-NG');
// `top` is the speed on campus in metres a second, `mins` how long a trip takes next to a keke, `fuel` the cost
// next to a small car, `trouble` the chance of a breakdown on a trip to or from town.
export const CARS = [
  { id: 'golf', name: 'Tokunbo Golf', body: 'hatch', price: 650000, top: 13, mins: 0.6, fuel: 0.8, trouble: 0.08, fun: 2, clout: 2, blurb: 'Small, strong and cheap on fuel. The mechanic knows your name.' },
  { id: 'corolla', name: 'Tokunbo Toyota Corolla', body: 'saloon', price: 850000, top: 14, mins: 0.5, fuel: 1, trouble: 0.04, fun: 3, clout: 3, blurb: 'The people’s car. Parts everywhere, no wahala.' },
  { id: 'muscle', name: 'Toyota Camry', body: 'saloon', long: true, price: 2400000, top: 16, mins: 0.45, fuel: 1.3, trouble: 0.02, fun: 5, clout: 5, blurb: 'Smooth and roomy. Lecturers will greet you first.' },
  { id: 'venza', name: 'Toyota Venza', body: 'crossover', price: 5500000, top: 17, mins: 0.42, fuel: 1.6, trouble: 0.01, fun: 7, clout: 8, blurb: 'High up, cold AC and space for all your people.' },
  { id: 'gwagon', name: 'G-Wagon', body: 'box', price: 38000000, top: 19, mins: 0.38, fuel: 2.5, trouble: 0, fun: 12, clout: 20, blurb: 'The whole campus will hear that you have arrived.' },
];
const DADDY = { ...CARS[2], id: 'camry', name: "Daddy's Camry", price: 0, blurb: 'It is Daddy’s car. Return it without a scratch.' };
export const PAINTS = [['silver', 'Silver', '#b9c0c7'], ['black', 'Black', '#1c1f24'], ['white', 'White', '#f3f4f1'], ['red', 'Wine red', '#9d1c2b'], ['blue', 'Blue', '#1f4e9c'], ['green', 'Green', '#1d6b45'], ['gold', 'Gold', '#c39a4a'], ['orange', 'Orange', '#e0701c']];
export const RESPRAY = 25000, CAR_SELL = 0.7, SPIN_FUEL = 150;
export const carById = (id) => (id === 'camry' ? DADDY : CARS.find((c) => c.id === id)) || null;
export const paintOf = (id) => PAINTS.find((p) => p[0] === id) || PAINTS[0];
// Old saves only know which car you drive.
export function garage(s) {
  const seen = new Set(), list = (Array.isArray(s.garage) ? s.garage : []).filter((c) => c && carById(c.id) && !seen.has(c.id) && seen.add(c.id)).map((c) => ({ id: c.id, paint: paintOf(c.paint)[0] }));
  if (s.car && carById(s.car) && !seen.has(s.car)) list.push({ id: s.car, paint: s.car === 'camry' ? 'black' : 'silver' });
  s.garage = list; if (s.car && !carById(s.car)) s.car = null; if (!s.car && list.length) s.car = list[0].id;
  return list;
}
export const myCar = (s) => { const c = s.car ? garage(s).find((x) => x.id === s.car) : null; return c ? { ...carById(c.id), paint: c.paint } : null; };
export const carTitle = (s) => { const c = myCar(s); return c ? (c.id === 'camry' ? c.name : `Your ${c.name.replace(/^Tokunbo /, '')}`) : null; };
export function buyACar(s, id, paint = 'silver') {
  const c = CARS.find((x) => x.id === id), list = garage(s);
  if (!c) return { ok: false, msg: 'That car is not for sale.' };
  if (list.some((x) => x.id === id)) return { ok: false, msg: `You already have a ${c.name}.` };
  if (!(s.money >= c.price)) return { ok: false, msg: `You need ${naira(c.price)} for a ${c.name}.` };
  s.money -= c.price; list.push({ id, paint: paintOf(paint)[0] }); s.car = id; s.clout = Math.min(100, (s.clout || 0) + c.clout); s.fun = Math.min(100, (s.fun ?? 70) + c.fun * 2);
  return { ok: true, cost: c.price, label: c.name, msg: `You bought a ${c.name}! ${c.blurb}` };
}
export function sellCar(s, id) {
  const list = garage(s), c = carById(id); if (!c || !list.some((x) => x.id === id)) return { ok: false, msg: 'You do not have that car.' };
  if (id === 'camry') return { ok: false, msg: 'You cannot sell Daddy’s car. Fear God.' };
  const earn = Math.round(c.price * CAR_SELL); s.garage = list.filter((x) => x.id !== id); if (s.car === id) s.car = s.garage[0]?.id || null; s.money += earn;
  return { ok: true, earn, label: c.name, msg: `Sold for ${naira(earn)}.` };
}
export function useCar(s, id) { if (!garage(s).some((x) => x.id === id)) return { ok: false, msg: 'You do not have that car.' }; s.car = id; return { ok: true, msg: `You are driving ${id === 'camry' ? 'Daddy’s Camry' : `your ${carById(id).name.replace(/^Tokunbo /, '')}`} now.` }; }
export function respray(s, id, paint) {
  const c = garage(s).find((x) => x.id === id); if (!c || !PAINTS.some((p) => p[0] === paint)) return { ok: false, msg: 'You do not have that car.' };
  if (id === 'camry') return { ok: false, msg: 'Paint Daddy’s car? Better not.' };
  if (c.paint === paint) return { ok: false, msg: 'It is already that colour.' };
  if (!(s.money >= RESPRAY)) return { ok: false, msg: `A new colour costs ${naira(RESPRAY)}.` };
  s.money -= RESPRAY; c.paint = paint; return { ok: true, cost: RESPRAY, label: 'Car paint', msg: `Fresh ${paintOf(paint)[1].toLowerCase()} paint. It shines!` };
}
export const garageWorth = (s) => garage(s).reduce((n, c) => n + (carById(c.id).price || 0) * CAR_SELL, 0);
// After driving to or from town: how it felt, and sometimes the mechanic.
export function tripDone(s, rnd = Math.random) {
  const c = myCar(s); if (!c) return null; s.fun = Math.min(100, (s.fun ?? 70) + c.fun);
  if (rnd() >= c.trouble) return null;
  const cost = Math.min(Math.max(0, Math.round(s.money)), 3000 + Math.round(rnd() * 5) * 1000); s.money -= cost; if (cost) logTx(s, 'Mechanic', -cost, 'transport');
  return `Your ${c.name.replace(/^Tokunbo /, '')} stopped on the road. A roadside mechanic fixed it for ${naira(cost)}.`;
}
// One small number other players' games turn back into a car: 0 walking, 1 keke, 2 and up a car and its colour.
const ALL = [...CARS.map((c) => c.id), 'camry'];
export const rideCode = (car) => (car ? 2 + ALL.indexOf(car.id) * PAINTS.length + PAINTS.findIndex((p) => p[0] === car.paint) : 1);
export function readRide(code) { if (!(code >= 2)) return null; const n = code - 2, id = ALL[Math.floor(n / PAINTS.length)]; return id ? { id, paint: PAINTS[n % PAINTS.length][0] } : null; }

// ---------- Steering ----------
const turnTo = (a, b) => ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
// Moves the car for a moment. `push` is where the stick points {x, z} (0 to 1 long); `free(p)` says whether a
// car fits there; `wait` is true when somebody is in front.
export function steer(car, push, dt, { top = 14, free = () => true, road = true, wait = false } = {}) {
  const want = Math.min(1, Math.hypot(push.x, push.z)), aim = want > 0.05 ? Math.atan2(push.x, push.z) : car.r, off = turnTo(car.r, aim);
  const back = want > 0.05 && Math.abs(off) > 2.3 && car.v < 2.5, max = (road ? 1 : 0.55) * top;
  let goal = want <= 0.05 ? 0 : back ? -4 * want : max * want * (Math.abs(off) > 1.2 ? 0.45 : 1); if (wait && goal > 0) goal = 0;
  const rate = goal === 0 || Math.sign(goal) !== Math.sign(car.v || goal) ? 20 : 8;
  car.v += Math.max(-rate * dt, Math.min(rate * dt, goal - car.v));
  if (want > 0.05) { const lock = (back ? -1 : 1) * (back ? turnTo(car.r + Math.PI, aim) * -1 : off), pace = Math.min(1, Math.abs(car.v) / 4) * 2.4 + 0.5; car.r += Math.max(-pace * dt, Math.min(pace * dt, lock)); }
  let left = Math.abs(car.v * dt), hit = false; const way = Math.sign(car.v);
  while (left > 1e-6) {
    const step = Math.min(0.3, left), dx = Math.sin(car.r) * way, dz = Math.cos(car.r) * way, next = { x: car.x + dx * step, z: car.z + dz * step };
    if (!free(next) || !free({ x: next.x + dx * 1.3, z: next.z + dz * 1.3 })) { hit = Math.abs(car.v) > 3; car.v = 0; break; }
    car.x = next.x; car.z = next.z; left -= step;
  }
  return hit;
}

// ---------- The Cars app ----------
export function carsApp(s, esc, head, { pick, paint, drive = false } = {}) {
  const list = garage(s), show = carById(pick) || myCar(s) || CARS[0], own = list.find((c) => c.id === show.id), daddy = show.id === 'camry', colour = own ? own.paint : paint || 'silver';
  let h = head('Cars') + `<div id="car-preview" class="custom-preview" data-car="${show.id}" data-paint="${paintOf(paint && !daddy ? paint : colour)[0]}"></div><section class="ag-card"><b>${esc(show.name)}</b><p>${esc(show.blurb)}</p>
    <p class="car-facts"><span>Speed <i style="--n:${Math.round((show.top - 10) * 11)}%"></i></span><span>Fuel use <i style="--n:${Math.round(show.fuel * 40)}%"></i></span><span>Comfort <i style="--n:${Math.round(Math.min(100, 12 + show.fun * 7.4))}%"></i></span></p>
    ${daddy ? '' : `<div class="car-paints" role="group" aria-label="Colour">${PAINTS.map(([id, name, c]) => `<button data-car-do="paint:${id}" aria-label="${name}" aria-pressed="${id === (paint || colour)}" style="--c:${c}"></button>`).join('')}</div>`}
    <div>${own ? `${s.car === show.id ? '<em>You drive this one</em>' : `<button class="ag-main" data-car-do="use:${show.id}">Drive this one</button>`}${!daddy && paint && paint !== own.paint ? `<button data-car-do="spray:${show.id}" ${s.money < RESPRAY ? 'disabled' : ''}>Paint it · ${naira(RESPRAY)}</button>` : ''}${daddy ? '' : `<button data-car-do="sell:${show.id}">Sell · ${naira(show.price * CAR_SELL)}</button>`}`
      : `<button class="ag-main" data-car-do="buy:${show.id}" ${s.money < show.price ? 'disabled' : ''}>Buy · ${naira(show.price)}</button>`}</div></section>`;
  if (drive) h += '<button class="ph-row ph-btn" data-car-do="here"><span>🅿️ Bring my car here<small>It will be parked by the nearest road</small></span><b>›</b></button>';
  const row = (c, mine) => `<button class="ph-row ph-btn ${c.id === show.id ? 'selected' : ''}" data-car-do="show:${c.id}"><span>${esc(c.name)}<small>${mine ? (s.car === c.id ? 'You drive this one' : 'In your garage') : esc(c.blurb)}</small></span><b>${mine ? '✓' : naira(c.price)}</b></button>`;
  if (list.length) h += '<h3 class="ph-section">Your garage</h3>' + list.map((c) => row(carById(c.id), true)).join('');
  const sale = CARS.filter((c) => !list.some((x) => x.id === c.id));
  if (sale.length) h += '<h3 class="ph-section">For sale</h3>' + sale.map((c) => row(c, false)).join('');
  return h + '<p class="ph-sub">On campus, walk up to your parked car and tap Drive. You can also pick Drive when you choose a place on the map.</p>';
}
