const $ = (id) => document.getElementById(id);
const size = (w, h) => `${Math.round(w)} × ${Math.round(h)}`;

// Common ratios, matched loosely because panels like 1366 × 768 are not exact.
const RATIOS = [[1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [18, 9], [19.5, 9], [20, 9], [21, 9], [32, 9]];

const NAMES = [
  [1280, 720, '720p (HD)'], [1366, 768, 'WXGA'], [1600, 900, 'HD+'],
  [1920, 1080, '1080p (Full HD)'], [1920, 1200, 'WUXGA'], [2560, 1080, 'Ultrawide 1080p'],
  [2560, 1440, '1440p (QHD)'], [2560, 1600, 'WQXGA'], [3440, 1440, 'Ultrawide 1440p'],
  [3840, 2160, '4K (UHD)'], [5120, 1440, 'Dual QHD'], [5120, 2880, '5K'], [7680, 4320, '8K (UHD)'],
];

function aspectRatio(w, h) {
  const value = Math.max(w, h) / Math.min(w, h);
  const match = RATIOS.find(([a, b]) => Math.abs(a / b - value) / value < 0.012);
  if (!match) return w >= h ? `${value.toFixed(2)}:1` : `1:${value.toFixed(2)}`;
  return (w >= h ? match : [...match].reverse()).join(':');
}

// Display scaling rounds CSS sizes, so 2560 × 1440 at 150% works out as 2561 × 1440.
function resolution({ width, height, dpr }) {
  const w = Math.round(width * dpr);
  const h = Math.round(height * dpr);
  const match = NAMES.find(([a, b]) => Math.abs(a - Math.max(w, h)) <= 2 && Math.abs(b - Math.min(w, h)) <= 2);
  if (!match) return { w, h, name: '' };
  const [a, b, name] = match;
  return w >= h ? { w: a, h: b, name } : { w: b, h: a, name };
}

const FIELDS = ['width', 'height', 'dpr', 'viewWidth', 'viewHeight', 'availWidth', 'availHeight', 'depth'];

function readScreen() {
  return {
    width: screen.width, height: screen.height, dpr: Number((devicePixelRatio || 1).toFixed(4)),
    viewWidth: innerWidth, viewHeight: innerHeight,
    availWidth: screen.availWidth, availHeight: screen.availHeight, depth: screen.colorDepth,
  };
}

// Shared results live after the # so they are never sent to the server.
function readShared() {
  const values = (location.hash.match(/^#s=([\d.,]{1,80})$/)?.[1] ?? '').split(',').map(Number);
  if (values.length !== FIELDS.length || !values.every((n) => n > 0 && n < 100000)) return null;
  return Object.fromEntries(FIELDS.map((field, i) => [field, values[i]]));
}

let shared = null;

function drawWindow({ width, height }) {
  const frame = $('screen').style;
  frame.aspectRatio = `${width} / ${height}`;
  frame.maxWidth = `${26 * Math.min(1, width / height)}rem`;

  // Phones may report no outer size, so fall back to the viewport.
  const w = Math.min(1, (outerWidth || innerWidth) / width);
  const h = Math.min(1, (outerHeight || innerHeight) / height);
  const clamp = (n, max) => Math.min(Math.max(n || 0, 0), max);
  Object.assign($('window').style, {
    width: `${w * 100}%`,
    height: `${h * 100}%`,
    left: `${clamp((screenX - (screen.availLeft || 0)) / width, 1 - w) * 100}%`,
    top: `${clamp((screenY - (screen.availTop || 0)) / height, 1 - h) * 100}%`,
  });
}

function update() {
  const data = shared ?? readScreen();
  const { width, height, dpr } = data;
  if (!width || !height) {
    $('note').textContent = 'Your browser did not share its screen size.';
    return;
  }
  const ratio = Number(dpr.toFixed(2));
  const { w, h, name } = resolution(data);

  $('resolution').textContent = size(w, h);
  $('name').textContent = name;
  $('note').textContent = ratio === 1 ? '' : `${size(width, height)} at ${ratio}× scaling`;
  $('viewport').textContent = size(data.viewWidth, data.viewHeight);
  $('css').textContent = size(width, height);
  $('available').textContent = size(data.availWidth, data.availHeight);
  $('ratio').textContent = `${ratio}×`;
  $('aspect').textContent = aspectRatio(width, height);
  $('orientation').textContent = width === height ? 'Square' : width > height ? 'Landscape' : 'Portrait';
  $('depth').textContent = `${data.depth}-bit`;
  if (!shared) drawWindow(data);
}

function load() {
  shared = readShared();
  $('heading').textContent = shared ? 'The shared screen resolution is' : 'Your screen resolution is';
  $('mine').hidden = !shared;
  $('diagram').hidden = Boolean(shared);
  update();
}

let timer;
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    $('status').textContent = done;
  } catch {
    $('status').textContent = 'Couldn’t copy';
  }
  clearTimeout(timer);
  timer = setTimeout(() => { $('status').textContent = ''; }, 3000);
}

$('copy').addEventListener('click', () => {
  const rows = [...document.querySelectorAll('dl div')].map((row) =>
    `${row.querySelector('dt').textContent}: ${row.querySelector('dd').textContent}`);
  const name = $('name').textContent;
  copy([`Screen resolution: ${$('resolution').textContent}${name && `, ${name}`}`, ...rows].join('\n'), 'Copied');
});

$('share').addEventListener('click', () => {
  const data = shared ?? readScreen();
  copy(`${location.origin}/#s=${FIELDS.map((field) => data[field]).join(',')}`, 'Link copied');
});

$('mine').addEventListener('click', () => {
  history.replaceState(null, '', '/');
  load();
});

addEventListener('hashchange', load);
addEventListener('resize', update);
screen.orientation?.addEventListener?.('change', update);
// No event fires when a window moves, including to another monitor.
setInterval(() => { if (!document.hidden && !shared) update(); }, 500);
load();
