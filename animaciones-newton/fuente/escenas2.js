// Diez escenas más. Todas usan un número de cuadros múltiplo de 8 (hojas de 8 columnas)
const { Lienzo } = require('./motor.js');
const N = require('./newton.js');
const { manzana, estrella, azar, lerp, sua } = require('./escenas.js').util;
const PI2 = Math.PI * 2, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = Math.round;
const piso = (c, x, w, y) => c.capa(l => l.rect(x, y, w, 3, 'T').rect(x, y + 2, w, 1, 't'));
const pasto = (c, x, w, y) => { c.capa(l => { l.rect(x, y, w, 5, 'E').rect(x, y + 4, w, 2, 'D'); for (let i = 0; i < w / 5; i++) l.px(x + 2 + azar(i + 3) * (w - 4), y + azar(i + 60) * 4, 'e'); }); };
const reposo = (x, y) => [[x + 12, y + 21], [x + 15, y + 27], [x + 15, y + 30]], reposoL = (x, y) => [[x + 4, y + 21], [x, y + 27], [x, y + 30]];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const corazon = (c, x, y) => c.capa(l => l.spr(['AA.AA', 'AHAAA', 'AAAAA', '.AAA.', '..A..'], R(x), R(y)));
const mesaDe = (c, x, w, y, suelo) => c.capa(l => l.rect(x, y, w, 5, 'O').rect(x, y, w, 1, 'G').rect(x, y + 4, w, 1, 'o').rect(x + 3, y + 5, 4, suelo - y - 5, 'O').rect(x + 3, y + 5, 1, suelo - y - 5, 'o').rect(x + w - 7, y + 5, 4, suelo - y - 5, 'O').rect(x + w - 7, y + 5, 1, suelo - y - 5, 'o'));

/* 6. El telescopio reflector: se mira por un lado del tubo */
function telescopio() {
  const W = 144, H = 104, cs = [], TOT = 96, nx = 40, ny = 57, suelo = 96;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), k = Math.floor(f / 32), g = f % 32, cx = 112, cy = 27;
    for (let i = 0; i < 16; i++) { const x = R(4 + azar(i) * 82), y = R(4 + azar(i + 30) * 46), q = (f + i * 7) % 24; if (i % 3 === 0 && q < 4) estrella(c, x, y, 1); else c.px(x, y, q < 12 ? 'x' : 'M'); }
    const u = (f - 40) / 10; if (u > 0 && u < 1) for (let i = 0; i < 9; i++) c.px(lerp(8, 70, u) - i * 1.6, lerp(6, 30, u) - i * 0.62, i < 2 ? 'X' : i < 5 ? 'Y' : 'y');
    pasto(c, 6, 104, suelo);
    const ve = g < 25, asombro = g >= 25;
    N.dePie(c, nx, ny, { ojos: ve ? (g === 12 ? 'feliz' : 'der') : 'sorpresa', boca: asombro ? 'o' : 'sonrisa', cabezaX: ve ? 4 : 0, cabezaY: ve ? 1 : 0, cerca: reposoL(nx, ny), lejos: null });
    // trípode y tubo
    c.capa(l => { l.line(72, 78, 64, suelo - 1, 'T', 2).line(72, 78, 82, suelo - 1, 'T', 2).line(72, 78, 73, suelo - 1, 't', 2); l.disc(72, 79, 3, 'y'); });
    c.capa(l => { l.line(64, 86, 84, 56, 'O', 9); l.line(62, 83, 81, 54, 'G', 2); l.line(67, 89, 87, 59, 'o', 2); });
    c.capa(l => { l.line(80, 53, 90, 60, 'Y', 3); l.line(61, 82, 70, 88, 'y', 3); });
    c.capa(l => { l.line(72, 65, 63, 66, 'M', 3); l.rect(61, 64, 2, 5, 'm'); });
    N.brazo(c, [[nx + 12, ny + 21], [nx + 18, ny + 26], [nx + 23, asombro ? ny + 22 : ny + 18]]);
    // lo que ve: se abre un círculo y cambia de astro
    const r = R(20 * sua(lim(g / 5)) * (1 - sua(lim((g - 28) / 4)))) ;
    if (r > 3) {
      for (let i = 0; i < 3; i++) c.px(lerp(92, 98, i / 2), lerp(54, 48, i / 2), 'Y');
      const m = new Lienzo(W, H); m.disc(cx, cy, r, 'K');
      const v = new Lienzo(W, H); v.rect(0, 0, W, H, 'b'); for (let i = 0; i < 14; i++) v.px(cx - 19 + azar(i + 80) * 38, cy - 19 + azar(i + 99) * 38, 'x');
      const d = R((g - 16) * 0.15);
      if (k === 0) { v.disc(cx + d, cy, 12, 'L').disc(cx + d + 3, cy + 2, 10, 'x'); [[-4, -5, 2], [4, -2, 3], [-3, 5, 2], [6, 6, 1], [-7, 1, 1]].forEach(([i, j, q]) => v.disc(cx + d + i, cy + j, q, 'M')); }
      if (k === 1) { v.disc(cx + d, cy, 8, 'G').rect(cx + d - 8, cy - 3, 17, 2, 'F').rect(cx + d - 7, cy + 3, 15, 1, 'F'); for (let a = 0; a < PI2; a += 0.03) { const x = 15 * Math.cos(a), y = 4.5 * Math.sin(a) - x * 0.25; if (Math.sin(a) > -0.1 || Math.hypot(x, y) > 9) v.px(cx + d + x, cy + y, 'W').px(cx + d + x * 0.87, cy + y * 0.87, 'w'); } }
      if (k === 2) { v.disc(cx, cy, 9, 'w'); [-6, -2, 2, 6].forEach((j, i) => { const w = Math.floor(Math.sqrt(96 - j * j)); v.rect(cx - w, cy + j, w * 2 + 1, 2, i % 2 ? 'O' : 'F'); }); v.rect(cx + 2, cy + 3, 4, 2, 'A'); [14, 17, 12, 18].forEach((q, i) => { const a = g * (0.16 - i * 0.03) + i * 1.9; if (Math.sin(a) > 0 || Math.abs(q * Math.cos(a)) > 10) v.px(cx + q * Math.cos(a), cy + i - 1, 'X').px(cx + q * Math.cos(a) + 1, cy + i - 1, 'X'); }); }
      for (let i = 0; i < m.d.length; i++) if (m.d[i]) c.d[i] = v.d[i];
      for (let a = 0; a < PI2; a += 0.015) { c.px(cx + (r + 1) * Math.cos(a), cy + (r + 1) * Math.sin(a), 'Y').px(cx + (r + 2) * Math.cos(a), cy + (r + 2) * Math.sin(a), 'y'); }
    }
    cs.push(c);
  }
  return cs;
}

