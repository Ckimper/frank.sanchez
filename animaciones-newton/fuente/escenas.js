const { Lienzo } = require('./motor.js');
const N = require('./newton.js');
const lerp = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);
const azar = s => { const v = Math.sin(s * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

const manzana = (c, x, y) => c.capa(l => {
  x = Math.round(x); y = Math.round(y);
  l.spr(['.AA.AA.', 'AHAAAAA', 'AHAAAAa', 'AAAAAAa', '.AAAAa.', '..A.a..'], x - 3, y - 3);
  l.px(x, y - 4, 'T').px(x + 1, y - 5, 'T').px(x + 2, y - 4, 'E');
});
const estrella = (c, x, y, g) => { c.px(x, y, 'X'); if (g > 0) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => c.px(x + i, y + j, 'Y')); if (g > 1) [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(([i, j]) => c.px(x + i, y + j, 'y')); };

/* 1. La manzana: cae con y proporcional a t² y llega la idea */
function escenaManzana() {
  const W = 128, H = 112, suelo = 98, nx = 57, ny = 64, cs = [];
  const copa = [[34, 30, 15], [52, 19, 17], [75, 18, 16], [93, 30, 14], [64, 34, 18], [44, 38, 11], [84, 40, 11]];
  const fondo = new Lienzo(W, H);
  fondo.capa(l => { l.rect(10, suelo, 108, 5, 'E').rect(16, suelo + 5, 96, 3, 'D').rect(30, suelo + 8, 66, 2, 'T'); for (let i = 0; i < 26; i++) l.px(12 + azar(i) * 104, suelo + azar(i + 40) * 5, 'e'); });
  fondo.capa(l => {
    l.rect(42, 46, 12, suelo - 46, 'T').rect(42, 46, 4, suelo - 46, 't').rect(39, suelo - 4, 18, 4, 'T').rect(39, suelo - 4, 5, 4, 't');
    l.line(50, 54, 66, 42, 'T', 4); [[49, 60], [51, 70], [48, 78], [50, 88]].forEach(([x, y]) => l.rect(x, y, 2, 4, 't'));
  });
  fondo.capa(l => {
    copa.forEach(([x, y, r]) => l.disc(x, y, r, 'D'));
    copa.forEach(([x, y, r]) => l.disc(x - 1, y - 3, r - 3, 'E'));
    copa.forEach(([x, y, r], i) => { for (let j = 0; j < 9; j++) { const a = azar(i * 9 + j) * 6.28, q = azar(i * 7 + j + 90) * (r - 6); l.rect(Math.round(x - 3 + q * Math.cos(a)), Math.round(y - 5 + q * 0.7 * Math.sin(a)), 3, 1, 'e').px(Math.round(x - 2 + q * Math.cos(a)), Math.round(y - 4 + q * 0.7 * Math.sin(a)), 'e'); } });
  });
  [[33, 33], [88, 26], [55, 14]].forEach(([x, y]) => manzana(fondo, x, y));
  const ax = 67, ay = 42, golpe = ny - 3, TOT = 64;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H); c.d.set(fondo.d);
    const hit = f >= 22 && f < 30, idea = f >= 34 && f < 56, susto = f >= 30 && f < 34;
    const cab = hit ? (f < 24 ? 2 : 1) : 0;
    const ojos = hit ? 'dolor' : susto ? 'sorpresa' : idea ? (f % 11 === 5 ? 'cerrados' : 'arriba') : (f === 7 || f === 8) ? 'cerrados' : f >= 56 ? 'feliz' : 'abajo';
    const boca = hit ? 'plana' : susto ? 'o' : idea || f >= 56 ? 'sonrisa' : 'normal';
    c.capa(l => l.spr(N.TORSO, nx, ny + 17));
    const pierna = (dx, k1, k2) => c.capa(l => {
      l.rect(nx + 3, suelo - 6, 9, 6, k1).line(nx + 7 + dx, suelo - 4, nx + 19 + dx, suelo - 15, k1, 5); l.line(nx + 20 + dx, suelo - 13, nx + 25 + dx, suelo - 4, k2, 3);
      l.rect(nx + 23 + dx, suelo - 3, 7, 3, 'O').px(nx + 26 + dx, suelo - 3, 'Y');
    });
    pierna(4, 'b', 'x'); pierna(0, 'B', 'X');
    N.cabeza(c, nx, ny + cab, ojos, boca);
    // libro apoyado en las rodillas; los brazos no se mueven en toda la escena
    c.capa(l => { l.spr(['GGG.....GG', 'XXXG..GXXX', 'XxXXGGXXxX', 'XXxXGGXxXX', 'nnnnNNnnnn'], nx + 16, suelo - 23); });
    N.brazo(c, [[nx + 4, ny + 21], [nx + 8, ny + 27], [nx + 15, ny + 18]]);
    if (idea) {
      const g = Math.min(2, (f - 34) >> 1), y = ny - 10 - (g > 1 ? 1 : 0) + ((f >> 2) % 2 ? 0 : 1), x = nx + 33;
      c.capa(l => l.spr(['.XYY.', 'XYYYY', 'XYYYY', 'YYYYY', '.YYy.', '.yyy.', '.MMM.', '.mmm.'], x, y));
      if (g > 1) [[-4, 2], [8, 2], [2, -5], [-3, -3], [7, -3]].forEach(([i, j], k) => { if ((k + (f >> 1)) % 2) c.px(x + i, y + j, 'Y').px(x + i + Math.sign(i - 2), y + j + Math.sign(j - 2), 'Y'); else c.px(x + i, y + j, 'y'); });
    }
    if (f < 10) manzana(c, ax, ay);
    else if (f < 16) manzana(c, ax + [1, -1, 1, -1, 1, 0][f - 10], ay);
    else if (f < 22) { const t = (f - 15) / 7; manzana(c, ax, lerp(ay, golpe, t * t)); }
    else if (f < 23) manzana(c, ax, golpe);
    else if (f < 36) { const t = f - 22, yy = golpe - 4.6 * t + 0.62 * t * t; manzana(c, ax + 3.1 * t, Math.min(yy, suelo - 4)); }
    else { const t = Math.min(f - 35, 4); if (f < 60 || f % 2) manzana(c, ax + 40 + t, suelo - 4); }
    if (hit) for (let k = 0; k < 4; k++) { const a = f * 0.7 + k * 1.57; estrella(c, Math.round(nx + 8 + 13 * Math.cos(a)), Math.round(ny - 1 + 3 * Math.sin(a)), k % 2); }
    if (f === 22) [[-7, -2], [7, -2], [-5, -6], [5, -6]].forEach(([i, j]) => c.line(ax + i, golpe + j, ax + i * 1.5, golpe + j * 1.5, 'Y'));
    if (f >= 58) { if (f < 60) c.capa(l => l.disc(ax, ay, 1, 'e')); else if (f < 62) c.capa(l => l.disc(ax, ay, 2, 'A')); else manzana(c, ax, ay); }
    cs.push(c);
  }
  return cs;
}

