// Linear TD learners over sparse binary features.
//
// SwiftTD is a line-by-line port of SwiftTDBinaryFeatures::Step from the
// authors' reference implementation (github.com/kjaved0/swifttd). It is checked
// against the Python port (which is itself checked against the C++) by
// swifttd-game-research/tests/check_js.mjs.
//
// Both learners use the same convention: step(active, reward) receives the
// reward r_t and the active feature indices of the new state, and returns the
// prediction v_t made with the weights from before r_t is used.

export class SwiftTD {
  constructor(n, { alpha = 1e-3, gamma = 0.9, lambda = 0.9, eta = 0.1, decay = 0.999,
                   theta = 1e-2, epsilon = 1e-5, etaMin = 1e-10 } = {}) {
    Object.assign(this, { n, gamma, lambda, eta, theta, epsilon });
    this.logEta = Math.log(eta);
    this.logEtaMin = Math.log(etaMin);
    this.logDecay = Math.log(decay);
    const f = () => new Float64Array(n);
    this.w = f(); this.z = f(); this.zDelta = f(); this.deltaW = f();
    this.h = f(); this.hOld = f(); this.hTemp = f(); this.zBar = f(); this.p = f();
    this.lastAlpha = f();
    this.beta = new Float64Array(n).fill(Math.log(alpha));
    this.elig = new Int32Array(n * 4 + 16);
    this.nElig = 0;
    this.vDelta = 0;
    this.vOld = 0;
    this.boundFired = false;
  }

  predict(active) {
    let v = 0;
    for (const i of active) v += this.w[i];
    return v;
  }

  alpha(i) { return Math.exp(this.beta[i]); }

  step(active, r) {
    const { w, z, zDelta, deltaW, h, hOld, hTemp, zBar, p, beta, lastAlpha, elig } = this;
    const gl = this.gamma * this.lambda;
    const v = this.predict(active);
    const delta = r + this.gamma * v - this.vOld;
    const vDelta = this.vDelta;

    let pos = 0;
    while (pos < this.nElig) {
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
        elig[pos] = elig[--this.nElig];
      } else {
        pos++;
      }
    }

    let newVDelta = 0;
    let rate = 0;
    for (const i of active) rate += Math.exp(beta[i]);
    const E = rate > this.eta ? rate : this.eta;
    const scale = this.eta / E;
    this.boundFired = scale < 1;
    let t = 0;
    for (const i of active) t += z[i];

    for (const i of active) {
      if (z[i] === 0) elig[this.nElig++] = i;
      newVDelta += deltaW[i];
      zDelta[i] = scale * Math.exp(beta[i]);
      lastAlpha[i] = zDelta[i];
      if (scale < 1) {
        hTemp[i] = 0; h[i] = 0; hOld[i] = 0; zBar[i] = 0;
        beta[i] += this.logDecay;
      }
      z[i] += zDelta[i] * (1 - t);
      p[i] += hOld[i];
      zBar[i] += zDelta[i] * (1 - t - zBar[i]);
      hTemp[i] = h[i] - hOld[i] * (z[i] - zDelta[i]) - h[i] * zDelta[i];
    }
    this.vDelta = newVDelta;
    this.vOld = v;
    return v;
  }
}

// TD(lambda) with accumulating traces and one fixed step size.
export class TDLambda {
  constructor(n, { alpha = 1e-3, gamma = 0.9, lambda = 0.9 } = {}) {
    Object.assign(this, { n, alpha, gamma, lambda });
    this.w = new Float64Array(n);
    this.z = new Float64Array(n);
    this.prev = null;
  }

  predict(active) {
    let v = 0;
    for (const i of active) v += this.w[i];
    return v;
  }

  step(active, r) {
    const { w, z, n } = this;
    const v = this.predict(active);
    if (this.prev) {
      const delta = r + this.gamma * v - this.predict(this.prev);
      if (Number.isFinite(delta)) {
        const ad = this.alpha * delta;
        for (let i = 0; i < n; i++) w[i] += ad * z[i];
      } else {
        w.fill(NaN);
      }
    }
    const gl = this.gamma * this.lambda;
    for (let i = 0; i < n; i++) z[i] *= gl;
    for (const i of active) z[i] += 1;
    this.prev = active;
    return v;
  }
}
