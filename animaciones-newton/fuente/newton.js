// El personaje: piezas dibujadas a mano y poses
const CABEZA = [
  '.....WWWWWW.....',
  '...WWWWwWWWWW...',
  '..WWWwWWWWwWWW..',
  '.WWwWWWWWWWWwWW.',
  '.WWWWwWSSSSWWWW.',
  'WWwWWWSSSSSSWwW.',
  'WWWWwSSSSSSSSWW.',
  'WvWWWSSSSSSSSWW.',
  'WWWwWSSSSSSSSSW.',
  'WwWvWSSSSSSSSSw.',
  'WWvWwSSSSSSsSSW.',
  'wWWWWPPSSSssSPW.',
  'vWwWWSSSSSSSSSW.',
  'WWWvWWSSSSSSSWW.',
  'WvWWwWsSSSSsWwW.',
  'wWWwWWWsssssWWv.',
  'vWWWwvWXXXXWWvW.',
  '.wvWWWwXxXXvWw..',
  '..vwWvXXxXXwv...'];
const TORSO = [
  '...RRRRxXRRRR...',
  '..RRRRRXxRRRRR..',
  '..RRRRGXXGRRRR..',
  '..rRRQGGGGQRRR..',
  '..rRRQGgGGQRRR..',
  '..rRRQGGGGQRRR..',
  '..rRRQGgGGQRRR..',
  '..rRRQGGGGQRRR..',
  '..rRRRGgGGRRRR..',
  '.rrRRRGGGGRRRRR.',
  '.rRRRRGGGGRRRRR.'];
const FALDON = [
  '.rRRRRBBBBRRRRR.',
  'rrRRRRBbBBRRRRRR',
  'rrRRRrBbBBrRRRRR',
  '.rrrrbBB.BBBrrr.',
  '....bBB..BBB....',
  '....xXX..XXX....',
  '....xXX..XXX....',
  '....xXX..XXX....',
  '....oOO..oOO....',
  '....oYOO.oYOO...'];

// ojos: abiertos, cerrados, sorpresa, izq, der, arriba, abajo, feliz, dolor · boca: normal, sonrisa, o, plana
function cara(l, x, y, ojos = 'abiertos', boca = 'normal') {
  const oj = [x + 7, x + 11], ce = (dy) => { l.rect(oj[0] - 1, y + dy, 3, 1, 'v'); l.rect(oj[1] - 1, y + dy, 3, 1, 'v'); };
  if (ojos === 'cerrados') { ce(7); oj.forEach(e => l.rect(e - 1, y + 9, 3, 1, 'K')); }
  else if (ojos === 'feliz') { ce(6); oj.forEach(e => { l.px(e - 1, y + 9, 'K').px(e, y + 8, 'K').px(e + 1, y + 9, 'K'); }); }
  else if (ojos === 'dolor') { ce(7); l.px(oj[0] - 1, y + 8, 'K').px(oj[0], y + 9, 'K').px(oj[0] - 1, y + 10, 'K'); l.px(oj[1] + 1, y + 8, 'K').px(oj[1], y + 9, 'K').px(oj[1] + 1, y + 10, 'K'); }
  else {
    const s = ojos === 'sorpresa', dx = { izq: -1, der: 1 }[ojos] || 0, dy = { arriba: -1, abajo: 1 }[ojos] || 0;
    ce(s ? 5 : 6);
    oj.forEach(e => { l.rect(e - 1, y + (s ? 7 : 8), 3, s ? 4 : 2, 'X'); l.rect(e + dx, y + 8 + (dy > 0 ? 1 : 0), 1, dy ? 1 : 2, 'K'); });
  }
  if (boca === 'sonrisa') l.px(x + 7, y + 12, 'K').rect(x + 8, y + 13, 3, 1, 'K').px(x + 11, y + 12, 'K');
  else if (boca === 'o') l.rect(x + 8, y + 12, 3, 2, 'K').px(x + 9, y + 13, 'A');
  else l.rect(x + 8, y + 13, boca === 'plana' ? 3 : 2, 1, 'O');
  l.rect(x + 9, y + 9, 1, 2, 's').rect(x + 9, y + 11, 2, 1, 's');
}
function cabeza(c, x, y, ojos, boca) { c.capa(l => { l.spr(CABEZA, x, y); cara(l, x, y, ojos, boca); }); }
function brazo(c, p, lado) {           // p: [hombro, codo, mano]
  const [h, e, m] = p, k = lado === 'lejos' ? 'r' : 'R';
  c.capa(l => {
    l.line(h[0], h[1], e[0], e[1], k, 4); l.line(e[0], e[1], m[0], m[1], k, 3);
    const n = Math.hypot(m[0] - e[0], m[1] - e[1]) || 1, ux = (m[0] - e[0]) / n, uy = (m[1] - e[1]) / n;
    l.rect(Math.round(m[0]) - 1, Math.round(m[1]) - 1, 3, 3, 'X');
    l.rect(Math.round(m[0] + ux * 2.4) - 1, Math.round(m[1] + uy * 2.4) - 1, 3, 3, 'S');
  });
}
// piernas de pie, más largas, para verlas bajo una mesa: 16 filas desde y
const PIERNAS = ['.rRRRRBBBBRRRRR.', 'rrRRRRBbBBRRRRRR', '....bBBBBBB....', '....bBB..BBB....', '....bBB..BBB....', '....bBB..BBB....', '....bBB..BBB....', '....bbb..bBb....',
  '....xXX..XXX....', '....xXX..XXX....', '....xXX..XXX....', '....xXX..XXX....', '....xXX..XXX....', '....xXX..XXX....', '....oOO..oOO....', '....oYOO.oYOO...'];
function piernas(c, x, y) { c.capa(l => l.spr(PIERNAS, x, y)); }
// piernas sentado, de tres cuartos: la cadera en (x, y) y los pies sobre el suelo
function sentado(c, x, y, suelo) {
  const una = (dx, k1, k2, dz) => c.capa(l => {
    l.rect(x + 2 + dx, y, 17, 5, k1).rect(x + 14 + dx, y + 1, 5, 6, k1);
    l.rect(x + 15 + dx + dz, y + 7, 3, suelo - y - 9, k2).rect(x + 14 + dx + dz, suelo - 3, 7, 3, 'O').rect(x + 14 + dx + dz, suelo - 3, 2, 3, 'o').px(x + 17 + dx + dz, suelo - 3, 'Y');
  });
  una(5, 'b', 'x', 1); una(0, 'B', 'X', 0);
}
// busto tras una mesa: prolonga la casaca hasta la altura pedida
function busto(c, x, y, hasta) {
  c.capa(l => { l.spr(TORSO, x, y); for (let j = y + 11; j < hasta; j++) l.spr([(j - y) % 2 ? '.rRRRRGGGGRRRRR.' : '.rRRRRGgGGRRRRR.'], x, j); });
}
// x, y: esquina superior izquierda de la cabeza. De pie mide 16 x 38
function dePie(c, x, y, o = {}) {
  const by = y + 17 + 0, hy = y + (o.cabezaY || 0);
  if (o.lejos) brazo(c, o.lejos, 'lejos');
  c.capa(l => { l.spr(TORSO, x, by); l.spr(FALDON, x, by + 11); });
  cabeza(c, x + (o.cabezaX || 0), hy, o.ojos, o.boca);
  if (o.cerca) brazo(c, o.cerca);
}
module.exports = { busto, piernas, sentado, CABEZA, TORSO, FALDON, cara, cabeza, brazo, dePie };
