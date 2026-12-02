import { cropById, cropStage, seasonFactorForCrop, seedPriceForCrop, sellPriceForCrop } from './crops.js';
import { addEffect, currentSeason, currentWeather, makeOrder, setMessage, weatherForDay } from './state.js';

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function floatText(state, bed, text, color = '#fff6d8') {
  addEffect(state, { kind: 'text', bed: bed.index, text, color, ttl: 54 });
}

export function plantSeed(state, bed) {
  const crop = cropById(state.selectedSeed);
  if (bed.cropId) {
    setMessage(state, 'That bed is already growing. Clear it first if you want a new crop.');
    return false;
  }
  if ((state.seeds[crop.id] || 0) <= 0) {
    setMessage(state, `No ${crop.name} seeds left. Buy more in the seed shop.`);
    return false;
  }
  state.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.growth = 0.03;
  bed.age = 0;
  bed.health = 100;
  bed.pest = false;
  bed.regrowLeft = crop.regrow || 0;
  bed.flash = 12;
  state.stats.planted += 1;
  floatText(state, bed, `${crop.name} sown`, '#dff5b8');
  setMessage(state, `${crop.name} sown. It needs about ${crop.days} good days and steady water.`);
  return true;
}

export function waterBed(state, bed) {
  bed.moisture = clamp(bed.moisture + 38, 0, 100);
  bed.flash = 12;
  state.stats.watered += 1;
  addEffect(state, { kind: 'droplets', bed: bed.index, ttl: 36 });
  floatText(state, bed, 'Watered', '#bfe8ff');
  setMessage(state, bed.cropId ? 'The can in hand soaks the bed. Moisture carries into tomorrow.' : 'Empty soil drinks now and holds moisture for the next sowing.');
  return true;
}

export function harvestBed(state, bed) {
  if (!bed.cropId || bed.growth < 1) {
    setMessage(state, 'Nothing ripe there yet. Watch the stage pips and the calendar.');
    return false;
  }
  const crop = cropById(bed.cropId);
  const season = currentSeason(state);
  const bonus = crop.seasons.includes(season.id) && bed.health >= 80 ? 1 : 0;
  const amount = crop.yield + bonus;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + amount;
  state.stats.harvested += amount;
  bed.flash = 14;
  floatText(state, bed, `+${amount} ${crop.name}`, '#ffe28a');
  if (bed.regrowLeft > 0) {
    bed.regrowLeft -= 1;
    bed.growth = 0.55;
    bed.age = Math.floor(crop.days * 0.55);
    setMessage(state, `${crop.name} picked. The plant stays for one more flush if you keep it watered.`);
  } else {
    bed.cropId = null;
    bed.growth = 0;
    bed.age = 0;
    bed.pest = false;
    setMessage(state, `${crop.name} harvested into the crate. Sell it or fill a delivery order.`);
  }
  return true;
}

export function compostBed(state, bed) {
  bed.nitrogen = clamp(bed.nitrogen + 26, 0, 100);
  bed.health = clamp(bed.health + 18, 0, 100);
  bed.flash = 12;
  if (bed.pest) {
    bed.pest = false;
    floatText(state, bed, 'Pests cleared', '#dff5b8');
    setMessage(state, 'Compost and a shake of the leaves clear the pests. Soil nitrogen rises.');
  } else {
    floatText(state, bed, 'Soil fed', '#dff5b8');
    setMessage(state, 'Compost feeds the soil. Nitrogen carries between days and rotations.');
  }
  return true;
}

export function clearBed(state, bed) {
  if (!bed.cropId) {
    setMessage(state, 'That bed is already empty and ready.');
    return false;
  }
  const crop = cropById(bed.cropId);
  bed.cropId = null;
  bed.growth = 0;
  bed.age = 0;
  bed.pest = false;
  bed.flash = 10;
  floatText(state, bed, 'Cleared', '#f3df9f');
  setMessage(state, `${crop.name} cleared. The bed keeps its moisture and nitrogen for the next crop.`);
  return true;
}

export function applyToolToBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  state.selectedBed = bedIndex;
  state.cursorBed = bedIndex;
  let ok = false;
  if (state.selectedTool === 'plant') ok = plantSeed(state, bed);
  else if (state.selectedTool === 'water') ok = waterBed(state, bed);
  else if (state.selectedTool === 'harvest') ok = harvestBed(state, bed);
  else if (state.selectedTool === 'compost') ok = compostBed(state, bed);
  else if (state.selectedTool === 'clear') ok = clearBed(state, bed);
  state.dirty = true;
  return ok;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  const price = seedPriceForCrop(crop, currentSeason(state).id);
  if (state.coins < price) {
    setMessage(state, `Not enough coins for ${crop.name} seed. Sell harvest or finish an order.`);
    return false;
  }
  state.coins -= price;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  state.selectedSeed = crop.id;
  state.selectedTool = 'plant';
  setMessage(state, `${crop.name} seed bought for ${price} coins. Plant it where the season suits it.`);
  return true;
}

