"use strict";
/* The map on a canvas: the oblasts with their borders, a dot for every club, near by the dots turn into crests; a chosen club shows the trips of its league, a tap on an oblast opens it.
   Used three ways: the big map (live), the head of the first page (still), small pictures of the editions (mini). app.js gives it D, ID..COL, lv, name. Nothing moves by itself: the loop sleeps until it is touched. */
const K = Math.cos(48.8 * Math.PI / 180), X = lon => (lon - 22) * K * 76, Y = lat => (52.6 - lat) * 76, FULL = [X(21.95), Y(52.55), X(40.4) - X(21.95), Y(44.25) - Y(52.55)];
const PT = D.cl.map(c => [X(c[LON]), Y(c[LAT])]), group = v => v < 4 ? 0 : v < 6 ? 1 : 2, GR = D.cl.map(c => group(lv(c))), HUE = ["#f5c518", "#7fb0ff", "#c9d3e6"];
const ORDER = [...D.cl.keys()].sort((a, b) => lv(D.cl[a]) - lv(D.cl[b])), DRAW = ORDER.slice().reverse(), CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const line = L => L.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join("L"), ways = L => new Path2D(L.map(q => "M" + line(q)).join(""));
const REG = D.map.regions.map(([ob, uk, en, ring, [x, y]]) => ({ob, uk, en, ring: ring.map(([a, b]) => [X(a), Y(b)]), path: new Path2D("M" + line(ring) + "Z"), at: [X(x), Y(y)], n: ob < 0 ? 0 : D.cl.filter(c => c[OB] === ob && lv(c) > 3).length})), INNER = ways(D.map.inner), OUTER = ways(D.map.outer), MOST = Math.max(...REG.map(r => r.n));
const km = (a, b) => { const r = Math.PI / 180, h = Math.sin((b[LAT] - a[LAT]) * r / 2) ** 2 + Math.cos(a[LAT] * r) * Math.cos(b[LAT] * r) * Math.sin((b[LON] - a[LON]) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))); };
const ease = {io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, out: p => 1 - Math.pow(1 - p, 3)}, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const inside = (R, x, y) => { let r = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > y) !== (R[j][1] > y) && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) r = !r; return r; };

const DOT = HUE.map(c => { const e = document.createElement("canvas"); e.width = e.height = 64; const x = e.getContext("2d"); x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fillStyle = "rgba(8,13,26,.72)"; x.fill(); x.beginPath(); x.arc(32, 32, 23, 0, 7); x.fillStyle = c; x.fill(); return e; });
const PICS = new Map(), pic = c => { let i = PICS.get(c[CR]); if (!i) { i = new Image(); i.src = `img/c/${c[CR]}.webp`; PICS.set(c[CR], i); } return i.complete && i.naturalWidth ? i : null; };
const land = (g, s, lit = () => 0) => {  // the oblasts, a little stronger where there are more clubs
  for (const r of REG) { const l = lit(r); g.fillStyle = `rgba(104,146,226,${(.07 + .17 * Math.sqrt(r.n / MOST) + .2 * l).toFixed(3)})`; g.fill(r.path); }
  g.lineJoin = "round"; g.lineWidth = .9 / s; g.strokeStyle = "rgba(196,212,244,.3)"; g.stroke(INNER); g.lineWidth = 1.5 / s; g.strokeStyle = "rgba(214,226,250,.8)"; g.stroke(OUTER);
};

/* the smooth flight of van Wijk and Nuij: up, across and down, the longer the way the higher */
function flight(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy, rho = 1.25, r2 = rho * rho;
  if (d2 < 1e-3) { const S = Math.log(b[2] / a[2]) / rho; return {S: Math.abs(S), at: t => [a[0] + t * dx, a[1] + t * dy, a[2] * Math.exp(rho * t * S)]}; }
  const d1 = Math.sqrt(d2), f = (w, sign) => { const q = (b[2] * b[2] - a[2] * a[2] + sign * r2 * r2 * d2) / (2 * w * r2 * d1); return Math.log(Math.sqrt(q * q + 1) - q); }, r0 = f(a[2], 1), r1 = f(b[2], -1), S = (r1 - r0) / rho;
  return {S, at: t => { const u = a[2] / (r2 * d1) * (Math.cosh(r0) * Math.tanh(rho * t * S + r0) - Math.sinh(r0)); return [a[0] + u * dx, a[1] + u * dy, a[2] * Math.cosh(r0) / Math.cosh(rho * t * S + r0)]; }};
}

