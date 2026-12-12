// Learners for the Oak Lab game series. Plain JS, no dependencies.
// Each is checked in swifttd-game-research/tests/check_oak.mjs.

// ---------- linear supervised learners (Sutton 1992 setting) ----------

// LMS: one fixed step size for every input.
export class LMS {
  constructor(n, { alpha = 0.05 } = {}) {
    this.n = n; this.w = new Float64Array(n); this.alphaVal = alpha;
  }
  predict(x) { let y = 0; for (let i = 0; i < this.n; i++) y += this.w[i] * x[i]; return y; }
  alpha() { return this.alphaVal; }
  learn(x, target) {
    const delta = target - this.predict(x);
    for (let i = 0; i < this.n; i++) this.w[i] += this.alphaVal * delta * x[i];
    return delta;
  }
}

// IDBD (Sutton 1992), Fig. 2 of the paper, one step size per input.
export class IDBD {
  constructor(n, { alpha = 0.05, theta = 0.01, betaMin = -10 } = {}) {
    this.n = n; this.theta = theta; this.betaMin = betaMin;
    this.w = new Float64Array(n);
    this.beta = new Float64Array(n).fill(Math.log(alpha));
    this.h = new Float64Array(n);
  }
  predict(x) { let y = 0; for (let i = 0; i < this.n; i++) y += this.w[i] * x[i]; return y; }
  alpha(i) { return Math.exp(this.beta[i]); }
  learn(x, target) {
    const delta = target - this.predict(x);
    for (let i = 0; i < this.n; i++) {
      this.beta[i] = Math.max(this.betaMin, this.beta[i] + this.theta * delta * x[i] * this.h[i]);
      const a = Math.exp(this.beta[i]);
      this.w[i] += a * delta * x[i];
      const decay = 1 - a * x[i] * x[i];
      this.h[i] = this.h[i] * (decay > 0 ? decay : 0) + a * delta * x[i];
    }
    return delta;
  }
}

// RMSProp on the same linear model (Degris et al. 2024, eq. for RMSProp).
// Its effective per-input step size is eta / (sqrt(g) + eps).
export class RMSProp {
  constructor(n, { eta = 0.01, gammaG = 0.01, eps = 1e-8 } = {}) {
    Object.assign(this, { n, eta, gammaG, eps });
    this.w = new Float64Array(n); this.g = new Float64Array(n);
  }
  predict(x) { let y = 0; for (let i = 0; i < this.n; i++) y += this.w[i] * x[i]; return y; }
  alpha(i) { return this.eta / (Math.sqrt(this.g[i]) + this.eps); }
  learn(x, target) {
    const delta = target - this.predict(x);
    for (let i = 0; i < this.n; i++) {
      const grad = -delta * x[i];
      this.g[i] += this.gammaG * (grad * grad - this.g[i]);
      this.w[i] -= this.alpha(i) * grad;
    }
    return delta;
  }
}

// Optimal fixed step size for tracking a random walk with drift variance s2
// under unit observation noise (Sutton 1981, as quoted by Degris et al. 2024).
export const optimalTrackingAlpha = (s2) => (-s2 + Math.sqrt(s2 * s2 + 4 * s2)) / 2;

// ---------- Swift-Sarsa (Javed & Sutton 2025) ----------
// One SwiftTD learner per action over sparse binary features. All share the
// TD error delta' = r + gamma v[a_t] - v_old[a_{t-1}]; only the chosen
// action's eligibility trace is incremented. With theta = 0, eta = huge and
// decay = 1 it is True Online Sarsa(lambda) with a fixed step size.
export class SwiftSarsa {
  constructor(n, nActions, { alpha = 1e-3, gamma = 0.9, lambda = 0.9, eta = 1.0, decay = 0.9999,
                             theta = 1e-3, epsilon = 1e-5, etaMin = 1e-10, temperature = 0.1 } = {}) {
    Object.assign(this, { n, nActions, gamma, lambda, eta, theta, epsilon, temperature });
    this.logEta = Math.log(eta); this.logEtaMin = Math.log(etaMin); this.logDecay = Math.log(decay);
    const f = () => new Float64Array(n);
    this.A = Array.from({ length: nActions }, () => ({
      w: f(), z: f(), zDelta: f(), deltaW: f(), h: f(), hOld: f(), hTemp: f(), zBar: f(), p: f(),
      lastAlpha: f(), beta: new Float64Array(n).fill(Math.log(alpha)),
      elig: new Int32Array(n * 4 + 16), nElig: 0,
    }));
    this.vDelta = 0; this.vOld = 0; this.boundFired = false; this.lastValues = new Float64Array(nActions);
  }

