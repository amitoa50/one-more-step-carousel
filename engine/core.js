// Shared helpers. The same input always draws the same picture: no Date, no random, no CSS animation.
const stage = document.getElementById('stage');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, p) => a + (b - a) * p;
const inOut = p => { p = clamp(p); return p * p * (3 - 2 * p); };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Text with data-fit shrinks until it fits. data-fit = most height, data-w = most width (else the width of the box).
// The answer is remembered, so a video measures every text once. Text that would become too small is reported.
let problems = []; const known = new Map();
function fit(root) {
  for (const e of root.querySelectorAll('[data-fit]')) {
    const h = +e.dataset.fit || Infinity, w = +e.dataset.w || 0, size = parseFloat(e.style.fontSize), key = [e.textContent, size, h, w, e.clientWidth].join('|');
    if (!known.has(key)) {
      const over = () => e.offsetHeight > h + 1 || (w ? e.offsetWidth > w : e.scrollWidth > e.clientWidth + 1);
      let z = size; while (over() && z > size * .6) e.style.fontSize = (z *= .97) + 'px';
      if (over()) problems.push(`text is too long, shorten it: "${e.textContent.slice(0, 60)}"`);
      known.set(key, z);
    }
    e.style.fontSize = known.get(key) + 'px';
  }
}

let SPEC, SLIDES;
window.load = async spec => {
  SPEC = spec; known.clear(); V.reset();
  const no = V.missing(spec); if (no.length) return { missing: no };
  problems = V.warn(spec); SLIDES = V.slides(spec);
  await document.fonts.load('900 40px Rubik', 'אב'); await document.fonts.load('900 40px Rubik', 'ab1'); await document.fonts.ready;
  return { slides: SLIDES, source: V.needsSource(spec) };
};
window.draw = async (i, t = 0) => { stage.innerHTML = V.draw(SPEC, SLIDES[i], t, i); fit(stage); await V.paint(SPEC); return true; };
window.takeProblems = () => { const p = [...new Set(problems)]; problems = []; return p; };
