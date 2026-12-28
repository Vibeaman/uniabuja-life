import { generatorOn, homePower, hasGear } from './upkeep.js';

export function indoorPower(state, grid, home) {
  const mains = home ? homePower(state,grid) : grid;
  const generator = !mains && home && generatorOn(state);
  const power = mains || generator;
  const lamp = !power && home && hasGear(state,'lamp') && state.lampCharge > 0;
  return { minutes: state.minutes, power, generator, lamp };
}
