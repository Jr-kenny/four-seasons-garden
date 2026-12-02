import { addEffect, makeOrders } from './state.js';

function setBed(state, index, cropId, growth, moisture = 62, nitrogen = 58, health = 96, pest = false) {
  const bed = state.beds[index];
  bed.cropId = cropId;
  bed.growth = growth;
  bed.age = Math.round(growth * 14);
  bed.moisture = moisture;
  bed.nitrogen = nitrogen;
  bed.health = health;
  bed.pest = pest;
  bed.regrowLeft = cropId === 'tomato' || cropId === 'bean' || cropId === 'pea' || cropId === 'kale' ? 1 : 0;
  bed.flash = 0;
}

function clearAllBeds(state) {
  for (const bed of state.beds) {
    bed.cropId = null;
    bed.growth = 0;
    bed.age = 0;
    bed.moisture = 54;
    bed.nitrogen = 56;
    bed.health = 100;
    bed.pest = false;
    bed.flash = 0;
  }
}

export function seedCoverGarden(state) {
  state.dayOfYear = 40;
  state.coins = 86;
  state.seeds = { radish: 3, lettuce: 2, herb: 2, carrot: 2, pea: 1, kale: 2, bean: 2, potato: 1, tomato: 2, sunflower: 1, corn: 1, melon: 1, pumpkin: 1 };
  state.harvest = { tomato: 3, pea: 4, radish: 2, lettuce: 2 };
  clearAllBeds(state);
  setBed(state, 0, 'radish', 0.2, 58, 52);
  setBed(state, 1, 'lettuce', 0.55, 66, 57);
  setBed(state, 2, 'carrot', 0.8, 61, 49);
  setBed(state, 3, 'pea', 1, 64, 76);
  setBed(state, 4, 'tomato', 0.35, 72, 54);
  setBed(state, 5, 'corn', 0.62, 68, 44);
  setBed(state, 6, 'kale', 0.45, 57, 51);
  setBed(state, 7, 'tomato', 1, 78, 63, 98);
  setBed(state, 8, 'bean', 0.75, 65, 74);
  setBed(state, 9, 'potato', 0.5, 59, 47);
  setBed(state, 10, 'sunflower', 0.9, 60, 46);
  setBed(state, 11, 'melon', 0.3, 74, 52);
  setBed(state, 12, 'herb', 0.65, 56, 55);
  setBed(state, 13, 'radish', 1, 63, 50);
  setBed(state, 14, 'lettuce', 0.25, 69, 58);
  setBed(state, 15, 'carrot', 0.95, 62, 48);
  setBed(state, 16, 'pea', 0.6, 66, 79);
  setBed(state, 17, 'pumpkin', 0.18, 61, 53);
  setBed(state, 18, 'potato', 0.85, 58, 45);
  setBed(state, 19, 'kale', 0.7, 55, 50);
  setBed(state, 20, 'tomato', 0.55, 73, 56);
  setBed(state, 21, 'corn', 0.4, 67, 43);
  setBed(state, 22, 'bean', 1, 64, 77);
  setBed(state, 23, null, 0, 70, 60);
  state.selectedTool = 'water';
  state.selectedSeed = 'tomato';
  state.selectedBed = 7;
  state.cursorBed = 7;
  state.orders = makeOrders(state);
  state.summary = ['Summer beds show every stage: seed, sprout, young, mature and ripe.', 'Water and nitrogen carried over. Peas and beans fed the soil.'];
  state.message = 'Watering can in hand: the ripe tomato bed is ready, and the calendar says summer still has room.';
  addEffect(state, { kind: 'droplets', bed: 7, ttl: 90 });
}

export function seedSpringGarden(state) {
  state.dayOfYear = 9;
  state.coins = 42;
  state.seeds = { radish: 4, lettuce: 3, herb: 2, carrot: 3, pea: 2, kale: 1, bean: 1, potato: 1, tomato: 1, sunflower: 1, corn: 0, melon: 0, pumpkin: 0 };
  state.harvest = {};
  clearAllBeds(state);
  setBed(state, 0, 'radish', 0.12, 58, 55);
  setBed(state, 1, 'lettuce', 0.28, 66, 58);
  setBed(state, 2, 'pea', 0.05, 70, 62);
  setBed(state, 3, 'carrot', 0.2, 60, 52);
  setBed(state, 4, 'herb', 0.35, 55, 56);
  setBed(state, 5, 'lettuce', 0.5, 64, 57);
  setBed(state, 6, 'radish', 0.45, 59, 50);
  setBed(state, 7, 'pea', 0.22, 68, 72);
  setBed(state, 8, 'carrot', 0.08, 57, 51);
  setBed(state, 9, 'kale', 0.3, 54, 53);
  setBed(state, 10, null, 0, 72, 60);
  setBed(state, 11, null, 0, 66, 59);
  setBed(state, 12, 'lettuce', 0.62, 67, 55);
  setBed(state, 13, 'radish', 0.7, 61, 49);
  setBed(state, 14, 'pea', 0.4, 65, 75);
  setBed(state, 15, 'herb', 0.18, 56, 54);
  setBed(state, 16, null, 0, 63, 57);
  setBed(state, 17, null, 0, 58, 56);
  setBed(state, 18, 'carrot', 0.55, 62, 48);
  setBed(state, 19, 'lettuce', 0.16, 69, 58);
  setBed(state, 20, 'radish', 0.3, 60, 51);
  setBed(state, 21, 'pea', 0.08, 71, 70);
  setBed(state, 22, null, 0, 64, 59);
  setBed(state, 23, null, 0, 59, 58);
  state.selectedTool = 'plant';
  state.selectedSeed = 'pea';
  state.selectedBed = 2;
  state.cursorBed = 2;
  state.orders = makeOrders(state);
  state.summary = ['Spring favors peas, lettuce, radish and carrots.', 'Fast crops pay early while slow summer crops wait for heat.'];
  state.message = 'Spring planting: peas feed nitrogen back while radishes race to the crate.';
}

