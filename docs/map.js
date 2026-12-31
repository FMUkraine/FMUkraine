"use strict";
/* The night map, drawn on a canvas: the border draws itself, clubs light up from Kyiv outwards, a chosen club shows the trips of its league, near by the dots turn into crests.
   Used three ways: the big map (live), the head of the first page (ambient), small still pictures of the editions (mini). app.js gives it D, ID..COL, lv, name. */
const K = Math.cos(48.8 * Math.PI / 180), X = lon => (lon - 22) * K * 76, Y = lat => (52.6 - lat) * 76, FULL = [-14, -8, X(40.3) + 28, Y(44.2) + 20];
const PT = D.cl.map(c => [X(c[LON]), Y(c[LAT])]), KYIV = [X(30.52), Y(50.45)], HUE = [[255, 213, 0], [104, 176, 255], [214, 228, 255]], group = v => v < 4 ? 0 : v < 6 ? 1 : 2, GR = D.cl.map(c => group(lv(c)));
const ORDER = [...D.cl.keys()].sort((a, b) => lv(D.cl[a]) - lv(D.cl[b])), DRAW = ORDER.slice().reverse(), LAND = new Path2D("M" + D.line.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join("L") + "Z");
const LEN = D.line.reduce((s, p, i) => { const q = D.line[(i + 1) % D.line.length]; return s + Math.hypot(X(p[0]) - X(q[0]), Y(p[1]) - Y(q[1])); }, 0), CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const km = (a, b) => { const r = Math.PI / 180, h = Math.sin((b[LAT] - a[LAT]) * r / 2) ** 2 + Math.cos(a[LAT] * r) * Math.cos(b[LAT] * r) * Math.sin((b[LON] - a[LON]) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))); };
const ease = {io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, out: p => 1 - Math.pow(1 - p, 3), back: p => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2)}, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const LAMP = HUE.map(([r, g, b]) => {  // one lamp for each kind of club, drawn once
  const c = document.createElement("canvas"), n = 96; c.width = c.height = n; const x = c.getContext("2d"), q = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  [[0, "#fff", 0], [.1, "", 1], [.165, "", 1], [.2, "", .3], [.42, "", .07], [.8, "", 0], [1, "", 0]].forEach(([p, w, a]) => q.addColorStop(p, w || `rgba(${r},${g},${b},${a})`)); x.fillStyle = q; x.fillRect(0, 0, n, n); return c;
});
const PICS = new Map(), pic = c => { let i = PICS.get(c[CR]); if (!i) { i = new Image(); i.src = `img/c/${c[CR]}.webp`; PICS.set(c[CR], i); } return i.complete && i.naturalWidth ? i : null; };

/* the stitches of the project as a cloth on the land: two sizes that change over while the map comes nearer */
const CLOTH = (() => { const c = document.createElement("canvas"); c.width = 56; c.height = 40; const x = c.getContext("2d"); STITCH.forEach((r, j) => [...r].forEach((q, i) => { if (THREAD[q]) { x.fillStyle = q === "o" ? "#ffd500" : "#cfe0ff"; x.fillRect(i * 4, 2 + j * 4, 3.2, 3.2); } })); return x.createPattern(c, "repeat"); })();

/* the smooth flight of van Wijk and Nuij: up, across and down, the longer the way the higher */
function flight(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy, rho = 1.25, r2 = rho * rho;
  if (d2 < 1e-3) { const S = Math.log(b[2] / a[2]) / rho; return {S: Math.abs(S), at: t => [a[0] + t * dx, a[1] + t * dy, a[2] * Math.exp(rho * t * S)]}; }
  const d1 = Math.sqrt(d2), f = (w, sign) => { const q = (b[2] * b[2] - a[2] * a[2] + sign * r2 * r2 * d2) / (2 * w * r2 * d1); return Math.log(Math.sqrt(q * q + 1) - q); }, r0 = f(a[2], 1), r1 = f(b[2], -1), S = (r1 - r0) / rho;
  return {S, at: t => { const u = a[2] / (r2 * d1) * (Math.cosh(r0) * Math.tanh(rho * t * S + r0) - Math.sinh(r0)); return [a[0] + u * dx, a[1] + u * dy, a[2] * Math.cosh(r0) / Math.cosh(rho * t * S + r0)]; }};
}

