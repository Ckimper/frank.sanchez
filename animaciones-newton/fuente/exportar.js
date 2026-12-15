const fs = require('fs'), path = require('path');
const { gif, png, hoja } = require('./motor.js'), sal = process.argv[2], CS = 8;
fs.mkdirSync(sal, { recursive: true });
const info = {
  'newton-manzana': ['La manzana', 'La manzana cae acelerando, le da en la cabeza y llega la idea.'],
  'newton-prisma': ['El prisma', 'Entra luz blanca y salen los siete colores de la portada.'],
  'newton-cuna': ['La cuna de Newton', 'Sale una bola, llega una bola: se conservan el momento y la energía.'],
  'newton-orbita': ['La manzana en órbita', 'Dos tiros caen; el tercero lleva la rapidez justa y da la vuelta al planeta.'],
  'newton-principia': ['Los Principia', 'Escribe a la luz de la vela y las ecuaciones salen del papel.'],
  'newton-telescopio': ['El telescopio reflector', 'Mira por el lado del tubo y descubre la Luna, Saturno y Júpiter con sus lunas.'],
  'newton-paseo': ['El paseo', 'Camina mientras lanza y atrapa una manzana.'],
  'newton-reaccion': ['Acción y reacción', 'Lanza las balas hacia un lado y el carrito sale hacia el otro, cada vez más rápido.'],
  'newton-mantel': ['La inercia', 'Tira del mantel y la vajilla se queda en su sitio.'],
  'newton-vacio': ['La pluma y la manzana', 'Con aire, la pluma se retrasa; en el vacío caen a la vez.'],
  'newton-disco': ['El disco de colores', 'Al girar rápido, los siete colores se ven blancos.'],
  'newton-enfriamiento': ['Ley de enfriamiento', 'El té se enfría rápido al principio y despacio al final.'],
  'newton-balde': ['El balde giratorio', 'Cuando el agua gira, su superficie se curva.'],
  'newton-malabares': ['Malabares', 'Tres manzanas en el aire, cada una siguiendo su parábola.'],
  'newton-gato': ['El gato y la gatera', 'La leyenda dice que Newton inventó la puerta para gatos.'] };
let css = '', html = '';
for (const [n, fn] of [...require('./escenas.js'), ...require('./escenas2.js')]) {
  const cs = fn(), w = cs[0].w, h = cs[0].h, g = gif(cs, CS, 4), hj = hoja(cs, 8), fil = cs.length / 8, p = png(hj.w, hj.h, hj.d), seg = (cs.length * CS / 100).toFixed(2);
  fs.writeFileSync(path.join(sal, n + '.gif'), g); fs.writeFileSync(path.join(sal, n + '-sprites.png'), p);
  css += `.${n} { --w: ${w}; --h: ${h}; --f: ${fil}; animation-duration: ${CS * 8 / 100}s, ${seg}s; animation-timing-function: steps(8), steps(${fil}); background-image: url(${n}-sprites.png); }\n`;
  html += `<figure><div class="sprite ${n}" role="img" aria-label="${info[n][1]}"></div><figcaption><h2>${info[n][0]}</h2><p>${info[n][1]}</p><small>${w} × ${h} px, ${cs.length} cuadros, ${seg.replace('.', ',')} s</small></figcaption></figure>\n`;
  console.log(n, `${w}x${h}`, cs.length, seg + 's', 'gif', (g.length / 1024 | 0) + 'KB', 'png', (p.length / 1024 | 0) + 'KB', hj.w + 'x' + hj.h, Number.isInteger(fil));
}
fs.writeFileSync(path.join(sal, 'vista-previa.html'), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Newton en pixel art</title>
<style>
body { margin: 0; padding: 32px 24px 60px; background: #252f2d; color: #dfe5e3; font: 16px/1.6 'Poppins', 'Segoe UI', sans-serif; }
header { max-width: 1240px; margin: 0 auto 28px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between; }
h1 { margin: 0; color: #fff; font-size: 28px; }
button { font: 600 16px inherit; font-family: inherit; padding: 10px 22px; border: 0; border-radius: 24px; background: #f5c729; color: #252f2d; cursor: pointer; }
main { max-width: 1240px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 44px 32px; align-items: end; }
figure { margin: 0; } h2 { margin: 14px 0 2px; font-size: 19px; color: #fff; } p { margin: 0; } small { color: #aab5b2; }
/* cada hoja tiene 8 cuadros por fila; una animación recorre columnas y otra baja de fila; --e es la escala, siempre entera para que el píxel quede nítido */
.sprite { --e: 3; width: calc(var(--w) * var(--e) * 1px); height: calc(var(--h) * var(--e) * 1px); background-size: calc(var(--w) * 8 * var(--e) * 1px) calc(var(--h) * var(--f) * var(--e) * 1px); image-rendering: pixelated; animation-name: columnas, filas; animation-iteration-count: infinite; }
@keyframes columnas { to { background-position-x: calc(var(--w) * 8 * var(--e) * -1px); } }
@keyframes filas { to { background-position-y: calc(var(--h) * var(--f) * var(--e) * -1px); } }
@media (max-width: 480px) { .sprite { --e: 2; } }
.quieto .sprite { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .sprite { animation-play-state: paused; } }
${css}</style></head><body>
<header><h1>Newton en pixel art: quince animaciones</h1><button type="button" aria-pressed="false">Pausar</button></header>
<main>
${html}</main>
<script>document.querySelector('button').onclick = function () { var q = document.body.classList.toggle('quieto'); this.textContent = q ? 'Reanudar' : 'Pausar'; this.setAttribute('aria-pressed', q); };</script>
</body></html>
`);
