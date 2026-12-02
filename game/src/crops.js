export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#aee2ff', grass: '#7fc65f', soilDry: '#b98a52', soilWet: '#6f4525', evaporation: 9 },
  { id: 'summer', name: 'Summer', sky: '#ffe9a8', grass: '#69b84d', soilDry: '#c79a5b', soilWet: '#70451f', evaporation: 15 },
  { id: 'autumn', name: 'Autumn', sky: '#ffd2a1', grass: '#9aa24e', soilDry: '#b9824c', soilWet: '#68401f', evaporation: 10 },
  { id: 'winter', name: 'Winter', sky: '#dcefff', grass: '#b9c9a8', soilDry: '#a98a63', soilWet: '#5f4630', evaporation: 5 },
];

export const CROPS = [
  { id: 'radish', name: 'Radish', family: 'root', days: 3, seedCost: 2, sellPrice: 5, yield: 3, waterNeed: 45, nitrogenUse: 4, nitrogenGive: 0, seasons: ['spring', 'autumn'], winterHardy: true, color: '#e94f64', leaf: '#3f9e4d' },
  { id: 'lettuce', name: 'Lettuce', family: 'leafy', days: 5, seedCost: 3, sellPrice: 7, yield: 3, waterNeed: 55, nitrogenUse: 5, nitrogenGive: 0, seasons: ['spring', 'autumn'], winterHardy: false, color: '#8bd450', leaf: '#58b368' },
  { id: 'herb', name: 'Herb mix', family: 'leafy', days: 6, seedCost: 3, sellPrice: 9, yield: 2, waterNeed: 40, nitrogenUse: 3, nitrogenGive: 0, seasons: ['spring', 'summer'], winterHardy: false, color: '#6fbf73', leaf: '#2e8b57' },
  { id: 'carrot', name: 'Carrot', family: 'root', days: 7, seedCost: 4, sellPrice: 10, yield: 4, waterNeed: 50, nitrogenUse: 5, nitrogenGive: 0, seasons: ['spring', 'autumn'], winterHardy: false, color: '#f28c28', leaf: '#4caf50' },
  { id: 'pea', name: 'Pea', family: 'vine', days: 8, seedCost: 4, sellPrice: 11, yield: 4, waterNeed: 50, nitrogenUse: 0, nitrogenGive: 10, seasons: ['spring'], winterHardy: false, color: '#7ac74f', leaf: '#3e9c4f', regrow: 1 },
  { id: 'kale', name: 'Kale', family: 'leafy', days: 9, seedCost: 4, sellPrice: 12, yield: 3, waterNeed: 45, nitrogenUse: 6, nitrogenGive: 0, seasons: ['autumn', 'winter'], winterHardy: true, color: '#2f7d4f', leaf: '#256b43', regrow: 1 },
  { id: 'bean', name: 'Bean', family: 'vine', days: 10, seedCost: 5, sellPrice: 14, yield: 5, waterNeed: 55, nitrogenUse: 0, nitrogenGive: 12, seasons: ['summer'], winterHardy: false, color: '#58a65c', leaf: '#3f9142', regrow: 1 },
  { id: 'potato', name: 'Potato', family: 'root', days: 12, seedCost: 6, sellPrice: 16, yield: 5, waterNeed: 45, nitrogenUse: 7, nitrogenGive: 0, seasons: ['autumn'], winterHardy: false, color: '#c9a15a', leaf: '#5da85f' },
  { id: 'tomato', name: 'Tomato', family: 'vine', days: 14, seedCost: 7, sellPrice: 22, yield: 5, waterNeed: 65, nitrogenUse: 9, nitrogenGive: 0, seasons: ['summer'], winterHardy: false, color: '#e23b2e', leaf: '#3f9e4d', regrow: 1 },
  { id: 'sunflower', name: 'Sunflower', family: 'tall', days: 16, seedCost: 6, sellPrice: 20, yield: 2, waterNeed: 50, nitrogenUse: 8, nitrogenGive: 0, seasons: ['summer'], winterHardy: false, color: '#ffd23f', leaf: '#4caf50' },
  { id: 'corn', name: 'Corn', family: 'tall', days: 18, seedCost: 8, sellPrice: 26, yield: 4, waterNeed: 65, nitrogenUse: 12, nitrogenGive: 0, seasons: ['summer'], winterHardy: false, color: '#ffd94d', leaf: '#58a65c' },
  { id: 'melon', name: 'Melon', family: 'round', days: 20, seedCost: 9, sellPrice: 32, yield: 2, waterNeed: 70, nitrogenUse: 10, nitrogenGive: 0, seasons: ['summer'], winterHardy: false, color: '#7fbf5a', leaf: '#3e9c4f' },
  { id: 'pumpkin', name: 'Pumpkin', family: 'round', days: 24, seedCost: 10, sellPrice: 40, yield: 2, waterNeed: 60, nitrogenUse: 12, nitrogenGive: 0, seasons: ['autumn'], winterHardy: false, color: '#f28c28', leaf: '#4caf50' },
];

export const TOOLS = [
  { id: 'plant', name: 'Plant', hint: 'Sow the selected seed' },
  { id: 'water', name: 'Water', hint: 'Use the can in hand' },
  { id: 'harvest', name: 'Harvest', hint: 'Pick ripe crops' },
  { id: 'compost', name: 'Compost', hint: 'Feed soil, clear pests' },
  { id: 'clear', name: 'Clear', hint: 'Empty a bed' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) || CROPS[0];
}

export function seasonForDay(dayOfYear) {
  const index = Math.floor(((dayOfYear - 1) % 112) / 28);
  return { ...SEASONS[index], index, dayInSeason: ((dayOfYear - 1) % 28) + 1 };
}

export function cropStage(bed) {
  if (!bed.cropId) return -1;
  if (bed.growth >= 1) return 4;
  if (bed.growth >= 0.72) return 3;
  if (bed.growth >= 0.42) return 2;
  if (bed.growth >= 0.16) return 1;
  return 0;
}

export function seasonFactorForCrop(crop, seasonId) {
  if (crop.seasons.includes(seasonId)) return 1.25;
  if (seasonId === 'winter') return crop.winterHardy ? 0.9 : 0.28;
  return 0.62;
}

export function seasonDemandForCrop(crop, seasonId) {
  if (crop.seasons.includes(seasonId)) return 1.22;
  if (seasonId === 'winter' && crop.winterHardy) return 1.1;
  return 0.86;
}

export function seedPriceForCrop(crop, seasonId) {
  return Math.max(1, Math.round(crop.seedCost * seasonDemandForCrop(crop, seasonId)));
}

export function sellPriceForCrop(crop, seasonId) {
  return Math.max(1, Math.round(crop.sellPrice * seasonDemandForCrop(crop, seasonId)));
}