/* 2. El prisma: entra luz blanca y salen los siete colores, el rojo es el que menos se desvía */
function escenaPrisma() {
  const W = 144, H = 84, px = 56, py = 40, cs = [], nx = 12, ny = 39, TOT = 48;
  const ent = [px - 5, py + 1], sal = [px + 6, py + 2], ini = [0, 10];
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H);
    c.capa(l => l.rect(4, 79, 72, 3, 'T').rect(4, 81, 72, 1, 't'));
    const haz = Math.min(1, Math.max(0, (f - 4) / 5)), cola = Math.max(0, (f - 38) / 5);
    const ab = sua(Math.min(1, Math.max(0, (f - 10) / 9))), fin = Math.max(0, Math.min(1, (f - 41) / 5));
    if (haz > 0 && cola < 1) c.line(lerp(ini[0], ent[0], cola), lerp(ini[1], ent[1], cola), lerp(ini[0], ent[0], haz), lerp(ini[1], ent[1], haz), 'X', 2);
    if (ab > 0 && fin < 1) {
      for (let x = sal[0] + 1 + Math.round(fin * (W - sal[0])); x < sal[0] + ab * (W - sal[0]); x++) {
        const u = (x - sal[0]) / (W - sal[0]), arriba = sal[1] + 4 * u, ancho = 2 + 33 * u;
        for (let y = Math.floor(arriba); y < arriba + ancho; y++) {
          const k = Math.min(6, Math.floor((y - arriba) / ancho * 7)); if (k < 0) continue;
          const borde = x - (sal[0] + ab * (W - sal[0])) > -5 || (W - x < 10 && azar(x * 3 + y * 7) < (10 - W + x) / 10);
          if (borde && (x + y) % 2) continue;
          c.px(x, y, String(k + 1));
        }
      }
      if (ab === 1) for (let k = 0; k < 7; k++) { const u = ((f * 0.055 + k * 0.37) % 1), x = sal[0] + u * (W - sal[0]); if (x > sal[0] + fin * (W - sal[0])) c.rect(Math.round(x), Math.round(sal[1] + 4 * u + (2 + 33 * u) * (k + .5) / 7), 2, 1, 'X'); }
    }
    const luz = ab > 0.2 && fin < 1, b = (f >> 3) % 2;
    N.dePie(c, nx, ny, {
      ojos: f === 2 || f === 26 ? 'cerrados' : luz ? (f > 22 && f < 34 ? 'feliz' : 'der') : 'der', boca: luz ? (f < 22 ? 'o' : 'sonrisa') : 'normal', cabezaY: b ? 1 : 0,
      lejos: [[nx + 12, ny + 21], [nx + 22, ny + 21], [px - 11, py + 9]]
    });
    const s = luz && f >= 22 && f < 36;
    N.brazo(c, s ? [[nx + 4, ny + 21], [nx - 4, ny + 20], [nx - 5, ny + 12 + (f >> 1) % 2]] : [[nx + 3, ny + 21], [nx, ny + 27], [nx, ny + 30]]);
    c.capa(l => { for (let i = 0; i < 16; i++) l.rect(px - Math.round(i * 0.58), py - 8 + i, Math.round(i * 0.58) * 2 + 1, 1, 'C'); l.line(px - 1, py - 4, px - 5, py + 4, 'X'); l.rect(px - 9, py + 7, 19, 1, 'c'); if (haz === 1 && cola < 1) l.line(ent[0] + 1, ent[1], sal[0] - 1, sal[1], 'X'); });
    c.capa(l => l.rect(px - 10, py + 7, 3, 3, 'S'));
    cs.push(c);
  }
  return cs;
}

