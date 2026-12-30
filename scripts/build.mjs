#!/usr/bin/env node
// Builds carousels from a spec file. Needs only Node 22+ and Chrome (or Edge). FFmpeg is needed only for videos.
//   node build.mjs <spec.json | folder of specs> [--only <template>|all] [--out <folder>] [--quick] [--both]
//   --only: one template as its own carousel (travel, chat, envelope, cable, quote), or all five, each on its own.
//   --quick: stills only, for checking.  --both: travel and cable are also built for viewers whose next slide comes from the left.
// Each spec gives: <out>/<name>/01.png (or 01.mp4) ..., sheet.png with all the slides, caption.txt.
// All of them together: <out>/preview.html, to swipe through like on a phone.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const outArg = opt('--out'), onlyArg = opt('--only'), quick = args.includes('--quick'), both = args.includes('--both'), input = args.find(a => !a.startsWith('--'));
const stop = m => { console.error('STOP: ' + m); process.exit(1); };
if (!input || !fs.existsSync(input)) stop('give a spec .json file or a folder of them');
if (typeof WebSocket === 'undefined') stop('Node 22 or newer is needed (this is ' + process.version + ')');
const here = path.dirname(fileURLToPath(import.meta.url)), FPS = 30;
const files = fs.statSync(input).isDirectory() ? fs.readdirSync(input).filter(f => f.endsWith('.json')).sort().map(f => path.join(input, f)) : [input];
const out = path.resolve(outArg || path.join(path.dirname(files[0]), 'out'));

const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'), 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
if (!chrome) stop('Chrome was not found. Install it, or set CHROME_PATH');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'carousel-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-gpu', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--allow-file-access-from-files', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, no) => { let b = ''; proc.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(new Error('Chrome did not start')), 20000).unref(); });
const ws = new WebSocket(wsUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); const w = wait.get(m.id); if (w) { wait.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { const me = ++id, clock = setTimeout(() => { wait.delete(me); no(new Error('Chrome did not answer: ' + method)); }, 45000);
  wait.set(me, { ok: v => { clearTimeout(clock); ok(v); }, no: e => { clearTimeout(clock); no(e); } }); ws.send(JSON.stringify({ id: me, method, params, sessionId })); });