/* 7. El paseo: ciclo de caminata con la manzana al aire */
function paseo() {
  const W = 96, H = 72, cs = [], TOT = 32, nx = 38, ny = 22, suelo = 64;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), p = f / 16;
    c.rect(0, suelo, W, 5, 'E').rect(0, suelo + 4, W, 2, 'D').rect(0, suelo - 1, W, 1, 'K').rect(0, suelo + 6, W, 1, 'K');
    for (let t = -1; t < 4; t++) { const x = t * 32 - f; c.rect(x + 5, suelo + 1, 3, 1, 'e').rect(x + 17, suelo + 2, 2, 1, 'e').rect(x + 26, suelo, 1, 2, 'e'); c.capa(l => l.rect(x + 12, suelo - 3, 1, 3, 'e').rect(x + 14, suelo - 2, 1, 2, 'e')); if (t % 2) c.px(x + 23, suelo - 3, 'Y'); else c.px(x + 23, suelo - 3, 'Y'); c.rect(x + 23, suelo - 2, 1, 2, 'D'); }
    const pie = q => { q = ((q % 1) + 1) % 1; return q < 0.5 ? [4 - 16 * q, 0] : [-4 + 16 * (q - 0.5), -3 * Math.sin((q - 0.5) * PI2)]; };
    const bot = Math.abs(Math.sin(p * PI2)) > 0.7 ? -1 : 0, y = ny + bot;
    const pierna = (q, k1, k2) => c.capa(l => { const [dx, dy] = pie(q), hx = nx + 8, hy = y + 29, fx = hx + dx, fy = suelo - 2 + dy, kx = (hx + fx) / 2 + 1.5, ky = (hy + fy) / 2; l.line(hx, hy, kx, ky, k1, 4).line(kx, ky, fx, fy - 2, k2, 3); l.rect(R(fx) - 1, R(fy) - 1, 6, 2, 'O').px(R(fx) + 1, R(fy) - 1, 'Y'); });
    const s = Math.cos(p * PI2);
    N.brazo(c, [[nx + 12, y + 21], [nx + 13 - s * 2, y + 26], [nx + 14 - s * 5, y + 29]], 'lejos');
    pierna(p + 0.5, 'b', 'x'); pierna(p, 'B', 'X');
    c.capa(l => l.spr(N.TORSO, nx, y + 17).spr(['.rRRRRRRRRRRRRR.', 'rrRRRRRRRRRRRRR.', 'rrrRRrrRRRRrrRR.'], nx - (s > 0 ? 1 : 0), y + 28));
    const u = (f % 16) / 16, t = lim((u - 0.12) / 0.76), alto = u > 0.12 && u < 0.88, hy = alto ? y + 20 : y + 18;
    N.cabeza(c, nx, y, f === 20 ? 'cerrados' : alto && t > 0.25 && t < 0.75 ? 'arriba' : 'der', 'sonrisa');
    N.brazo(c, [[nx + 12, y + 21], [nx + 17, y + 26], [nx + 22, hy]]);
    manzana(c, nx + 24, hy - 6 - 4 * 18 * t * (1 - t) * (alto ? 1 : 0));
    cs.push(c);
  }
  return cs;
}

