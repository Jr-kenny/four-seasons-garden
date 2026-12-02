import { createGardenState } from './state.js';
import { bindInput } from './input.js';
import { renderAll, renderPanels } from './render.js';
import { applyShotState } from './shots.js';

function collectElements() {
  return {
    canvas: document.getElementById('garden-canvas'),
    coinReadout: document.getElementById('coin-readout'),
    dayReadout: document.getElementById('day-readout'),
    weatherReadout: document.getElementById('weather-readout'),
    endDayButton: document.getElementById('end-day-button'),
    seedInventory: document.getElementById('seed-inventory'),
    harvestInventory: document.getElementById('harvest-inventory'),
    sellHarvestButton: document.getElementById('sell-harvest-button'),
    seedShop: document.getElementById('seed-shop'),
    messageBar: document.getElementById('message-bar'),
    seasonTabs: document.getElementById('season-tabs'),
    calendarGrid: document.getElementById('calendar-grid'),
    forecastLine: document.getElementById('forecast-line'),
    toolButtons: document.getElementById('tool-buttons'),
    selectedLine: document.getElementById('selected-line'),
    orderList: document.getElementById('order-list'),
    daySummary: document.getElementById('day-summary'),
  };
}

let audioContext = null;

export function playTone(kind, ok) {
  if (!ok) return;
  try {
    audioContext = audioContext || new AudioContext();
    const notes = { plant: 392, water: 523, harvest: 659, compost: 440, clear: 330, buy: 587, sell: 784, order: 880, day: 494 };
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.frequency.value = notes[kind] || 440;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.16);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + 0.17);
  } catch {
    audioContext = null;
  }
}

export function tickGarden(state) {
  for (const bed of state.beds) if (bed.flash > 0) bed.flash -= 1;
  for (const effect of state.effects) effect.ttl -= 1;
  state.effects = state.effects.filter((effect) => effect.ttl > 0);
}

export function bootGame() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || 7);
  const state = createGardenState(Number.isFinite(seed) ? seed : 7);
  const shot = params.get('shot');
  if (shot) applyShotState(state, shot);
  const els = collectElements();
  const ctx = els.canvas.getContext('2d');
  bindInput(state, els, {
    onAction(ok, kind) {
      if (!shot) playTone(kind, ok);
      renderPanels(state, els);
    },
  });
  renderPanels(state, els);
  const frame = () => {
    tickGarden(state);
    renderAll(state, els, ctx);
    document.body.dataset.ready = '1';
    window.requestAnimationFrame(frame);
  };
  window.requestAnimationFrame(frame);
}

bootGame();
