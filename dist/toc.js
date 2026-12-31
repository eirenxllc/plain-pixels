const menu = document.querySelector('.toc');
const links = [...menu.querySelectorAll('a')];
const headings = links.map((link) => document.getElementById(link.hash.slice(1)));

// Sections near the end can't reach the top, so a clicked one stays marked until the reader scrolls.
let clicked = -1;
let shown;
const narrow = matchMedia('(max-width: 61.99rem)');

// The narrow bar only lists main sections, so mark the one we're inside.
function follow(link) {
  const main = link?.closest('.toc-body > ul > li').querySelector('a');
  if (main === shown) return;
  shown?.classList.remove('within');
  shown = main;
  shown?.classList.add('within');
}

function highlight() {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const line = narrow.matches ? menu.offsetHeight + 60 : 120;
  const passed = headings.filter((heading) => heading.getBoundingClientRect().top < line).length;
  const current = clicked >= 0 ? clicked : atEnd && scrollY > 0 ? links.length - 1 : passed - 1;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  follow(links[current]);
}

let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; highlight(); });
}, { passive: true });
addEventListener('resize', highlight);
menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  clicked = links.indexOf(link);
  highlight();
});
for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) {
  addEventListener(type, () => { clicked = -1; }, { passive: true });
}
highlight();

// The bar can take one or two lines, so headings need to know how far below it to stop.
new ResizeObserver(() => {
  if (narrow.matches) document.documentElement.style.setProperty('--toc-height', `${menu.offsetHeight}px`);
  highlight();
}).observe(menu);