/* 8. Acción y reacción: lanza balas de cañón y el carrito retrocede */
function reaccion() {
  const W = 160, H = 76, cs = [], TOT = 136, suelo = 68, tiros = [12, 26, 40], vel = [0, -0.7, -1.5, -2.5];
  let x = 92; const X = [];
  for (let f = 0; f < TOT; f++) { X.push(x); const n = tiros.filter(t => f >= t).length; if (f < 78) x += vel[n]; else { const u = (f + 1 - 78) / 54; x = lerp(178, 92, 1 - (1 - lim(u)) ** 2); } if (f === 77) x = 178; }
  const balas = tiros.map(t => ({ t, x0: X[t] + 26 }));
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), cxx = R(X[f]), nx = cxx, ny = 20, n = f < 78 ? tiros.filter(t => f >= t).length : 0;
    c.rect(0, suelo, W, 3, 'M').rect(0, suelo + 2, W, 1, 'm').rect(0, suelo - 1, W, 1, 'K').rect(0, suelo + 3, W, 1, 'K'); for (let i = 4; i < W; i += 14) c.capa(l => l.rect(i, suelo + 4, 6, 2, 'T'));
    const prox = tiros.find(t => f < t && f >= t - 8), tras = tiros.find(t => f >= t && f < t + 5), v = f < 78 ? vel[n] : 0;
    const a = prox !== undefined ? lim((f - prox + 8) / 5) : 0;
    const bala = (px, py) => c.capa(l => { px = R(px); py = R(py); l.disc(px, py, 3, 'm').disc(px - 1, py - 1, 1, 'L'); });
    const man = prox !== undefined ? [nx + lerp(21, 15, a), ny + lerp(29, 25, a)] : tras !== undefined ? [nx + 22, ny + 20] : [nx + 15, ny + 29];
    N.dePie(c, nx, ny, { ojos: tras !== undefined ? 'cerrados' : f < 78 && n ? (n === 3 ? 'sorpresa' : 'der') : f > 130 ? 'cerrados' : 'der', boca: n === 3 ? 'o' : tras !== undefined ? 'plana' : 'sonrisa', cabezaX: tras !== undefined ? -1 : 0, lejos: reposoL(nx, ny), cerca: [[nx + 12, ny + 21], prox !== undefined ? [nx + lerp(18, 16, a), ny + 28] : [nx + 17, ny + (tras !== undefined ? 21 : 26)], man] });
    if (prox !== undefined) bala(man[0] + (a < 0.5 ? 3 : 1), man[1] - 5);
    // carrito
    c.capa(l => l.rect(nx - 10, 59, 40, 3, 'R').rect(nx - 10, 59, 40, 1, 'Q').rect(nx - 10, 61, 40, 1, 'r'));
    const pila = 3 - n - (prox !== undefined ? 1 : 0); for (let i = 0; i < pila; i++) bala(nx - 6 + (i === 2 ? 3.5 : i * 7) - 1, i === 2 ? 50 : 56);
    [nx - 4, nx + 23].forEach(w => { c.capa(l => l.disc(w, suelo - 4, 3, 'O')); const g = X[f] / 3.6; c.line(w - 2 * Math.cos(g), suelo - 4 - 2 * Math.sin(g), w + 2 * Math.cos(g), suelo - 4 + 2 * Math.sin(g), 'Y'); });
    balas.forEach(b => { const q = f - b.t; if (q >= 0 && q < 40) { const px = b.x0 + 4.2 * q, py = 38 - 1.2 * q + 0.16 * q * q; let yy = py; if (py > suelo - 4) { const s = q - 18; yy = suelo - 4 - Math.abs(Math.sin(s * 0.4)) * 7 * Math.exp(-s * 0.08); } if (px < W + 5) bala(px, Math.min(yy, suelo - 4)); } });
    if (tras !== undefined) [0, 6, 12].forEach((d, i) => c.rect(nx + 32 + (f - tras) * 2, ny + 14 + d, 4 - i % 2, 1, 'Y'));
    if (v < 0) for (let i = 0; i < n; i++) c.rect(nx + 33 + ((f * 3 + i * 5) % 8), 58 + i * 3, 3 + n, 1, 'x');
    cs.push(c);
  }
  return cs;
}

