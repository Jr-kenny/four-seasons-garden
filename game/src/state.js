import { CROPS, cropById, seasonForDay } from './crops.js';

export function makeRng(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function weatherForDay(dayOfYear, seed = 7) {
  const season = seasonForDay(dayOfYear);
  const roll = ((dayOfYear * 37 + seed * 17) % 100) / 100;
  if (season.id === 'spring') return roll < 0.34 ? 'rain' : roll < 0.62 ? 'cloud' : 'sun';
  if (season.id === 'summer') return roll < 0.16 ? 'rain' : roll < 0.42 ? 'cloud' : 'sun';
  if (season.id === 'autumn') return roll < 0.28 ? 'rain' : roll < 0.58 ? 'cloud' : 'sun';
  return roll < 0.22 ? 'rain' : roll < 0.55 ? 'cloud' : 'sun';
}

export function makeBed(index) {
  return {
    index,
    cropId: null,
    growth: 0,
    age: 0,
    moisture: 46 + (index % 5) * 4,
    nitrogen: 58 - (index % 4) * 3,
    health: 100,
    pest: false,
    regrowLeft: 0,
    flash: 0,
  };
}

export function makeBeds() {
  return Array.from({ length: 24 }, (_, index) => makeBed(index));
}

export function initialSeeds() {
  return { radish: 4, lettuce: 3, herb: 2, carrot: 3, pea: 2, kale: 1, bean: 1, potato: 1, tomato: 1, sunflower: 1, corn: 0, melon: 0, pumpkin: 0 };
}

export function makeOrder(state, slot) {
  const season = seasonForDay(state.dayOfYear);
  const seasonal = CROPS.filter((crop) => crop.seasons.includes(season.id));
  const pool = seasonal.length ? seasonal : CROPS;
  const crop = pool[(state.dayOfYear + slot * 3 + state.seed) % pool.length];
  const qty = 3 + ((state.dayOfYear + slot) % 4);
  return {
    id: `order-${state.year}-${state.dayOfYear}-${slot}`,
    cropId: crop.id,
    qty,
    reward: Math.round(crop.sellPrice * qty * 1.55),
    dueIn: 5 + slot * 2,
  };
}

export function makeOrders(state) {
  return [0, 1, 2].map((slot) => makeOrder(state, slot));
}

export function createGardenState(seed = 7) {
  const state = {
    seed,
    rng: makeRng(seed),
    year: 1,
    dayOfYear: 8,
    coins: 42,
    beds: makeBeds(),
    seeds: initialSeeds(),
    harvest: {},
    selectedTool: 'water',
    selectedSeed: 'tomato',
    selectedBed: 7,
    cursorBed: 7,
    message: 'Spring is open. Plant fast crops now, save room for summer fruit.',
    summary: ['Beds are rested. Moisture and nitrogen carry from day to day.'],
    effects: [],
    orders: [],
    stats: { planted: 0, watered: 0, harvested: 0, ordersDone: 0, earned: 0 },
    dirty: true,
  };
  state.orders = makeOrders(state);
  return state;
}

export function currentSeason(state) {
  return seasonForDay(state.dayOfYear);
}

export function currentWeather(state) {
  return weatherForDay(state.dayOfYear, state.seed);
}

export function forecastDays(state, count = 4) {
  return Array.from({ length: count }, (_, offset) => {
    const day = state.dayOfYear + offset;
    const season = seasonForDay(day);
    return { dayOfYear: ((day - 1) % 112) + 1, season, weather: weatherForDay(day, state.seed) };
  });
}

export function addEffect(state, effect) {
  state.effects.push({ ttl: 42, ...effect });
  if (state.effects.length > 80) state.effects.splice(0, state.effects.length - 80);
}

export function setMessage(state, text) {
  state.message = text;
  state.dirty = true;
}

export function bedLabel(bed) {
  if (!bed.cropId) return 'Empty bed';
  const crop = cropById(bed.cropId);
  return `${crop.name} ${Math.round(bed.growth * 100)}%`;
}
