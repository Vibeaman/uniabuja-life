// Things you can buy for your home and put anywhere in it. `size` is width, depth and whether it blocks the way.
// `wall` hangs on a wall. `off` needs a house off campus. `use` is an action it gives you at home (see game.js).
const T = (id, icon, name, price, group, size, extra = {}) => ({ id, icon, name, price, group, size, ...extra });
export const THINGS = [
  T('sofa', '🛋️', 'Red sofa', 45000, 'Sitting', [2.0, 0.9]), T('greysofa', '🛋️', 'Grey fabric sofa', 60000, 'Sitting', [2.0, 0.9]), T('loveseat', '💺', 'Two-seater', 38000, 'Sitting', [1.4, 0.85]),
  T('armchair', '💺', 'Green armchair', 22000, 'Sitting', [0.9, 0.9]), T('beanbag', '🫘', 'Bean bag', 9000, 'Sitting', [0.8, 0.8]), T('stool', '🪑', 'Wooden stool', 2500, 'Sitting', [0.45, 0.45]),
  T('centretable', '🪵', 'Centre table', 12000, 'Tables', [1.2, 0.6]), T('sidetable', '🪵', 'Side table', 5000, 'Tables', [0.5, 0.5]), T('dining', '🍽️', 'Dining table for two', 38000, 'Tables', [1.2, 1.2]),
  T('wardrobe', '🚪', 'Wardrobe', 28000, 'Storage', [1.0, 0.6]), T('bookcase', '📚', 'Tall bookcase', 26000, 'Storage', [1.2, 0.45]), T('drawers', '🗄️', 'Chest of drawers', 16000, 'Storage', [0.9, 0.5]),
  T('tv', '📺', 'Smart TV and stand', 85000, 'Appliances', [1.6, 0.5], { use: 'TV', blurb: 'Watch films at home.' }), T('theatre', '🔊', 'Home theatre', 60000, 'Appliances', [0.5, 0.45], { use: 'Home theatre', blurb: 'Shake the whole street.' }),
  T('console', '🎮', 'Game console', 120000, 'Appliances', [0.6, 0.45], { use: 'Game console', blurb: 'Needs a TV in the house.' }), T('standfan', '🌀', 'Standing fan', 18000, 'Appliances', [0.45, 0.45], { blurb: 'No more Abuja heat when there is light.' }),
  T('ac', '❄️', 'Air conditioner', 180000, 'Appliances', [1.0, 0.25, false], { wall: true, off: true, y: 1.75, blurb: 'Cold room. You wake up with more energy.' }),
  T('washer', '🧺', 'Washing machine', 140000, 'Appliances', [0.7, 0.7], { off: true, use: 'Washing machine', blurb: 'Fresh clothes without a bucket.' }),
  T('microwave', '🍲', 'Microwave on a stand', 40000, 'Appliances', [0.7, 0.5], { use: 'Microwave', blurb: 'Hot food in two minutes.' }), T('dispenser', '🚰', 'Water dispenser', 45000, 'Appliances', [0.4, 0.4], { use: 'Water dispenser', blurb: 'Cold water, any time.' }),
  T('inverter', '🔋', 'Inverter and battery', 450000, 'Appliances', [0.8, 0.45], { off: true, blurb: 'Light at home even when NEPA takes it.' }), T('treadmill', '🏃', 'Treadmill', 150000, 'Appliances', [0.8, 1.7], { off: true, use: 'Treadmill', blurb: 'Run without leaving the house.' }),
  T('bigrug', '🟧', 'Big patterned rug', 14000, 'Decor', [2.4, 1.6, false]), T('roundrug', '🟣', 'Round rug', 9000, 'Decor', [1.6, 1.6, false]), T('palm', '🌴', 'Indoor palm', 6500, 'Decor', [0.6, 0.6]), T('flower', '🪴', 'Flower pot', 2500, 'Decor', [0.4, 0.4]),
  T('mirror', '🪞', 'Wall mirror', 8000, 'Decor', [0.7, 0.1, false], { wall: true, y: 0.6 }), T('painting', '🖼️', 'Village painting', 7000, 'Decor', [1.0, 0.1, false], { wall: true, y: 1.15 }), T('clock', '🕰️', 'Wall clock', 3500, 'Decor', [0.4, 0.1, false], { wall: true, y: 1.55 }),
  T('curtains', '🪟', 'Curtains', 6000, 'Decor', [1.4, 0.14, false], { wall: true, y: 0.2 }), T('fairy', '✨', 'Fairy lights', 4000, 'Decor', [1.8, 0.1, false], { wall: true, y: 1.6 }),
];
export const THING_GROUPS = ['Sitting', 'Tables', 'Storage', 'Appliances', 'Decor'];
export const thingById = (id) => THINGS.find((t) => t.id === id);
// Useful things bought before (see upkeep.js) that can stand in the room too.
export const GEAR_SIZES = { fridge: [0.6, 0.6], gas: [0.9, 0.45], hotplate: [0.5, 0.45], solarfan: [0.4, 0.4], lamp: [0.35, 0.35] };
export const MAX_THINGS = 40;