/* 9. Inercia: tira del mantel y la vajilla se queda */
function mantel() {
  const W = 136, H = 80, cs = [], TOT = 72, nx = 12, ny = 32, suelo = 71, mesa = 47, mx = 52, mw = 76;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), t = lim((f - 20) / 5), pre = lim((f - 13) / 5), fin = lim((f - 62) / 8);
    piso(c, 4, 128, suelo); mesaDe(c, mx, mw, mesa, suelo);
    const mano = t < 1 ? [nx + lerp(lerp(24, 26, pre), 12, t), ny + lerp(22, 14, t)] : fin > 0 ? [nx + lerp(12, 24, fin), ny + lerp(14, 22, fin)] : [nx + 14, ny + 13 + ((f >> 2) % 2)];
    const tela = (x, y, k) => ((R(x / 4) + R(y / 3)) % 2 ? (k ? 'X' : 'x') : 'A');
    const ver = f >= 62 ? fin : 1, dib = (i, j) => ver >= 1 || ((i * 3 + j * 5) % 8) / 8 < ver;
    const der = lerp(mx + mw + 1, mx - 8, t * t), corre = R(t * t * 80);
    if ((f < 25 || f >= 62)) c.capa(l => {
      for (let i = mx - 1; i < (f >= 62 ? mx + mw + 1 : der); i++) for (let j = 0; j < 9 + (Math.floor((i + corre) / 4) % 2); j++) if (dib(i, j)) l.px(i, mesa - 1 + j, tela(i + corre, j, j < 2));
      const h = f >= 62 ? mano : mano; if (f < 25 || fin > 0.5) l.line(h[0] + 2, h[1] + 1, mx - 1, mesa + 1, 'A', 3).line(h[0] + 4, h[1] + 3, mx - 1, mesa + 3, 'X', 1);
    }, f < 62 || fin >= 1);
    // vajilla: solo tiembla un píxel
    const b = t > 0 && f < 30 ? (f % 2 ? 1 : 0) : 0, y = mesa - 2;
    c.capa(l => l.rect(62 + b, y - 15, 5, 15, 'D').rect(63 + b, y - 20, 3, 6, 'D').rect(63 + b, y - 21, 3, 2, 'T').rect(63 + b, y - 14, 1, 10, 'e').rect(62 + b, y - 9, 5, 4, 'W'));
    c.capa(l => l.rect(76, y - 1, 17, 1, 'L').rect(79, y, 11, 1, 'x')); manzana(c, 84 - b, y - 4);
    c.capa(l => l.rect(100 + b, y - 8, 7, 5, 'C').rect(101 + b, y - 7, 5, 3, 'A').rect(103 + b, y - 3, 1, 3, 'C').rect(101 + b, y, 5, 1, 'C'));
    c.capa(l => l.rect(114, y - 10, 4, 10, 'W').rect(117, y - 10, 1, 10, 'w').rect(112, y, 8, 1, 'y')); c.spr(f % 4 < 2 ? ['.F.', '.Y.', 'FXF'] : ['F..', '.YF', 'FXF'], 114 - (t > 0 && f < 32 ? 1 : 0), y - 14);
    const feliz = f >= 28 && f < 62;
    N.dePie(c, nx - (t > 0 && f < 62 ? 2 : 0), ny, { ojos: t > 0 && t < 1 ? 'cerrados' : feliz ? (f < 34 ? 'sorpresa' : 'feliz') : f === 8 ? 'cerrados' : 'der', boca: t > 0 && t < 1 ? 'plana' : feliz ? 'sonrisa' : 'normal', cabezaX: pre && !t ? 1 : 0, lejos: [[nx + 12, ny + 21], [nx + 17, ny + 23], [mano[0], mano[1] + 2]] });
    if (f >= 23 && fin < 1) c.capa(l => { const q = 1 - fin, hx = R(mano[0]) + 2, hy = R(mano[1]) + 2; for (let i = -4; i <= 5; i++) for (let j = -2; j < 17 - Math.abs(i) + ((i + f) % 3 === 0 ? 1 : 0); j++) if (q === 1 || ((i * 3 + j * 5 + 80) % 8) / 8 < q) l.px(hx + i, hy + j, tela(hx + i + 2, j, true)); }, fin === 0);
    N.brazo(c, [[nx + 4, ny + 21], [nx + 9, ny + 26], [mano[0] - 1, mano[1] + 3]]);
    if (feliz && f > 33) [[-4, 2], [24, -3], [8, -8]].forEach(([i, j], k) => estrella(c, nx + i, ny + j, ((f >> 1) + k) % 3));
    cs.push(c);
  }
  return cs;
}

/* 10. La pluma y la manzana: con aire la pluma se retrasa, en el vacío llegan juntas */
function vacio() {
  const W = 124, H = 104, cs = [], TOT = 88, nx = 8, ny = 56, suelo = 95, arriba = 18, abajo = 81, tubos = [58, 92];
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), t = f - 12, sube = sua(lim((f - 70) / 12)); piso(c, 2, 120, suelo);
    const cae = (T) => t < 0 ? 0 : lim((t / T) ** 2);
    const ym = f < 70 ? lerp(arriba, abajo, cae(14)) : lerp(abajo, arriba, sube);
    const lento = t < 0 ? 0 : lim(t / 48), pl = [f < 70 ? lerp(arriba, abajo, lento) : ym, ym], vaiven = t > 0 && lento < 1 && f < 70 ? Math.sin(t * 0.32) * 3 : 0;
    const baja = lim((f - 8) / 3) * (1 - lim((f - 68) / 4));
    // palanca
    c.capa(l => l.rect(nx + 21, suelo - 12, 8, 12, 'M').rect(nx + 21, suelo - 12, 8, 1, 'L')); const pa = [nx + 25 + lerp(-2, 5, baja), suelo - 23 + baja];
    c.capa(l => l.line(nx + 25, suelo - 12, pa[0], pa[1], 'm', 2)); c.capa(l => l.disc(pa[0], pa[1], 1, 'A'));
    tubos.forEach((x, i) => {
      c.capa(l => l.rect(x - 4, suelo - 8, 30, 8, 'O').rect(x - 4, suelo - 8, 30, 1, 'G').rect(x - 4, suelo - 1, 30, 1, 'o').rect(x - 1, 8, 24, 3, 'y').rect(x - 1, 8, 24, 1, 'Y'));
      c.rect(x, 11, 22, suelo - 20, 'b'); c.rect(x - 1, 11, 1, suelo - 20, 'C').rect(x + 22, 11, 1, suelo - 20, 'C').rect(x + 2, 14, 1, suelo - 30, 'c').rect(x + 2, 20, 1, 6, 'X');
      if (i === 0) for (let k = 0; k < 16; k++) c.px(x + 4 + ((azar(k) * 16 + f * (k % 2 ? 0.25 : -0.25) + 64) % 16), 13 + azar(k + 20) * 68, 'N');
      else { c.capa(l => l.rect(x + 23, suelo - 6, 5, 2, 'M')); }
      manzana(c, x + 7, ym + 1);
      const px = R(x + 16 + (i === 0 ? vaiven : 0)), py = R(pl[i]), inc = i === 0 && vaiven > 1 ? 1 : 0;
      c.capa(l => l.spr(inc ? ['...XX', '.XXXx', 'XXxx.', 'x....'] : ['..X..', '.XXx.', '.XXx.', '.XXx.', '..x..', '..w..'], px - 2, py - 2));
    });
    if (f >= 25 && f < 33) [[-2, -3], [24, -3]].forEach(([i, j]) => c.line(tubos[1] + i, abajo + j, tubos[1] + i + Math.sign(i - 5) * 3, abajo + j - 3, 'Y'));
    const oj = f < 12 ? 'der' : f < 26 ? 'der' : f < 34 ? 'sorpresa' : f < 60 ? (f % 16 === 0 ? 'cerrados' : 'der') : 'feliz';
    const m = baja > 0 || f > 64 ? [pa[0] - 2, pa[1] + 2] : [nx + 20, ny + 22 + (f < 4 ? 0 : 0)];
    N.dePie(c, nx, ny, { ojos: oj, boca: f >= 26 && f < 34 ? 'o' : f >= 34 ? 'sonrisa' : 'normal', lejos: null, cerca: reposoL(nx, ny) });
    N.brazo(c, [[nx + 12, ny + 21], [nx + 16, ny + 25], [m[0] - 1, m[1]]]);
    cs.push(c);
  }
  return cs;
}

