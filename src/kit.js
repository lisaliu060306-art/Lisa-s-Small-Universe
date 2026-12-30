import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const TAU = Math.PI * 2, { sin, cos, abs, max, min, sqrt, floor, hypot, PI, atan2 } = Math;
let seed = 1; export const reseed = s => { seed = (s % 2147483646) + 1; for (let i = 0; i < 4; i++) rnd(); };
export const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
export const ra = (a, b) => a + rnd() * (b - a), pick = a => a[floor(rnd() * a.length)];
const h2 = (x, z) => { const s = sin(x * 127.1 + z * 311.7) * 43758.5453; return s - floor(s); };
export const n2 = (x, z) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
export const fb = (x, z) => n2(x, z) * .55 + n2(x * 2.1, z * 2.1) * .28 + n2(x * 4.3, z * 4.3) * .17;
export const ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const c0 = new THREE.Color(), c1 = new THREE.Color();
export const mix = (a, b, t) => '#' + c0.set(a).lerp(c1.set(b), t).getHexString();
export const dk = (c, t = .2) => mix(c, '#3a2b3c', t), lt = (c, t = .3) => mix(c, '#fffaf0', t);

// surface codes read by the ink shader
export const BR = 1, TI = 2, WI = 3, LE = 4, ST = 5, WO = 6;
export class Kit {
  constructor() { this.s = []; this.g = []; this.w = []; this.m = new THREE.Matrix4(); this.st = []; this.o = new THREE.Object3D(); this.F = []; this.lq = 0; }
  at(x, y, z, ry, sc, fn) { this.st.push(this.m.clone()); const o = this.o; o.position.set(x, y, z); o.rotation.set(0, ry || 0, 0); if (Array.isArray(sc)) o.scale.set(...sc); else o.scale.setScalar(sc || 1); o.updateMatrix(); this.m.multiply(o.matrix); fn(); this.m = this.st.pop(); return this; }
  add(geo, c, x = 0, y = 0, z = 0, o = {}) {
    const d = this.o; d.position.set(x, y, z); d.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); const s = o.s || 1; if (Array.isArray(s)) d.scale.set(...s); else d.scale.setScalar(s); d.updateMatrix();
    const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(d.matrix).applyMatrix4(this.m);
    const n = g.attributes.position.count, col = new Float32Array(n * 3), tx = new Float32Array(n).fill(o.tx || 0);
    if (g.attributes.color) col.set(g.attributes.color.array); else { c0.set(c); for (let i = 0; i < n; i++) { col[i * 3] = c0.r; col[i * 3 + 1] = c0.g; col[i * 3 + 2] = c0.b; } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('tx', new THREE.BufferAttribute(tx, 1)); g.deleteAttribute('uv');
    (o.glow ? this.g : o.wet ? this.w : this.s).push(g); return this;
  }
  b(w, h, d, c, x = 0, y = 0, z = 0, o) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, o); }
  cy(r1, r2, h, n, c, x = 0, y = 0, z = 0, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y + h / 2, z, o); }
  co(r, h, n, c, x = 0, y = 0, z = 0, o) { return this.add(new THREE.ConeGeometry(r, h, n), c, x, y + h / 2, z, o); }
  py(w, h, c, x = 0, y = 0, z = 0, o = {}) { return this.at(x, y, z, o.ry || 0, 1, () => this.co(w * .7071, h, 4, c, 0, 0, 0, { ...o, ry: PI / 4 })); }
  sp(r, c, x = 0, y = 0, z = 0, o = {}) { if (this.lq) { if (o.d === 0) return this; o = { ...o, d: Math.min(1, o.d ?? 1) }; } return this.add(new THREE.IcosahedronGeometry(r, o.d ?? 2), c, x, y, z, o); }
  rk(r, c, x, y, z, o = {}) { return this.sp(r, c, x, y, z, { d: 0, ry: rnd() * 6, s: [1, ra(.6, 1), ra(.8, 1.2)], ...o }); }
  hd(r, c, x = 0, y = 0, z = 0, o) { return this.add(new THREE.SphereGeometry(r, 24, 10, 0, TAU, 0, PI / 2), c, x, y, z, o); }
  la(pts, c, x = 0, y = 0, z = 0, o = {}) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), o.n || 20), c, x, y, z, o); }
  on(r, c, x = 0, y = 0, z = 0, o = {}) { const p = [[.72, 0], [.98, .3], [1.04, .62], [.86, 1.02], [.5, 1.36], [.2, 1.66], [.05, 2]].map(q => [q[0] * r, q[1] * r]); this.la(p, c, x, y, z, o); return this.cy(.03 * r, .05 * r, .5 * r, 5, '#d9b04a', x, y + 1.9 * r, z); }
  tu(p, r, c, o = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), this.lq ? Math.ceil((o.sg || 24) / 3) : o.sg || 24, r, this.lq ? 4 : o.n || 6), c, 0, 0, 0, o); }
  ln(a, b, r, c, o = {}) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = new THREE.CylinderGeometry(o.r2 ?? r, r, A.distanceTo(B), o.n || 5); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.applyQuaternion(q); return this.add(g, c, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, o); }
  ex(pts, d, c, x, y, z, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of o.holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); return this.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, x, y, z, o); }
  // arched opening, dark or lit, facing +z before ry
  ar(w, h, c, x, y, z, o = {}) { const r = w / 2, p = [[-r, 0], [r, 0], [r, h - r]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * PI, k = o.pt ? 1.35 : 1; p.push([r * cos(a), h - r + r * k * sin(a)]); } return this.ex(p, .06, c, x, y, z, o); }
  // wall with real arches cut through
  aw(L, H, D, n, c, x, y, z, o = {}) { const hs = [], cw = L / n, r = cw * (o.k || .36), hh = o.h || H * .75; for (let i = 0; i < n; i++) { const m = -L / 2 + cw * (i + .5), p = [[m - r, .001], [m + r, .001], [m + r, hh - r]]; for (let j = 1; j <= 8; j++) p.push([m + r * cos(j / 8 * PI), hh - r + r * sin(j / 8 * PI)]); hs.push(p.reverse()); } return this.ex([[-L / 2, 0], [L / 2, 0], [L / 2, H], [-L / 2, H]], D, c, x, y, z, { tx: BR, holes: hs, ...o }); }
  cr(w, d, h, c, x, y, z, o = {}) { // crenellations round a rectangle
    const s = .34; for (const [L, a, off] of [[w, 0, d / 2], [w, PI, d / 2], [d, PI / 2, w / 2], [d, -PI / 2, w / 2]]) this.at(x, y, z, a, 1, () => { const n = max(2, floor(L / .62)); for (let i = 0; i < n; i++) this.b(s, h || .34, .16, c, -L / 2 + (i + .5) * L / n, 0, off - .08, o); }); return this; }
  ga(w, d, h, c, x, y, z, o = {}) { return this.at(x, y, z, o.ry || 0, 1, () => this.ex([[-w / 2, 0], [w / 2, 0], [0, h]], d, c, 0, 0, -d / 2, { tx: TI, ...o, ry: 0 })); }
  hip(w, d, h, c, x, y, z, o = {}) { // curved eastern roof with lifted corners
    const g = new THREE.PlaneGeometry(2, 2, 16, 16).toNonIndexed(), p = g.attributes.position, m = min(w, d) / 2, k = o.cv ?? 1.5, li = o.lift ?? .35;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), e = min(1, min((1 - abs(u)) * w / 2, (1 - abs(v)) * d / 2) / m); p.setXYZ(i, u * w / 2, h * e ** k + li * h * (abs(u) * abs(v)) ** 6, -v * d / 2); }
    g.computeVertexNormals(); this.add(g, c, x, y, z, { tx: TI, ...o }); return o.nr || w === d ? this : this.b(abs(w - d) + .1, .16, .16, dk(c), x, y + h - .04, z, { ry: w > d ? 0 : PI / 2 });
  }
  hf(S, n, f, col, o = {}) { // height field
    if (this.lq) n = Math.ceil(n * .42); this.F.push([o.x || 0, o.z || 0, S / 2, (o.D || S) / 2, f, col]);
    const g = new THREE.PlaneGeometry(S, o.D || S, n, n); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i) + (o.x || 0), p.getZ(i) + (o.z || 0)));
    const t = g.toNonIndexed(), q = t.attributes.position, C = new Float32Array(q.count * 3); t.computeVertexNormals(); const N = t.attributes.normal;
    for (let i = 0; i < q.count; i += 3) { const X = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, Y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3, Z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3; c0.set(typeof col === 'string' ? col : col(X + (o.x || 0), Y, Z + (o.z || 0), N.getY(i))); for (let j = 0; j < 3; j++) C.set([c0.r, c0.g, c0.b], (i + j) * 3); }
    t.setAttribute('color', new THREE.BufferAttribute(C, 3)); return this.add(t, null, o.x || 0, 0, o.z || 0, o);
  }
  // a cloud of small leaves whose light follows the rounded crown
  leaves(L, size, cols) { const V = [], N = [], C = [], c = new THREE.Color(); for (const [cx, cy, cz, r, n, sy] of L) for (let i = 0; i < n; i++) { const a = rnd() * TAU, u = rnd() * 2 - 1, q = sqrt(1 - u * u), R = r * (.62 + .42 * rnd()), nx = q * cos(a), nz = q * sin(a), x = cx + nx * R, y = cy + u * R * sy, z = cz + nz * R, S = size * (.6 + rnd() * .8), A = rnd() * TAU, B = rnd() * 2 - 1, D = sqrt(1 - B * B), ux = D * cos(A) * S, uy = B * S, uz = D * sin(A) * S, A2 = rnd() * TAU, vx = cos(A2) * S * .55, vy = (rnd() - .5) * S * .8, vz = sin(A2) * S * .55; V.push(x - ux, y - uy, z - uz, x + vx, y + vy, z + vz, x + ux, y + uy, z + uz, x - ux, y - uy, z - uz, x + ux, y + uy, z + uz, x - vx, y - vy, z - vz); c.set(pick(cols)); const k = .55 + .5 * (u * .5 + .5) + rnd() * .16; for (let j = 0; j < 6; j++) { N.push(nx, u * .8 + .35, nz); C.push(c.r * k, c.g * k, c.b * k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return this.add(g, null, 0, 0, 0, { tx: 11 }); }
  tree(x, y, z, s = 1, t = 't') {
    if (!this.lq && t !== 'p') return this.at(x, y, z, rnd() * 6, s, () => { const bark = t === 'l' ? '#4a3238' : '#5a4236';
      if (t === 'y') { this.cy(.05, .08, .5, 5, bark); const L = []; for (let i = 0; i < 7; i++) L.push([0, .5 + i * .42, 0, .4 * sin((i + 1.4) / 8.4 * PI) + .05, 26, 1.1]); this.cy(.03, .2, 2.7, 6, '#2f4632', 0, .4, 0, { tx: LE }).leaves(L, .15, ['#3f5f3c', '#4f7345', '#5f834c']); }
      else if (t === 'f') { this.cy(.03, .1, 2.6, 6, bark); const L = []; for (let i = 0; i < 7; i++) L.push([0, .55 + i * .34, 0, .82 * (1 - i / 7.6), 30 - i * 3, .3]); this.co(.42, 2.1, 7, '#2a4238', 0, .5, 0, { tx: LE }).leaves(L, .17, ['#35564a', '#446a55', '#577d5c', '#2f4d44']); }
      else { const P = t === 'l' ? ['#f7bfd0', '#fbd9e2', '#ee9fb9', '#fff0f2'] : t === 'o' ? ['#e39a3c', '#cf6a34', '#edc255', '#b8482c'] : pick([['#6f9448', '#88a852', '#54793e', '#a2b85c'], ['#5f8a50', '#7a9f58', '#476f45', '#94b060'], ['#7f9a44', '#98ad50', '#5f7c3c', '#b5bc62']]); const n = 5 + floor(rnd() * 3), L = [], l = ra(-.12, .12); this.tu([[0, 0, 0], [l, .6, l * .5], [l * 1.6, 1.15, 0]], .085, bark, { sg: 6, n: 6 }); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(), q = i ? ra(.38, .68) : 0, h = i ? ra(1.15, 1.75) : 2; L.push([cos(a) * q, h, sin(a) * q, ra(.4, .58), 44, .78]); if (i < 4) this.ln([l, .8, 0], [cos(a) * q * .7, h - .1, sin(a) * q * .7], .035, bark, { n: 4, r2: .015 }); this.sp(.3, dk(P[2], .3), cos(a) * q, h, sin(a) * q, { d: 0, tx: LE }); } this.leaves(L, .17, P); } });
    if (this.lq && rnd() > .3) return this;
    return this.at(x, y, z, rnd() * 6, s, () => {
      if (t === 'y') { this.cy(.07, .09, .4, 5, '#6b4b3a'); this.sp(.42, pick(['#4e6b45', '#5a7a4c']), 0, 1.6, 0, { s: [1, 3.2, 1], d: 2, tx: LE }); }
      else if (t === 'f') { this.cy(.07, .11, .5, 5, '#6b4b3a'); for (let i = 0; i < 4; i++) this.co(.75 - i * .15, .8, 8, ['#3f6250', '#4b7259', '#588263', '#69946f'][i], 0, .35 + i * .48, 0, { ry: i, tx: LE }); }
      else if (t === 'p') { const b = ra(-.4, .4); this.tu([[0, 0, 0], [b * .3, 1.2, 0], [b, 2.5, 0]], .09, '#9a7650', { sg: 6, n: 6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, l = ra(.9, 1.2); const P = [[b, 2.5, 0], [b + cos(a) * l * .5, 2.78, sin(a) * l * .5], [b + cos(a) * l, 2.2 + rnd() * .2, sin(a) * l]]; this.at(0, 0, 0, 0, 1, () => { this.ln(P[0], P[1], .1, pick(['#5f9150', '#73a457', '#4d7f4b']), { n: 3, r2: .2 }); this.ln(P[1], P[2], .2, pick(['#5f9150', '#73a457', '#4d7f4b']), { n: 3, r2: .02 }); }); } this.sp(.12, '#8a5f3a', b + .1, 2.4, .1, { d: 0 }); }
      else { const C = t === 'l' ? ['#f5b3c5', '#f9cbd6', '#ee9db6'] : t === 'o' ? ['#e09a48', '#cf6f3c', '#e8bd58'] : ['#6f9a55', '#82ab5f', '#5b864d']; this.cy(.07, .13, 1, 6, '#73503e'); for (let i = 0; i < 6; i++) this.sp(ra(.36, .55), pick(C), cos(i * 1.2) * .42, 1.25 + (i % 3) * .28, sin(i * 1.2) * .42, { d: 1, tx: LE }); }
    });
  }
  boat(x, y, z, ry, s, c, sail) { return this.at(x, y, z, ry, s, () => { this.add(new THREE.CylinderGeometry(.5, .3, .4, 12), c, 0, .12, 0, { s: [2, 1, .8] }); this.cy(.45, .45, .04, 12, '#c9a070', 0, .3, 0, { s: [2, 1, .8] }); if (sail) { this.cy(.03, .04, 2.2, 5, '#6b4b3a', 0, .3, 0); this.ex([[.06, .5], [1, .5], [.06, 2.2]], .03, sail === 1 ? '#fbf5e6' : sail, 0, 0, 0); this.ex([[-.06, .6], [-.7, .6], [-.06, 1.9]], .03, sail === 1 ? '#f3ead4' : sail, 0, 0, 0); } else this.b(.7, .3, .5, '#f3ead4', -.1, .3, 0); }); }
  done(mat, lit) {
    const out = new THREE.Group(); for (const [l, m] of [[this.s, mat], [this.g, lit]]) { if (!l.length) continue; const g = mergeGeometries(l.map(q => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color', 'tx'].includes(k)) q.deleteAttribute(k); return q; })); const M = new THREE.Mesh(g, m); M.castShadow = M.receiveShadow = m === mat; out.add(M); } this.s = []; this.g = []; return out;
  }
}
Kit.G = THREE; Kit.M = THREE.Matrix4;