/* 3. La cuna de Newton: sale una bola, llega una bola */
function escenaCuna() {
  const W = 128, H = 80, cs = [], TOT = 32, nx = 14, ny = 26, mesa = 56, suelo = 74, y0 = 20, L = 26, r = 4, x0 = 64, dx = 9;
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H), fase = f / TOT * 2 * Math.PI, sw = Math.cos(fase);
    const ang = 0.82 * sw, der = ang > 0;                       // derecha media vuelta, izquierda la otra
    c.capa(l => l.rect(2, suelo, 124, 3, 'T').rect(2, suelo + 2, 124, 1, 't'));
    N.piernas(c, nx, suelo - 16); N.busto(c, nx, ny + 17, mesa + 2);
    const mira = sw > 0.35 ? 'der' : sw < -0.35 ? 'abajo' : 'abiertos';
    N.cabeza(c, nx + (sw > 0.6 ? 1 : 0), ny + (Math.abs(sw) < 0.25 ? 1 : 0), f === 13 || f === 29 ? 'cerrados' : mira, 'sonrisa');
    // mesa
    c.capa(l => l.rect(4, mesa, 120, 5, 'O').rect(4, mesa, 120, 1, 'G').rect(4, mesa + 4, 120, 1, 'o').rect(6, mesa + 5, 4, suelo - mesa - 5, 'O').rect(6, mesa + 5, 1, suelo - mesa - 5, 'o').rect(117, mesa + 5, 4, suelo - mesa - 5, 'O').rect(117, mesa + 5, 1, suelo - mesa - 5, 'o'));
    N.brazo(c, [[nx + 13, ny + 21], [nx + 16, ny + 26], [nx + 23, mesa - 2]]);
    // bastidor
    c.capa(l => l.rect(x0 - 12, mesa - 4, 60, 3, 'T').rect(x0 - 12, mesa - 4, 60, 1, 'O'));
    c.capa(l => l.rect(x0 - 11, y0 - 2, 2, mesa - y0 - 2, 'M').rect(x0 + 45, y0 - 2, 2, mesa - y0 - 2, 'M').rect(x0 - 11, y0 - 3, 58, 2, 'L').rect(x0 - 11, y0 - 2, 58, 1, 'M'));
    for (let i = 0; i < 5; i++) {
      const a = i === 4 && der ? ang : i === 0 && !der ? ang : 0, ax = x0 + i * dx, bx = ax + L * Math.sin(a), by = y0 + L * Math.cos(a);
      c.line(ax, y0, bx, by - r, 'x');
      c.capa(l => { l.disc(Math.round(bx), Math.round(by), r - 1, 'M'); l.disc(Math.round(bx) - 1, Math.round(by) - 1, 1, 'L'); l.px(Math.round(bx) - 1, Math.round(by) - 2, 'X').px(Math.round(bx) - 2, Math.round(by) - 1, 'X'); l.rect(Math.round(bx) - 1, Math.round(by) + 3, 3, 1, 'm'); });
    }
    const q = f % 16; if (q === 8 || q === 9) { const lado = f < 16 ? x0 + 3.5 * dx : x0 + 0.5 * dx, g = q - 7; [[0, -1], [-1, -1], [1, -1]].forEach(([i, j]) => c.line(lado + i * (2 + g), y0 + L - 6 + j * g, lado + i * (3 + g), y0 + L - 8 + j * g, 'Y')); }
    cs.push(c);
  }
  return cs;
}