/* 11. El disco de Newton: al girar rápido, los siete colores se ven blancos */
function disco() {
  const W = 120, H = 84, cs = [], TOT = 96, nx = 10, ny = 35, suelo = 74, cx = 88, cy = 34, RR = 26, mx = 37, my = 58;
  let fi = 0; const A = 5 * PI2 / 48;
  for (let f = 0; f < TOT; f++) {
    const w = A * Math.sin(Math.PI * f / TOT) ** 2, c = new Lienzo(W, H); piso(c, 4, 112, suelo);
    const g3 = fi * 3, w3 = w * 3, blanco = sua(lim((w3 - 0.7) / 0.9));
    c.capa(l => l.rect(cx - 2, cy, 5, suelo - cy, 'O').rect(cx - 2, cy, 1, suelo - cy, 'o').rect(cx - 10, suelo - 3, 21, 3, 'O').rect(mx - 1, my, 3, suelo - my, 'O').rect(mx - 6, suelo - 3, 13, 3, 'O'));
    c.line(mx, my - 5, cx, cy - 4, 'w').line(mx, my + 5, cx, cy + 5, 'w');
    c.capa(l => { for (let j = -RR; j <= RR; j++) for (let i = -RR; i <= RR; i++) { const r = Math.hypot(i, j); if (r > RR - 0.2) continue; const a = ((Math.atan2(j, i) - g3) % PI2 + PI2 * 2) % PI2, k = Math.floor(a / PI2 * 7) % 7; const u = BAYER[(j + 28) % 4][(i + 28) % 4] / 16; l.px(cx + i, cy + j, u < blanco ? (r > RR - 2 ? 'x' : 'X') : String(k + 1)); } l.disc(cx, cy, 2, 'm'); });
    if (blanco > 0.9) for (let k = 0; k < 3; k++) { const a = -0.5 - k * 0.35 + (f % 4) * 0.08; c.px(cx + 20 * Math.cos(a), cy + 20 * Math.sin(a), 'C'); }
    c.capa(l => l.disc(mx, my, 5, 'M').disc(mx, my, 2, 'm')); const h = [mx + 5 * Math.cos(fi), my + 5 * Math.sin(fi)];
    c.capa(l => l.line(mx, my, h[0], h[1], 'm', 2));
    N.dePie(c, nx, ny, { ojos: blanco > 0.9 ? 'sorpresa' : f === 4 || f === 88 ? 'cerrados' : 'der', boca: blanco > 0.9 ? 'o' : f > 64 || f < 12 ? 'sonrisa' : 'normal', cerca: reposoL(nx, ny) });
    N.brazo(c, [[nx + 12, ny + 21], [nx + 17, ny + 26], [h[0] - 2, h[1]]]);
    if (blanco > 0.5) for (let k = 0; k < 8; k++) { const a = k / 8 * PI2 + (f >> 2) * 0.39, q = RR + 5; if (Math.sin(a) > 0.8) continue; c.line(cx + q * Math.cos(a), cy + q * Math.sin(a), cx + (q + 2) * Math.cos(a), cy + (q + 2) * Math.sin(a), k % 2 ? 'Y' : 'X'); }
    cs.push(c); fi += w;
  }
  return cs;
}