class Sky {
  constructor(cv, o = {}) {
    const n = D.cl.length; Object.assign(this, {cv, o, g: cv.getContext("2d"), a: new Float32Array(n).fill(1), want: new Float32Array(n).fill(1), cr: new Float32Array(n), tx: new Float32Array(n), crW: new Uint8Array(n), txW: new Uint8Array(n), near: new Set(), arcs: [], keys: [1, 1, 1], ob: null, over: null, lit: new Float32Array(REG.length), sel: -1, P: new Map(), vel: null, busy: 0, last: 0, laid: 0});
    this.t0 = performance.now(); const w = FULL[2]; this.wait = PT.map(p => CALM ? -9e3 : 120 + (p[0] - FULL[0]) / w * 520);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(cv);
    this.io = new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }); this.io.observe(cv);
    this.size(); this.stir(1500); if (o.live) this.hands();
  }
  size() {
    const W = this.cv.clientWidth, H = this.cv.clientHeight; if (!W || !H) return;
    this.W = W; this.H = H; this.d = Math.min(devicePixelRatio || 1, 2); this.cv.width = W * this.d; this.cv.height = H * this.d;
    const q = this.o.area ? this.o.area(W, H) : [6, 6, W - 12, H - 12]; this.org = [q[0] + q[2] / 2, q[1] + q[3] / 2]; this.room = q;
    this.home = this.fit(FULL); this.base = this.scale(this.home); if (!this.view || !this.o.live) this.view = this.home.slice(); this.view[2] = Math.min(this.view[2], this.home[2]); this.stir(); this.draw(performance.now());
  }
  fit([x, y, w, h]) { const q = this.room, s = Math.min(q[2] / w, q[3] / h); return [x + w / 2, y + h / 2, Math.min(this.W, this.H) / s]; }
  scale(v = this.view) { return Math.min(this.W, this.H) / v[2]; }
  px(i) { const s = this.scale(); return [(PT[i][0] - this.view[0]) * s + this.org[0], (PT[i][1] - this.view[1]) * s + this.org[1]]; }
  world([px, py]) { const s = this.scale(); return [(px - this.org[0]) / s + this.view[0], (py - this.org[1]) / s + this.view[1]]; }
  stir(ms = 700) { this.busy = Math.max(this.busy, performance.now() + ms); this.wake(); }
  wake() { if (!this.run && this.seen !== false) { this.run = true; requestAnimationFrame(t => this.tick(t)); } }
  tick(now) {
    if (!this.cv.isConnected) { this.ro.disconnect(); this.io.disconnect(); this.run = false; return; }
    if (this.seen === false || now > this.busy && !this.fl && !this.vel && !this.zt && !this.P.size) { this.run = false; return; }
    this.move(now, Math.min(60, now - this.last || 16)); this.draw(now); this.last = now; requestAnimationFrame(t => this.tick(t));
  }
  move(now, dt) {
    if (this.fl) { const p = Math.min(1, (now - this.fl.t0) / this.fl.ms); this.view = this.fl.f.at(ease.io(p)); if (p >= 1) { this.fl = null; this.stir(700); } }
    if (this.vel) { const s = this.scale(); this.view[0] -= this.vel[0] * dt / s; this.view[1] -= this.vel[1] * dt / s; const k = Math.exp(-dt / 230); this.vel = this.vel.map(v => v * k); if (Math.hypot(...this.vel) < .012) { this.vel = null; this.stir(600); } this.hold(); }
    if (this.zt) { const s = this.scale(), n = s + (this.zt - s) * (1 - Math.exp(-dt / 75)); this.zoomTo(n, this.za); if (Math.abs(this.zt / n - 1) < .004) { this.zt = 0; this.stir(600); } }
    const k = 1 - Math.exp(-dt / 110);
    for (let i = 0; i < this.a.length; i++) if (this.a[i] !== this.want[i]) { this.a[i] += (this.want[i] - this.a[i]) * k; if (Math.abs(this.a[i] - this.want[i]) < .01) this.a[i] = this.want[i]; }
    REG.forEach((r, i) => { const w = r.ob >= 0 && r.ob === this.ob ? 1 : r === this.over ? .5 : 0; this.lit[i] += (w - this.lit[i]) * k; });
    if (this.o.live && now - this.laid > 100) { this.layout(); this.laid = now; }
    for (const i of this.near) { this.cr[i] += (this.crW[i] - this.cr[i]) * k; this.tx[i] += (this.txW[i] - this.tx[i]) * k; if (!this.crW[i] && !this.txW[i] && this.cr[i] + this.tx[i] < .03) { this.cr[i] = this.tx[i] = 0; this.near.delete(i); } }
  }
  hold() { this.view[0] = clamp(this.view[0], FULL[0], FULL[0] + FULL[2]); this.view[1] = clamp(this.view[1], FULL[1], FULL[1] + FULL[3]); }
  zoomTo(s, p) { s = clamp(s, this.base, this.base * 34); const [x, y] = this.world(p); this.view = [x - (p[0] - this.org[0]) / s, y - (p[1] - this.org[1]) / s, Math.min(this.W, this.H) / s]; this.hold(); }

  /* which clubs have room for a crest and a name: the higher league first, none over another */
  layout() {
    const z = this.scale() / this.base, B = [], hit = b => B.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), size = this.crestSize(); this.crW.fill(0); this.txW.fill(0); let n = 0;
    const M = this.sel >= 0 ? [this.sel, ...this.mates] : [...(this.mates || [])], own = this.mates || new Set();  // a chosen club and its rivals show their crests from any height
    for (const i of z > 2.6 ? [...M, ...ORDER] : M) {
      if (this.want[i] < .5 || this.crW[i] || this.txW[i]) continue; const [x, y] = this.px(i); if (x < -30 || x > this.W + 30 || y < -30 || y > this.H + 30) continue;
      const h = D.cl[i][CR] && (z > 3.6 || own.has(i)) ? size / 2 : 4, w = name(D.cl[i]).length * 3.4 + 5, big = [x - Math.max(w, h), y - h, x + Math.max(w, h), y + h + 16], small = [x - h, y - h, x + h, y + h];
      if (!hit(big)) { B.push(big); this.txW[i] = 1; this.crW[i] = h > 4 ? 1 : 0; } else if (h > 4 && !hit(small)) { B.push(small); this.crW[i] = 1; } else continue;
      this.near.add(i); if (this.crW[i]) pic(D.cl[i]); if (++n > 70) break;
    }
  }
  crestSize() { return clamp(15 + this.scale() / this.base * 1.5, 20, 44); }

  draw(now) {
    const {g, d, W, H, view: v} = this; if (!W) return; const s = this.scale(), z = s / this.base, el = now - this.t0, body = getComputedStyle(document.body).fontFamily;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = CALM ? 1 : ease.out(clamp(el / 500, 0, 1));
    g.setTransform(d * s, 0, 0, d * s, d * (this.org[0] - v[0] * s), d * (this.org[1] - v[1] * s)); land(g, s, r => this.lit[REG.indexOf(r)]);
    if (this.ob != null) { const r = REG.find(q => q.ob === this.ob); if (r) { g.lineWidth = 2 / s; g.strokeStyle = "rgba(245,197,24,.95)"; g.stroke(r.path); } }
    g.setTransform(d, 0, 0, d, 0, 0);
    // names of the oblasts while there is room for them
    const names = this.o.live ? clamp((z - 1.3) / .4, 0, 1) * clamp((5.2 - z) / 1.2, 0, 1) : 0;
    if (names > .02 && !this.mates) { g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 11.5px ${body}`; for (const r of REG) { if (this.ob != null && r.ob !== this.ob) continue; const x = (r.at[0] - v[0]) * s + this.org[0], y = (r.at[1] - v[1]) * s + this.org[1]; g.globalAlpha = names * .62; g.fillStyle = "#dfe7f7"; g.fillText(lang === "uk" ? r.uk : r.en, x, y); } }
    for (const a of this.arcs) this.arc(a, now);
    const r0 = Math.pow(z, .2) * clamp(Math.sqrt(this.base / .42), .85, 1.5);
    for (const i of DRAW) {
      const al = this.a[i]; if (al < .02) continue; const t = (el - this.wait[i]) / 320; if (t <= 0) continue; const x = (PT[i][0] - v[0]) * s + this.org[0], y = (PT[i][1] - v[1]) * s + this.org[1]; if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      const r = [3.7, 2.8, 2.1][GR[i]] * r0 * (t < 1 ? ease.out(t) : 1) * (1 - this.cr[i] * .7); g.globalAlpha = al * (GR[i] === 2 ? .9 : 1); g.drawImage(DOT[GR[i]], x - r, y - r, r * 2, r * 2);
    }
    if (this.near.size) {  // near by: crests and names
      const size = this.crestSize(); g.textAlign = "center"; g.textBaseline = "top"; g.font = `500 ${clamp(10.5 + z * .1, 11, 13)}px ${body}`; g.lineJoin = "round";
      for (const i of this.near) {
        const [x, y] = this.px(i), c = D.cl[i], im = this.cr[i] > .02 && pic(c), al = this.a[i]; let h = 4;
        if (im) { const k = size * (.7 + .3 * this.cr[i]) * (i === this.sel ? 1.3 : 1) / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, e = im.naturalHeight * k; g.globalAlpha = this.cr[i] * al; g.drawImage(im, x - w / 2, y - e / 2, w, e); h = e / 2; } else if (this.crW[i]) this.stir(200);
        if (this.tx[i] > .02) { g.globalAlpha = this.tx[i] * al; g.strokeStyle = "rgba(10,15,28,.9)"; g.lineWidth = 3; g.fillStyle = i === this.sel ? "#f5c518" : "#eef2fa"; const n = name(c); g.strokeText(n, x, y + h + 3); g.fillText(n, x, y + h + 3); }
      }
    }
    const r = this.o.live && (this.over || this.ob != null && REG.find(q => q.ob === this.ob));  // what is under the mouse or open now
    if (r) { g.globalAlpha = 1; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = "#f1f4fa"; g.font = `600 17px ${getComputedStyle(document.querySelector("h2") || document.body).fontFamily}`; g.fillText(lang === "uk" ? r.uk : r.en, 16, 28); g.fillStyle = "#8f9ab2"; g.font = `400 13px ${body}`; g.fillText(r.ob < 0 ? "" : t("clubs")(r.n), 16, 47); }
    if (this.sel >= 0) { const [x, y] = this.px(this.sel); g.globalAlpha = 1; g.beginPath(); g.arc(x, y, this.crW[this.sel] ? this.crestSize() * .82 : 9, 0, 7); g.lineWidth = 1.8; g.strokeStyle = "#f5c518"; g.stroke(); }
    g.globalAlpha = 1;
  }
  /* the way to a rival: a thin line that draws itself once */
  arc(a, now) {
    const {g} = this, [x0, y0] = this.px(a.a), [x1, y1] = this.px(a.b), len = Math.hypot(x1 - x0, y1 - y0), p = CALM ? 1 : ease.out(clamp((now - a.t0) / 620, 0, 1)); if (len < 3 || p <= 0) return;
    const mx = (x0 + x1) / 2 + (y1 - y0) * .12 * Math.sign(x0 - x1 || 1), my = (y0 + y1) / 2 - Math.abs(x1 - x0) * .12 - 4, N = clamp(Math.round(len / 9), 12, 40); g.beginPath();
    for (let k = 0; k <= N; k++) { const t = p * k / N, u = 1 - t, q = [u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]; k ? g.lineTo(...q) : g.moveTo(...q); }
    g.globalAlpha = 1; g.lineWidth = 1.4; g.strokeStyle = "rgba(245,197,24,.62)"; g.stroke();
  }

  // ---- what the page asks for
  fly(to) { this.vel = null; this.zt = 0; const f = flight(this.view, to); this.fl = {f, t0: performance.now(), ms: CALM ? 1 : clamp(f.S * 520, 420, 1700)}; this.wake(); }
  paint() { this.want.forEach((_, i) => this.want[i] = !this.keys[GR[i]] && i !== this.sel ? 0 : this.ob != null && D.cl[i][OB] !== this.ob ? .16 : this.mates && !this.mates.has(i) ? .3 : 1); this.stir(900); }
  region(i) {
    this.drop(); this.ob = i; this.paint(); if (i == null) return this.fly(this.home);
    const r = REG.find(q => q.ob === i), P = r ? r.ring : D.cl.map((c, j) => j).filter(j => D.cl[j][OB] === i).map(j => PT[j]), x = P.map(p => p[0]), y = P.map(p => p[1]), a = Math.min(...x) - 8, b = Math.min(...y) - 8;
    this.fly(this.fit([a, b, Math.max(...x) + 8 - a, Math.max(...y) + 8 - b]));
  }
  /* only these clubs stand out, with their crests: the holders of the cups */
  only(L) { this.drop(); this.ob = null; this.mates = new Set(L); this.paint(); this.fly(this.home); }
  drop() { this.sel = -1; this.arcs = []; this.mates = null; this.paint(); }
  /* a club: its rivals and the way to every one of them */
  choose(i, move) {
    const now = performance.now(), L = D.cl.map((c, j) => j).filter(j => j !== i && D.cl[j][LG] === D.cl[i][LG]); this.sel = i; this.mates = new Set([i, ...L]); if (this.ob != null && D.cl[i][OB] !== this.ob) this.ob = null;
    const far = L.map(j => [j, km(D.cl[i], D.cl[j])]).sort((a, b) => a[1] - b[1]); this.arcs = far.map(([j], n) => ({a: i, b: j, t0: now + (move ? 420 : 60) + n * 30})); this.paint(); this.stir(2200);
    if (move) {  // the whole league in sight, above the card at the bottom
      const Q = [i, ...L].map(j => PT[j]), x = Q.map(p => p[0]), y = Q.map(p => p[1]), a = Math.min(...x), b = Math.min(...y), w = Math.max(Math.max(...x) - a, 24), h = Math.max(Math.max(...y) - b, 24), top = 34, low = 176, s = clamp(Math.min(this.W * .76 / w, (this.H - top - low) / h), this.base, this.base * 14);
      this.fly([a + (Math.max(...x) - a) / 2, b + (Math.max(...y) - b) / 2 + (low - top) / 2 / s, Math.min(this.W, this.H) / s]);
    }
    return far;
  }
  zoomBy(k) { this.fl = null; this.zt = clamp((this.zt || this.scale()) * k, this.base, this.base * 34); this.za = this.org; this.wake(); }
  under(p) { const [x, y] = this.world(p); return REG.find(r => inside(r.ring, x, y) && r.ob >= 0 && (r.uk !== "Київська" || !inside(REG.find(q => q.uk === "Київ").ring, x, y))) || null; }
  hands() {
    const c = this.cv, at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, two = () => { const [a, b] = [...this.P.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; }; let moved = 0, tap = 0, when = 0;
    const pan = (dx, dy) => { const s = this.scale(); this.view[0] -= dx / s; this.view[1] -= dy / s; this.hold(); };
    const club = p => { let j = -1, m = 24; for (let i = 0; i < PT.length; i++) { if (this.want[i] < .12) continue; const [x, y] = this.px(i), q = Math.hypot(x - p[0], y - p[1]) + GR[i] * 2 + (this.crW[i] ? -6 : 0); if (q < m) { m = q; j = i; } } return j; };
    c.onpointerdown = e => { this.fl = null; this.vel = null; this.zt = 0; c.setPointerCapture(e.pointerId); this.P.set(e.pointerId, at(e)); if (this.P.size === 1) moved = 0; this.speed = [0, 0]; when = e.timeStamp; this.wake(); };
    c.onpointermove = e => {
      if (!this.P.has(e.pointerId)) { if (e.pointerType === "mouse") { const o = this.under(at(e)); if (o !== this.over) { this.over = o; this.stir(500); } } return; }
      const o = this.P.get(e.pointerId), n = at(e), dx = n[0] - o[0], dy = n[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy);
      if (this.P.size === 2) { const [d0, m0] = two(); this.P.set(e.pointerId, n); const [d1, m1] = two(); pan(m1[0] - m0[0], m1[1] - m0[1]); this.zoomTo(this.scale() * d1 / (d0 || 1), m1); return; }
      this.P.set(e.pointerId, n); pan(dx, dy); const dt = Math.max(4, e.timeStamp - when); when = e.timeStamp; this.speed = [this.speed[0] * .5 + dx / dt * .5, this.speed[1] * .5 + dy / dt * .5];
    };
    c.onpointerleave = () => { if (this.over) { this.over = null; this.stir(500); } };
    c.onpointerup = c.onpointercancel = e => {
      this.P.delete(e.pointerId); this.stir(900); if (this.P.size) { moved = 99; return; }
      if (moved > 8 || e.type !== "pointerup") { if (!CALM && e.timeStamp - when < 60 && Math.hypot(...this.speed) > .08) this.vel = this.speed; return; }
      const p = at(e), now = performance.now(); if (now - tap < 300) { tap = 0; this.zt = clamp(this.scale() * 2.4, this.base, this.base * 34); this.za = p; this.wake(); return; } tap = now;
      // far away a finger covers many clubs: there a tap means the oblast
      const o = this.under(p), j = this.scale() / this.base < 1.6 && o && this.ob !== o.ob && !this.mates ? -1 : club(p); this.o.tap && this.o.tap(j, o ? o.ob : null);
    };
    c.onwheel = e => { e.preventDefault(); this.fl = null; this.vel = null; this.za = at(e); this.zt = clamp((this.zt || this.scale()) * Math.pow(1.0022, -e.deltaY), this.base, this.base * 34); this.wake(); };
  }
}

/* a still picture of one edition: the clubs of its leagues */
function mini(cv, depth) {
  const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!W) return; cv.width = W * d; cv.height = H * d;
  const g = cv.getContext("2d"), s = Math.min((W - 8) / FULL[2], (H - 8) / FULL[3]), ox = (W - FULL[2] * s) / 2 - FULL[0] * s, oy = (H - FULL[3] * s) / 2 - FULL[1] * s; g.setTransform(d * s, 0, 0, d * s, d * ox, d * oy); land(g, s); g.setTransform(d, 0, 0, d, 0, 0);
  for (const i of DRAW) if (lv(D.cl[i]) <= depth) { const r = [3, 2.2, 1.7][GR[i]]; g.drawImage(DOT[GR[i]], PT[i][0] * s + ox - r, PT[i][1] * s + oy - r, r * 2, r * 2); }
}

/* one oblast: its shape and its clubs */
function shape(ob) {
  const r = REG.find(q => q.ob === ob); if (!r) return "";
  const x = r.ring.map(p => p[0]), y = r.ring.map(p => p[1]), a = Math.min(...x), b = Math.min(...y), w = Math.max(...x) - a, h = Math.max(...y) - b, s = Math.min(96 / w, 72 / h), q = p => `${((p[0] - a - w / 2) * s + 50).toFixed(1)} ${((p[1] - b - h / 2) * s + 38).toFixed(1)}`;
  const P = D.cl.map((c, i) => i).filter(i => D.cl[i][OB] === ob && lv(D.cl[i]) > 3);
  return `<svg class="shape" viewBox="0 0 100 76" aria-hidden="true"><path d="M${r.ring.map(q).join("L")}Z"/>${P.map(i => { const [cx, cy] = q(PT[i]).split(" "); return `<circle cx="${cx}" cy="${cy}" r="${[1.7, 1.5, 1.1][GR[i]]}"/>`; }).join("")}</svg>`;
}