class Sky {
  constructor(cv, o = {}) {
    const n = D.cl.length; Object.assign(this, {cv, o, g: cv.getContext("2d"), a: new Float32Array(n).fill(1), want: new Float32Array(n).fill(1), cr: new Float32Array(n), tx: new Float32Array(n), crW: new Uint8Array(n), txW: new Uint8Array(n), near: new Set(), arcs: [], keys: [1, 1, 1], ob: null, sel: -1, selT: 0, P: new Map(), vel: null, busy: 0, last: 0, laid: 0, waveT: 0, waveC: KYIV});
    this.t0 = performance.now(); this.wait = D.cl.map((c, i) => CALM ? -9e3 : 380 + Math.hypot(PT[i][0] - KYIV[0], PT[i][1] - KYIV[1]) * 1.9 + (i * 7919 % 97) * 3);
    this.dist = PT.map(p => Math.hypot(p[0] - KYIV[0], p[1] - KYIV[1])); this.nextWave = this.t0 + 3400; this.nextStar = this.t0 + 2600;
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv);
    this.io = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }); this.io.observe(cv);
    this.size(); if (o.live) this.hands();
  }
  size() {
    const W = this.cv.clientWidth, H = this.cv.clientHeight; if (!W || !H) return;
    this.W = W; this.H = H; this.d = Math.min(devicePixelRatio || 1, 2); this.cv.width = W * this.d; this.cv.height = H * this.d;
    const q = this.o.area ? this.o.area(W, H) : [0, 0, W, H]; this.org = [q[0] + q[2] / 2, q[1] + q[3] / 2]; this.room = q;
    this.home = this.fit(FULL); this.base = this.scale(this.home); if (!this.view || !this.o.live) this.view = this.home.slice(); this.view[2] = Math.min(this.view[2], this.home[2]); this.stir(); this.draw(performance.now());
  }
  fit([x, y, w, h]) { const q = this.room, s = Math.min(q[2] / w, q[3] / h); return [x + w / 2, y + h / 2, Math.min(this.W, this.H) / s]; }
  scale(v = this.view) { return Math.min(this.W, this.H) / v[2]; }
  px(i) { const s = this.scale(); return [(PT[i][0] - this.view[0]) * s + this.org[0], (PT[i][1] - this.view[1]) * s + this.org[1]]; }
  stir(ms = 700) { this.busy = Math.max(this.busy, performance.now() + ms); this.wake(); }
  wake() { if (!this.run && this.seen !== false) { this.run = true; requestAnimationFrame(t => this.tick(t)); } }
  tick(now) {
    if (!this.cv.isConnected) { this.ro.disconnect(); this.io.disconnect(); this.run = false; clearTimeout(this.tourT); return; }
    if (!this.seen || CALM && now > this.busy) { this.run = false; return; }
    const idle = now > this.busy && !this.fl && !this.vel && !this.zt && !this.P.size && now - this.t0 > 2600;
    if (!idle || now - this.last > 40) { this.move(now, Math.min(60, now - this.last || 16)); this.draw(now); this.last = now; }
    requestAnimationFrame(t => this.tick(t));
  }
  move(now, dt) {
    if (this.fl) { const p = Math.min(1, (now - this.fl.t0) / this.fl.ms); this.view = this.fl.f.at(ease.io(p)); if (p >= 1) { const f = this.fl.then; this.fl = null; this.busy = now + 900; f && f(); } }
    if (this.vel) { const s = this.scale(); this.view[0] -= this.vel[0] * dt / s; this.view[1] -= this.vel[1] * dt / s; const k = Math.exp(-dt / 230); this.vel = this.vel.map(v => v * k); if (Math.hypot(...this.vel) < .012) { this.vel = null; this.busy = now + 700; } this.hold(); }
    if (this.zt) { const s = this.scale(), n = s + (this.zt - s) * (1 - Math.exp(-dt / 75)); this.zoomTo(n, this.za); if (Math.abs(this.zt / n - 1) < .004) { this.zt = 0; this.busy = now + 700; } }
    const k = 1 - Math.exp(-dt / 130);
    for (let i = 0; i < this.a.length; i++) if (this.a[i] !== this.want[i]) { this.a[i] += (this.want[i] - this.a[i]) * k; if (Math.abs(this.a[i] - this.want[i]) < .01) this.a[i] = this.want[i]; }
    if (this.o.live && now - this.laid > 110 && (now < this.busy || this.fl || this.vel || this.zt || this.P.size)) { this.layout(); this.laid = now; }
    for (const i of this.near) { this.cr[i] += (this.crW[i] - this.cr[i]) * k; this.tx[i] += (this.txW[i] - this.tx[i]) * k; if (!this.crW[i] && !this.txW[i] && this.cr[i] + this.tx[i] < .03) { this.cr[i] = this.tx[i] = 0; this.near.delete(i); } }
    if (!CALM && now > this.nextWave) { this.waveT = now; this.nextWave = now + 7600; }
    if (!CALM && !this.o.live && now > this.nextStar) { this.star(now); this.nextStar = now + 1500; }
    this.arcs = this.arcs.filter(a => a.keep || now - a.t0 < a.ms + 700);
  }
  /* the first page: a light flies from a club to another club of its league */
  star(now) { const c = D.cl[Math.random() * D.cl.length | 0], L = of(LG, c[LG]).filter(q => q !== c); if (!L.length) return; const b = L[Math.random() * L.length | 0]; this.arcs.push({a: D.cl.indexOf(c), b: D.cl.indexOf(b), t0: now, ms: 1500, hue: HUE[GR[D.cl.indexOf(c)]]}); }
  hold() { this.view[0] = clamp(this.view[0], FULL[0], FULL[0] + FULL[2]); this.view[1] = clamp(this.view[1], FULL[1], FULL[1] + FULL[3]); }
  zoomTo(s, [px, py]) { s = clamp(s, this.base, this.base * 34); const o = this.scale(), x = (px - this.org[0]) / o + this.view[0], y = (py - this.org[1]) / o + this.view[1]; this.view = [x - (px - this.org[0]) / s, y - (py - this.org[1]) / s, Math.min(this.W, this.H) / s]; this.hold(); }

  /* which clubs have room for a crest and a name: the higher league first, none over another */
  layout() {
    const z = this.scale() / this.base, B = [], hit = b => B.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), size = this.crestSize(); this.crW.fill(0); this.txW.fill(0); let n = 0;
    const M = this.sel >= 0 ? [this.sel, ...this.mates] : [...(this.mates || [])], own = this.mates || new Set();  // a chosen club and its rivals show their crests from any height
    for (const i of z > 2.6 ? [...M, ...ORDER] : M) {
      if (this.want[i] < .5 || this.crW[i] || this.txW[i]) continue; const [x, y] = this.px(i); if (x < -30 || x > this.W + 30 || y < -30 || y > this.H + 30) continue;
      const h = D.cl[i][CR] && (z > 3.6 || own.has(i)) ? size / 2 : 5, w = name(D.cl[i]).length * 3.4 + 5, big = [x - Math.max(w, h), y - h, x + Math.max(w, h), y + h + 16], small = [x - h, y - h, x + h, y + h];
      if (!hit(big)) { B.push(big); this.txW[i] = 1; this.crW[i] = h > 5 ? 1 : 0; } else if (h > 5 && !hit(small)) { B.push(small); this.crW[i] = 1; } else continue;
      this.near.add(i); if (this.crW[i]) pic(D.cl[i]); if (++n > 70) break;
    }
  }
  crestSize() { return clamp(15 + this.scale() / this.base * 1.5, 20, 44); }

  draw(now) {
    const {g, d, W, H, view: v} = this; if (!W) return; const s = this.scale(), z = s / this.base, el = now - this.t0;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    // the country: the border draws itself, then the inside fills
    const p = CALM ? 1 : ease.io(clamp(el / 1500, 0, 1)), fill = CALM ? 1 : clamp((el - 700) / 1100, 0, 1);
    g.setTransform(d * s, 0, 0, d * s, d * (this.org[0] - v[0] * s), d * (this.org[1] - v[1] * s));
    if (fill) { const q = g.createLinearGradient(0, 0, 0, Y(44.4)); q.addColorStop(0, `rgba(64,136,255,${.46 * fill})`); q.addColorStop(.5, `rgba(44,98,222,${.32 * fill})`); q.addColorStop(1, `rgba(255,205,40,${.27 * fill})`); g.fillStyle = q; g.fill(LAND); }
    if (z > 1.3 && this.o.live) { const l = Math.log2(z), o = Math.floor(l), f = l - o, al = .1 * clamp((z - 1.3) / 2, 0, 1); for (const [n, w] of [[o, 1 - f], [o + 1, f]]) { const u = .9 / this.base / Math.pow(2, n); CLOTH.setTransform(new DOMMatrix([u, 0, 0, u, 0, 0])); g.globalAlpha = al * w; g.fillStyle = CLOTH; g.fill(LAND); } g.globalAlpha = 1; }
    g.lineJoin = "round"; if (p < 1) g.setLineDash([LEN * p, LEN]);
    for (const [w, a] of [[9, .06], [4.5, .13], [1.5, .85]]) { g.lineWidth = w / s; g.strokeStyle = `rgba(136,186,255,${a})`; g.stroke(LAND); } g.setLineDash([]);
    g.setTransform(d, 0, 0, d, 0, 0);
    // trips of the league and flying lights
    for (const a of this.arcs) this.arc(a, now);
    // lamps
    const r0 = Math.pow(z, .17) * clamp(Math.sqrt(this.base / .42), .8, 1.55), wave = this.waveT ? (now - this.waveT) * .42 : -1e3;
    for (const i of DRAW) {
      const al = this.a[i]; if (al < .02) continue; const t = (el - this.wait[i]) / 520; if (t <= 0) continue; const x = (PT[i][0] - v[0]) * s + this.org[0], y = (PT[i][1] - v[1]) * s + this.org[1]; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
      const q = (this.dist[i] - wave) / 26, hit = q > -2.5 && q < 2.5 ? Math.exp(-q * q) : 0, k = t < 1 ? ease.back(t) : 1, tw = CALM ? 1 : .84 + .16 * Math.sin(now / 780 + i * 2.4), gr = GR[i];
      const r = [2.7, 2.05, 1.5][gr] * r0 * k * (1 + hit * .8) * 6 * (1 - this.cr[i] * .55) * (t < 1 ? 1 + (1 - t) * 1.3 : 1); g.globalAlpha = Math.min(1, al * tw * (gr === 2 ? .82 : 1) * (1 + hit)); g.drawImage(LAMP[gr], x - r, y - r, r * 2, r * 2);
    }
    // near by: crests and names
    if (this.near.size) {
      const size = this.crestSize(); g.textAlign = "center"; g.textBaseline = "top"; g.font = `500 ${clamp(10.5 + z * .1, 11, 13)}px ${getComputedStyle(document.body).fontFamily}`; g.lineJoin = "round";
      for (const i of this.near) {
        const [x, y] = this.px(i), c = D.cl[i], im = this.cr[i] > .02 && pic(c), al = this.a[i]; let h = 5;
        if (im) { const k = size * (.55 + .45 * this.cr[i]) * (i === this.sel ? 1.35 : 1) / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, e = im.naturalHeight * k; g.globalAlpha = this.cr[i] * al; g.shadowColor = "rgba(2,6,22,.75)"; g.shadowBlur = 8 * d; g.drawImage(im, x - w / 2, y - e / 2, w, e); g.shadowBlur = 0; h = e / 2; } else if (this.crW[i]) this.busy = Math.max(this.busy, now + 200);
        if (this.tx[i] > .02) { g.globalAlpha = this.tx[i] * al; g.strokeStyle = "rgba(6,13,38,.85)"; g.lineWidth = 3; g.fillStyle = i === this.sel ? "#ffd500" : "#e6eeff"; const n = name(c); g.strokeText(n, x, y + h + 3); g.fillText(n, x, y + h + 3); }
      }
    }
    g.globalAlpha = 1;
    if (this.sel >= 0) { const [x, y] = this.px(this.sel), e = (now - this.selT) / 1900; for (let k = 0; k < 3; k++) { const f = CALM ? (k + 1) / 3.5 : (e + k / 3) % 1; if (!CALM && e < k / 3 && e < 1 && f > e) continue; g.beginPath(); g.arc(x, y, 9 + f * 34, 0, 7); g.lineWidth = 2.2 * (1 - f) + .3; g.strokeStyle = `rgba(255,213,0,${.9 * (1 - f)})`; g.stroke(); } }
  }
  arc(a, now) {
    const {g} = this, [x0, y0] = this.px(a.a), [x1, y1] = this.px(a.b), len = Math.hypot(x1 - x0, y1 - y0); if (len < 3) return; const e = (now - a.t0) / a.ms; if (e <= 0) return;
    const mx = (x0 + x1) / 2 + (y1 - y0) * .16 * Math.sign(x0 - x1 || 1), my = (y0 + y1) / 2 - Math.abs(x1 - x0) * .16 - 6, at = t => { const u = 1 - t; return [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]; }, [r, gg, b] = a.hue, N = clamp(Math.round(len / 9), 12, 40);
    const piece = (f, t, al, w) => { g.beginPath(); for (let k = 0; k <= N; k++) { const q = at(f + (t - f) * k / N); k ? g.lineTo(...q) : g.moveTo(...q); } g.lineWidth = w; g.strokeStyle = `rgba(${r},${gg},${b},${al})`; g.stroke(); };
    g.lineCap = "round";
    if (a.keep) {
      const p = ease.out(Math.min(1, e)); piece(0, p, .4, 1.3); if (CALM) return;
      const c = e < 1 ? p : ((now - a.t0) / 2600 + a.b * .37) % 1; piece(Math.max(0, c - .16), c, .9, 2.2); const [x, y] = at(c); g.globalAlpha = 1; g.drawImage(LAMP[0], x - 11, y - 11, 22, 22);
    } else {
      const p = ease.io(Math.min(1, e)), tail = Math.max(0, p - .3 + Math.max(0, e - 1) * .9), fade = clamp(1 - (e - 1) * 2.2, 0, 1); if (tail < p) piece(tail, p, .75 * fade, 1.7);
      if (e < 1) { const [x, y] = at(p); g.drawImage(LAMP[a.hue === HUE[0] ? 0 : a.hue === HUE[1] ? 1 : 2], x - 12, y - 12, 24, 24); } else { const f = clamp((e - 1) * 2.2, 0, 1); g.beginPath(); g.arc(x1, y1, 3 + f * 15, 0, 7); g.lineWidth = 1.5; g.strokeStyle = `rgba(${r},${gg},${b},${.8 * (1 - f)})`; g.stroke(); }
    }
  }

  // ---- what the page asks for
  fly(to, then) { this.vel = null; this.zt = 0; const f = flight(this.view, to); this.fl = {f, t0: performance.now(), ms: CALM ? 1 : clamp(f.S * 620, 520, 2300), then}; this.wake(); }
  paint() { this.want.forEach((_, i) => this.want[i] = !this.keys[GR[i]] && i !== this.sel ? 0 : this.ob != null && D.cl[i][OB] !== this.ob ? .14 : this.mates && !this.mates.has(i) ? .28 : 1); this.stir(900); }
  wavesFrom(c) { this.waveC = c; this.dist = PT.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])); this.waveT = performance.now() + 250; this.nextWave = this.waveT + 7600; }
  region(i) {
    this.ob = i; this.drop(); if (i == null) { this.wavesFrom(KYIV); return this.fly(this.home); }
    const Q = D.cl.map((c, j) => j).filter(j => D.cl[j][OB] === i && lv(D.cl[j]) > 3).map(j => PT[j]), x = Q.map(p => p[0]), y = Q.map(p => p[1]), a = Math.min(...x) - 14, b = Math.min(...y) - 14, w = Math.max(Math.max(...x) + 14 - a, 34), h = Math.max(Math.max(...y) + 14 - b, 34);
    this.wavesFrom([a + w / 2, b + h / 2]); this.fly(this.fit([a, b, w, h]));
  }
  /* only these clubs shine, with their crests: the holders of the cups */
  only(L) { this.drop(); this.ob = null; this.mates = new Set(L); this.paint(); this.wavesFrom(KYIV); this.fly(this.home); }
  drop() { this.sel = -1; this.arcs = []; this.mates = null; this.paint(); }
  /* a club: rings around it, trips to every rival of its league */
  choose(i, move) {
    const now = performance.now(), L = D.cl.map((c, j) => j).filter(j => j !== i && D.cl[j][LG] === D.cl[i][LG]); this.sel = i; this.selT = now; this.mates = new Set([i, ...L]); if (this.ob != null && D.cl[i][OB] !== this.ob) this.ob = null;
    const far = L.map(j => [j, km(D.cl[i], D.cl[j])]).sort((a, b) => a[1] - b[1]); this.arcs = far.map(([j], n) => ({a: i, b: j, keep: true, t0: now + (move ? 500 : 120) + n * 70, ms: 900, hue: HUE[0]})); this.paint();
    if (move) {  // the whole league in sight, above the card at the bottom
      const Q = [i, ...L].map(j => PT[j]), x = Q.map(p => p[0]), y = Q.map(p => p[1]), a = Math.min(...x), b = Math.min(...y), w = Math.max(Math.max(...x) - a, 24), h = Math.max(Math.max(...y) - b, 24), top = 34, low = 196, s = clamp(Math.min(this.W * .76 / w, (this.H - top - low) / h), this.base, this.base * 14);
      this.fly([a + (Math.max(...x) - a) / 2, b + (Math.max(...y) - b) / 2 + (low - top) / 2 / s, Math.min(this.W, this.H) / s]);
    }
    return far;
  }
  zoomBy(k) { this.fl = null; this.zt = clamp((this.zt || this.scale()) * k, this.base, this.base * 34); this.za = this.org; this.wake(); }
  hands() {
    const c = this.cv, at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, two = () => { const [a, b] = [...this.P.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; }; let moved = 0, tap = 0, when = 0;
    const pan = (dx, dy) => { const s = this.scale(); this.view[0] -= dx / s; this.view[1] -= dy / s; this.hold(); };
    c.onpointerdown = e => { this.o.touch && this.o.touch(); this.fl = null; this.vel = null; this.zt = 0; c.setPointerCapture(e.pointerId); this.P.set(e.pointerId, at(e)); if (this.P.size === 1) moved = 0; this.speed = [0, 0]; when = e.timeStamp; this.wake(); };
    c.onpointermove = e => {
      if (!this.P.has(e.pointerId)) return; const o = this.P.get(e.pointerId), n = at(e), dx = n[0] - o[0], dy = n[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy);
      if (this.P.size === 2) { const [d0, m0] = two(); this.P.set(e.pointerId, n); const [d1, m1] = two(); pan(m1[0] - m0[0], m1[1] - m0[1]); this.zoomTo(this.scale() * d1 / (d0 || 1), m1); return; }
      this.P.set(e.pointerId, n); pan(dx, dy); const dt = Math.max(4, e.timeStamp - when); when = e.timeStamp; this.speed = [this.speed[0] * .5 + dx / dt * .5, this.speed[1] * .5 + dy / dt * .5];
    };
    c.onpointerup = c.onpointercancel = e => {
      this.P.delete(e.pointerId); this.stir(900); if (this.P.size) { moved = 99; return; }
      if (moved > 8 || e.type !== "pointerup") { if (!CALM && e.timeStamp - when < 60 && Math.hypot(...this.speed) > .08) this.vel = this.speed; return; }
      const p = at(e), now = performance.now(); if (now - tap < 300) { tap = 0; this.zt = clamp(this.scale() * 2.4, this.base, this.base * 34); this.za = p; this.wake(); return; } tap = now;
      let j = -1, m = 28; for (let i = 0; i < PT.length; i++) { if (this.want[i] < .12) continue; const [x, y] = this.px(i), q = Math.hypot(x - p[0], y - p[1]) + GR[i] * 2 + (this.crW[i] ? -6 : 0); if (q < m) { m = q; j = i; } }
      this.o.tap && this.o.tap(j);
    };
    c.onwheel = e => { e.preventDefault(); this.o.touch && this.o.touch(); this.fl = null; this.vel = null; this.za = at(e); this.zt = clamp((this.zt || this.scale()) * Math.pow(1.0022, -e.deltaY), this.base, this.base * 34); this.wake(); };
  }
}