/* 12. Ley de enfriamiento: el té baja rápido al principio y despacio al final */
function enfriamiento() {
  const W = 128, H = 92, cs = [], TOT = 96, nx = 30, ny = 33, mesa = 60, suelo = 83;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), T = f < 14 ? lerp(0.06, 1, sua(lim((f - 4) / 9))) : Math.max(0.06, Math.exp(-(f - 14) / 17)), bebe = f >= 68 && f < 88, s = bebe ? sua(lim((f - 68) / 5)) * (1 - sua(lim((f - 83) / 5))) : 0;
    piso(c, 6, 118, suelo);
    c.capa(l => l.rect(nx - 5, ny + 12, 4, suelo - ny - 12, 'T').rect(nx - 5, ny + 12, 1, suelo - ny - 12, 't').rect(nx - 6, ny + 9, 6, 3, 'T').rect(nx - 4, mesa + 10, 17, 3, 'T').rect(nx - 4, mesa + 12, 17, 1, 't').rect(nx + 8, mesa + 13, 3, suelo - mesa - 13, 'T'));
    N.busto(c, nx, ny + 17, mesa + 5); N.sentado(c, nx, mesa + 5, suelo);
    N.cabeza(c, nx, ny + (bebe && s > 0.9 ? -1 : 0), s > 0.9 ? 'cerrados' : f >= 84 || f < 4 ? 'feliz' : f === 30 || f === 52 ? 'cerrados' : f < 44 ? 'der' : f < 66 ? 'abajo' : 'der', f >= 84 || f < 14 ? 'sonrisa' : 'normal');
    mesaDe(c, 10, 112, mesa, suelo);
    // termómetro
    c.capa(l => l.rect(101, 12, 7, mesa - 20, 'L').disc(104, mesa - 7, 5, 'L').rect(98, mesa - 2, 13, 2, 'O')); c.disc(104, mesa - 7, 3, 'A'); c.rect(103, 14, 3, mesa - 22, 'x'); const hh = R(T * 34); c.rect(103, mesa - 10 - hh, 3, hh + 2, 'A').px(103, mesa - 9 - hh, 'H'); for (let j = 0; j < 8; j++) c.rect(107, 16 + j * 4, j % 2 ? 1 : 2, 1, 'm');
    // tetera que sirve
    const sirve = f < 16, tp = sirve ? [lerp(82, 74, sua(lim(f / 4)) * (1 - sua(lim((f - 11) / 5)))), lerp(mesa - 9, mesa - 25, sua(lim(f / 4)) * (1 - sua(lim((f - 11) / 5))))] : [82, mesa - 9];
    const inc = sirve && f > 3 && f < 12 ? 1 : 0, tx = R(tp[0]), ty = R(tp[1]);
    c.capa(l => { l.disc(tx + 4, ty + 3, 5, 'n').rect(tx + 1, ty + 8, 7, 1, 'b').rect(tx + 3, ty - 4, 3, 2, 'Y').line(tx - 2, ty + 4 + inc, tx - 5, ty + (inc ? 3 : 0), 'n', 2).rect(tx + 10, ty, 2, 6, 'n').rect(tx + 2, ty, 2, 3, 'N'); });
    if (inc) c.line(tx - 6, ty + 4, 66, mesa - 8, 'O', 2);
    // taza
    const bx = R(lerp(60, nx + 16, s)), by = R(lerp(mesa - 8, ny + 11, s));
    c.capa(l => l.rect(bx, by, 11, 6, 'X').rect(bx + 1, by + 6, 9, 1, 'x').rect(bx + 11, by + 1, 2, 1, 'X').rect(bx + 12, by + 2, 1, 2, 'X').rect(bx + 11, by + 4, 1, 1, 'X').rect(bx + 1, by, 9, 1, 'O').rect(bx + 2, by + 3, 7, 1, 'N')); if (s < 0.1) c.capa(l => l.rect(57, mesa - 1, 17, 1, 'L'));
    if (f > 8 && s < 0.1) for (let k = 0; k < 3; k++) { const n = R(T * 22); for (let j = 0; j < n; j++) if ((j + f + k * 3) % 5 !== 0) c.px(bx + 2 + k * 3 + Math.sin(j * 0.5 + f * 0.35 + k) * 1.4, by - 3 - j, j < n * 0.6 ? 'X' : 'M'); }
    const m = s > 0 ? [bx + 1, by + 5] : f > 50 && f < 68 ? [56, mesa - 5 - (f >> 2) % 2] : [54, mesa - 3];
    N.brazo(c, [[nx + 12, ny + 21], [nx + 18, ny + 25], m]); N.brazo(c, [[nx + 4, ny + 21], [nx + 4, ny + 25], [nx + 12, mesa - 1]]);
    if (f >= 86 && f < 95) corazon(c, nx + 20, ny - 2 - (f - 86) * 0.7);
    cs.push(c);
  }
  return cs;
}