/* 4. El cañón de Newton: dos tiros caen y el tercero, con la rapidez justa, queda en órbita */
function escenaOrbita() {
  const W = 128, H = 128, cx = 64, cy = 84, R = 19, cs = [], nx = 56, ny = 25;
  const mano = [79, 47], dxm = mano[0] - cx, dym = mano[1] - cy, r0 = Math.hypot(dxm, dym), GM = 160, vc = Math.sqrt(GM / r0), tg = [-dym / r0, dxm / r0];
  const tiro = k => {
    let x = mano[0], y = mano[1], vx = tg[0] * vc * k, vy = tg[1] * vc * k; const p = [[x, y]], n = 20, dt = 1.45;
    for (let i = 0; i < 80; i++) {
      for (let j = 0; j < n; j++) { const a = x - cx, b = y - cy, q = GM / Math.pow(a * a + b * b, 1.5), h = dt / n; vx -= a * q * h; vy -= b * q * h; x += vx * h; y += vy * h; }
      p.push([x, y]);
      if (Math.hypot(x - cx, y - cy) < R + 3) { p.cae = true; break; }
      if (k === 1 && i > 12 && x > 45 && x < 64 && y < 60) break;
    }
    return p;
  };
  const guion = [], tiros = [tiro(0.52), tiro(0.79), tiro(1)];
  tiros.forEach((p, t) => {
    for (let i = 0; i < (t ? 5 : 8); i++) guion.push({ e: 'listo', i, t });
    p.forEach((q, i) => { if (i) guion.push({ e: 'vuela', i, t, p }); });
    if (p.cae) for (let i = 0; i < 5; i++) guion.push({ e: 'cayo', i, t, p });
    else for (let i = 0; i < 12; i++) guion.push({ e: 'atrapa', i, t, p });
  });
  const tierra = new Lienzo(W, H);
  tierra.capa(l => {
    l.disc(cx, cy, R, 'n'); for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) if (l.get(cx + i, cy + j)) {
      if ((i + 5) ** 2 + (j + 6) ** 2 < 250) l.px(cx + i, cy + j, 'N');
      const t = Math.sin(i * 0.33 + 1.2) * 4 + Math.cos(j * 0.31 - i * 0.12) * 5 + Math.sin((i + j) * 0.2) * 3;
      if (t > 3.2) l.px(cx + i, cy + j, (i + 5) ** 2 + (j + 6) ** 2 < 250 ? 'E' : 'D');
      if (j < -R + 4 && Math.abs(i) < 12) l.px(cx + i, cy + j, j < -R + 2 ? 'e' : 'E');
    }
  });
  const cielo = [[12, 14, 0], [30, 34, 1], [108, 12, 1], [118, 60, 0], [10, 78, 1], [22, 112, 0], [112, 108, 1], [100, 34, 0], [44, 8, 0], [88, 6, 0], [6, 46, 0], [121, 88, 0]];
  guion.forEach((g, f) => {
    const c = new Lienzo(W, H);
    cielo.forEach(([x, y, b], i) => { const q = (f + i * 5) % 18; if (b && q < 4) estrella(c, x, y, 1); else c.px(x, y, q < 9 ? 'x' : 'M'); });
    const rastro = (p, n, todo) => { for (let i = 1; i < n; i++) if (todo || i > n - 60) c.px(p[i][0], p[i][1], g.t === 2 ? 'Y' : 'y'); };
    if (g.p) rastro(g.p, g.e === 'vuela' ? g.i : g.p.length, true);
    c.d.forEach((v, i) => { if (tierra.d[i]) c.d[i] = tierra.d[i]; });
    let cerca, lejos = [[nx + 4, ny + 21], [nx, ny + 27], [nx, ny + 30]], ojos = 'der', boca = 'normal', cab = 0, en = null;
    if (g.e === 'listo') { const t = Math.min(1, g.i / 4); cerca = [[nx + 12, ny + 21], [nx + lerp(17, 14, t), ny + lerp(26, 17, t)], [nx + lerp(20, 8, t), ny + lerp(22, 11, t)]]; en = [cerca[2][0], cerca[2][1] - 5]; if (g.t && g.i < 2) boca = 'plana'; }
    else {
      const soltar = g.e === 'vuela' && g.i < 6;
      cerca = soltar ? [[nx + 12, ny + 21], [nx + 17, ny + 20], [nx + 21, ny + 21]] : [[nx + 12, ny + 21], [nx + 15, ny + 27], [nx + 15, ny + 30]];
      const pos = g.p[Math.min(g.i, g.p.length - 1)];
      if (g.e === 'vuela') { en = pos; ojos = pos[1] > 75 ? 'abajo' : pos[0] > cx ? 'der' : 'izq'; boca = g.t === 2 && g.i > 12 ? 'o' : 'normal';
        if (g.t === 2 && g.p.length - g.i < 8) lejos = [[nx + 4, ny + 21], [nx - 2, ny + 20], [nx - 5, ny + 20]]; }
      if (g.e === 'cayo') { const q = g.p[g.p.length - 1], s = 2 + g.i; ojos = 'cerrados'; boca = 'plana'; cab = 1; [[1, 0], [-1, 0], [0, -1], [.7, -.7], [-.7, -.7], [.7, .7], [-.7, .7]].forEach(([i, j]) => c.px(q[0] + i * s, q[1] + j * s, g.i < 3 ? 'G' : 'M')); if (g.i < 3) en = q; }
      if (g.e === 'atrapa') { const b = (g.i >> 1) % 2; ojos = 'feliz'; boca = 'sonrisa'; lejos = [[nx + 4, ny + 21], [nx - 3, ny + 20], [nx - 4, ny + 14 - b]]; cerca = [[nx + 12, ny + 21], [nx + 19, ny + 20], [nx + 20, ny + 13 - b]]; en = [nx - 4, ny + 7 - b]; }
    }
    N.dePie(c, nx, ny + 1, { ojos, boca, cerca, lejos, cabezaY: cab });
    if (en) manzana(c, en[0], en[1]);
    if (g.e === 'atrapa') [[-16, 2], [30, 4], [8, -9]].forEach(([i, j], k) => estrella(c, nx + i, ny + j, (g.i + k) % 3));
    cs.push(c);
  });
  return cs;
}