/* a still picture of one edition: the clubs of its leagues */
function mini(cv, depth) {
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!W) return; cv.width = W * d; cv.height = H * d;
  const g = cv.getContext("2d"), s = Math.min(W / FULL[2], H / FULL[3]), ox = (W - FULL[2] * s) / 2 - FULL[0] * s, oy = (H - FULL[3] * s) / 2 - FULL[1] * s; g.setTransform(d * s, 0, 0, d * s, d * ox, d * oy);
  g.fillStyle = "rgba(60,126,250,.22)"; g.fill(LAND); g.lineWidth = 1.2 / s; g.strokeStyle = "rgba(136,186,255,.75)"; g.stroke(LAND); g.setTransform(d, 0, 0, d, 0, 0);
  for (const i of DRAW) if (lv(D.cl[i]) <= depth) { const r = [2.4, 1.8, 1.4][GR[i]] * 5; g.drawImage(LAMP[GR[i]], PT[i][0] * s + ox - r, PT[i][1] * s + oy - r, r * 2, r * 2); }
}

/* clubs of one region as a constellation: every club joined to the nearest one that is joined already */
function stars(ob) {
  const P = D.cl.map((c, i) => i).filter(i => D.cl[i][OB] === ob && lv(D.cl[i]) > 3).map(i => [...PT[i], GR[i]]); if (!P.length) return "";
  const x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), y1 = Math.max(...P.map(p => p[1])), s = Math.min(92 / (x1 - x0 || 1), 62 / (y1 - y0 || 1), 2.2), Q = P.map(p => [54 + (p[0] - (x0 + x1) / 2) * s, 38 + (p[1] - (y0 + y1) / 2) * s, p[2]]), done = [Q[0]], rest = Q.slice(1); let path = "";
  while (rest.length) { let b = [1e9]; rest.forEach((p, i) => done.forEach(q => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < b[0]) b = [d, i, q]; })); const p = rest.splice(b[1], 1)[0]; path += `M${b[2][0].toFixed(1)} ${b[2][1].toFixed(1)}L${p[0].toFixed(1)} ${p[1].toFixed(1)}`; done.push(p); }
  return `<svg viewBox="0 0 108 76" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width=".8" opacity=".45"/>${Q.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${[2.4, 1.9, 1.4][p[2]]}" ${p[2] ? "" : 'class="top"'}/>`).join("")}</svg>`;
}