async function tab() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true }   /* a window each: background tabs do not paint */);
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1350, deviceScaleFactor: 1, mobile: false });
  await s('Emulation.setFocusEmulationEnabled', { enabled: true }); await s('Page.enable'); await s('Page.navigate', { url: pathToFileURL(path.join(here, '../engine/page.html')).href });
  const run = async code => { const r = await s('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  for (let i = 0; i < 100 && !(await run('document.readyState==="complete" && typeof window.draw==="function" && !!window.V').catch(() => false)); i++) await new Promise(r => setTimeout(r, 50));
  return { run, shot: async (clip, type = 'png') => (await s('Page.captureScreenshot', { format: type, ...(type === 'jpeg' ? { quality: 93 } : {}), clip: { x: 0, y: 0, width: 1080, height: 1350, scale: 1, ...clip } })).data, close: () => send('Target.closeTarget', { targetId }) };
}

const all = []; let bad = 0;
const pool = await Promise.all([tab(), tab(), tab()]);
try {
  const jobs = files.flatMap(file => { const raw = JSON.parse(fs.readFileSync(file, 'utf8')), base = path.basename(file, '.json');
    const kinds = onlyArg === 'all' ? ['travel', 'chat', 'envelope', 'cable', 'quote'] : [onlyArg || raw.only];
    return kinds.flatMap(only => { const spec = { ...raw, only }, name = onlyArg ? `${base} - ${only}` : base, label = onlyArg ? (raw[only]?.name && only !== 'chat' ? raw[only].name : raw[only]?.title || only) : raw.label;
      const flip = both && ['cable', 'travel'].includes(only) ? [{ file, name: name + ' - הבאה משמאל', extra: true, spec: { ...spec, direction: 'next-from-left' } }] : [];
      return [{ file, name, spec: { ...spec, label } }, ...flip]; }); });
  for (const { file, name, spec, extra } of jobs) {
    const dir = path.join(out, name), started = Date.now();
    fs.mkdirSync(dir, { recursive: true });
    for (const f of fs.readdirSync(dir)) if (/^(\d\d\.(png|mp4)|sheet\.png|cover\.png)$/.test(f)) fs.unlinkSync(path.join(dir, f));   // only our own old files
    if (spec.logo) { const p = path.resolve(path.dirname(file), spec.logo); if (!fs.existsSync(p)) stop('logo not found: ' + p); spec._logo = `data:image/${path.extname(p).slice(1).replace('jpg', 'jpeg')};base64,` + fs.readFileSync(p).toString('base64'); }
    const load = t => t.run(`window.load(${JSON.stringify(spec)})`);
    const first = await load(pool[0]);
    if (first.missing) { bad++; console.log(`FIX  ${name}`); first.missing.forEach(p => console.log('     - ' + p)); continue; }
    const slides = first.slides;
    if (first.source) spec._source = 'data:image/png;base64,' + await pool[0].shot(await pool[0].run('V.source()'));
    const problems = await pool[0].run('takeProblems()');
    await Promise.all(pool.map(load));
    if (slides.length > 20) problems.push(`${slides.length} slides, Instagram allows 20`);
    const thumbs = [];
    let next = 0;
    await Promise.all(pool.map(async t => {
      while (next < slides.length) {
        const i = next++, s = slides[i], n = String(i + 1).padStart(2, '0');
        if (!s.seconds || quick) {
          await t.run(`draw(${i},${s.seconds ? s.seconds * .45 : 0})`); const d = Buffer.from(await t.shot(), 'base64');
          fs.writeFileSync(path.join(dir, n + '.png'), d); thumbs[i] = { img: d }; continue;
        }
        const target = path.join(dir, n + '.mp4'), frames = Math.round(s.seconds * FPS);
        const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', target], { stdio: ['pipe', 'inherit', 'inherit'] });
        const done = new Promise((ok, no) => { ff.on('error', () => no(new Error('FFmpeg was not found, needed for videos (use --quick for stills)'))); ff.on('close', c => c ? no(new Error('FFmpeg failed')) : ok()); });
        done.catch(() => {}); ff.stdin.on('error', () => {});
        for (let k = 0; k < frames; k++) {
          await t.run(`draw(${i},${k / FPS})`); const d = Buffer.from(await t.shot({}, 'jpeg'), 'base64');
          if (k === Math.round(frames * .45)) thumbs[i] = { img: d, video: target };
          if (k === 0 && i === 0) fs.writeFileSync(path.join(dir, 'cover.png'), Buffer.from(await t.shot(), 'base64'));
          if (!ff.stdin.write(d)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done]);
        }
        ff.stdin.end(); await done;
      }
    }));
    for (const t of pool) problems.push(...await t.run('takeProblems()'));
    // contact sheet, in swipe order
    const uri = b => 'data:image/' + (b[0] === 0x89 ? 'png' : 'jpeg') + ';base64,' + b.toString('base64'), back = !spec.only || spec.direction === 'next-from-left';
    const cols = Math.min(slides.length, 5), rows = Math.ceil(slides.length / cols), sw = 1080 / cols, sh = sw * 1.25;
    await pool[0].run(`(async()=>{stage.innerHTML='<div style="position:absolute;inset:0;background:#777;display:flex;flex-wrap:wrap;align-content:flex-start;direction:${back ? 'rtl' : 'ltr'}">'+${JSON.stringify(thumbs.map(t => uri(t.img)))}.map(u=>'<img src="'+u+'" style="width:${sw}px;height:${sh}px;padding:3px">').join('')+'</div>';await Promise.all([...document.images].map(i=>i.decode()))})()`);
    fs.writeFileSync(path.join(dir, 'sheet.png'), Buffer.from(await pool[0].shot({ height: Math.min(1350, rows * sh), scale: 1.6 }), 'base64'));
    if (spec.caption) fs.writeFileSync(path.join(dir, 'caption.txt'), spec.caption + '\n');
    const uniq = [...new Set(problems)]; bad += uniq.length;
    console.log(`${uniq.length ? 'FIX ' : 'OK  '} ${name}: ${slides.length} slides, ${((Date.now() - started) / 1000).toFixed(1)}s`); uniq.forEach(p => console.log('     - ' + p));
    if (!extra) all.push({ name, label: spec.label || name, back, slides: slides.map((s, i) => thumbs[i].video ? { v: 'data:video/mp4;base64,' + fs.readFileSync(thumbs[i].video).toString('base64') } : { i: null, k: i }), dir });
  }
  // preview: small JPEGs and the videos inside one file, so it can be sent to a phone
  for (const c of all) for (const s of c.slides) if (s.i === null) {
    const b = fs.readFileSync(path.join(c.dir, String(s.k + 1).padStart(2, '0') + '.png'));
    await pool[0].run(`(async()=>{stage.innerHTML='<img src="data:image/png;base64,${b.toString('base64')}" style="width:1080px;height:1350px">';await document.images[0].decode()})()`);
    s.i = 'data:image/jpeg;base64,' + await pool[0].shot({ scale: .667 }, 'jpeg');
  }
  const data = all.map(({ label, back, slides }) => ({ label, back, slides: slides.map(({ v, i }) => v ? { v } : { i }) }));
  if (!all.length) throw new Error('nothing was built, fix the lines above');
  const page = path.join(jobs.length > 1 ? out : all[0].dir, 'preview.html');   // one carousel does not overwrite the preview of all
  fs.writeFileSync(page, fs.readFileSync(path.join(here, 'preview-template.html'), 'utf8').replace('/*DATA*/[]', () => JSON.stringify(data)));
  console.log('preview: ' + page);
} catch (e) { console.error('STOP: ' + e.message); process.exitCode = 1; }
finally {
  await Promise.race([send('Browser.close').catch(() => {}), new Promise(r => { ws.onclose = r; setTimeout(r, 2000); })]); ws.close();   // Chrome often closes without answering
  await new Promise(r => { if (proc.exitCode !== null) r(); else { proc.once('exit', r); setTimeout(r, 4000); } });
  for (let i = 0; i < 12 && fs.existsSync(profile); i++) { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { await new Promise(r => setTimeout(r, 400)); } }   // Chrome lets go of its files a moment later
}
process.exit(bad ? 2 : process.exitCode || 0);   // no waiting for leftover timers
