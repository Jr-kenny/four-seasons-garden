import { CROPS, TOOLS, cropById, cropStage, seedPriceForCrop, sellPriceForCrop } from './crops.js';
import { currentSeason, currentWeather, forecastDays } from './state.js';
import { weatherForDay } from './state.js';

export const BED_GEOMETRY = { x: 24, y: 86, w: 102, h: 92, gapX: 12, gapY: 12, cols: 6, rows: 4 };

export function bedIndexAtPoint(x, y) {
  const g = BED_GEOMETRY;
  const col = Math.floor((x - g.x) / (g.w + g.gapX));
  const row = Math.floor((y - g.y) / (g.h + g.gapY));
  if (col < 0 || col >= g.cols || row < 0 || row >= g.rows) return -1;
  const localX = x - (g.x + col * (g.w + g.gapX));
  const localY = y - (g.y + row * (g.h + g.gapY));
  if (localX > g.w || localY > g.h) return -1;
  return row * g.cols + col;
}

function bedRect(index) {
  const g = BED_GEOMETRY;
  const col = index % g.cols;
  const row = Math.floor(index / g.cols);
  return { x: g.x + col * (g.w + g.gapX), y: g.y + row * (g.h + g.gapY), w: g.w, h: g.h };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function mixColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.45, size * 0.28, size * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCropStage(ctx, bed, rect) {
  const crop = cropById(bed.cropId);
  const stage = cropStage(bed);
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 24;
  const sway = Math.sin((bed.index + bed.age) * 0.7) * 1.5;
  ctx.lineWidth = 3;
  ctx.strokeStyle = crop.leaf;
  if (stage === 0) {
    ctx.fillStyle = '#f7e7a1';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 14, base - 4, 4, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const h = [0, 16, 28, 42, 50][stage];
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - h * 0.55, cx + sway, base - h);
  ctx.stroke();
  drawLeaf(ctx, cx - 8, base - h * 0.55, 15 + stage * 3, -0.65, crop.leaf);
  drawLeaf(ctx, cx + 8, base - h * 0.68, 15 + stage * 3, 0.65, crop.leaf);
  if (stage >= 2) drawLeaf(ctx, cx, base - h * 0.82, 16 + stage * 2, 0, crop.leaf);
  if (crop.family === 'leafy') {
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 5 + stage; i++) {
      const a = (i / (5 + stage)) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * (8 + stage * 2), base - 12 - Math.abs(Math.sin(a)) * 8, 9 + stage, 6 + stage, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.family === 'root') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(cx - 12, base - 16);
    ctx.lineTo(cx + 12, base - 16);
    ctx.lineTo(cx, base - 2);
    ctx.closePath();
    ctx.fill();
    if (stage === 4) {
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (crop.family === 'vine') {
    ctx.fillStyle = crop.color;
    const fruit = stage === 4 ? 5 : stage === 3 ? 3 : 1;
    for (let i = 0; i < fruit; i++) {
      ctx.beginPath();
      ctx.arc(cx - 16 + i * 8, base - 18 - (i % 2) * 10, crop.id === 'pea' || crop.id === 'bean' ? 5 : 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.family === 'tall') {
    if (crop.id === 'sunflower') {
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.arc(cx + sway, base - h - 4, 8 + stage, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + sway + Math.cos(a) * 13, base - h - 4 + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = crop.color;
      roundRect(ctx, cx - 7, base - h - 8, 14, 26, 7);
      ctx.fill();
    }
  } else if (crop.family === 'round') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx, base - 14, 17 + stage * 2, 12 + stage, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,20,0.45)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 7, base - 14, 6, 11 + stage, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (stage === 4) {
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('RIPE', cx, rect.y + 15);
  }
  if (bed.pest) {
    ctx.fillStyle = '#3b2f2f';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('PESTS', cx, rect.y + rect.h - 8);
  }
}

export function drawWateringCanInHand(ctx, state) {
  const rect = bedRect(state.selectedBed);
  const x = Math.min(650, rect.x + rect.w - 8);
  const y = rect.y + rect.h - 18;
  ctx.save();
  ctx.strokeStyle = '#2f6b35';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 24);
  ctx.lineTo(x + 22, y + 10);
  ctx.stroke();
  ctx.fillStyle = '#b7794c';
  ctx.beginPath();
  ctx.arc(x + 19, y + 8, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f9aaa';
  roundRect(ctx, x - 24, y - 10, 52, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#177e8c';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 4);
  ctx.lineTo(x - 42, y - 8);
  ctx.lineTo(x - 36, y + 8);
  ctx.lineTo(x - 16, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0f5f6b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 8, y - 12, 13, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#2f6b35';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x + 54, y + 22);
  ctx.lineTo(x + 14, y - 8);
  ctx.stroke();
  ctx.fillStyle = '#b7794c';
  ctx.beginPath();
  ctx.arc(x + 10, y - 10, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#bfe8ff';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x - 44 - i * 4, y - 4 + i * 5, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBed(ctx, state, bed) {
  const season = currentSeason(state);
  const rect = bedRect(bed.index);
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = mixColor(season.soilDry, season.soilWet, bed.moisture / 100);
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,45,20,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, rect.y + i * 20);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + i * 20);
    ctx.stroke();
  }
  ctx.fillStyle = '#e9d77a';
  for (let i = 0; i < Math.round(bed.nitrogen / 20); i++) {
    ctx.beginPath();
    ctx.arc(rect.x + 12 + i * 9, rect.y + 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (bed.cropId) drawCropStage(ctx, bed, rect);
  else {
    ctx.fillStyle = 'rgba(255,246,216,0.75)';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY', rect.x + rect.w / 2, rect.y + 48);
  }
  ctx.fillStyle = '#3a2a18';
  roundRect(ctx, rect.x + 8, rect.y + rect.h - 14, rect.w - 16, 7, 4);
  ctx.fill();
  ctx.fillStyle = '#57b7e8';
  roundRect(ctx, rect.x + 8, rect.y + rect.h - 14, (rect.w - 16) * (bed.moisture / 100), 7, 4);
  ctx.fill();
  const stage = cropStage(bed);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i <= stage ? '#ffe28a' : 'rgba(255,246,216,0.35)';
    ctx.beginPath();
    ctx.arc(rect.x + 14 + i * 10, rect.y + rect.h - 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (bed.flash > 0) {
    ctx.strokeStyle = 'rgba(255,226,138,0.9)';
    ctx.lineWidth = 4;
    roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 9);
    ctx.stroke();
  }
  if (bed.index === state.cursorBed) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    roundRect(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 11);
    ctx.stroke();
  }
  if (bed.index === state.selectedBed) {
    ctx.strokeStyle = '#e07b24';
    ctx.lineWidth = 4;
    roundRect(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, 12);
    ctx.stroke();
  }
}

function drawEffects(ctx, state) {
  for (const effect of state.effects) {
    const rect = bedRect(effect.bed || 0);
    if (effect.kind === 'droplets') {
      ctx.fillStyle = '#bfe8ff';
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(rect.x + 18 + (i % 6) * 14, rect.y + 18 + Math.floor(i / 6) * 18, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (effect.kind === 'text') {
      ctx.globalAlpha = Math.min(1, effect.ttl / 30);
      ctx.fillStyle = effect.color || '#fff6d8';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(effect.text, rect.x + rect.w / 2, rect.y + 24);
      ctx.globalAlpha = 1;
    }
  }
}

export function drawGarden(state, ctx) {
  const season = currentSeason(state);
  const weather = currentWeather(state);
  ctx.clearRect(0, 0, 720, 560);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, 720, 78);
  ctx.fillStyle = weather === 'sun' ? '#ffd94d' : '#d9e6ee';
  ctx.beginPath();
  ctx.arc(650, 34, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  for (const [x, y] of [[90, 32], [260, 24], [470, 38]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 42, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 28, y + 3, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (weather === 'rain') {
    ctx.strokeStyle = '#5aa7d6';
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i++) {
      const x = (i * 53) % 720;
      const y = 8 + ((i * 29) % 62);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 12);
      ctx.stroke();
    }
  }
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 78, 720, 482);
  ctx.fillStyle = '#7a4a24';
  for (let x = 12; x < 720; x += 36) ctx.fillRect(x, 70, 7, 22);
  ctx.fillRect(0, 78, 720, 6);
  ctx.fillStyle = '#315c2c';
  ctx.font = 'bold 20px Georgia';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.name} beds`, 24, 42);
  ctx.font = 'bold 14px Arial';
  ctx.fillText(`Day ${season.dayInSeason} of 28 · ${weather}`, 24, 62);
  for (const bed of state.beds) drawBed(ctx, state, bed);
  drawWateringCanInHand(ctx, state);
  drawEffects(ctx, state);
  ctx.fillStyle = 'rgba(255,246,216,0.92)';
  roundRect(ctx, 24, 508, 672, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#315c2c';
  ctx.font = 'bold 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Blue bar is soil moisture. Gold pips show growth stage. Orange outline is the bed in hand.', 360, 530);
}

function seasonTag(crop, seasonId) {
  return crop.seasons.includes(seasonId) ? 'in season' : crop.winterHardy && seasonId === 'winter' ? 'hardy' : 'off season';
}

export function renderCalendar(state, els) {
  const season = currentSeason(state);
  els.seasonTabs.innerHTML = ['Spring', 'Summer', 'Autumn', 'Winter'].map((name, index) => `<div class="season-tab ${index === season.index ? 'active' : ''}">${name}</div>`).join('');
  let cells = '';
  for (let day = 1; day <= 28; day++) {
    const dayOfYear = season.index * 28 + day;
    const weather = weatherForDay(dayOfYear, state.seed);
    cells += `<div class="calendar-day ${weather} ${day === season.dayInSeason ? 'today' : ''}" title="${weather}">${day}</div>`;
  }
  els.calendarGrid.innerHTML = cells;
  els.forecastLine.textContent = `Next: ${forecastDays(state, 3).map((d) => `${d.season.name.slice(0, 3)} ${d.season.dayInSeason} ${d.weather}`).join(' · ')}`;
}

export function renderInventory(state, els) {
  const season = currentSeason(state);
  els.seedInventory.innerHTML = CROPS.map((crop) => {
    const count = state.seeds[crop.id] || 0;
    const selected = state.selectedSeed === crop.id ? ' selected' : '';
    return `<button type="button" class="seed-chip${selected}" data-seed="${crop.id}"><strong>${crop.name} x${count}</strong>${crop.days}d · ${seasonTag(crop, season.id)}</button>`;
  }).join('');
  const harvestRows = Object.entries(state.harvest).filter(([, count]) => count > 0).map(([cropId, count]) => {
    const crop = cropById(cropId);
    return `<div class="harvest-row"><strong>${crop.name}</strong> x${count}<br>${sellPriceForCrop(crop, season.id)} coins each</div>`;
  });
  els.harvestInventory.innerHTML = harvestRows.length ? harvestRows.join('') : '<div class="harvest-row">Crate empty</div>';
  const crateValue = Object.entries(state.harvest).reduce((sum, [cropId, count]) => sum + sellPriceForCrop(cropById(cropId), season.id) * count, 0);
  els.sellHarvestButton.textContent = crateValue > 0 ? `Sell crate for ${crateValue}` : 'Sell crate';
}

export function renderShopOrders(state, els) {
  const season = currentSeason(state);
  const shopCrops = [...CROPS].sort((a, b) => {
    const aScore = (a.seasons.includes(season.id) ? 0 : 2) + (a.id === state.selectedSeed ? -1 : 0);
    const bScore = (b.seasons.includes(season.id) ? 0 : 2) + (b.id === state.selectedSeed ? -1 : 0);
    return aScore - bScore;
  }).slice(0, 6);
  els.seedShop.innerHTML = shopCrops.map((crop) => `<button type="button" class="shop-chip" data-buy="${crop.id}"><strong>Buy ${crop.name}</strong>${seedPriceForCrop(crop, season.id)} coins · ${seasonTag(crop, season.id)}</button>`).join('');
  els.orderList.innerHTML = state.orders.map((order) => {
    const crop = cropById(order.cropId);
    const have = state.harvest[crop.id] || 0;
    return `<div class="order-card"><strong>${order.qty} ${crop.name}</strong> ${order.reward} coins · due ${order.dueIn}d · crate ${have} <button type="button" data-order="${order.id}" ${have < order.qty ? 'disabled' : ''}>Deliver</button></div>`;
  }).join('');
}

export function renderPanels(state, els) {
  const season = currentSeason(state);
  const weather = currentWeather(state);
  const bed = state.beds[state.selectedBed];
  const tool = TOOLS.find((item) => item.id === state.selectedTool) || TOOLS[1];
  els.coinReadout.textContent = `Coins ${state.coins}`;
  els.dayReadout.textContent = `${season.name} day ${season.dayInSeason} · Year ${state.year}`;
  els.weatherReadout.textContent = weather[0].toUpperCase() + weather.slice(1);
  els.messageBar.textContent = state.message;
  els.toolButtons.innerHTML = TOOLS.map((item, index) => `<button type="button" class="tool-button ${item.id === state.selectedTool ? 'selected' : ''}" data-tool="${item.id}">${index + 1} ${item.name}</button>`).join('');
  els.selectedLine.textContent = `${tool.name} in hand · ${cropById(state.selectedSeed).name} seed · water ${Math.round(bed.moisture)} · soil ${Math.round(bed.nitrogen)}`;
  els.daySummary.innerHTML = state.summary.map((line) => `<div>${line}</div>`).join('');
  renderCalendar(state, els);
  renderInventory(state, els);
  renderShopOrders(state, els);
  state.dirty = false;
}

export function renderAll(state, els, ctx) {
  drawGarden(state, ctx);
  if (state.dirty) renderPanels(state, els);
}