/* 13. El balde giratorio: al girar, la superficie del agua se curva */
function balde() {
  const W = 116, H = 108, cs = [], TOT = 96, nx = 26, ny = 60, suelo = 99, cx = 78, ba = 50, hb = 34, rb = 19;
  let fi = 0; const A = 6 * PI2 / 48;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), w = A * Math.sin(Math.PI * f / TOT) ** 2, curva = (w / A) ** 1.2; piso(c, 4, 108, suelo);
    c.capa(l => l.rect(50, 6, 4, suelo - 6, 'T').rect(50, 6, 1, suelo - 6, 't').rect(104, 6, 4, suelo - 6, 'T').rect(104, 6, 1, suelo - 6, 't').rect(46, 4, 66, 4, 'O').rect(46, 4, 66, 1, 'G'));
    // cuerda torcida y asa
    c.capa(l => { for (let y = 8; y < 34; y++) { const k = ((y + R(fi * 4)) % 6 + 6) % 6; l.rect(cx - 1, y, 3, 1, 'w').px(cx - 1 + (k >> 1), y, 'g'); } });
    c.capa(l => l.line(cx, 33, cx - rb, ba + 1, 'M', 1).line(cx, 33, cx + rb, ba + 1, 'M', 1));
    const an = j => R(rb - j * 0.14);
    c.capa(l => { for (let j = 0; j < hb; j++) l.rect(cx - an(j), ba + j, an(j) * 2 + 1, 1, 'b'); });
    for (let i = -rb + 1; i < rb; i++) { const u = i / rb, sup = R(13 + 11 * curva * (0.5 - u * u)); for (let j = sup; j < hb - 1; j++) if (Math.abs(i) < an(j)) c.px(cx + i, ba + j, j === sup ? 'X' : j === sup + 1 ? 'C' : j < sup + 8 ? 'N' : 'n'); }
    // duelas en movimiento, solo bordes y mitad inferior
    c.capa(l => { [2, hb - 5].forEach(j => l.rect(cx - an(j), ba + j, an(j) * 2 + 1, 2, 'y')); }, false);
    for (let k = 0; k < 8; k++) { const a = fi + k * PI2 / 8; if (Math.sin(a) > 0) { const x = R(cx + (rb - 2) * Math.cos(a)); for (let j = 0; j < hb; j++) if (Math.abs(x - cx) < an(j)) if (j < 2 || j > hb - 6 || j % 3 === 0) c.px(x, ba + j, 'o'); c.rect(x, ba + 2, 1, 2, 'Y'); if (Math.abs(x - cx) < an(hb - 4)) c.rect(x, ba + hb - 5, 1, 2, 'Y'); } }
    if (w > 0.25) { const q = f % 6; c.line(cx - 10 + q, ba + hb + 4, cx + 4 + q, ba + hb + 4, 'x'); c.line(cx + 4 + q, ba + hb + 4, cx + 2 + q, ba + hb + 2, 'x').line(cx + 4 + q, ba + hb + 4, cx + 2 + q, ba + hb + 6, 'x'); }
    const alto = curva > 0.75;
    N.dePie(c, nx, ny, { ojos: f === 10 || f === 80 ? 'cerrados' : alto ? (f < 52 ? 'sorpresa' : 'feliz') : 'der', boca: alto ? (f < 52 ? 'o' : 'sonrisa') : 'normal', cabezaX: alto ? 1 : 0, lejos: f < 14 || f > 88 ? [[nx + 12, ny + 21], [nx + 19, ny + 20], [cx - rb - 4, ba + 18]] : null, cerca: reposoL(nx, ny) });
    if (f >= 14 && f <= 88) N.brazo(c, alto ? [[nx + 12, ny + 21], [nx + 18, ny + 24], [nx + 19, ny + 15]] : reposo(nx, ny));
    cs.push(c); fi += w;
  }
  return cs;
}

/* 14. Malabares: cada manzana sigue una parábola */
function malabares() {
  const W = 96, H = 104, cs = [], TOT = 48, nx = 40, ny = 56, suelo = 95, P = 8, dw = 6, vuelo = 24 - dw;
  const mano = (lado, f) => { // lado 0 izquierda, 1 derecha: atrapa afuera y lanza adentro
    const fase = ((f - lado * P) % 16 + 16) % 16, s = lado ? 1 : -1; // en 0 lanza
    const u = fase < 16 - dw ? sua(fase / (16 - dw)) : 1 - sua((fase - 16 + dw) / dw); return [48 + s * lerp(13, 19, u), ny + 24 + (fase >= 16 - dw ? Math.sin((fase - 16 + dw) / dw * Math.PI) * 4 : 0)];
  };
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H); pasto(c, 14, 68, suelo);
    const b = f % 8 < 4 ? 0 : 1, L = mano(0, f), D = mano(1, f);
    const ojos = f === 11 || f === 36 ? 'cerrados' : 'arriba';
    N.dePie(c, nx, ny, { ojos, boca: f < 24 ? 'sonrisa' : 'plana', cabezaY: b });
    N.brazo(c, [[nx + 4, ny + 21], [nx - 1, ny + 27], [L[0] + 1, L[1] + 2]]); N.brazo(c, [[nx + 12, ny + 21], [nx + 17, ny + 27], [D[0] - 1, D[1] + 2]]);
    for (let i = 0; i < 3; i++) { // la manzana i se lanza en los tiempos i, i+3, ...
      const g = ((f - i * P) % TOT + TOT) % TOT, n = Math.floor(g / 24), q = g % 24, lado = (i + n * 3) % 2;
      if (q < vuelo) { const a = mano(lado, i * P + n * 24), z = mano(1 - lado, i * P + n * 24 + vuelo), u = q / vuelo; const pos = v => [lerp(a[0], z[0], v), ny + 20 - 4 * 50 * v * (1 - v)];
        for (let e = 1; e < 4; e++) { const v = u - e * 0.07; if (v > 0) c.px(...pos(v), e < 3 ? 'Y' : 'y'); } const p = pos(u); manzana(c, p[0], p[1]); }
      else { const p = mano(1 - lado, f); manzana(c, p[0], p[1] - 4); }
    }
    cs.push(c);
  }
  return cs;
}