export function sellHarvest(state) {
  const season = currentSeason(state);
  let total = 0;
  for (const [cropId, count] of Object.entries(state.harvest)) {
    total += sellPriceForCrop(cropById(cropId), season.id) * count;
  }
  if (total <= 0) {
    setMessage(state, 'The harvest crate is empty. Pick ripe beds first.');
    return false;
  }
  state.harvest = {};
  state.coins += total;
  state.stats.earned += total;
  setMessage(state, `Crate sold for ${total} coins. Seasonal demand changed the price.`);
  return true;
}

export function fulfillOrder(state, orderId) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return false;
  const crop = cropById(order.cropId);
  if ((state.harvest[crop.id] || 0) < order.qty) {
    setMessage(state, `Order needs ${order.qty} ${crop.name}. The crate does not have enough yet.`);
    return false;
  }
  state.harvest[crop.id] -= order.qty;
  state.coins += order.reward;
  state.stats.earned += order.reward;
  state.stats.ordersDone += 1;
  state.orders = state.orders.map((item) => (item.id === orderId ? makeOrder(state, state.orders.indexOf(item) + 3) : item));
  setMessage(state, `Order delivered: ${order.qty} ${crop.name} for ${order.reward} coins.`);
  return true;
}

export function growCropsOvernight(state) {
  const season = currentSeason(state);
  const weather = currentWeather(state);
  let ripe = 0;
  let pests = 0;
  for (const bed of state.beds) {
    const rain = weather === 'rain' ? 24 : weather === 'cloud' ? 5 : 0;
    bed.moisture = clamp(bed.moisture + rain - season.evaporation, 0, 100);
    if (!bed.cropId) {
      bed.nitrogen = clamp(bed.nitrogen + 1, 0, 100);
      continue;
    }
    const crop = cropById(bed.cropId);
    const waterFactor = bed.moisture >= crop.waterNeed ? 1.16 : bed.moisture >= 28 ? 0.76 : 0.34;
    const soilFactor = bed.nitrogen >= 35 ? 1 : 0.68;
    const healthFactor = bed.pest ? 0.55 : bed.health >= 70 ? 1 : 0.78;
    bed.growth = clamp(bed.growth + (1 / crop.days) * waterFactor * soilFactor * healthFactor * seasonFactorForCrop(crop, season.id), 0, 1);
    bed.age += 1;
    bed.nitrogen = clamp(bed.nitrogen - crop.nitrogenUse + crop.nitrogenGive, 0, 100);
    if (bed.moisture < 22 || bed.nitrogen < 18) bed.health = clamp(bed.health - 9, 0, 100);
    else bed.health = clamp(bed.health + 5, 0, 100);
    const pestRoll = ((bed.index * 19 + state.dayOfYear * 11 + state.seed) % 100) / 100;
    if (!bed.pest && bed.growth > 0.25 && bed.health < 82 && pestRoll < (season.id === 'summer' ? 0.2 : 0.1)) bed.pest = true;
    if (bed.pest) pests += 1;
    if (bed.growth >= 1) ripe += 1;
  }
  return { ripe, pests, weather };
}

export function endDay(state) {
  const result = growCropsOvernight(state);
  const oldSeason = currentSeason(state);
  state.orders = state.orders.map((order, index) => {
    const next = { ...order, dueIn: order.dueIn - 1 };
    return next.dueIn <= 0 ? makeOrder(state, index + 6) : next;
  });
  state.dayOfYear += 1;
  if (state.dayOfYear > 112) {
    state.dayOfYear = 1;
    state.year += 1;
  }
  const season = currentSeason(state);
  const nextWeather = weatherForDay(state.dayOfYear, state.seed);
  state.summary = [
    `${oldSeason.name} day closed cleanly. ${result.ripe} bed${result.ripe === 1 ? '' : 's'} ripe, ${result.pests} pest bed${result.pests === 1 ? '' : 's'}.`,
    `Soil carried over: dry beds lost moisture, rainy beds gained it, legumes fed nitrogen.`,
    `${season.name} day ${season.dayInSeason} begins with ${nextWeather}. Plant for this season, not the last one.`,
  ];
  setMessage(state, state.summary[0]);
  state.dirty = true;
  return result;
}

export function readyBedCount(state) {
  return state.beds.filter((bed) => cropStage(bed) === 4).length;
}
