import { playPronunciation } from '../pronunciation.js';
import { displayName, terms } from './terms.js';
import { extension } from './extension.js';
export { stopSpeech } from '../pronunciation.js';

const icons = {
  speak: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  rotate: '<path d="M5 8C-8 18 22 22 22 12q0-6-14-6m4-3L8 6l4 4"/>',
  play: '<path d="M6 4v16l13-8z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  tag: '<path d="M2 3h10l10 10-9 9L2 12z"/><circle cx="8" cy="8" r="1"/>',
  settings: '<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
};
export const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
export const iconButton = (action, name, title) =>
  `<button class="square" data-action="${action}" type="button" title="${title}" aria-label="${title}">${icon(name)}</button>`;
export function speaker(id) {
  const label = extension[id]?.name || displayName(id);
  return `<button type="button" class="speak square" aria-pressed="false" data-say="${id}" aria-label="Pronounce ${label}" title="Hear ${label}">${icon('speak')}</button>`;
}

const spoken = {
  rough: 'Rough endoplasmic reticulum. Rough E R.',
  smooth: 'Smooth endoplasmic reticulum. Smooth E R.',
  golgi: 'Golgi apparatus. Golgi bodies.',
  dna:'D N A', rna:'R N A', atp:'A T P',
  daphnia:'Water flea. Daphnia.', tardigrade:'Water bear. Tardigrade.',
};

export function pronounce(button) {
  const id = button.dataset.say;
  const url = new URL('./audio/' + id + '.mp3', import.meta.url);
  playPronunciation(button, url, spoken[id] || extension[id]?.name || terms[id].name);
}

export function loadValue(key, fallback) {
  try { return JSON.parse(localStorage.getItem('cells-' + key)) ?? fallback; }
  catch { return fallback; }
}
export function saveValue(key, value) {
  try { localStorage.setItem('cells-' + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
