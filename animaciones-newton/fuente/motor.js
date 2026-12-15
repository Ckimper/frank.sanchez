// Lienzo de índices, contorno automático y codificadores GIF / PNG sin dependencias
const zlib = require('zlib');
const PAL = {
  K: '#14110f', W: '#f1e9d8', w: '#d3c5a8', v: '#a39170', S: '#f3c69d', s: '#d8996b', P: '#e88d76',
  X: '#ffffff', x: '#cdd6da', R: '#a33a45', r: '#74222f', Q: '#c65660', G: '#dcc48e', g: '#8f6d2c',
  B: '#4a5f8f', b: '#344367', O: '#8a5a35', o: '#5f3b22', Y: '#f5c729', y: '#c9971a',
  D: '#2c6b45', E: '#3f9a5b', e: '#74c476', T: '#7a4d2c', t: '#553319', A: '#e23b3b', a: '#a82330', H: '#ff9c8a',
  N: '#4b9cec', n: '#2f6db3', M: '#8b9694', m: '#5d6866', L: '#e6eef0', F: '#f08a35', C: '#bfe6f2', c: '#7fb9cc',
  1: '#ef5060', 2: '#f08a35', 3: '#f5c729', 4: '#3fae6c', 5: '#4b9cec', 6: '#7f85f0', 7: '#b47be3'
};
const KEYS = Object.keys(PAL), IDX = {}; KEYS.forEach((k, i) => IDX[k] = i + 1);
const RGB = KEYS.map(k => [1, 3, 5].map(i => parseInt(PAL[k].substr(i, 2), 16)));

class Lienzo {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); }
  px(x, y, k) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = k ? IDX[k] : 0; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, k); return this; }
  disc(cx, cy, r, k) { for (let j = -Math.ceil(r); j <= r + 1; j++) for (let i = -Math.ceil(r); i <= r + 1; i++) if (i * i + j * j <= r * r + r * 0.6) this.px(cx + i, cy + j, k); return this; }
  line(x1, y1, x2, y2, k, g = 1) {
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1), o = (g - 1) >> 1;
    for (let i = 0; i <= n; i++) this.rect(Math.round(x1 + (x2 - x1) * i / n) - o, Math.round(y1 + (y2 - y1) * i / n) - o, g, g, k);
    return this;
  }
  spr(m, x, y, flip) {
    m.forEach((f, j) => { for (let i = 0; i < f.length; i++) { const k = f[flip ? f.length - 1 - i : i]; if (k !== '.' && k !== ' ') this.px(x + i, y + j, k); } });
    return this;
  }
  capa(fn, contorno = true) {          // dibuja en una capa, le pone contorno y la pega
    const l = new Lienzo(this.w, this.h); fn(l);
    if (contorno) {
      const s = l.d.slice();
      for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) if (!s[y * l.w + x]) {
        const q = (i, j) => i >= 0 && j >= 0 && i < l.w && j < l.h && s[j * l.w + i];
        if (q(x - 1, y) || q(x + 1, y) || q(x, y - 1) || q(x, y + 1)) l.d[y * l.w + x] = IDX.K;
      }
    }
    for (let i = 0; i < l.d.length; i++) if (l.d[i]) this.d[i] = l.d[i];
    return this;
  }
}

function escalar(l, n) {
  const o = new Uint8Array(l.w * n * l.h * n);
  for (let y = 0; y < l.h * n; y++) for (let x = 0; x < l.w * n; x++) o[y * l.w * n + x] = l.d[((y / n) | 0) * l.w + ((x / n) | 0)];
  return o;
}
function lzw(d) {
  const min = 6, clr = 64, eoi = 65, out = []; let bits = 0, nb = 0, tam = 7, sig = 66, dic = new Map();
  const emit = c => { bits |= c << nb; nb += tam; while (nb >= 8) { out.push(bits & 255); bits >>>= 8; nb -= 8; } };
  emit(clr); let pre = d[0];
  for (let i = 1; i < d.length; i++) {
    const k = d[i], key = pre * 4096 + k, c = dic.get(key);
    if (c !== undefined) { pre = c; continue; }
    emit(pre);
    if (sig < 4096) { dic.set(key, sig); if (sig === (1 << tam) && tam < 12) tam++; sig++; }
    else { emit(clr); dic = new Map(); tam = 7; sig = 66; }
    pre = k;
  }
  emit(pre); emit(eoi); if (nb) out.push(bits & 255);
  const b = [min]; for (let i = 0; i < out.length; i += 255) { const p = out.slice(i, i + 255); b.push(p.length, ...p); } b.push(0);
  return Buffer.from(b);
}
function gif(cuadros, cs, n) {
  const w = cuadros[0].w * n, h = cuadros[0].h * n, u = v => [v & 255, v >> 8];
  const tab = Buffer.alloc(64 * 3); RGB.forEach((c, i) => tab.set(c, (i + 1) * 3));
  const p = [Buffer.from('GIF89a'), Buffer.from([...u(w), ...u(h), 0xf5, 0, 0]), tab, Buffer.from([0x21, 0xff, 11]), Buffer.from('NETSCAPE2.0'), Buffer.from([3, 1, 0, 0, 0])];
  for (const f of cuadros) p.push(Buffer.from([0x21, 0xf9, 4, 0x09, ...u(cs), 0, 0, 0x2c, 0, 0, 0, 0, ...u(w), ...u(h), 0]), lzw(escalar(f, n)));
  p.push(Buffer.from([0x3b])); return Buffer.concat(p);
}
const crcT = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0; };
const trozo = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
function png(w, h, d, fondo) {          // paleta con transparencia; fondo opcional [r,g,b]
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih.set([8, 3, 0, 0, 0], 8);
  const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) raw.set(d.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
  const pl = Buffer.from([fondo || [0, 0, 0], ...RGB].flat());
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ih), trozo('PLTE', pl), ...(fondo ? [] : [trozo('tRNS', Buffer.from([0]))]), trozo('IDAT', zlib.deflateSync(raw, { level: 9 })), trozo('IEND', Buffer.alloc(0))]);
}
function hoja(cs, cols = cs.length, n = 1, sep = 0) {   // une cuadros en una cuadrícula
  const w = cs[0].w, h = cs[0].h, fil = Math.ceil(cs.length / cols), W = cols * (w + sep), H = fil * (h + sep), l = new Lienzo(W, H);
  cs.forEach((c, i) => { const X = (i % cols) * (w + sep), Y = ((i / cols) | 0) * (h + sep); for (let y = 0; y < h; y++) l.d.set(c.d.subarray(y * w, (y + 1) * w), (Y + y) * W + X); });
  return { w: W * n, h: H * n, d: n === 1 ? l.d : escalar(l, n) };
}
module.exports = { Lienzo, gif, png, hoja };
