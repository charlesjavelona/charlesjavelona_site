// Small drawing and control helpers shared by the Oak Lab games.

export const $ = (id) => document.getElementById(id);

// Make a canvas crisp on high-DPI screens; keeps the CSS size from its attributes.
export function hidpi(canvas) {
  const dpr = window.devicePixelRatio || 1, w = canvas.width, h = canvas.height;
  canvas.style.aspectRatio = `${w} / ${h}`;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  return { ctx, w, h };
}

// Rolling line chart. series: [{ data: number[], color, width?, dash? }]
export function lineChart({ ctx, w, h }, series, { lo, hi, log = false, pad = 6, refLines = [] } = {}) {
  ctx.clearRect(0, 0, w, h);
  const tf = (v) => (log ? Math.log10(Math.max(v, 1e-12)) : v);
  let L = lo, H = hi;
  if (L === undefined || H === undefined) {
    let mn = Infinity, mx = -Infinity;
    for (const s of series) for (const v of s.data) if (Number.isFinite(v)) { mn = Math.min(mn, tf(v)); mx = Math.max(mx, tf(v)); }
    if (!Number.isFinite(mn)) { mn = 0; mx = 1; }
    if (mx - mn < 1e-9) { mx += 0.5; mn -= 0.5; }
    L = L === undefined ? mn : tf(L); H = H === undefined ? mx : tf(H);
  } else { L = tf(L); H = tf(H); }
  const n = Math.max(...series.map((s) => s.data.length), 2);
  const X = (i) => pad + (i / (n - 1)) * (w - 2 * pad);
  const Y = (v) => h - pad - ((Math.min(H, Math.max(L, tf(v))) - L) / (H - L)) * (h - 2 * pad);
  for (const r of refLines) {
    ctx.strokeStyle = r.color || '#e5e7eb'; ctx.lineWidth = 1; ctx.setLineDash(r.dash || []);
    ctx.beginPath(); ctx.moveTo(0, Y(r.y)); ctx.lineTo(w, Y(r.y)); ctx.stroke(); ctx.setLineDash([]);
    if (r.label) { ctx.fillStyle = r.color || '#9ca3af'; ctx.font = '10px system-ui'; ctx.fillText(r.label, 4, Y(r.y) - 3); }
  }
  for (const s of series) {
    ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 1.5; ctx.setLineDash(s.dash || []);
    ctx.beginPath(); let on = false;
    s.data.forEach((v, i) => { if (!Number.isFinite(v)) { on = false; return; } on ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)); on = true; });
    ctx.stroke(); ctx.setLineDash([]);
  }
  return { X, Y };
}

export function pushCapped(arr, v, cap) { arr.push(v); if (arr.length > cap) arr.shift(); }

// Exponential moving average helper.
export function ema(k) { return { k, v: NaN, add(x) { this.v = Number.isFinite(this.v) ? this.v + this.k * (x - this.v) : x; return this.v; } }; }

// Speed buttons that set how many learning steps run per animation frame.
export function speedButtons(container, speeds, onPick, initial = speeds[0]) {
  for (const s of speeds) {
    const b = document.createElement('button');
    b.textContent = `${s}×`; b.dataset.s = s;
    b.onclick = () => { container.querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.s === s)); onPick(s); };
    if (s === initial) b.classList.add('on');
    container.appendChild(b);
  }
}

// Runs `tick` `rate * speed` times per second and `draw` every frame.
export function loop({ rate, tick, draw, getSpeed, isPlaying }) {
  let acc = 0, last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (isPlaying()) { acc += dt * rate * getSpeed(); let n = Math.min(Math.floor(acc), 5000); acc -= n; while (n-- > 0) tick(); }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export const fmtAlpha = (a) => (!Number.isFinite(a) ? '–' : a >= 0.01 ? a.toFixed(a >= 1 ? 1 : 3) : a.toExponential(0));
