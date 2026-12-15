/* Newtonia — equations, study progress, topic search, self-test, the home scenes and the home prism */
(function () {
   'use strict';
   var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
   var T = function (en, es) { return window.frsmI18n.t(en, es); };

   /* ---------- equations: \( … \) inline, \[ … \] display ---------- */
   function typeset() {
      if (window.renderMathInElement) window.renderMathInElement(document.querySelector('.nw-main'), {
         delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
         throwOnError: false
      });
   }
   /* the language switch restores the original text, so equations are set again */
   window.frsmI18n.onChange(typeset);
   window.addEventListener('load', typeset);
   /* building the fixed header cancels the browser's own jump to #section, so do it once the page is ready */
   window.addEventListener('load', function () {
      var el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (el) setTimeout(function () { el.scrollIntoView({ behavior: 'instant' }); }, 60);
   });

   /* ---------- progress: lessons studied, kept in this browser ---------- */
   var KEY = 'newtonia-done';
   function done() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
   function paint() {
      var d = done();
      $$('[data-done-for]').forEach(function (el) { el.hidden = d.indexOf(el.getAttribute('data-done-for')) < 0; });
      $$('[data-mark]').forEach(function (b) {
         var on = d.indexOf(b.getAttribute('data-mark')) >= 0;
         b.setAttribute('aria-pressed', on);
         b.textContent = on ? T('Studied ✓', 'Estudiada ✓') : T('Mark as studied', 'Marcar como estudiada');
      });
   }
   $$('[data-mark]').forEach(function (b) {
      b.addEventListener('click', function () {
         var d = done(), id = b.getAttribute('data-mark'), i = d.indexOf(id);
         if (i < 0) d.push(id); else d.splice(i, 1);
         try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
         paint();
      });
   });
   window.frsmI18n.onChange(paint); paint();
   $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

   /* ---------- version: Ingeniería ('ing') or Física ('fis'), kept in this browser.
      The <head> of each page sets data-ver on <html>; the CSS hides the other version. ---------- */
   var root = document.documentElement, onVer = [];
   function setVer(v, save) {
      root.setAttribute('data-ver', v);
      if (save) try { localStorage.setItem('newtonia-ver', v); } catch (e) {}
      $$('button[data-set-ver]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-ver') === v); });
      $$('a[data-ing]').forEach(function (a) { a.setAttribute('href', a.getAttribute('data-' + v)); });
      onVer.forEach(function (f) { f(); });
   }
   $$('[data-set-ver]').forEach(function (b) { b.addEventListener('click', function () { setVer(b.getAttribute('data-set-ver'), true); }); });
   var hashVer = function () { var m = /^#([if])\d+$/.exec(location.hash); return m && (m[1] === 'i' ? 'ing' : 'fis'); };
   window.addEventListener('hashchange', function () {
      var v = hashVer(); if (!v) return;
      setVer(v, true); document.querySelector(location.hash).scrollIntoView();
   });
   setVer(root.getAttribute('data-ver') || 'ing', !!hashVer());

   /* ---------- topic search (cursos.html) ---------- */
   var q = document.getElementById('buscar');
   if (q) {
      var plain = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
      var filter = function () {
         var v = plain(q.value.trim()), any = false;
         $$('.nw-areas[data-for="' + root.getAttribute('data-ver') + '"] .nw-area').forEach(function (a) {
            var whole = plain(a.querySelector('h2').textContent).indexOf(v) >= 0, hit = whole;
            $$('.nw-topics li', a).forEach(function (li) {
               var ok = whole || plain(li.textContent).indexOf(v) >= 0;
               li.hidden = !ok; hit = hit || ok;
            });
            a.hidden = !hit; any = any || hit;
            var inIndex = document.querySelector('.nw-index a[href="#' + a.id + '"]'); if (inIndex) inIndex.parentNode.hidden = !hit;
         });
         document.getElementById('sin-resultados').hidden = any;
      };
      q.addEventListener('input', filter);
      window.frsmI18n.onChange(filter); onVer.push(filter);
   }

   /* ---------- module index (cursos.html): folded on phones, marks the module on screen ---------- */
   var index = document.querySelector('.nw-index');
   if (index) {
      var wide = window.matchMedia('(min-width: 992px)'), fold = index.querySelector('details');
      var setFold = function () { fold.open = wide.matches; };
      setFold(); if (wide.addEventListener) wide.addEventListener('change', setFold);
      $$('nav a', index).forEach(function (a) { a.addEventListener('click', function () { if (!wide.matches) fold.open = false; }); });
      var here = function () {
         var cur = null;
         $$('.nw-area').forEach(function (s) { if (s.offsetParent && s.getBoundingClientRect().top < 220) cur = s.id; });
         $$('nav a', index).forEach(function (a) {
            var on = a.getAttribute('href') === '#' + cur; if (on === a.classList.contains('on')) return;
            a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
            if (on && wide.matches) { var n = index, t = a.offsetTop; if (t < n.scrollTop + 60 || t > n.scrollTop + n.clientHeight - 60) n.scrollTop = t - n.clientHeight / 2; }
         });
      };
      window.addEventListener('scroll', here, { passive: true }); onVer.push(here); here();
   }

   /* ---------- lesson: current section in the tools menu ---------- */
   var links = $$('.lab-subnav a');
   if (links.length) {
      var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
      var spy = function () {
         var cur = 0;
         secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < 200) cur = i; });
         if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4) cur = secs.length - 1;
         if (links[cur].classList.contains('on')) return;
         links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
         var row = links[cur].parentNode;                    /* phones: keep the current pill in view */
         row.scrollLeft = links[cur].offsetLeft - row.offsetLeft - 60;
      };
      window.addEventListener('scroll', spy, { passive: true }); spy();
   }

   /* ---------- prediction (data-predict) and self-test questions ---------- */
   var tests = $$('.nw-q:not([data-predict])'), retry = document.getElementById('reintentar');
   function score() {
      var out = document.getElementById('puntaje'); if (!out) return;
      var ans = tests.filter(function (f) { return f.hasAttribute('data-result'); });
      var ok = ans.filter(function (f) { return f.getAttribute('data-result') === '1'; }).length;
      retry.hidden = !ans.length;
      out.textContent = !ans.length ? '' : T('Correct: ' + ok + ' of ' + ans.length + ' answered.', 'Correctas: ' + ok + ' de ' + ans.length + ' respondidas.');
   }
   $$('.nw-q').forEach(function (f) {
      var opts = $$('.nw-opt', f), why = f.querySelector('.nw-why');
      opts.forEach(function (b) {
         b.addEventListener('click', function () {
            why.hidden = false;
            if (f.hasAttribute('data-predict')) {
               opts.forEach(function (o) { o.classList.toggle('sel', o === b); o.setAttribute('aria-pressed', o === b); });
               return;
            }
            var ok = b.hasAttribute('data-ok');
            opts.forEach(function (o) { o.disabled = true; if (o.hasAttribute('data-ok')) o.classList.add('good'); });
            if (!ok) b.classList.add('bad');
            f.setAttribute('data-result', ok ? 1 : 0);
            score();
         });
      });
   });
   window.frsmI18n.onChange(score);
   if (retry) retry.addEventListener('click', function () {
      tests.forEach(function (f) {
         f.removeAttribute('data-result'); f.querySelector('.nw-why').hidden = true;
         $$('.nw-opt', f).forEach(function (o) { o.disabled = false; o.classList.remove('good', 'bad'); });
      });
      score(); document.getElementById('autoevaluacion').scrollIntoView();
   });

   /* ---------- home: Newton in pixel art. Each scene plays whole before the next one comes in ---------- */
   var show = document.getElementById('escenas');
   if (show) {
      var M = {                                             /* module titles, as in cursos.html */
         i2: ['Motion and forces', 'Movimiento y fuerzas'], i3: ['Energy and linear momentum', 'Energía y momento lineal'], i4: ['Statics, rotation and materials', 'Estática, rotación y materiales'],
         i6: ['Heat and thermodynamics', 'Calor y termodinámica'], i10: ['Optics and applied modern physics', 'Óptica y física moderna aplicada'],
         f3: ['Newtonian mechanics', 'Mecánica newtoniana'], f9: ['Optics', 'Óptica'], f13: ['Thermodynamics', 'Termodinámica']
      };
      /* file, width, height, rows of 8 frames, module in each version, title and text (en, es), soft edges */
      var S = [
         ['manzana', 128, 112, 8, 'i2', 'f3', 'The apple', 'La manzana', 'The apple falls faster and faster, hits him on the head, and the idea arrives.', 'La manzana cae acelerando, le da en la cabeza y llega la idea.'],
         ['prisma', 144, 84, 6, 'i10', 'f9', 'The prism', 'El prisma', 'White light goes in and seven colours come out.', 'Entra luz blanca y salen siete colores.'],
         ['reaccion', 160, 76, 17, 'i3', 'f3', 'Action and reaction', 'Acción y reacción', 'He throws the cannonballs one way and the cart goes the other, faster each time.', 'Lanza las balas hacia un lado y el carrito sale hacia el otro, cada vez más rápido.', 1],
         ['telescopio', 144, 104, 12, 'i10', 'f9', 'The reflecting telescope', 'El telescopio reflector', 'He looks through the side of the tube and finds the Moon, Saturn and Jupiter.', 'Mira por el lado del tubo y encuentra la Luna, Saturno y Júpiter.'],
         ['cuna', 128, 80, 4, 'i3', 'f3', 'Newton’s cradle', 'La cuna de Newton', 'One ball leaves, one ball arrives: momentum and energy are conserved.', 'Sale una bola, llega una bola: se conservan el momento y la energía.'],
         ['vacio', 124, 104, 11, 'i2', 'f3', 'The feather and the apple', 'La pluma y la manzana', 'In air the feather falls behind; in a vacuum they land together.', 'Con aire, la pluma se retrasa; en el vacío caen a la vez.'],
         ['orbita', 128, 128, 19, 'i2', 'f3', 'The apple in orbit', 'La manzana en órbita', 'Two throws fall; the third is fast enough to go around the planet.', 'Dos tiros caen; el tercero lleva la rapidez justa y da la vuelta al planeta.'],
         ['mantel', 136, 80, 9, 'i2', 'f3', 'Inertia', 'La inercia', 'He pulls the tablecloth and the dishes stay where they were.', 'Tira del mantel y la vajilla se queda en su sitio.'],
         ['disco', 120, 84, 12, 'i10', 'f9', 'The colour disc', 'El disco de colores', 'Spinning fast, the seven colours look white.', 'Al girar rápido, los siete colores se ven blancos.'],
         ['enfriamiento', 128, 92, 12, 'i6', 'f13', 'Law of cooling', 'Ley de enfriamiento', 'Tea cools quickly at first and slowly at the end.', 'El té se enfría rápido al principio y despacio al final.'],
         ['malabares', 96, 104, 6, 'i2', 'f3', 'Juggling', 'Malabares', 'Three apples in the air, each one on its own parabola.', 'Tres manzanas en el aire, cada una siguiendo su parábola.'],
         ['balde', 116, 108, 12, 'i4', 'f3', 'The spinning bucket', 'El balde giratorio', 'When the water spins, its surface curves.', 'Cuando el agua gira, su superficie se curva.'],
         ['principia', 128, 92, 9, 'i2', 'f3', 'The Principia', 'Los Principia', 'He writes by candlelight and the equations rise from the paper.', 'Escribe a la luz de la vela y las ecuaciones salen del papel.'],
         ['paseo', 96, 72, 4, 'i2', 'f3', 'The walk', 'El paseo', 'He tosses and catches an apple as he walks.', 'Lanza y atrapa una manzana mientras camina.', 1],
         ['gato', 136, 84, 16, '', '', 'The cat and its door', 'El gato y la gatera', 'Legend says Newton invented the cat door.', 'La leyenda dice que Newton inventó la puerta para gatos.']
      ];
      var stage = show.querySelector('.nw-stage-px'), px = show.querySelector('.nw-px'), cap = show.querySelector('.nw-cap-text'), play = show.querySelector('[data-play]');
      var at = 0, want = 0, turns = 0, ask = 0, paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var file = function (i) { return 'animaciones-newton/newton-' + S[i][0] + '-sprites.png'; };
      var fit = function () {
         var s = S[at], e = Math.min(4, Math.floor(Math.min(stage.clientWidth / s[1] + 0.05, stage.clientHeight / s[2])));
         stage.style.setProperty('--e', Math.max(1, e));
      };
      var label = function () {
         var s = S[at], m = s[root.getAttribute('data-ver') === 'fis' ? 5 : 4], text = T(s[8], s[9]);
         cap.innerHTML = '<b>' + T(s[6], s[7]) + '</b> <span>' + text + '</span>' + (m ? ' <a href="cursos.html#' + m + '">' + T(M[m][0], M[m][1]) + '</a>' : '');
         px.setAttribute('aria-label', text);
         play.setAttribute('aria-label', paused ? T('Play the animations', 'Reproducir las animaciones') : T('Pause the animations', 'Pausar las animaciones'));
         play.firstElementChild.className = 'fa fa-' + (paused ? 'play' : 'pause');
      };
      var state = function () { show.classList.toggle('nw-paused', paused); show.classList.toggle('nw-on', !paused); label(); };
      var go = function (i) {
         i = want = (i + S.length) % S.length;
         var mine = ++ask, img = new Image();
         img.onload = function () {                          /* the old scene stays until the new one is ready */
            if (mine !== ask) return;
            px.classList.add('out');
            setTimeout(function () {
               if (mine !== ask) return;
               var s = S[i], n = px.cloneNode(false);        /* a fresh element starts the animation at frame 0 */
               at = i; turns = 0;
               n.className = 'nw-px out' + (s[10] ? ' edge' : '');
               n.style.setProperty('--w', s[1]); n.style.setProperty('--h', s[2]); n.style.setProperty('--f', s[3]);
               n.style.backgroundImage = 'url(' + file(i) + ')';
               stage.replaceChild(n, px); px = n; fit(); label();
               n.getBoundingClientRect(); n.classList.remove('out');
               new Image().src = file((i + 1) % S.length);
            }, 250);
         };
         img.onerror = function () { if (mine === ask) { want = at; turns = 0; px.classList.remove('out'); } };   /* keep playing the current one */
         img.src = file(i);
      };
      /* short scenes repeat until they have been on screen about seven seconds */
      stage.addEventListener('animationiteration', function (e) {
         if (e.target !== px || e.animationName !== 'nw-row') return;
         if (++turns === Math.ceil(7 / (S[at][3] * 0.64) - 0.3)) go(at + 1);
      });
      $$('[data-go]', show).forEach(function (b) { b.addEventListener('click', function () { go(want + +b.getAttribute('data-go')); }); });
      play.addEventListener('click', function () { paused = !paused; state(); });
      window.addEventListener('resize', fit);
      window.frsmI18n.onChange(label); onVer.push(label);
      show.querySelector('.nw-cap-btns').hidden = false;
      fit(); state();
   }

   /* ---------- home: white light enters the prism, each colour leads to an area ---------- */
   var svg = document.getElementById('prisma');
   if (svg) {
      var draw = function () {
         var rows = $$('.nw-spectrum ul[data-for="' + root.getAttribute('data-ver') + '"] li');
         var box = svg.getBoundingClientRect(), W = box.width, H = box.height; if (!W) return;
         svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
         var side = Math.min(240, W * 0.62), h = side * 0.866, cx = W * (W > 560 ? 0.52 : 0.42), top = 14;
         var y = top + h * 0.56, half = side / 2 * 0.56, xi = cx - half, xo = cx + half;
         var g = '<defs><linearGradient id="haz" gradientUnits="userSpaceOnUse" x1="0" x2="' + xi + '" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff"/></linearGradient></defs>' +
            '<line x1="' + (xi - 900) + '" y1="' + (y + 378) + '" x2="' + xi + '" y2="' + y + '" stroke="url(#haz)" stroke-width="5"/>';
         rows.forEach(function (li, i) {
            var r = li.getBoundingClientRect(), ty = r.top - box.top + r.height / 2, c = getComputedStyle(li).getPropertyValue('--area');
            var k = (i - 3) * side * 0.012, ex = xo + k * 0.577, ey = y + k;   /* exit point, on the right face */
            g += '<line x1="' + xi + '" y1="' + y + '" x2="' + ex + '" y2="' + ey + '" stroke="' + c + '" stroke-width="1.5"/>' +
               '<line class="nw-ray" x1="' + ex + '" y1="' + ey + '" x2="' + W + '" y2="' + ty + '" stroke="' + c + '"/>';
         });
         g += '<path d="M' + cx + ' ' + top + 'L' + (cx + side / 2) + ' ' + (top + h) + 'H' + (cx - side / 2) + 'Z" fill="rgba(255,255,255,.1)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>';
         svg.innerHTML = g;
      };
      $$('.nw-spectrum li').forEach(function (li) {
         var i = $$('li', li.parentNode).indexOf(li);
         var on = function (v) { return function () { var r = svg.querySelectorAll('.nw-ray')[i]; if (r) r.classList.toggle('on', v); }; };
         li.addEventListener('mouseenter', on(true)); li.addEventListener('mouseleave', on(false));
         li.addEventListener('focusin', on(true)); li.addEventListener('focusout', on(false));
      });
      draw(); window.addEventListener('resize', draw); window.addEventListener('load', draw); onVer.push(draw);
   }
})();
