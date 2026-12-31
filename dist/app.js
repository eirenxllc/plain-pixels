const $ = (id) => document.getElementById(id);
const size = (w, h) => `${Math.round(w)} × ${Math.round(h)}`;

// Common ratios, matched loosely because panels like 1366 × 768 are not exact.
const RATIOS = [[1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [18, 9], [19.5, 9], [20, 9], [21, 9], [32, 9]];

function aspectRatio(w, h) {
  const value = Math.max(w, h) / Math.min(w, h);
  const match = RATIOS.find(([a, b]) => Math.abs(a / b - value) / value < 0.012);
  if (!match) return w >= h ? `${value.toFixed(2)}:1` : `1:${value.toFixed(2)}`;
  return (w >= h ? match : [...match].reverse()).join(':');
}

function update() {
  const { width, height, availWidth, availHeight, colorDepth } = screen;
  if (!width || !height) {
    $('note').textContent = 'Your browser did not share its screen size.';
    return;
  }
  const dpr = window.devicePixelRatio || 1;
  const ratio = Number(dpr.toFixed(2));

  $('resolution').textContent = size(width * dpr, height * dpr);
  $('note').textContent = ratio === 1
    ? ''
    : `${size(width, height)} at ${ratio}× scaling`;
  $('viewport').textContent = size(innerWidth, innerHeight);
  $('css').textContent = size(width, height);
  $('available').textContent = size(availWidth, availHeight);
  $('ratio').textContent = `${ratio}×`;
  $('aspect').textContent = aspectRatio(width, height);
  $('orientation').textContent = width === height ? 'Square' : width > height ? 'Landscape' : 'Portrait';
  $('depth').textContent = `${colorDepth}-bit`;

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

$('copy').addEventListener('click', async () => {
  const rows = [...document.querySelectorAll('dl div')].map((row) =>
    `${row.querySelector('dt').textContent}: ${row.querySelector('dd').textContent}`);
  const text = [`Screen resolution: ${$('resolution').textContent}`, ...rows].join('\n');
  try {
    await navigator.clipboard.writeText(text);
    $('status').textContent = 'Copied';
  } catch {
    $('status').textContent = 'Couldn’t copy. Select the text instead.';
  }
  setTimeout(() => { $('status').textContent = ''; }, 3000);
});

addEventListener('resize', update);
screen.orientation?.addEventListener?.('change', update);
// No event fires when a window moves, including to another monitor.
setInterval(() => { if (!document.hidden) update(); }, 500);
update();