/* 15. El gato: cuenta la leyenda que Newton inventó la gatera */
const GATO = ['F..F............', 'FFFFF...........', 'FKFFF...........', 'PFFFFFFFFFFFFF..', '.XXFFFFOFFOFFFF.', '...XFFFOFFOFFFF.', '...FXXXFFFFXFF..'];
const PATAS = [['...F..F...F..F..', '...X..X...X..X..'], ['....F.F...F.F...', '....X.X...X.X...'], ['.....FF....FF...', '.....XX....XX...'], ['....F.F...F.F...', '....X.X...X.X...']];
const FRENTE = ['F.....F', 'FFFFFFF', 'FKFFFKF', 'FFXPXFF', '.FXXXF.'], SENT = [...FRENTE, '.FFFFF.', 'FFXXXFF', 'FFXXXFF', 'FFXXXFF', 'XXFFFXX'];
function gato() {
  const W = 136, H = 84, cs = [], TOT = 128, nx = 16, ny = 36, suelo = 75, px = 92, pw = 34, fx = 102;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H); piso(c, 4, 128, suelo);
    c.capa(l => l.rect(px - 4, 10, pw + 8, suelo - 10, 't').rect(px, 14, pw, suelo - 14, 'O').rect(px, 14, 1, suelo - 14, 'G').rect(px + 4, 18, 11, 18, 'o').rect(px + 19, 18, 11, 18, 'o').rect(px + 5, 19, 10, 17, 'T').rect(px + 20, 19, 10, 17, 'T').disc(px + 30, 44, 1, 'Y'));
    const asoma = f >= 14 && f < 24, sale = f >= 118 && f < 124, abre = asoma || sale;
    c.capa(l => l.rect(fx, suelo - 14, 14, 14, 'K').rect(fx - 1, suelo - 15, 16, 1, 'Y'));
    if (asoma) c.capa(l => l.spr(FRENTE, fx + 3, suelo - 8 + (f < 17 ? 2 : 0))); if (sale && f < 122) c.capa(l => { l.disc(fx + 7, suelo - 5, 3, 'F').line(fx + 7, suelo - 8, fx + 9, suelo - 12, 'O', 1); });
    c.capa(l => { if (abre) l.rect(fx, suelo - 14, 14, 3, 'T').rect(fx, suelo - 11, 14, 1, 'G'); else { const v = (f > 24 && f < 34) || f > 123 ? f % 2 : 0; l.rect(fx, suelo - 14, 14, 13 - v, 'T').rect(fx, suelo - 14, 14, 1, 'G').rect(fx + 4, suelo - 9, 6, 1, 't'); } });
    const ida = f >= 24 && f < 56, vuelta = f >= 86 && f < 118, sentado = f >= 56 && f < 86;
    const mira = sentado || (f >= 48 && f < 94), baj = sentado ? 1 : 0;
    const acar = f >= 64 && f < 82;
    N.dePie(c, nx, ny, { ojos: f < 12 ? (f === 6 ? 'cerrados' : 'abajo') : sentado && f > 62 ? 'feliz' : mira ? 'abajo' : 'der', boca: f < 24 ? (f > 15 ? 'o' : 'normal') : 'sonrisa', cabezaY: baj, cerca: f < 20 ? null : reposoL(nx, ny) });
    if (f < 20) { c.capa(l => l.spr(['GG...GG', 'XXG.GXX', 'XXXGXXX', 'nnnNnnn'], nx + 9, ny + 21)); N.brazo(c, [[nx + 4, ny + 21], [nx + 5, ny + 27], [nx + 11, ny + 26]]); N.brazo(c, [[nx + 12, ny + 21], [nx + 18, ny + 28], [nx + 15, ny + 27]]); }
    else N.brazo(c, acar ? [[nx + 12, ny + 21], [nx + 18, ny + 24], [nx + 22, ny + 26 + (f >> 1) % 2]] : reposo(nx, ny));
    const camina = (x, flip) => { const g = GATO.concat(PATAS[(f >> 1) % 4]); c.capa(l => { l.spr(g, R(x), suelo - 10, flip); const s = flip ? -1 : 1, bx = R(x) + (flip ? 1 : 14); l.line(bx, suelo - 7, bx + s * 2, suelo - 12 - ((f >> 2) % 2), 'F', 1); }); };
    if (ida) camina(lerp(fx - 1, nx + 22, (f - 24) / 32), false);
    if (vuelta) camina(lerp(nx + 22, fx - 1, (f - 86) / 32), true);
    if (sentado) { const gx = nx + 24; c.capa(l => { l.spr(SENT, gx, suelo - 11); const q = Math.sin(f * 0.4) > 0 ? 1 : 0; l.line(gx + 7, suelo - 3, gx + 10, suelo - 5 - q, 'F', 1).px(gx + 10, suelo - 6 - q, 'O'); }); if (acar || f === 60) { c.rect(gx + 1, suelo - 9, 1, 1, 'F').rect(gx + 5, suelo - 9, 1, 1, 'F').rect(gx, suelo - 9, 3, 1, 'K').rect(gx + 4, suelo - 9, 3, 1, 'K'); } if (f >= 66) { const q = (f - 66) % 10; corazon(c, gx + 8 + Math.sin(q) * 1, suelo - 18 - q * 1.2); } }
    cs.push(c);
  }
  return cs;
}
module.exports = [['newton-telescopio', telescopio], ['newton-paseo', paseo], ['newton-reaccion', reaccion], ['newton-mantel', mantel], ['newton-vacio', vacio],
  ['newton-disco', disco], ['newton-enfriamiento', enfriamiento], ['newton-balde', balde], ['newton-malabares', malabares], ['newton-gato', gato]];