  values(active) {
    const v = this.lastValues;
    for (let j = 0; j < this.nActions; j++) { let s = 0; const w = this.A[j].w; for (const i of active) s += w[i]; v[j] = s; }
    return v;
  }

  softmax(v, rand = Math.random) {
    let m = -Infinity; for (const x of v) m = Math.max(m, x);
    const p = Array.from(v, (x) => Math.exp((x - m) / this.temperature));
    let s = 0; for (const x of p) s += x;
    let u = rand() * s;
    for (let j = 0; j < p.length; j++) { u -= p[j]; if (u <= 0) return j; }
    return p.length - 1;
  }

  // Observe reward r (for the previous action) and the new state's active
  // features; choose and return the next action. `choose` overrides the policy.
  step(active, r, choose) {
    const v = this.values(active);
    const a = choose ? choose(v) : this.softmax(v);
    const delta = r + this.gamma * v[a] - this.vOld;
    const vDelta = this.vDelta;
    const gl = this.gamma * this.lambda;

    for (const L of this.A) {
      const { w, z, zDelta, deltaW, h, hOld, hTemp, zBar, p, beta, lastAlpha, elig } = L;
      let pos = 0;
      while (pos < L.nElig) {
        const i = elig[pos];
        deltaW[i] = delta * z[i] - zDelta[i] * vDelta;
        w[i] += deltaW[i];
        beta[i] += this.theta / Math.exp(beta[i]) * (delta - vDelta) * p[i];
        if (beta[i] > this.logEta || !Number.isFinite(beta[i])) beta[i] = this.logEta;
        if (beta[i] < this.logEtaMin) beta[i] = this.logEtaMin;
        hOld[i] = h[i];
        h[i] = hTemp[i] + delta * zBar[i] - zDelta[i] * vDelta;
        hTemp[i] = h[i];
        zDelta[i] = 0;
        z[i] *= gl; p[i] *= gl; zBar[i] *= gl;
        if (z[i] <= lastAlpha[i] * this.epsilon) {
          z[i] = 0; p[i] = 0; zBar[i] = 0; deltaW[i] = 0;
          elig[pos] = elig[--L.nElig];
        } else pos++;
      }
    }

    // increment only the chosen action's traces
    const L = this.A[a];
    const { z, zDelta, deltaW, h, hOld, hTemp, zBar, p, beta, lastAlpha, elig } = L;
    let newVDelta = 0, rate = 0, t = 0;
    for (const i of active) rate += Math.exp(beta[i]);
    const E = rate > this.eta ? rate : this.eta;
    const scale = this.eta / E;
    this.boundFired = scale < 1;
    for (const i of active) t += z[i];
    for (const i of active) {
      if (z[i] === 0) elig[L.nElig++] = i;
      newVDelta += deltaW[i];
      zDelta[i] = scale * Math.exp(beta[i]);
      lastAlpha[i] = zDelta[i];
      if (scale < 1) { hTemp[i] = 0; h[i] = 0; hOld[i] = 0; zBar[i] = 0; beta[i] += this.logDecay; }
      z[i] += zDelta[i] * (1 - t);
      p[i] += hOld[i];
      zBar[i] += zDelta[i] * (1 - t - zBar[i]);
      hTemp[i] = h[i] - hOld[i] * (z[i] - zDelta[i]) - h[i] * zDelta[i];
    }
    this.vDelta = newVDelta;
    this.vOld = v[a];
    return a;
  }

  alpha(action, i) { return Math.exp(this.A[action].beta[i]); }
}

// ---------- one-hidden-layer ReLU network: SGD vs NetworkIDBD ----------
// NetworkIDBD's equations were not published by Oak Lab. This follows the
// third-party reconstruction by Jakub Janiak (impermanentfoundation.substack.com,
// Aug 2026): per-weight IDBD with phi = d yhat / d w, a scale-free
// meta-gradient (6.1), tiny initial step size (6.2), decay of beta whenever a
// weight is used (6.3), and an overshoot bound s = min(1, eta / E).
function mulberry32(seed) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

class ReluNet {
  constructor(nIn, nHid, seed = 1) {
    this.nIn = nIn; this.nHid = nHid;
    const rand = mulberry32(seed);
    this.W1 = new Float64Array(nIn * nHid).map(() => (rand() * 2 - 1) * 1e-4);
    this.W2 = new Float64Array(nHid);
    this.z = new Float64Array(nHid); this.a = new Float64Array(nHid);
  }
  // x is sparse: list of active pixel indices with value 1
  forward(active) {
    const { W1, z, a, nHid } = this;
    z.fill(0);
    for (const i of active) { const o = i * nHid; for (let j = 0; j < nHid; j++) z[j] += W1[o + j]; }
    let y = 0;
    for (let j = 0; j < nHid; j++) { a[j] = z[j] > 0 ? z[j] : 0; y += this.W2[j] * a[j]; }
    return y;
  }
  // credit map: for each input pixel, the largest |weight| to any hidden unit
  credit() {
    const out = new Float64Array(this.nIn);
    for (let i = 0; i < this.nIn; i++) {
      let m = 0; const o = i * this.nHid;
      for (let j = 0; j < this.nHid; j++) { const v = Math.abs(this.W1[o + j]); if (v > m) m = v; }
      out[i] = m;
    }
    return out;
  }
}

