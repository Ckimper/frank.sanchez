/* =====================================================================
   Newtonia — inclined plane simulator (Newton's second law)
   Axis x: up the slope. Axis y: normal to it. The block starts at rest.
     N = m g cosθ ;  D = F − m g sinθ  (everything along x except friction)
     |D| ≤ μs N  →  a = 0, f = −D            (static friction)
     otherwise   →  f = −sign(D) μk N ,  a = (D + f) / m
   With μk ≤ μs and constant forces the block never turns back, so
   x = a t²/2 until it has travelled 2 m.
   ===================================================================== */
(function () {
   'use strict';
   var $ = function (id) { return document.getElementById(id); };
   var sv = $('sim-escena'), gr = $('sim-grafica');
   if (!sv) return;
   var T = function (en, es) { return window.frsmI18n.t(en, es); };
   var G = 9.81, D = 2, RAD = Math.PI / 180, t = 0, run = false, prev = 0;
   var COL = { w: '#ff8a7a', n: '#8ab8f5', f: '#ffffff', F: '#7fd8a0' };

   function P() { return { th: +$('s-th').value, m: +$('s-m').value, us: +$('s-us').value, uk: +$('s-uk').value, F: +$('s-f').value }; }
   function solve(p) {
      var r = { W: p.m * G };
      r.N = r.W * Math.cos(p.th * RAD); r.wx = r.W * Math.sin(p.th * RAD);
      var d = p.F - r.wx;
      if (Math.abs(d) <= p.us * r.N + 1e-9) { r.f = -d; r.a = 0; }
      else { r.f = -Math.sign(d) * p.uk * r.N; r.a = (d + r.f) / p.m; }
      r.tEnd = r.a ? Math.sqrt(2 * D / Math.abs(r.a)) : Infinity;
      return r;
   }

   function arrow(x, y, dx, dy, c, label, comp) {
      var l = Math.hypot(dx, dy); if (l < 5) return '';
      var ux = dx / l, uy = dy / l, h = Math.min(15, l * .6), bx = x + dx - ux * h, by = y + dy - uy * h, w = h * .5;
      var lx = x + dx + ux * 8, ly = y + dy + uy * 18 + 6;
      return '<line class="' + (comp ? 's-comp' : 's-vec') + '" x1="' + x + '" y1="' + y + '" x2="' + bx + '" y2="' + by + '" stroke="' + c + '"/>' +
         '<path d="M' + (x + dx) + ' ' + (y + dy) + 'L' + (bx - uy * w) + ' ' + (by + ux * w) + 'L' + (bx + uy * w) + ' ' + (by - ux * w) + 'Z" fill="' + c + '"/>' +
         '<text class="s-t" x="' + lx + '" y="' + ly + '" text-anchor="' + (ux > .4 ? 'start' : ux < -.4 ? 'end' : 'middle') + '" fill="' + c + '">' + label + '</text>';
   }
   function scene(p, r) {
      var th = p.th * RAD, L = 440, ox = 100, oy = 400, c = Math.cos(th), s = Math.sin(th);
      var x = r.a * t * t / 2, q = L / 2 + x * (L - 64) / (2 * D);
      var px = ox + q * c - 21 * s, py = oy - q * s - 21 * c;          /* centre of the block */
      var k = 115 / Math.max(r.W, p.F), g = '';
      g += '<path class="s-ramp" d="M' + ox + ' ' + oy + 'L' + (ox + L * c) + ' ' + (oy - L * s) + 'V' + oy + 'Z"/>';
      g += '<line class="s-ground" x1="20" x2="620" y1="' + oy + '" y2="' + oy + '"/><line class="s-ground" x1="' + ox + '" y1="' + oy + '" x2="' + (ox + L * c) + '" y2="' + (oy - L * s) + '"/>';
      if (p.th >= 8) g += '<path class="s-arc" d="M' + (ox + 70) + ' ' + oy + 'A70 70 0 0 0 ' + (ox + 70 * c) + ' ' + (oy - 70 * s) + '"/>';
      g += '<text class="s-t" x="' + (ox - 12) + '" y="' + (oy + 32) + '" fill="#ffffff">θ = ' + p.th + '°</text>';
      g += '<rect class="s-block" x="-30" y="-20" width="60" height="40" transform="translate(' + px + ' ' + py + ') rotate(' + (-p.th) + ')"/>';
      if ($('s-comp').checked && p.th > 0) {
         g += arrow(px, py, -r.wx * k * c, r.wx * k * s, COL.w, T('mg sin θ', 'mg sen θ'), true);
         g += arrow(px, py, r.N * k * s, r.N * k * c, COL.w, 'mg cos θ', true);
      }
      g += arrow(px, py, 0, r.W * k, COL.w, 'mg');
      g += arrow(px, py, -r.N * k * s, -r.N * k * c, COL.n, 'N');
      /* friction is drawn at the contact surface and F from the front face,
         so forces along the slope do not hide each other */
      g += arrow(px + 21 * s, py + 21 * c, r.f * k * c, -r.f * k * s, COL.f, 'f');
      g += arrow(px + 30 * c, py - 30 * s, p.F * k * c, -p.F * k * s, COL.F, 'F');
      sv.innerHTML = g;
   }

   /* speed–time graph with fixed axes, so slopes of different runs can be compared */
   function graph(r) {
      var L = 64, R = 620, B = 176, Tp = 18, TM = 3, VM = 12, g = '', i;
      var X = function (a) { return L + a / TM * (R - L); }, Y = function (v) { return B - v / VM * (B - Tp); };
      for (i = 0; i <= 3; i++) g += '<line class="s-grid" x1="' + X(i) + '" x2="' + X(i) + '" y1="' + Tp + '" y2="' + B + '"/><text class="s-tick" x="' + X(i) + '" y="' + (B + 24) + '" text-anchor="middle">' + i + '</text>';
      for (i = 0; i <= 12; i += 4) g += '<line class="s-grid" x1="' + L + '" x2="' + R + '" y1="' + Y(i) + '" y2="' + Y(i) + '"/><text class="s-tick" x="' + (L - 10) + '" y="' + (Y(i) + 5) + '" text-anchor="end">' + i + '</text>';
      g += '<path class="s-axis" d="M' + L + ' ' + Tp + 'V' + B + 'H' + R + '"/>';
      var a = Math.abs(r.a), te = Math.min(r.tEnd, TM), tn = Math.min(t, te);
      g += '<line class="s-ghost" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(te) + '" y2="' + Y(a * te) + '"/>';
      g += '<line class="s-line" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(tn) + '" y2="' + Y(a * tn) + '"/><circle cx="' + X(tn) + '" cy="' + Y(a * tn) + '" r="7" fill="#f5c729" stroke="#ffffff" stroke-width="2"/>';
      g += '<text class="s-tick" x="' + (L + 12) + '" y="' + (Tp + 18) + '">' + T('speed (m/s)', 'rapidez (m/s)') + '</text><text class="s-tick" x="' + R + '" y="' + (B - 10) + '" text-anchor="end">t (s)</text>';
      gr.innerHTML = g;
   }

   function state(p, r) {
      if (!r.a) return Math.abs(r.f) < 1e-9
         ? T('The forces along the plane add up to zero: the block stays at rest.', 'Las fuerzas a lo largo del plano suman cero: el bloque sigue en reposo.')
         : T('Static friction balances the other forces: the block stays at rest.', 'La fricción estática equilibra a las demás fuerzas: el bloque sigue en reposo.');
      var s = r.a < 0 ? T('The block accelerates down the slope', 'El bloque acelera cuesta abajo')
         : p.th ? T('The block accelerates up the slope', 'El bloque acelera cuesta arriba')
         : T('The block accelerates to the right', 'El bloque acelera hacia la derecha');
      return s + (t >= r.tEnd ? T('. It covered 2 m in ', '. Recorrió 2 m en ') + r.tEnd.toFixed(2) + ' s.' : '.');
   }
   function put(id, v) { $(id).textContent = v; }
   function render() {
      var p = P(), r = solve(p);
      put('o-th', p.th + '°'); put('o-m', p.m.toFixed(1) + ' kg'); put('o-us', p.us.toFixed(2)); put('o-uk', p.uk.toFixed(2)); put('o-f', p.F + ' N');
      put('r-n', r.N.toFixed(1) + ' N'); put('r-f', Math.abs(r.f).toFixed(1) + ' N'); put('r-net', Math.abs(p.m * r.a).toFixed(1) + ' N');
      put('r-a', Math.abs(r.a).toFixed(2) + ' m/s²'); put('r-t', t.toFixed(2) + ' s');
      var st = state(p, r); if ($('sim-estado').textContent !== st) put('sim-estado', st);
      put('s-run', run ? T('Pause', 'Pausar') : t >= r.tEnd ? T('Repeat', 'Repetir') : T('Release the block', 'Soltar el bloque'));
      $('s-run').disabled = !r.a;
      scene(p, r); graph(r);
   }
   function reset() { run = false; t = 0; render(); }
   function frame(now) {
      if (!run) return;
      t += Math.max(0, Math.min(.05, (now - prev) / 1000)); prev = now;
      var e = solve(P()).tEnd; if (t >= e) { t = e; run = false; }
      render(); if (run) requestAnimationFrame(frame);
   }

   $('s-run').addEventListener('click', function () {
      if (run) { run = false; render(); return; }
      if (t >= solve(P()).tEnd) t = 0;
      run = true; prev = performance.now(); render(); requestAnimationFrame(frame);
   });
   $('s-reset').addEventListener('click', reset);
   ['s-th', 's-m', 's-f'].forEach(function (id) { $(id).addEventListener('input', reset); });
   /* kinetic friction never exceeds static friction */
   $('s-us').addEventListener('input', function () { if (+$('s-uk').value > +this.value) $('s-uk').value = this.value; reset(); });
   $('s-uk').addEventListener('input', function () { if (+$('s-us').value < +this.value) $('s-us').value = this.value; reset(); });
   $('s-comp').addEventListener('change', render);
   /* buttons that load a case: data-sim="θ,m,μs,μk,F" */
   document.querySelectorAll('[data-sim]').forEach(function (b) {
      b.addEventListener('click', function () {
         var v = b.getAttribute('data-sim').split(',');
         ['s-th', 's-m', 's-us', 's-uk', 's-f'].forEach(function (id, i) { $(id).value = v[i]; });
         reset(); $('simulador').scrollIntoView();
      });
   });
   window.frsmI18n.onChange(render);
   render();
})();