/* 5. Los Principia: escribe a la luz de la vela y las ideas salen del papel */
const LET = {
  F: ['XXXX', 'X...', 'X...', 'XXX.', 'X...', 'X...', 'X...'], '=': ['...', '...', 'XXX', '...', 'XXX', '...', '...'],
  m: ['.....', '.....', 'XX.X.', 'X.X.X', 'X.X.X', 'X.X.X', 'X.X.X'], a: ['....', '....', '.XX.', '...X', '.XXX', 'X..X', '.XXX'],
  x: ['..X..', '.....', 'X...X', '.X.X.', '..X..', '.X.X.', 'X...X'], 1: ['.X.', 'XX.', '.X.', '.X.', '.X.', '.X.', 'XXX'],
  '/': ['...X', '...X', '..X.', '..X.', '.X..', 'X...', 'X...'], r: ['...', '...', 'X.X', 'XX.', 'X..', 'X..', 'X..'], 2: ['XX.', '..X', '.X.', 'XXX', '...', '...', '...'] };
function texto(c, s, x, y, k, vis) { for (const ch of s) { const g = LET[ch]; g.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === 'X' && (vis === 1 || (i + j) % 2)) c.px(x + i, y + j, k); }); x += g[0].length + 1; } }
function escenaPrincipia() {
  const W = 128, H = 92, cs = [], TOT = 72, nx = 34, ny = 37, mesa = 64, suelo = 87;
  const ideas = [['F=ma', 0, 'Y'], ['x', 24, 'C'], ['1/r2', 46, 'H']];
  for (let f = 0; f < TOT; f++) {
    const c = new Lienzo(W, H);
    c.capa(l => l.rect(6, suelo, 118, 3, 'T').rect(6, suelo + 2, 118, 1, 't'));
    c.capa(l => l.rect(nx - 5, ny + 12, 4, suelo - ny - 12, 'T').rect(nx - 5, ny + 12, 1, suelo - ny - 12, 't').rect(nx - 6, ny + 9, 6, 3, 'T')   // silla
      .rect(nx - 4, mesa + 10, 17, 3, 'T').rect(nx - 4, mesa + 12, 17, 1, 't').rect(nx + 8, mesa + 13, 3, suelo - mesa - 13, 'T'));
    N.busto(c, nx, ny + 17, mesa + 5); N.sentado(c, nx, mesa + 5, suelo);
    const piensa = f >= 60 && f < 70, esc = !piensa, p = f % 20;
    N.cabeza(c, nx + (piensa ? 0 : 1), ny + (piensa ? 0 : 1), f === 14 || f === 41 || f === 63 ? 'cerrados' : piensa ? 'arriba' : 'abajo', piensa ? 'sonrisa' : 'normal');
    // mesa y objetos
    c.capa(l => l.rect(10, mesa, 112, 5, 'O').rect(10, mesa, 112, 1, 'G').rect(10, mesa + 4, 112, 1, 'o').rect(13, mesa + 5, 4, suelo - mesa - 5, 'O').rect(13, mesa + 5, 1, suelo - mesa - 5, 'o').rect(115, mesa + 5, 4, suelo - mesa - 5, 'O').rect(115, mesa + 5, 1, suelo - mesa - 5, 'o'));
    c.capa(l => l.rect(12, mesa - 5, 18, 4, 'R').rect(12, mesa - 4, 17, 2, 'W')); c.capa(l => l.rect(13, mesa - 10, 16, 4, 'n').rect(14, mesa - 9, 15, 2, 'W')); c.capa(l => l.rect(12, mesa - 15, 15, 4, 'D').rect(12, mesa - 14, 14, 2, 'W'));
    manzana(c, 20, mesa - 19);
    // manuscrito abierto
    c.capa(l => { l.spr(['..XXXXXXXXXXX.XXXXXXXXXXX..', '.XXXXXXXXXXXXxXXXXXXXXXXXX.', 'XXXXXXXXXXXXXxXXXXXXXXXXXXX', 'RRRRRRRRRRRRRRRRRRRRRRRRRRR'], 54, mesa - 5); });
    for (let j = 0; j < 2; j++) c.rect(58 + j, mesa - 4 + j, 7, 1, 'M');
    const av = esc ? p : 0; c.rect(70, mesa - 4, Math.min(av, 9), 1, 'm'); if (av > 10) c.rect(70, mesa - 3, av - 10, 1, 'm');
    const hx = esc ? 64 + (p % 10) * 0.8 : 62, hy = esc ? mesa - 8 + (f % 2) : mesa - 12;
    // pluma
    const pl = piensa ? 2 : 0;
    c.capa(l => { l.line(hx + 4 - pl, hy + 4 - pl, hx + 8 - pl, hy - 4 - pl, 'W', 1); l.spr(['...XX', '..XXX', '..XXx', '.XXx.', '.XX..', '.Xx..', 'XX...'], Math.round(hx) + 7 - pl, Math.round(hy) - 11 - pl); });
    N.brazo(c, [[nx + 12, ny + 21], [nx + 18, ny + 24], [hx, hy + 1]]);
    N.brazo(c, [[nx + 4, ny + 21], [nx + 4, ny + 25], [nx + 12, mesa - 1]]);
    // vela
    c.capa(l => l.rect(99, mesa - 3, 13, 2, 'y').rect(101, mesa - 4, 9, 1, 'Y').rect(103, mesa - 15, 5, 11, 'W').rect(106, mesa - 15, 2, 11, 'w').rect(103, mesa - 15, 1, 5, 'X'));
    const ll = [['..F..', '..Y..', '.FYF.', '.YXY.', '.FYF.'], ['...F.', '..YF.', '.FYY.', '.YXY.', '.FYF.'], ['.F...', '.FY..', '.YYF.', '.YXY.', '.FYF.'], ['.....', '..F..', '.FYF.', '.YXY.', '.FYF.']][[0, 1, 0, 2, 3, 0, 2, 1][(f >> 1) % 8]];
    c.spr(ll, 103, mesa - 21); c.px(105, mesa - 16, 'K');
    for (let a = 0; a < 12; a++) { const q = a / 12 * 6.283, rr = 9 + ((a + (f >> 2)) % 2) * 2; if (!c.get(Math.round(105 + rr * Math.cos(q)), Math.round(mesa - 18 + rr * Math.sin(q) * 0.9))) c.px(105 + rr * Math.cos(q), mesa - 18 + rr * Math.sin(q) * 0.9, 'y'); }
    // tintero
    c.capa(l => l.rect(88, mesa - 5, 6, 4, 'b').rect(89, mesa - 7, 4, 2, 'B').px(89, mesa - 4, 'N'));
    ideas.forEach(([s, t0, k], i) => { const t = ((f - t0 + TOT) % TOT) / 34; if (t < 1) texto(c, s, Math.round(70 + i * 3 + Math.sin(t * 7 + i) * 3), Math.round(mesa - 29 - t * 33), k, t > .82 ? .5 : 1); });
    cs.push(c);
  }
  return cs;
}
module.exports = [
  ['newton-manzana', escenaManzana], ['newton-prisma', escenaPrisma], ['newton-cuna', escenaCuna], ['newton-orbita', escenaOrbita], ['newton-principia', escenaPrincipia]];

module.exports.util = { manzana, estrella, azar, lerp, sua };
