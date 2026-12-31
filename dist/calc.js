const $ = (id) => document.getElementById(id);
const read = (id) => {
  const n = Number($(id).value);
  return Number.isFinite(n) && n > 0 ? n : null;
};
const trim = (n, places) => String(Number(n.toFixed(places)));

function useMyScreen() {
  const dpr = devicePixelRatio || 1;
  // Fractional scaling rounds CSS sizes, so 2560 can come out as 2561. Real sizes are even there.
  const pixels = (n) => (Number.isInteger(dpr) ? n * dpr : 2 * Math.round((n * dpr) / 2));
  $('w').value = pixels(screen.width);
  $('h').value = pixels(screen.height);
}

function ppi() {
  const [w, h, d] = ['w', 'h', 'd'].map(read);
  const ok = w && h && d;
  const value = ok ? Math.hypot(w, h) / d : 0;
  $('ppi').textContent = ok ? `${trim(value, 1)} PPI` : '–';
  $('pitch').textContent = ok ? `${(25.4 / value).toFixed(3)} mm` : '–';
  $('area').textContent = ok ? `${trim(w / value, 1)} × ${trim(h / value, 1)} in` : '–';
  $('total').textContent = w && h ? `${trim((w * h) / 1e6, 2)} million` : '–';
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

function ratio() {
  const [w, h] = ['w', 'h'].map(read);
  if (!w || !h) {
    $('exact').textContent = $('decimal').textContent = '–';
    return;
  }
  const whole = Number.isInteger(w) && Number.isInteger(h);
  const g = whole ? gcd(w, h) : 1;
  $('exact').textContent = whole ? `${w / g}:${h / g}` : `${trim(w / h, 3)}:1`;
  $('decimal').textContent = `${trim(w / h, 3)}:1`;
}

// Fills in the other side; the one the person typed is left alone.
function resize(from) {
  const [w, h] = ['w', 'h'].map(read);
  const n = read(from);
  const to = from === 'nw' ? 'nh' : 'nw';
  $(to).value = w && h && n ? Math.round(from === 'nw' ? (n * h) / w : (n * w) / h) : '';
}

if ($('ppi')) {
  $('form').addEventListener('input', ppi);
  $('mine').addEventListener('click', () => { useMyScreen(); ppi(); });
  ppi();
} else {
  let last = 'nw';
  const all = () => { ratio(); resize(last); };
  $('form').addEventListener('input', (event) => {
    if (event.target.id === 'nw' || event.target.id === 'nh') last = event.target.id;
    all();
  });
  $('mine').addEventListener('click', () => { useMyScreen(); all(); });
  all();
}
$('form').addEventListener('submit', (event) => event.preventDefault());
