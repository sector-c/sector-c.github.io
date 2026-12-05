'use strict';
const body = document.body;
const screen = document.querySelector('.link-scroll');
const rows = [...document.querySelectorAll('.links a')];
let selected = -1;
function select(index, scroll = true) {
  if (!rows.length) return;
  selected = (index + rows.length) % rows.length;
  rows.forEach((row, i) => row.classList.toggle('selected', i === selected));
  if (scroll) {
    const row = rows[selected].getBoundingClientRect();
    const viewport = screen.getBoundingClientRect();
    if (row.top < viewport.top) screen.scrollTop -= viewport.top - row.top;
    else if (row.bottom > viewport.bottom) screen.scrollTop += row.bottom - viewport.bottom;
  }
}
function cycleAppearance(setting) {
  const control = document.getElementById(setting);
  if (!control || !control.options.length) return;
  control.selectedIndex = (control.selectedIndex + 1) % control.options.length;
  control.dispatchEvent(new Event('change', { bubbles: true }));
}
function action(name) {
  if (name === 'up') return cycleAppearance('theme');
  if (name === 'right') return cycleAppearance('case');
  if (!rows.length) return;
  if (name === 'select') {
    if (selected < 0) select(0);
    rows[selected].click();
  } else if (name === 'left' || name === 'down') {
    if (selected < 0) select(name === 'left' ? rows.length - 1 : 0);
    else select(selected + (name === 'left' ? -1 : 1));
  }
}
rows.forEach((row, i) => {
  row.addEventListener('focus', () => select(i, false));
  // Hover, focus, and physical controls all share one selection state.
  function selectOnPointer(event) {
    if (event.pointerType !== 'touch' && selected !== i) select(i, false);
  }
  row.addEventListener('pointerenter', selectOnPointer);
  row.addEventListener('pointermove', selectOnPointer);
  row.addEventListener('click', event => {
    select(i, false);
    const href = row.getAttribute('href')?.trim();
    if (!href || href === '#') event.preventDefault();
  });
});
document.querySelectorAll('[data-action]').forEach(key => key.addEventListener('click', () => action(key.dataset.action)));
const keys = {ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', Enter:'select'};
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !keys[event.key] || event.target.closest('select, input, textarea')) return;
  if (event.key === 'Enter' && event.target.closest('button')) return;
  event.preventDefault();
  const name = keys[event.key];
  document.querySelector(`[data-action="${name}"]`)?.classList.add('pressed');
  action(name);
});
window.addEventListener('keyup', () => document.querySelectorAll('.pressed').forEach(key => key.classList.remove('pressed')));
window.addEventListener('blur', () => document.querySelectorAll('.pressed').forEach(key => key.classList.remove('pressed')));
const params = new URLSearchParams(location.search);
for (const setting of ['case','theme']) {
  const control = document.getElementById(setting);
  const allowed = [...control.options].map(option => option.value);
  let saved;
  try { saved = localStorage.getItem('pda-' + setting); } catch {}
  const requested = params.get(setting) || saved;
  if (allowed.includes(requested)) control.value = requested;
  body.dataset[setting] = control.value;
  control.addEventListener('change', () => {
    body.dataset[setting] = control.value;
    try { localStorage.setItem('pda-' + setting, control.value); } catch {}
  });
}

// Local device time and monochrome status indicators.
const clock = document.getElementById('clock');
function updateClock() {
  const now = new Date();
  clock.textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  clock.dateTime = now.toISOString();
}
updateClock();
setInterval(updateClock, 1000);
const connection = document.getElementById('connection');
function updateConnection() {
  const online = navigator.onLine;
  connection.classList.toggle('is-offline', !online);
  connection.setAttribute('aria-label', online ? 'Browser online' : 'Browser offline');
}
updateConnection();
window.addEventListener('online', updateConnection);
window.addEventListener('offline', updateConnection);
// The battery glyph is decorative if the browser does not expose battery data.
if (typeof navigator.getBattery === 'function') {
  navigator.getBattery().then(battery => {
    const icon = document.getElementById('battery');
    function updateBattery() {
      const level = Math.max(0, Math.min(1, battery.level));
      document.getElementById('battery-fill').setAttribute('width', String(Math.round(12 * level)));
      icon.setAttribute('aria-label', 'Battery ' + Math.round(level * 100) + '%' + (battery.charging ? ', charging' : ''));
    }
    updateBattery();
    battery.addEventListener('levelchange', updateBattery);
    battery.addEventListener('chargingchange', updateBattery);
  }).catch(() => {});
}
