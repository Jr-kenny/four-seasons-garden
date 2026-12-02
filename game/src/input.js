import { CROPS, TOOLS } from './crops.js';
import { applyToolToBed, buySeed, endDay, fulfillOrder, sellHarvest } from './actions.js';
import { setMessage } from './state.js';
import { bedIndexAtPoint } from './render.js';

export function selectTool(state, toolId) {
  state.selectedTool = toolId;
  const tool = TOOLS.find((item) => item.id === toolId);
  setMessage(state, `${tool ? tool.name : 'Tool'} in hand. ${tool ? tool.hint : ''}`);
}

export function selectSeed(state, cropId) {
  state.selectedSeed = cropId;
  state.selectedTool = 'plant';
  const crop = CROPS.find((item) => item.id === cropId);
  setMessage(state, `${crop ? crop.name : 'Seed'} selected. Click an empty bed to sow it.`);
}

export function cycleSeed(state, direction) {
  const index = CROPS.findIndex((crop) => crop.id === state.selectedSeed);
  const next = CROPS[(index + direction + CROPS.length) % CROPS.length];
  selectSeed(state, next.id);
}

export function moveCursor(state, dx, dy) {
  const col = Math.max(0, Math.min(5, (state.cursorBed % 6) + dx));
  const row = Math.max(0, Math.min(3, Math.floor(state.cursorBed / 6) + dy));
  state.cursorBed = row * 6 + col;
  state.selectedBed = state.cursorBed;
  state.dirty = true;
}

export function bindMouseInput(state, els, hooks) {
  els.canvas.addEventListener('pointermove', (event) => {
    const rect = els.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (720 / rect.width);
    const y = (event.clientY - rect.top) * (560 / rect.height);
    const index = bedIndexAtPoint(x, y);
    if (index >= 0) {
      state.cursorBed = index;
      state.dirty = true;
    }
  });
  els.canvas.addEventListener('click', (event) => {
    const rect = els.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (720 / rect.width);
    const y = (event.clientY - rect.top) * (560 / rect.height);
    const index = bedIndexAtPoint(x, y);
    if (index >= 0) hooks.onAction(applyToolToBed(state, index), state.selectedTool);
  });
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-tool],[data-seed],[data-buy],[data-order]');
    if (!target) return;
    if (target.dataset.tool) selectTool(state, target.dataset.tool);
    else if (target.dataset.seed) selectSeed(state, target.dataset.seed);
    else if (target.dataset.buy) hooks.onAction(buySeed(state, target.dataset.buy), 'buy');
    else if (target.dataset.order) hooks.onAction(fulfillOrder(state, target.dataset.order), 'order');
    state.dirty = true;
  });
  els.sellHarvestButton.addEventListener('click', () => hooks.onAction(sellHarvest(state), 'sell'));
  els.endDayButton.addEventListener('click', () => {
    endDay(state);
    hooks.onAction(true, 'day');
  });
}

export function bindKeyboardInput(state, hooks) {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') moveCursor(state, -1, 0);
    else if (event.key === 'ArrowRight') moveCursor(state, 1, 0);
    else if (event.key === 'ArrowUp') moveCursor(state, 0, -1);
    else if (event.key === 'ArrowDown') moveCursor(state, 0, 1);
    else if (event.key === 'Enter') hooks.onAction(applyToolToBed(state, state.cursorBed), state.selectedTool);
    else if (event.key === ' ') {
      event.preventDefault();
      endDay(state);
      hooks.onAction(true, 'day');
    } else if (event.key >= '1' && event.key <= '5') selectTool(state, TOOLS[Number(event.key) - 1].id);
    else if (event.key === '[') cycleSeed(state, -1);
    else if (event.key === ']') cycleSeed(state, 1);
    else return;
    state.dirty = true;
  });
}

export function bindInput(state, els, hooks) {
  bindMouseInput(state, els, hooks);
  bindKeyboardInput(state, hooks);
}
