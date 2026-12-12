// Data streams for the Oak Lab game series, shared by the games and the tests.

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  const u = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  u.normal = () => { let a = 0; while (a === 0) a = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u()); };
  u.int = (lo, hi) => lo + Math.floor(u() * (hi - lo + 1)); // inclusive
  return u;
}

// Sutton (1992) task: n Gaussian inputs, target = sum of s_k * x_k over the
// first `relevant` inputs, with s_k = +/-1. Every `flipEvery` examples one
// relevant sign flips. Call flip() to flip one by hand.
export class SignFlipStream {
  constructor({ n = 20, relevant = 5, flipEvery = 20, seed = 1 } = {}) {
    Object.assign(this, { n, relevant, flipEvery });
    this.r = rng(seed);
    this.s = Array.from({ length: relevant }, () => (this.r() < 0.5 ? -1 : 1));
    this.t = 0; this.x = new Float64Array(n);
  }
  flip(k = this.r.int(0, this.relevant - 1)) { this.s[k] *= -1; return k; }
  next() {
    if (this.flipEvery && this.t > 0 && this.t % this.flipEvery === 0) this.flip();
    this.t++;
    for (let i = 0; i < this.n; i++) this.x[i] = this.r.normal();
    let y = 0; for (let k = 0; k < this.relevant; k++) y += this.s[k] * this.x[k];
    return { x: this.x, y };
  }
}

// Degris et al. (2024) noisy tracking: y = z + N(0,1), z_{t+1} = z_t + N(0, sigma^2).
export class DriftStream {
  constructor({ sigma = 1, seed = 1 } = {}) { this.sigma = sigma; this.r = rng(seed); this.z = 0; this.x = new Float64Array([1]); }
  next() { this.z += this.sigma * this.r.normal(); return { x: this.x, y: this.z + this.r.normal(), z: this.z }; }
}

// Operant conditioning box (after Javed & Sutton 2025). Features 0..m-1 are
// cue lamps; one turns on every ITI steps. Pressing the matching lever
// (action 1 + cue index) on a cue step delivers +1 after ISI steps. The
// remaining features are distractors, each on with probability mu, which
// random-walks in [0.01, 0.1]. Action 0 = do nothing; actions 1..m = levers.
export class OperantBox {
  constructor({ distractors = 500, m = 2, iti = [12, 18], isi = [4, 6], seed = 1 } = {}) {
    Object.assign(this, { m, iti, isi, distractors });
    this.n = m + distractors; this.nActions = m + 1;
    this.r = rng(seed); this.mu = 0.05; this.cue = -1;
    this.untilCue = this.r.int(...iti); this.pending = [];
    this.t = 0; this.rewards = 0; this.cues = 0;
  }
  // returns {active, reward} for the state reached after `action` (taken in the previous state)
  step(action) {
    // was the previous state a cue, and did the action match it? (The delay is
    // drawn every step so the random stream does not depend on the actions:
    // two agents with the same seed see identical cues and distractors.)
    const delay = this.r.int(...this.isi);
    if (this.cue >= 0 && action === this.cue + 1) this.pending.push(this.t + delay);
    let reward = 0;
    this.pending = this.pending.filter((when) => (when <= this.t ? ((reward += 1), false) : true));
    this.rewards += reward; this.t++;
    // next observation
    this.untilCue--;
    this.cue = -1;
    if (this.untilCue <= 0) { this.cue = this.r.int(0, this.m - 1); this.untilCue = this.r.int(...this.iti); this.cues++; }
    this.mu = Math.min(0.1, Math.max(0.01, this.mu + 1e-4 * this.r.normal()));
    const active = [];
    if (this.cue >= 0) active.push(this.cue);
    for (let i = 0; i < this.distractors; i++) if (this.r() < this.mu) active.push(this.m + i);
    return { active, reward };
  }
}

// NoisyDigits (after Oak Lab's NoisyMNIST, July 2026). A size x size image;
// with probability pDigit a seven-segment digit is drawn in the centre box and
// the target is +1 for odd digits and -1 for even. Every other pixel is noise,
// on with probability pNoise. Target noise N(0, targetVar) is added.
const SEGS = { // a b c d e f g
  0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcfgd',
};
function digitPixels(d, box, dx, dy) {
  // returns [x,y] cells of a seven-segment digit inside a box x box area, stroke 2
  const W = box - 4, H = box - 2, x0 = 2 + dx, y0 = 1 + dy, mid = y0 + Math.floor((H - 2) / 2);
  const cells = new Set();
  const hLine = (y) => { for (let x = x0; x < x0 + W; x++) for (let k = 0; k < 2; k++) cells.add(`${x},${y + k}`); };
  const vLine = (x, ya, yb) => { for (let y = ya; y <= yb; y++) for (let k = 0; k < 2; k++) cells.add(`${x + k},${y}`); };
  const s = SEGS[d];
  if (s.includes('a')) hLine(y0);
  if (s.includes('g')) hLine(mid);
  if (s.includes('d')) hLine(y0 + H - 2);
  if (s.includes('f')) vLine(x0, y0, mid + 1);
  if (s.includes('b')) vLine(x0 + W - 2, y0, mid + 1);
  if (s.includes('e')) vLine(x0, mid, y0 + H - 1);
  if (s.includes('c')) vLine(x0 + W - 2, mid, y0 + H - 1);
  return [...cells].map((c) => c.split(',').map(Number));
}

export class NoisyDigits {
  constructor({ size = 32, box = 12, pDigit = 0.1, pNoise = 0.01, targetVar = 5, seed = 1 } = {}) {
    Object.assign(this, { size, box, pDigit, pNoise, targetSd: Math.sqrt(targetVar) });
    this.r = rng(seed);
    this.lo = Math.floor((size - box) / 2);
    this.inCentre = new Uint8Array(size * size);
    for (let y = this.lo; y < this.lo + box; y++) for (let x = this.lo; x < this.lo + box; x++) this.inCentre[y * size + x] = 1;
  }
  next() {
    const { size, box, lo } = this, active = new Set();
    let clean = 0, digit = -1;
    if (this.r() < this.pDigit) {
      digit = this.r.int(0, 9);
      clean = digit % 2 ? 1 : -1;
      const dx = this.r.int(-1, 1), dy = this.r.int(0, 1);
      for (const [x, y] of digitPixels(digit, box, dx, dy)) {
        const X = lo + x, Y = lo + y;
        if (X >= lo && X < lo + box && Y >= lo && Y < lo + box) active.add(Y * size + X);
      }
    }
    for (let i = 0; i < size * size; i++) if (!this.inCentre[i] && this.r() < this.pNoise) active.add(i);
    return { active: [...active], target: clean + this.targetSd * this.r.normal(), clean, digit };
  }
}