export function seedSummerGarden(state) {
  state.dayOfYear = 55;
  state.coins = 118;
  state.seeds = { radish: 2, lettuce: 1, herb: 1, carrot: 1, pea: 0, kale: 1, bean: 2, potato: 1, tomato: 2, sunflower: 1, corn: 2, melon: 1, pumpkin: 1 };
  state.harvest = { tomato: 5, bean: 4, corn: 2, herb: 2 };
  clearAllBeds(state);
  setBed(state, 0, 'tomato', 0.82, 74, 58);
  setBed(state, 1, 'bean', 1, 66, 80);
  setBed(state, 2, 'corn', 0.7, 69, 42);
  setBed(state, 3, 'melon', 0.48, 76, 52);
  setBed(state, 4, 'sunflower', 1, 61, 45);
  setBed(state, 5, 'tomato', 0.55, 72, 54);
  setBed(state, 6, 'bean', 0.6, 64, 78);
  setBed(state, 7, 'corn', 0.92, 70, 40);
  setBed(state, 8, 'tomato', 1, 79, 62, 99);
  setBed(state, 9, 'melon', 0.25, 75, 50);
  setBed(state, 10, 'herb', 0.8, 57, 55);
  setBed(state, 11, 'sunflower', 0.45, 60, 47);
  setBed(state, 12, 'bean', 0.35, 63, 76);
  setBed(state, 13, 'tomato', 0.68, 73, 56, 78, true);
  setBed(state, 14, 'corn', 0.3, 68, 43);
  setBed(state, 15, 'melon', 0.72, 77, 51);
  setBed(state, 16, 'potato', 0.4, 58, 47);
  setBed(state, 17, 'kale', 0.5, 55, 50);
  setBed(state, 18, 'tomato', 0.2, 71, 53);
  setBed(state, 19, 'bean', 0.9, 65, 79);
  setBed(state, 20, 'sunflower', 0.65, 62, 46);
  setBed(state, 21, 'corn', 1, 69, 41);
  setBed(state, 22, 'melon', 0.55, 76, 52);
  setBed(state, 23, null, 0, 68, 58);
  state.selectedTool = 'water';
  state.selectedSeed = 'melon';
  state.selectedBed = 8;
  state.cursorBed = 8;
  state.orders = makeOrders(state);
  state.summary = ['Summer heat dries beds faster. The can matters on tomato, corn and melon.', 'One bed has pests. Compost clears them and feeds nitrogen.'];
  state.message = 'Summer watering: ripe tomatoes, thirsty corn and one pest bed asking for compost.';
  addEffect(state, { kind: 'droplets', bed: 8, ttl: 90 });
}

export function seedAutumnGarden(state) {
  state.dayOfYear = 82;
  state.coins = 164;
  state.seeds = { radish: 3, lettuce: 2, herb: 1, carrot: 2, pea: 1, kale: 3, bean: 0, potato: 2, tomato: 0, sunflower: 0, corn: 0, melon: 0, pumpkin: 2 };
  state.harvest = { pumpkin: 2, potato: 5, kale: 3, carrot: 4 };
  clearAllBeds(state);
  setBed(state, 0, 'pumpkin', 0.9, 63, 46);
  setBed(state, 1, 'potato', 1, 58, 44);
  setBed(state, 2, 'kale', 0.75, 56, 50);
  setBed(state, 3, 'carrot', 0.65, 61, 48);
  setBed(state, 4, 'lettuce', 0.5, 66, 55);
  setBed(state, 5, 'radish', 0.35, 59, 50);
  setBed(state, 6, 'pumpkin', 0.55, 62, 45);
  setBed(state, 7, 'potato', 0.7, 57, 43);
  setBed(state, 8, 'kale', 1, 55, 49);
  setBed(state, 9, 'carrot', 0.9, 60, 47);
  setBed(state, 10, 'pumpkin', 1, 64, 47, 98);
  setBed(state, 11, 'lettuce', 0.25, 67, 56);
  setBed(state, 12, 'radish', 0.8, 60, 49);
  setBed(state, 13, 'kale', 0.4, 54, 51);
  setBed(state, 14, 'potato', 0.45, 58, 44);
  setBed(state, 15, 'pumpkin', 0.25, 61, 46);
  setBed(state, 16, 'carrot', 0.2, 59, 48);
  setBed(state, 17, 'lettuce', 0.7, 65, 55);
  setBed(state, 18, 'kale', 0.6, 56, 50);
  setBed(state, 19, 'potato', 0.85, 57, 43);
  setBed(state, 20, 'radish', 1, 62, 50);
  setBed(state, 21, 'pumpkin', 0.7, 63, 46);
  setBed(state, 22, 'kale', 0.2, 55, 52);
  setBed(state, 23, null, 0, 66, 59);
  state.selectedTool = 'harvest';
  state.selectedSeed = 'kale';
  state.selectedBed = 10;
  state.cursorBed = 10;
  state.orders = makeOrders(state);
  state.summary = ['Autumn rewards pumpkins, potatoes, kale and roots.', 'Slow summer crops are paying now. Kale and radish face winter.'];
  state.message = 'Autumn harvest: pumpkins are ripe, kale is ready for winter, and orders are waiting.';
}

export function applyShotState(state, shotName) {
  if (shotName === 'cover') seedCoverGarden(state);
  else if (shotName === 'spring') seedSpringGarden(state);
  else if (shotName === 'summer') seedSummerGarden(state);
  else if (shotName === 'autumn') seedAutumnGarden(state);
  state.dirty = true;
}