export class NetSGD extends ReluNet {
  constructor(nIn, nHid, { alpha = 1e-3, seed = 1 } = {}) { super(nIn, nHid, seed); this.alphaVal = alpha; }
  learn(active, target) {
    const y = this.forward(active), delta = target - y, { W1, W2, z, a, nHid } = this, al = this.alphaVal;
    for (const i of active) { const o = i * nHid; for (let j = 0; j < nHid; j++) if (z[j] > 0) W1[o + j] += al * delta * W2[j]; }
    for (let j = 0; j < nHid; j++) W2[j] += al * delta * a[j];
    return { y, delta };
  }
}

export class NetworkIDBD extends ReluNet {
  constructor(nIn, nHid, { theta = 0.1, alpha0 = 1e-6, eps = 0.9995, eta = 0.1, tau = 1e4,
                           aMin = 1e-8, aMax = 1e4, seed = 1 } = {}) {
    super(nIn, nHid, seed);
    Object.assign(this, { theta, eta, tau });
    this.logEps = Math.log(eps); this.bMin = Math.log(aMin); this.bMax = Math.log(aMax);
    const n1 = nIn * nHid;
    this.b1 = new Float64Array(n1).fill(Math.log(alpha0)); this.h1 = new Float64Array(n1); this.v1 = new Float64Array(n1);
    this.b2 = new Float64Array(nHid).fill(Math.log(alpha0)); this.h2 = new Float64Array(nHid); this.v2 = new Float64Array(nHid);
    this.phi1 = new Float64Array(n1); // scratch, only active rows used
  }
  meta(b, v, h, k, phi, delta) {
    if (phi === 0) return;
    const g = delta * phi * h[k], ag = Math.abs(g), alpha = Math.exp(b[k]);
    v[k] = Math.max(ag, v[k] + (alpha * phi * phi / this.tau) * (ag - v[k]));
    let nb = b[k] + this.theta * g / Math.max(v[k], 1e-30) + this.logEps;
    b[k] = nb < this.bMin ? this.bMin : nb > this.bMax ? this.bMax : nb;
  }
  alpha1(i, j) { return Math.exp(this.b1[i * this.nHid + j]); }
  learn(active, target) {
    const y = this.forward(active), delta = target - y;
    const { W1, W2, z, a, nHid, b1, h1, v1, b2, h2, v2 } = this;
    // meta step on beta, before the weight step (as in the reconstruction)
    for (let j = 0; j < nHid; j++) this.meta(b2, v2, h2, j, a[j], delta);
    for (const i of active) { const o = i * nHid; for (let j = 0; j < nHid; j++) this.meta(b1, v1, h1, o + j, z[j] > 0 ? W2[j] : 0, delta); }
    // effective step size and overshoot bound
    let E = 0;
    for (let j = 0; j < nHid; j++) if (a[j] !== 0) E += Math.exp(b2[j]) * a[j] * a[j];
    for (const i of active) { const o = i * nHid; for (let j = 0; j < nHid; j++) if (z[j] > 0) E += Math.exp(b1[o + j]) * W2[j] * W2[j]; }
    const s = E > 0 ? Math.min(1, this.eta / E) : 1;
    // phi1 uses W2 from before this step's W2 update
    const W2old = this._w2old || (this._w2old = new Float64Array(nHid)); W2old.set(W2);
    for (let j = 0; j < nHid; j++) {
      const phi = a[j]; if (phi === 0) continue;
      const al = s * Math.exp(b2[j]);
      W2[j] += al * delta * phi;
      const d = 1 - al * phi * phi; h2[j] = h2[j] * (d > 0 ? d : 0) + al * delta * phi;
    }
    for (const i of active) {
      const o = i * nHid;
      for (let j = 0; j < nHid; j++) {
        if (!(z[j] > 0)) continue;
        const phi = W2old[j], k = o + j, al = s * Math.exp(b1[k]);
        W1[k] += al * delta * phi;
        const d = 1 - al * phi * phi; h1[k] = h1[k] * (d > 0 ? d : 0) + al * delta * phi;
      }
    }
    this.lastScale = s;
    return { y, delta };
  }
}
