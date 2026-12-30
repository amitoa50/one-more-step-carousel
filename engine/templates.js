// The five templates. Each one draws its slides at full size (1080x1350).
// "only" builds one template as a carousel of its own. Without it, one carousel shows all five:
// every page is a short video, a board with all the slides of a template and the effect running through them.
(() => {
const INK = '#14162B', rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const seg = (t, a, b) => clamp((t - a) / (b - a)), pop = p => { p = clamp(p); return p === 0 ? 0 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2); };
const lines = s => esc(s).split('\n').join('<br>');
const T1 = (s, y, size, color = INK, extra = '', h = 330) => `<div data-fit="${h}" style="white-space:nowrap;position:absolute;right:70px;left:70px;top:${y}px;font-weight:900;font-size:${size}px;line-height:1.04;letter-spacing:-.02em;color:${color};direction:rtl;text-align:right;${extra}">${lines(s)}</div>`;
// the business colours: "color" (background of the cover and the closing page) and "accent"
const main = () => SPEC.color || '#6A35F2', acc = () => SPEC.accent || '#FFD84D';
const on = hex => { const n = parseInt(hex.slice(1), 16), l = v => { v /= 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = .2126 * l(n >> 16) + .7152 * l(n >> 8 & 255) + .0722 * l(n & 255); return L > .3 ? INK : '#fff'; };
const glow = at => `radial-gradient(circle at ${at},color-mix(in srgb,${main()} 64%,white) 0,${main()} 46%,color-mix(in srgb,${main()} 86%,black) 100%)`;
let grain = '';
const noise = () => { if (grain) return grain; const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d'), d = g.createImageData(220, 220);
  for (let i = 0; i < 220 * 220; i++) { const v = 128 + (rnd(i) - .5) * 150; d.data.set([v, v, v, 26], i * 4); } g.putImageData(d, 0, 0); return grain = c.toDataURL(); };
const paper = (op = 1) => `<div style="position:absolute;inset:0;background:url(${noise()});opacity:${op};mix-blend-mode:multiply"></div>`;

// a slide on the board
const card = (x, y, w, inner, { ring = 0, rot = 0, dim = 0, z = 1, lift = 0 } = {}) => {
  const h = w * 1.25, k = w / 1080;
  return `<div style="position:absolute;left:${x}px;top:${y - lift}px;width:${w}px;height:${h}px;transform:rotate(${rot}deg) scale(${1 + ring * .035});z-index:${z + (ring > .5 ? 5 : 0)};border-radius:${Math.max(14, w * .05)}px;box-shadow:0 ${10 + ring * 14}px ${26 + ring * 24}px rgba(20,22,43,${.2 + ring * .16}),0 0 0 ${5 + ring * 5}px ${ring > .5 ? INK : '#fff'};background:#fff">
    <div style="position:absolute;inset:0;overflow:hidden;border-radius:inherit"><div style="position:absolute;left:0;top:0;width:1080px;height:1350px;transform-origin:0 0;transform:scale(${k})">${inner}</div>
    ${dim ? `<div style="position:absolute;inset:0;background:rgba(255,255,255,${dim})"></div>` : ''}</div></div>`;
};

/* ---------- 1. the message that travels ---------- */
let LTR = false; const side = v => LTR ? v * 1080 : 1080 - v * 1080;   // place on the slide, for something that travels between slides
const SKY = [['#8FD3FF', '#FFE9C7'], ['#46B4F5', '#CDEFFF'], ['#FF8A5C', '#FFD08A'], ['#1B1F5E', '#5B4BB0'], ['#FFB199', '#FFE7B8'], ['#39B7F3', '#D7F5E3']];
const tick = (color, two) => `<svg width="86" height="46" viewBox="0 0 86 46" fill="none" style="stroke:${color};stroke-width:8;stroke-linecap:round;stroke-linejoin:round;vertical-align:-6px"><path d="M6 25 20 39 48 7"/>${two ? '<path d="M38 36 41 39 69 7"/>' : ''}</svg>`;
function city(k) {
  const night = k === 3, dusk = k === 2; let s = '';
  for (const L of [0, 1]) { let u = -200 - L * 70, i = 0;
    while (u < 6 * 1080 + 200) { const w = 190 + rnd(i * 3.1 + L * 90) * 170, h = (L ? 250 : 420) + rnd(i * 5.7 + L * 40) * 170, x = LTR ? u - k * 1080 : (k + 1) * 1080 - u - w; u += w + (L ? 26 : -8); i++;
      if (x > 1100 || x + w < -60) continue;
      const base = night ? (L ? '#2A2C6B' : '#232561') : dusk ? (L ? '#C95B55' : '#E27A5F') : (L ? ['#FFF6E6', '#FFE3C2', '#F7D6C4', '#E9F1F7'][i % 4] : '#C6DCEB');
      s += `<rect x="${x}" y="${1350 - h}" width="${w}" height="${h}" fill="${base}"/>`;
      if (!L) continue;
      s += `<rect x="${x}" y="${1350 - h}" width="${w}" height="14" fill="rgba(0,0,0,.09)"/><rect x="${x + w - 26}" y="${1350 - h}" width="26" height="${h}" fill="rgba(0,0,0,.05)"/>`;
      const c = Math.floor((w - 40) / 72), r = Math.floor((h - 50) / 92);
      for (let a = 0; a < c; a++) for (let b = 0; b < r; b++) { const lit = night ? rnd(i * 31 + a * 7 + b * 13) > .45 : dusk && rnd(i * 31 + a * 7 + b * 13) > .6;
        s += `<rect x="${x + 28 + a * 72}" y="${1350 - h + 44 + b * 92}" width="40" height="52" rx="5" fill="${lit ? '#FFD66B' : night ? '#3B3E86' : dusk ? '#A9474B' : '#7FB4D6'}"/>`; }
      if (i % 2) s += `<g transform="translate(${x + w * .3},${1350 - h})"><path d="M0 0v-34M70 0v-34" stroke="#777B9A" stroke-width="7"/><rect x="-12" y="-66" width="96" height="38" rx="19" fill="${night ? '#8F93C9' : '#fff'}"/><path d="M-60 0 -16 -46 8 -46 -36 0Z" fill="${night ? '#14164A' : '#3A5F86'}"/></g>`;
      else s += `<path d="M${x + w * .6} ${1350 - h}v-80m-34 14h68m-56 20h44" stroke="${night ? '#7F83BE' : '#6D7394'}" stroke-width="6" fill="none"/>`; } }
  const orb = night ? `<circle cx="250" cy="560" r="78" fill="#FFF3C9"/><circle cx="216" cy="536" r="70" fill="#2b2a72"/>` + Array.from({ length: 26 }, (_, i) => `<circle cx="${rnd(i) * 1080}" cy="${rnd(i + 50) * 760}" r="${3 + rnd(i + 9) * 4}" fill="#fff" opacity=".85"/>`).join('')
    : `<circle cx="${[900, 540, 170, 0, 880, 200][k]}" cy="${[720, 520, 760, 0, 740, 560][k]}" r="96" fill="${dusk ? '#FFF0B0' : '#FFF6C8'}"/>` + [0, 1].map(i => { const x = rnd(k * 9 + i) * 800 + 60, y = 470 + i * 150; return `<g fill="#fff" opacity="${dusk ? .5 : .85}"><rect x="${x}" y="${y}" width="230" height="52" rx="26"/><circle cx="${x + 84}" cy="${y}" r="46"/><circle cx="${x + 142}" cy="${y + 6}" r="34"/></g>`; }).join('');
  return `<div style="position:absolute;inset:0;background:linear-gradient(${SKY[k][0]},${SKY[k][1]} 78%)"></div><svg viewBox="0 0 1080 1350" style="position:absolute;inset:0">${orb}${s}</svg>`;
}
const pathY = d => 800 - Math.abs(Math.sin(d * Math.PI)) * 150 + (d > 2.6 && d < 3.9 ? 60 * Math.sin((d - 2.6) / 1.3 * Math.PI) : 0);
function bubble(k, d, sp) {   // the message itself, x measured from the right edge of slide k
  const x = side(d - k), y = pathY(d), tilt = Math.cos(d * Math.PI) * (Math.sin(d * Math.PI) > 0 ? -7 : 7);
  if (x < -420 || x > 1500) return '';
  const blue = d > 1.35, msg = d > 3.98 ? sp.second : sp.first, asleep = d > 3.2 && d < 3.75;
    return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${tilt}deg) scale(1.42);background:#D8FBD0;border-radius:46px 46px 46px 10px;padding:30px 44px 24px;box-shadow:0 26px 50px rgba(10,15,60,.35);direction:rtl;white-space:nowrap;color:${INK}">
    <div data-fit data-w="560" style="font-weight:800;font-size:76px;line-height:1.1">${esc(msg)}</div><div style="font-size:46px;font-weight:600;color:#5F7A6A;margin-top:8px">${d > 3.98 ? '09:15' : '10:02'} ${tick(blue ? '#1FA8F0' : '#8FA39A', d > .55)}</div>
    ${asleep ? `<div style="position:absolute;left:-40px;top:-120px;font-weight:900;font-size:110px;color:#fff">z<span style="font-size:76px">z</span></div>` : ''}</div>`;
}
// the road of the message, on every slide, so an empty slide still says "something passes here"
const trail = k => `<svg viewBox="0 0 1080 1350" style="position:absolute;inset:0">${Array.from({ length: 20 }, (_, i) => { const e = k + (i + .5) / 20; return e < .3 || e > 5.5 ? '' : `<circle cx="${side(e - k)}" cy="${pathY(e)}" r="11" fill="#fff" opacity=".8"/>`; }).join('')}</svg>`;
const confetti = (cx, cy, q, n = 46) => q <= 0 || q >= 1 ? '' : `<svg viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:9">${Array.from({ length: n }, (_, i) => { const a = rnd(i) * 6.283, r = (240 + rnd(i + 30) * 520) * (1 - Math.pow(1 - q, 3)); return `<rect x="-13" y="-8" width="26" height="16" rx="4" fill="${['#FF4F79', '#FFC93C', '#6A35F2', '#14B8E0', '#fff'][i % 5]}" opacity="${1 - q * q}" transform="translate(${cx + Math.cos(a) * r},${cy + Math.sin(a) * r * .8 + 420 * q * q}) rotate(${i * 40 + q * 500})"/>`; }).join('')}</svg>`;
const travelSlide = (sp, k, d) => { const r = k === 5 ? seg(d, 5.18, 5.4) : 0;
  return city(k) + T1(sp.titles[k], 84, 136, k === 3 ? '#fff' : INK) + trail(k) + bubble(k, Math.min(d, 5.6), sp) + (r ? `<div style="position:absolute;right:90px;top:985px;transform:scale(${pop(r)});transform-origin:100% 100%;background:#fff;border-radius:50px 50px 10px 50px;padding:36px 54px;font-weight:900;color:${INK};box-shadow:0 26px 50px rgba(10,15,60,.35);direction:rtl"><div data-fit data-w="780" style="font-size:112px;white-space:nowrap">${esc(sp.reply)}</div></div>${confetti(560, 700, seg(d, 5.2, 6.1))}` : ''); };
const travelD = t => { const p = t / 9; let d = 0; const stops = 6, u = p * 6.35 - .1, k = Math.floor(u), f = u - k; d = k + (f < .5 ? inOut(f * 2) * .5 : .5 + inOut((f - .5) * 2) * .5) ; return Math.min(u > 5.5 ? 5.5 + (u - 5.5) : d, 6.2) + .02; };

/* ---------- 2. the chat that gets clear ---------- */
const chat = sp => `<div style="position:absolute;inset:0;background:#EFE7DB">${paper()}</div>
  <div style="position:absolute;left:0;right:0;top:0;height:230px;background:#0E7A64;direction:rtl;color:#fff"><div style="position:absolute;right:60px;top:52px;width:128px;height:128px;border-radius:50%;background:linear-gradient(#FFC93C,#FF8A5C);font-weight:900;font-size:76px;line-height:128px;text-align:center;color:${INK}">${esc(sp.name[0])}</div>
  <div data-fit data-w="780" style="position:absolute;right:226px;top:48px;font-weight:800;font-size:72px;white-space:nowrap">${esc(sp.name)}</div><div style="position:absolute;right:228px;top:134px;font-size:44px;opacity:.85">${esc(sp.status)}</div></div>
  <div style="position:absolute;right:50px;top:300px;max-width:800px;background:#D8FBD0;border-radius:44px 10px 44px 44px;padding:34px 44px 24px;direction:rtl;box-shadow:0 5px 0 rgba(0,0,0,.09);color:${INK}"><div data-fit="180" data-w="712" style="font-weight:600;font-size:72px;line-height:1.18;white-space:nowrap">${lines(sp.mine)}</div><div style="font-size:42px;color:#5F7A6A;margin-top:8px;text-align:left">10:02 ${tick('#1FA8F0', true)}</div></div>
  <div style="position:absolute;left:0;right:0;top:640px;text-align:center"><span style="background:#fff;border-radius:30px;padding:14px 40px;font-weight:700;font-size:48px;color:#6A6F83;direction:rtl;display:inline-block">${esc(sp.gap)}</span></div>
  <div style="position:absolute;left:50px;top:780px;width:920px;background:#fff;border-radius:10px 44px 44px 44px;padding:42px 50px 30px;direction:rtl;box-shadow:0 5px 0 rgba(0,0,0,.09);color:${INK}"><div data-fit="330" style="font-weight:900;font-size:92px;line-height:1.12;letter-spacing:-.02em;white-space:nowrap">${lines(sp.theirs)}</div><div style="font-size:42px;color:#9095A8;margin-top:10px;text-align:left">18:47</div></div>`;
const PX = [9, 16, 30, 62, 0];
const pixel = (spec, n) => `<canvas class="px" data-n="${n}" style="position:absolute;inset:0;width:1080px;height:1350px;image-rendering:${n ? 'pixelated' : 'auto'}"></canvas>${n && spec.chat.cue ? `<div style="position:absolute;left:0;right:0;top:1130px;text-align:center"><span data-fit data-w="960" style="display:inline-block;white-space:nowrap;direction:rtl;background:${INK};color:#fff;font-weight:900;font-size:92px;padding:22px 54px 30px;border-radius:60px">${esc(spec.chat.cue)}</span></div>` : ''}`;

/* ---------- 3. the envelope ---------- */
function envelope(sp, p) {
  const flap = inOut(seg(p, .06, .36)), rise = inOut(seg(p, .36, .7)), full = inOut(seg(p, .7, 1)), ang = flap * 180, top = 560, H = 600, sink = full * 900;
  const Lw = lerp(800, 1080, full), Lh = lerp(560 + rise * 260, 1350, full), Ly = lerp(top + 40 - rise * 470, 0, full), back = ang > 90;
  const stripe = 'repeating-linear-gradient(-45deg,#E8453C 0 46px,#FFF8EC 46px 80px,#2C63D6 80px 126px,#FFF8EC 126px 160px)';
  const letter = `<div style="position:absolute;left:${540 - Lw / 2}px;top:${Ly}px;width:${Lw}px;height:${Lh}px;background:#FFFDF6;border-radius:${18 * (1 - full)}px;box-shadow:0 10px 40px rgba(60,20,0,.28);overflow:hidden">${paper(.8)}
     <div style="position:absolute;left:0;top:0;width:1080px;height:1350px;transform-origin:0 0;transform:scale(${Lw / 1080})"><div data-fit="960" style="position:absolute;right:92px;left:92px;top:${lerp(96, 210, full)}px;direction:rtl;font-weight:900;color:${INK};line-height:1.08;letter-spacing:-.02em;white-space:nowrap;font-size:100px"><div style="font-size:1.24em">${lines(sp.letter[0])}</div><div style="font-size:1.38em;color:#E03A32;margin-top:.46em">${lines(sp.letter[1])}</div><div style="font-size:.6em;font-weight:600;color:#6A6F83;margin-top:1.15em">${esc(sp.sign)}</div></div></div></div>`;
  const flapEl = `<div style="position:absolute;left:90px;top:${top + sink}px;width:900px;height:380px;transform-origin:50% 0;transform:perspective(2200px) rotateX(${ang}deg);z-index:${back ? 1 : 6}"><svg viewBox="0 0 900 380" style="position:absolute;inset:0;overflow:visible"><path d="M12 0H888L484 356Q450 384 416 356Z" fill="${back ? '#E9C9A0' : '#F9E3C3'}" stroke="rgba(120,70,20,.22)" stroke-width="3"/></svg>${back ? '' : `<div style="position:absolute;left:366px;top:270px;width:168px;height:168px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FF6B5E,#C4261E 70%);box-shadow:0 8px 16px rgba(90,10,0,.45),inset 0 0 0 14px rgba(255,255,255,.14);color:#FFE3DC;font-weight:900;font-size:104px;line-height:168px;text-align:center">?</div>`}</div>`;
  return `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 60%,#FFB07C,#F4743B)"></div>${paper(.7)}
   <div style="position:absolute;inset:0;opacity:${1 - seg(p, .3, .5)}">${T1(sp.title, 90, 148, '#fff', 'text-shadow:0 6px 24px rgba(120,30,0,.35)', 440)}</div>
   <div style="position:absolute;left:90px;top:${top + sink}px;width:900px;height:${H}px;border-radius:26px;background:#D9B384;box-shadow:0 40px 70px rgba(100,30,0,.4)"></div>${back ? flapEl : ''}
   ${full > 0 ? '' : letter}
   <div style="position:absolute;left:90px;top:${top + sink}px;width:900px;height:${H}px;z-index:3;border-radius:26px;overflow:hidden"><svg viewBox="0 0 900 600" style="position:absolute;inset:0"><path d="M0 0 430 330Q450 344 470 330L900 0V600H0Z" fill="#F6DDB9"/><path d="M0 600 418 296Q450 274 482 296L900 600Z" fill="#FBE8CD" stroke="rgba(120,70,20,.2)" stroke-width="3"/></svg><div style="position:absolute;left:0;right:0;bottom:0;height:36px;background:${stripe}"></div></div>
   ${back ? '' : flapEl}${full > 0 ? `<div style="position:absolute;inset:0;z-index:${full > .1 ? 8 : 2}">${letter}</div>` : ''}`;
}

/* ---------- 4. follow the cable ---------- */
const CC = ['#FF4F79', '#1296F0', '#12A150', '#7A3FF2'], ROW = i => 470 + i * 205, ENDS = [2, 0, 3, 1];
const cables = ENDS.map((e, i) => { const a = ROW(i), b = ROW(e), m = ROW((i * 2 + 1) % 4), X = u => 3240 - u, cx = 1500 + i * 95, cy = lerp(a, b, .5), r = 118;
  return `M${X(840)} ${a}C${X(1180)} ${a} ${X(1120)} ${m} ${X(cx - 60)} ${cy + r}C${X(cx + 190)} ${cy + r + 30} ${X(cx + 190)} ${cy - r - 30} ${X(cx)} ${cy - r}C${X(cx - 190)} ${cy - r + 30} ${X(cx - 130)} ${cy + r + 80} ${X(cx + 150)} ${cy + 60}C${X(1960)} ${cy} ${X(2060)} ${b} ${X(2400)} ${b}`; });
let probes; const at = (i, p) => { if (!probes) probes = cables.map(d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return { e, L: e.getTotalLength() }; }); const q = probes[i]; return { ...(({ x, y }) => ({ x, y }))(q.e.getPointAtLength(q.L * p)), L: q.L }; };
function cableSlide(sp, k, active, p) {
  const off = (2 - k) * 1080, order = [0, 1, 2, 3].sort((a, b) => (a === active) - (b === active));
  const svg = order.map(i => { const on = i === active, dim = active >= 0 && !on, c = CC[i], q = at(i, clamp(p)), L = q.L;
    return `<g opacity="${dim ? .28 : 1}"><path d="${cables[i]}" stroke="rgba(60,40,0,.2)" stroke-width="46" fill="none" transform="translate(0,16)"/><path d="${cables[i]}" stroke="${c}" stroke-width="44" fill="none"/><path d="${cables[i]}" stroke="rgba(0,0,0,.18)" stroke-width="12" fill="none" transform="translate(0,14)"/><path d="${cables[i]}" stroke="rgba(255,255,255,.55)" stroke-width="9" fill="none" transform="translate(0,-11)"/>
     ${on ? `<path d="${cables[i]}" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" stroke-dasharray="${L * clamp(p)} ${L}"/><circle cx="${q.x}" cy="${q.y}" r="58" fill="#fff" opacity=".45"/><circle cx="${q.x}" cy="${q.y}" r="36" fill="#fff" stroke="${c}" stroke-width="12"/>` : ''}</g>`; }).join('');
  const chip = (i, s, first) => { const lit = active === i && (first || p > .97), dim = active >= 0 && !lit && !(first && active === i); return `<div data-fit style="padding:0 26px;position:absolute;${(first !== LTR ? 'right' : 'left') + (first ? ':50px;width:760px' : ':50px;width:790px')};top:${(first ? ROW(i) : ROW(ENDS[i])) - 78}px;height:156px;border-radius:40px;background:${lit || !first ? CC[i] : '#fff'};box-shadow:0 10px 24px rgba(80,50,0,.2)${first ? `,inset 0 0 0 10px ${CC[i]}` : ''};opacity:${dim ? .35 : 1};transform:scale(${lit && !first ? 1.05 : 1});color:${lit || !first ? '#fff' : INK};font-weight:900;font-size:${first ? 84 : 88}px;line-height:152px;text-align:center;direction:rtl;white-space:nowrap">${esc(s)}</div>`; };
  return `<div style="position:absolute;inset:0;background:#FFF9EC"></div>${paper(.8)}<svg viewBox="${off} 0 1080 1350" style="position:absolute;inset:0"><g${LTR ? ` transform="translate(${2 * off + 1080},0) scale(-1,1)"` : ``}>${svg}</g></svg>${T1(sp.titles[k], 90, k === 1 ? 150 : 142)}${k === 0 ? sp.from.map((s, i) => chip(i, s, true)).join('') : k === 2 ? sp.to.map((s, i) => chip(i, s, false)).join('') : ''}`;
}

/* ---------- 5. closer and closer ---------- */
const FOCUS = { x: 372, y: 1118 };
function quote(sp, p) {
  const z = Math.pow(9.4, p), fx = lerp(540, FOCUS.x, inOut(p * 1.7)), fy = lerp(675, FOCUS.y, inOut(p * 1.7)), row = (y, w, v) => `<div style="position:absolute;right:70px;top:${y}px;width:${w}px;height:20px;border-radius:10px;background:#D5D8E4"></div><div style="position:absolute;left:70px;top:${y - 14}px;font-weight:700;font-size:44px;color:#4A4F68">${v}</div><div style="position:absolute;left:70px;right:70px;top:${y + 52}px;height:3px;background:#ECEEF4"></div>`;
  return `<div style="position:absolute;inset:0;background:#E9A9C4"></div><div style="position:absolute;inset:0;transform-origin:0 0;transform:translate(${540 - fx * z}px,${675 - fy * z}px) scale(${z})">
    <div style="position:absolute;left:-600px;top:-600px;width:2300px;height:2600px;background:repeating-linear-gradient(92deg,#D98F5C 0 180px,#D18650 180px 360px,#DE9866 360px 540px)"></div>
    ${T1(sp.title, 60, 120, '#fff', 'text-shadow:0 6px 20px rgba(80,30,0,.45)', 290)}
    <div style="position:absolute;left:120px;top:370px;width:840px;height:900px;background:#fff;transform:rotate(-2deg);box-shadow:0 30px 60px rgba(70,25,0,.4)">
      <div data-fit data-w="600" style="position:absolute;right:70px;top:54px;font-weight:900;font-size:92px;color:${INK};direction:rtl;white-space:nowrap">${esc(sp.doc)}</div><div style="position:absolute;left:70px;top:70px;width:76px;height:76px;border-radius:22px;background:#6A35F2"></div>
      ${row(236, 420, sp.rows[0])}${row(332, 330, sp.rows[1])}${row(428, 380, sp.rows[2])}
      <div style="position:absolute;right:50px;left:50px;top:510px;height:112px;border-radius:22px;background:#F1ECFF"></div><div style="position:absolute;right:80px;top:532px;font-weight:900;font-size:56px;color:${INK};direction:rtl">${esc(sp.total[0])}</div><div style="position:absolute;left:80px;top:532px;font-weight:900;font-size:56px;color:#6A35F2">${sp.total[1]}</div>
      <svg viewBox="0 0 840 900" style="position:absolute;inset:0" fill="none" stroke="#1E46C8" stroke-linecap="round"><path d="M62 566C70 500 330 494 340 564C346 634 66 640 58 572C54 540 120 510 210 508" stroke-width="7"/><path d="M196 636C200 660 214 676 232 688M232 688l-4-19M232 688l-19-2" stroke-width="5"/></svg>
      <div data-fit="82" style="white-space:nowrap;position:absolute;left:204px;top:700px;width:96px;transform:rotate(2deg);direction:rtl;text-align:center;font-weight:800;font-size:14.6px;line-height:1.14;color:#1E46C8">${lines(sp.secret)}</div>
      <div style="position:absolute;right:70px;bottom:60px;width:270px;height:4px;background:#B9BECF"></div><div style="position:absolute;right:70px;bottom:74px;font-size:34px;font-weight:600;color:#8A90A6;direction:rtl">${esc(sp.signature)}</div>
    </div>
    <div style="position:absolute;left:-90px;top:250px;width:330px;height:330px;border-radius:50%;background:radial-gradient(circle,#4A2412 0 46%,#6B3820 47% 52%,#fff 53% 100%);box-shadow:0 24px 40px rgba(70,25,0,.4)"></div>
    <div style="position:absolute;left:880px;top:760px;width:34px;height:560px;border-radius:17px;background:linear-gradient(90deg,#1E46C8,#5B82F5 45%,#1E46C8);transform:rotate(14deg);box-shadow:14px 18px 20px rgba(70,25,0,.35)"></div>
  </div>`;
}

/* ---------- pages ---------- */
const BG = { travel: '#BFE3FF', chat: '#B9F0D3', envelope: '#FFD9B8', cable: '#FFD84D', quote: '#FFC2DA' };
const swipe = (t, n, per = 1.5, move = .55) => { const T = n * per, u = (t % T) / per, k = Math.floor(u), f = inOut(seg(u - k, 1 - move / per, 1)); return { k, f, pos: k + f }; };
const finger = (x, y, o = 1) => `<div style="position:absolute;left:${x - 38}px;top:${y - 38}px;width:76px;height:76px;border-radius:50%;background:rgba(20,22,43,.28);box-shadow:0 0 0 7px rgba(255,255,255,.95),0 10px 22px rgba(20,22,43,.35);opacity:${o};z-index:30"></div>`;
const dots = (x, y, n, pos) => `<div style="position:absolute;left:${x}px;top:${y}px;transform:translateX(-50%);display:flex;gap:18px;direction:rtl">${Array.from({ length: n }, (_, i) => { const a = clamp(1 - Math.abs(i - pos)); return `<i style="width:${20 + 26 * a}px;height:20px;border-radius:10px;background:${INK};opacity:${.25 + .75 * a}"></i>`; }).join('')}</div>`;
const hand = c => `<div style="position:absolute;left:0;right:0;top:1284px;text-align:center;font-weight:700;font-size:32px;direction:ltr;color:${c}">${esc(SPEC.handle || '')}</div>`;
const head = (n, title, size = 118) => `<div style="position:absolute;right:64px;top:62px;width:126px;height:126px;border-radius:40px;background:${INK};color:#fff;font-weight:900;font-size:92px;line-height:122px;text-align:center;transform:rotate(5deg)">${n}</div><div data-fit style="position:absolute;right:222px;left:50px;top:58px;height:134px;line-height:134px;direction:rtl;text-align:right;white-space:nowrap;font-weight:900;font-size:${size}px;letter-spacing:-.03em;color:${INK}">${esc(title)}</div>`;
// under the board: how the style works, and what it is good for ("fits")
const foot = (sp, y) => `<div style="position:absolute;right:64px;left:64px;top:${y}px;direction:rtl;text-align:right;color:${INK}"><div data-fit="${sp.fits ? 1192 - y : 1272 - y}" style="font-weight:600;font-size:50px;line-height:1.2;text-wrap:balance">${lines(sp.text)}</div>${sp.fits ? `<div style="display:flex;margin-top:14px"><div data-fit data-w="952" style="white-space:nowrap;background:${INK};color:#fff;border-radius:40px;padding:9px 32px 13px;font-size:42px;line-height:1.1;font-weight:500"><b style="font-weight:900;color:#FFD84D">מתאים ל:</b> ${esc(sp.fits)}</div></div>` : ''}</div>`;
// "tag" is a sticker on the board, so nobody takes the example text for the offer itself
const tag = (right, y) => SPEC.tag ? `<div style="position:absolute;right:${right}px;top:${y}px;z-index:25;transform:rotate(-5deg);background:#fff;color:${INK};box-shadow:0 0 0 5px ${INK},0 10px 20px rgba(20,22,43,.3);border-radius:18px;padding:5px 22px 9px;font-weight:900;font-size:38px;line-height:1.1;direction:rtl">${esc(SPEC.tag)}</div>` : '';
// big slide on the right that plays, four stages on the left
const board = (hero, stages, active, pos) => card(548, 262, 480, hero, { z: 3 }) + stages.map((s, i) => card(i % 2 ? 52 : 296, 262 + Math.floor(i / 2) * 322, 222, s, { ring: active === i ? 1 : 0 })).join('') + dots(788, 896, stages.length + (pos === undefined ? 0 : 0), pos) + finger(788 - (pos - (stages.length - 1) / 2) * 38, 946);

const pair = (sp, i, u) => { const a = pop(seg(u, .02, .14)), b = pop(seg(u, .7, .82)), box = (x, st, sc, s) => `<div style="position:absolute;top:732px;height:210px;${x};border-radius:44px;${st};transform:scale(${sc});font-weight:900;font-size:64px;line-height:1.05;direction:rtl;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 20px"><div data-fit="190" style="width:100%;font-size:64px">${esc(s)}</div></div>`;
  return box('right:44px;width:420px', `background:#fff;color:${INK};box-shadow:inset 0 0 0 9px ${CC[i]},0 12px 26px rgba(80,50,0,.18)`, a, sp.from[i]) + `<div style="position:absolute;left:503px;top:807px;width:84px;height:60px;direction:ltr"><svg viewBox="0 0 90 60" style="position:absolute;left:0;top:0;width:84px;height:60px" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M80 30H12M34 8 12 30 34 52"/></svg></div>` + box('left:44px;width:430px', `background:${CC[i]};color:#fff;box-shadow:0 12px 26px rgba(80,50,0,.22)`, b, sp.to[i]); };
const PAGE = {
  travel(sp, t) { const d = travelD(t), w = 306, gx = 21, gy = 26, x0 = 60;
    return head(1, sp.name, 112) + sp.titles.map((_, k) => card(x0 + (2 - k % 3) * (w + gx), 232 + Math.floor(k / 3) * (w * 1.25 + gy), w, travelSlide(sp, k, d), { ring: 0 })).join('') + tag(38, 584) + foot(sp, 1066); },
  chat(sp, t) { const { k, f, pos } = swipe(t, 4, 1.5), st = [0, 1, 2, 4], n = f > .5 ? st[Math.min(3, k + 1)] : st[k], end = k === 3 && f > .5; return head(2, sp.title, 112) + board(pixel(SPEC, PX[end ? 0 : n]), st.map(i => pixel(SPEC, PX[i])), end ? 0 : f > .5 ? Math.min(3, k + 1) : k, k === 3 ? 3 * (1 - f) : pos) + tag(30, 826) + foot(sp, 1020); },
  envelope(sp, t) { const st = [0, .36, .7, 1], { k, f } = swipe(t, 4, 1.55, .85), p = k === 3 ? lerp(1, 0, f) : lerp(st[k], st[k + 1], f); return head(3, sp.name, 112) + board(envelope(sp, p), st.map(x => envelope(sp, x)), f > .5 ? (k + 1) % 4 : k, k === 3 ? 3 * (1 - f) : k + f) + tag(30, 826) + foot(sp, 1020); },
  cable(sp, t) { const per = 2.25, i = Math.floor(t / per) % 4, u = (t % per) / per, p = inOut(seg(u, .08, .72)), w = 332; return head(4, sp.name, 112) + [0, 1, 2].map(k => card(24 + (2 - k) * (w + 18), 262, w, cableSlide(sp, k, i, p))).join('') + pair(sp, i, u) + tag(14, 646) + foot(sp, 1000); },
  quote(sp, t) { const st = [0, .33, .66, 1], { k, f } = swipe(t, 4, 1.5, .8), p = k === 3 ? lerp(1, 0, f) : lerp(st[k], st[k + 1], f); return head(5, sp.name, 112) + board(quote(sp, p), st.map(x => quote(sp, x)), f > .5 ? (k + 1) % 4 : k, k === 3 ? 3 * (1 - f) : k + f) + tag(30, 826) + foot(sp, 1020); },
};
// what each template looks like on a phone, for the cover and the last page
const mini = (n, t) => n === 0 ? travelSlide(SPEC.travel, 0, .5 + Math.sin(t * 2) * .05) : n === 1 ? pixel(SPEC, [9, 16, 30, 0][Math.floor(t * 1.6) % 4]) : n === 2 ? envelope(SPEC.envelope, inOut(seg(t % 2.4, .4, 1.5)) * .7) : n === 3 ? cableSlide(SPEC.cable, 0, -1, 0) : quote(SPEC.quote, inOut(seg(t % 2.4, .4, 1.8)) * .4);
PAGE.cover = (sp, t) => { const { k, f } = swipe(t, 5, 1.7, .5), w = 480, cx = 540, y = 640;
  const strip = [-2, -1, 0, 1, 2].map(o => { const n = (k + o + 10) % 5, off = o - f, a = Math.abs(off); if (a > 2.1) return ''; const s = 1 - Math.min(a, 1.4) * .2, ww = w * s; return card(cx - off * 440 - ww / 2, y + (w - ww) * .62, ww, mini(n, t), { rot: -off * 5, z: 10 - Math.round(a * 3) }); }).join('');
  return `<div style="position:absolute;inset:0;background:${glow('50% 78%')}"></div>
   <div style="position:absolute;right:64px;top:64px;direction:rtl;font-weight:900;letter-spacing:-.03em;line-height:1;color:${on(main())}"><span style="font-size:330px;line-height:.86;color:${acc()};position:absolute;right:0;top:0">${sp.big}</span><div style="position:absolute;right:236px;top:6px;white-space:nowrap;font-size:158px" data-fit data-w="750">${esc(sp.title[0])}</div><div style="position:absolute;right:240px;top:180px;white-space:nowrap;font-size:86px;letter-spacing:-.02em" data-fit data-w="750">${esc(sp.title[1])}</div></div>
   <div style="position:absolute;right:64px;top:396px;direction:rtl;background:${acc()};color:${on(acc())};font-weight:900;font-size:104px;line-height:1;letter-spacing:-.03em;padding:26px 40px 34px;border-radius:34px;transform:rotate(-2deg);white-space:nowrap" data-fit data-w="960">${esc(sp.title[2])}</div>${strip}${finger(cx + 130 - f * 260, 1120, f > 0 && f < 1 ? 1 : .0)}`; };
PAGE.ask = (sp, t) => `<div style="position:absolute;inset:0;background:${glow('50% 40%')}"></div>
   <div data-fit="180" style="position:absolute;right:64px;left:64px;top:70px;direction:rtl;white-space:nowrap;font-weight:900;font-size:98px;line-height:1.04;letter-spacing:-.03em;color:${on(main())}">${lines(sp.title)}</div>
   ${[0, 1, 2, 3, 4].map(n => { const w = 254, x = [732, 413, 94, 572, 254][n], y = [300, 300, 300, 640, 640][n], b = Math.floor(t * 1.25) % 5 === n ? Math.sin((t * 1.25 % 1) * Math.PI) : 0; return card(x, y, w, mini(n, n === 1 ? 2 : 1), { lift: b * 28, rot: [2, -1.5, 1.5, -2, 2][n] }); }).join('')}
   ${call(sp, 1000, 1 + .025 * Math.max(0, Math.sin(t * Math.PI)))}`;
const call = (sp, y, k = 1) => `<div style="position:absolute;right:64px;left:64px;top:${y}px;height:${1262 - y}px;transform:scale(${k});background:${acc()};color:${on(acc())};border-radius:44px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 34px"><div data-fit="150" style="width:100%;text-align:center;direction:rtl;white-space:nowrap;font-weight:900;font-size:104px;line-height:1.08;letter-spacing:-.02em">${lines(sp.call)}</div>${sp.text ? `<div data-fit="110" style="width:100%;margin-top:8px;text-align:center;direction:rtl;font-weight:600;font-size:46px;line-height:1.18;text-wrap:balance">${lines(sp.text)}</div>` : ''}</div>`;
// closing slide of a single carousel: the payoff picture again, and one request
const PAYOFF = { travel: () => travelSlide(SPEC.travel, 5, 5.6), chat: () => pixel(SPEC, 0), envelope: () => envelope(SPEC.envelope, .7), cable: () => cableSlide(SPEC.cable, 2, -1, 0), quote: () => quote(SPEC.quote, .33) };
const closing = sp => `<div style="position:absolute;inset:0;background:${glow('50% 45%')}"></div><div data-fit="290" style="position:absolute;right:64px;left:64px;top:84px;direction:rtl;white-space:nowrap;font-weight:900;font-size:128px;line-height:1.04;letter-spacing:-.03em;color:${on(main())}">${lines(sp.title)}</div>
   ${card(312, 392, 456, PAYOFF[SPEC.only](), { rot: -3 })}${SPEC._logo ? `<img src="${SPEC._logo}" style="position:absolute;left:84px;top:840px;width:170px;height:170px;border-radius:50%;object-fit:cover;z-index:9;box-shadow:0 0 0 8px #fff">` : ''}${call(sp, 1040)}`;

const FULL = {
  travel: { n: 6, seconds: 2.6, at: (sp, i, p) => travelSlide(sp, i, i + lerp(i ? 0 : .3, i === 5 ? .9 : 1, i === 5 ? 1 - Math.pow(1 - p, 2) : p)) },
  chat: { n: 5, at: (sp, i) => pixel(SPEC, PX[i]) },
  envelope: { n: 6, at: (sp, i) => envelope(sp, [0, .22, .4, .7, .86, 1][i]) },
  cable: { n: 3, at: (sp, i) => cableSlide(sp, i, -1, 0) },
  quote: { n: 6, at: (sp, i) => quote(sp, i / 5) },
};
const ORDER = ['cover', 'travel', 'chat', 'envelope', 'cable', 'quote', 'ask'], LEN = { cover: 8.5, travel: 9, chat: 6, envelope: 6.2, cable: 9, quote: 6, ask: 4 };
let src;
// a spec that is missing something says so in words, before anything is drawn
const NEED = { travel: ['name', 'titles', 'first', 'second', 'reply', 'text'], chat: ['title', 'name', 'mine', 'gap', 'theirs', 'text'], envelope: ['name', 'title', 'letter', 'text'], cable: ['name', 'titles', 'from', 'to', 'text'], quote: ['name', 'title', 'doc', 'rows', 'total', 'secret', 'text'], cover: ['big', 'title'], ask: ['title', 'call'], end: ['title', 'call'] };
const COUNT = { travel: { titles: 6 }, envelope: { letter: 2 }, cable: { titles: 3, from: 4, to: 4 }, quote: { rows: 3, total: 2 }, cover: { title: 3 } };
function missing(spec) {
  if (spec.only && !FULL[spec.only]) return [`"only" is "${spec.only}", it can be: ${Object.keys(FULL).join(', ')}`];
  const out = [], parts = spec.only ? [spec.only, ...(spec.end ? ['end'] : [])] : ORDER;
  for (const p of parts) { if (!spec[p]) { out.push(`"${p}" is missing`); continue; }
    for (const f of NEED[p]) if (!spec[p][f] || !spec[p][f].length) out.push(`${p}.${f} is missing`);
    for (const [f, n] of Object.entries(COUNT[p] || {})) if (spec[p][f] && spec[p][f].length !== n) out.push(`${p}.${f} needs exactly ${n} items, it has ${spec[p][f].length}`); }
  for (const c of ['color', 'accent']) if (spec[c] && !/^#[0-9a-f]{6}$/i.test(spec[c])) out.push(`${c} must look like #6A35F2`);
  return out;
}
const num = v => Number(String(v).replace(/[^\d.]/g, ''));
const V = {
  missing,
  warn: spec => { const q = spec.quote; if (!q || (spec.only && spec.only !== 'quote')) return []; const sum = q.rows.reduce((a, v) => a + num(v), 0); return Math.abs(sum - num(q.total[1])) > .01 ? [`quote: the rows add up to ${sum}, but the total says ${q.total[1]}`] : []; },
  slides: spec => spec.only ? [...Array.from({ length: FULL[spec.only].n }, () => ({ full: spec.only, seconds: FULL[spec.only].seconds || 0 })), ...(spec.end ? [{ end: true, seconds: 0 }] : [])] : ORDER.map(page => ({ page, seconds: LEN[page] })),
  needsSource: spec => !spec.only || spec.only === 'chat',
  source: () => { stage.innerHTML = chat(SPEC.chat); fit(stage); return { x: 0, y: 0, width: 1080, height: 1350 }; },
  draw: (spec, s, t, i) => { LTR = !!s.full && spec.direction !== 'next-from-left'; const out = s.end ? closing(spec.end) + hand(on(main())) : s.full ? FULL[s.full].at(spec[s.full], i, s.seconds ? t / s.seconds : 0) : `<div style="position:absolute;inset:0;background:${BG[s.page] || main()}"></div>${PAGE[s.page](spec[s.page], t)}${hand(BG[s.page] ? INK : on(main()))}`; LTR = false; return out; },
  async paint(spec) {
    const cs = [...stage.querySelectorAll('canvas.px')]; if (!cs.length) return;
    if (!src) { src = new Image(); src.src = spec._source; await src.decode(); }
    for (const c of cs) { const n = +c.dataset.n; c.width = n || 1080; c.height = n ? Math.round(n * 1.25) : 1350; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; let w = 1080, h = 1350, from = src;
      if (n) while (w / 2 > c.width) { const q = document.createElement('canvas'); q.width = w / 2; q.height = h / 2; q.getContext('2d').drawImage(from, 0, 0, w / 2, h / 2); from = q; w /= 2; h = q.height; }
      g.drawImage(from, 0, 0, c.width, c.height); }
  },
  reset: () => { src = null; },
};
window.V = V;
})();
