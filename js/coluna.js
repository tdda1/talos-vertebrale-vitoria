/* Vertebrale v3 · a coluna (física da v1.2, que para sozinha). A coluna: 7 cervicais, 12 torácicas, 5 lombares e o sacro, vistos de lado, no traço fino do ensō.
   Ela flexiona com a velocidade da rolagem e com o arrasto (mola amortecida) e volta sozinha ao repouso.
   O toque numa vértebra mostra só o nome dela. Com movimento reduzido, a coluna fica parada. */
(function () {
  'use strict';
  var cv = document.getElementById('coluna-cv');
  if (!cv || !cv.getContext) return;
  var palco = cv.parentElement;
  var rotulo = document.getElementById('coluna-nome');
  var rCod = rotulo.querySelector('.cn-cod'), rTxt = rotulo.querySelector('.cn-txt');
  var dica = document.getElementById('coluna-dica');
  var botoesReg = document.querySelectorAll('#coluna [data-regiao]');
  var ctx = cv.getContext('2d');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ORD = ['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima', 'oitava', 'nona', 'décima', 'décima primeira', 'décima segunda'];
  var V = [];
  for (var i = 0; i < 7; i++) V.push({ cod: 'C' + (i + 1), reg: 'C', nome: i === 0 ? 'atlas, a primeira cervical' : i === 1 ? 'áxis, a segunda cervical' : ORD[i] + ' vértebra cervical', h: 0.72 + i * 0.02 });
  for (i = 0; i < 12; i++) V.push({ cod: 'T' + (i + 1), reg: 'T', nome: ORD[i] + ' vértebra torácica', h: 0.86 + i * 0.016 });
  for (i = 0; i < 5; i++) V.push({ cod: 'L' + (i + 1), reg: 'L', nome: ORD[i] + ' vértebra lombar', h: 1.12 + i * 0.05 });
  V.push({ cod: 'S', reg: 'S', nome: 'sacro', h: 2.3, sacro: true });
  var N = V.length;
  var soma = 0; V.forEach(function (v) { v.s0 = soma; soma += v.h; v.s1 = soma; });
  V.forEach(function (v) { v.s = (v.s0 + v.s1) / 2 / soma; v.d = 0; v.vel = 0; });

  var W = 0, H = 0, dpr = 1, horiz = false, L = 0, A = 0, m0x = 0, m0y = 0, esc = 1;
  var cores = {};
  var sel = -1, selReg = '', energia = 0, rodando = false, visivel = false;
  var arr = null; // arrasto: { j, alvo }

  function lerCores() {
    var cs = getComputedStyle(document.documentElement);
    cores.c1 = cs.getPropertyValue('--enso-1').trim() || '#bdeccd';
    cores.c2 = cs.getPropertyValue('--enso-2').trim() || '#6cc896';
    cores.c3 = cs.getPropertyValue('--enso-3').trim() || '#2f8a5e';
    cores.linha = cv.dataset.tom === 'claro' ? 'rgba(30,70,50,.35)' : 'rgba(236,242,238,.28)';
    cores.papel = cv.dataset.tom === 'claro' ? 'rgba(255,255,255,.55)' : '#18271f';
  }

  function medir() {
    var r = cv.getBoundingClientRect();
    W = Math.max(10, r.width); H = Math.max(10, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    horiz = W > H * 1.15;
    var comp = horiz ? W : H;
    var mg = comp * 0.06;
    L = comp - mg * 2;
    A = horiz ? H * 0.065 : Math.min(W * 0.09, L * 0.05);
    esc = L / soma; // px por unidade de altura de vértebra
    m0x = horiz ? mg : W * 0.52;
    m0y = horiz ? H * 0.5 : mg;
    if (!horiz && cv.dataset.y0) { m0x = W * +cv.dataset.x; m0y = H * +cv.dataset.y0; L = H * (+cv.dataset.y1 - +cv.dataset.y0); esc = L / soma; A = Math.min(W * 0.05, L * 0.045); }
    if (dica) dica.textContent = (matchMedia('(pointer: coarse)').matches)
      ? 'Toque numa vértebra para ver o nome. Ao rolar a página, a coluna se move.'
      : 'Toque numa vértebra para ver o nome. Arraste para mover a coluna.';
    desenhar();
  }

  // curva natural vista de lado: lordose cervical, cifose torácica, lordose lombar, sacro para trás
  function base(s) { return A * Math.sin(2 * Math.PI * 1.55 * s + Math.PI * 0.318); }
  function ponto(v) {
    var s = v.s, off = base(s) + v.d;
    var e = 0.002, g = (base(s + e) - base(s - e)) / (2 * e) / L; // inclinação
    if (horiz) return { x: m0x + s * L, y: m0y - off, ang: Math.atan2(-g, 1) };
    return { x: m0x - off, y: m0y + s * L, ang: Math.atan2(1, -g) };
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function desenhar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var gr = horiz ? ctx.createLinearGradient(0, 0, W, 0) : ctx.createLinearGradient(0, 0, 0, H);
    var escuro = cv.dataset.tom !== 'claro';
    if (escuro) { gr.addColorStop(0, cores.c1); gr.addColorStop(1, cores.c2); } else { gr.addColorStop(0, cores.c2); gr.addColorStop(0.6, cores.c3); gr.addColorStop(1, cores.c3); }
    // fio da medula: uma linha fina que liga tudo
    ctx.beginPath();
    for (var i = 0; i < N; i++) { var p = ponto(V[i]); var bx = Math.cos(p.ang + Math.PI / 2), by = Math.sin(p.ang + Math.PI / 2); var k = V[i].h * esc * 0.08; i ? ctx.lineTo(p.x + bx * k, p.y + by * k) : ctx.moveTo(p.x + bx * k, p.y + by * k); }
    ctx.strokeStyle = cores.linha; ctx.lineWidth = 1; ctx.stroke();
    for (i = 0; i < N; i++) {
      var v = V[i]; p = ponto(v);
      var alt = v.h * esc;
      var ativo = i === sel || (selReg && v.reg === selReg);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.ang - Math.PI / 2); // eixo local: y ao longo da coluna, x para trás (posterior); o corpo fica à frente (-x)
      ctx.lineWidth = ativo ? 2 : 1.4;
      ctx.strokeStyle = gr;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      if (v.sacro) {
        var sw = alt * 0.62;
        ctx.beginPath();
        ctx.moveTo(-sw * 1.05, -alt * 0.4);
        ctx.quadraticCurveTo(-sw * 0.2, -alt * 0.52, sw * 0.5, -alt * 0.36);
        ctx.quadraticCurveTo(sw * 0.42, alt * 0.12, -sw * 0.05, alt * 0.46);
        ctx.quadraticCurveTo(-sw * 0.5, alt * 0.3, -sw * 0.7, alt * 0.05);
        ctx.quadraticCurveTo(-sw * 1.0, -alt * 0.15, -sw * 1.05, -alt * 0.4);
        ctx.closePath();
      } else {
        var bw = alt * 1.15, bh = alt * 0.78;
        rr(-bw - alt * 0.08, -bh / 2, bw, bh, bh * 0.36);
      }
      ctx.fillStyle = ativo ? cores.c2 : cores.papel;
      ctx.globalAlpha = ativo ? 0.95 : 0.7; ctx.fill(); ctx.globalAlpha = 1;
      ctx.stroke();
      if (!v.sacro) {
        // arco e processo espinhoso: um traço só, fino, que afina para trás e para baixo
        ctx.beginPath();
        ctx.moveTo(-alt * 0.02, -alt * 0.2);
        ctx.quadraticCurveTo(alt * 0.45, -alt * 0.16, alt * 0.95, alt * 0.28);
        ctx.quadraticCurveTo(alt * 0.4, alt * 0.06, -alt * 0.02, alt * 0.2);
        ctx.stroke();
        if (i < N - 1) { ctx.beginPath(); ctx.ellipse(-bw / 2 - alt * 0.08, alt * 0.5, bw * 0.38, Math.max(1, alt * 0.08), 0, 0, Math.PI * 2); ctx.fillStyle = cores.c2; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1; }
      }
      ctx.restore();
    }
    if (sel >= 0) posRotulo();
  }

  function posRotulo() {
    var p = ponto(V[sel]);
    var cr = cv.getBoundingClientRect(), pr = palco.getBoundingClientRect();
    var x = p.x + (cr.left - pr.left), y = p.y + (cr.top - pr.top);
    var rw = rotulo.offsetWidth, rh = rotulo.offsetHeight;
    var lx = horiz ? x - rw / 2 : x + 34, ly = horiz ? y - rh - 30 : y - rh / 2;
    if (!horiz && lx + rw > pr.width) lx = x - rw - 40;
    lx = Math.max(0, Math.min(pr.width - rw, lx)); ly = Math.max(0, ly);
    rotulo.style.left = lx + 'px'; rotulo.style.top = ly + 'px';
  }

  function mostrar(j) {
    sel = j; selReg = '';
    botoesReg.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    rCod.textContent = V[j].cod; rTxt.textContent = V[j].nome;
    rotulo.classList.add('vis');
    desenhar();
    avisar(V[j].reg);
  }
  function avisar(reg) { document.dispatchEvent(new CustomEvent('vt-regiao', { detail: reg })); }
  function mostrarReg(reg, calado) {
    sel = -1; selReg = reg;
    var n = V.filter(function (v) { return v.reg === reg; }).length;
    var nomes = { C: ['Cervical', n + ' vértebras, do pescoço'], T: ['Torácica', n + ' vértebras, do tórax'], L: ['Lombar', n + ' vértebras, da cintura'], S: ['Sacro', 'a base da coluna'] };
    rCod.textContent = nomes[reg][0]; rTxt.textContent = nomes[reg][1];
    rotulo.classList.add('vis');
    rotulo.style.left = '0px'; rotulo.style.top = '0px';
    botoesReg.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.regiao === reg ? 'true' : 'false'); });
    desenhar();
  }
  botoesReg.forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { mostrarReg(b.dataset.regiao); empurrar(0.6); avisar(b.dataset.regiao); });
  });
  window.vtColuna = { regiao: function (reg) { mostrarReg(reg); empurrar(0.5); }, limpar: function () { sel = -1; selReg = ''; rotulo.classList.remove('vis'); botoesReg.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); desenhar(); } };

  // física: mola para o repouso, acoplamento entre vizinhas e amortecimento
  var ult = 0;
  function passo(t) {
    if (!ult) ult = t;
    var dt = Math.min(32, t - ult) / 16.67; ult = t;
    energia = 0;
    var lim = A * 0.9;
    // forças calculadas antes de mover (Jacobi): atualizar no lugar fazia a onda se realimentar e nunca parar
    var fs = new Array(N);
    for (var i = 0; i < N; i++) {
      var dd = V[i].d;
      fs[i] = -0.045 * dd + 0.22 * ((i > 0 ? V[i - 1].d : dd) + (i < N - 1 ? V[i + 1].d : dd) - 2 * dd);
    }
    for (i = 0; i < N; i++) {
      var v = V[i];
      var f = fs[i];
      if (arr) { var dist = Math.abs(i - arr.j); f += 0.25 * Math.exp(-dist * dist / 8) * (arr.alvo - v.d); }
      v.vel = (v.vel + f * dt) * Math.pow(0.86, dt);
      v.d += v.vel * dt;
      if (v.d > lim) { v.d = lim; v.vel = 0; } else if (v.d < -lim) { v.d = -lim; v.vel = 0; }
      energia += Math.abs(v.vel) + Math.abs(v.d) * 0.02;
    }
    desenhar();
    if (energia > 0.02 * N || arr) { rodando = true; requestAnimationFrame(passo); }
    else { rodando = false; ult = 0; V.forEach(function (v) { v.d = 0; v.vel = 0; }); desenhar(); }
  }
  function acordar() { if (calmo || rodando || !visivel) return; rodando = true; ult = 0; requestAnimationFrame(passo); }
  function empurrar(forca) {
    if (calmo) return;
    for (var i = 0; i < N; i++) V[i].vel += forca * Math.sin(Math.PI * V[i].s * 2.2);
    acordar();
  }

  // rolagem: a velocidade vira uma onda pequena
  var yAnt = window.scrollY, tAnt = performance.now();
  window.addEventListener('scroll', function () {
    if (!visivel || calmo) { yAnt = window.scrollY; return; }
    var t = performance.now(), dy = window.scrollY - yAnt, dtt = Math.max(8, t - tAnt);
    yAnt = window.scrollY; tAnt = t;
    var vel = Math.max(-4, Math.min(4, dy / dtt)); // px por ms
    var ganho = horiz ? 0.12 : 0.22;
    for (var i = 0; i < N; i++) V[i].vel = Math.max(-3, Math.min(3, V[i].vel + vel * ganho * Math.sin(Math.PI * V[i].s * 1.6 + 0.4)));
    acordar();
  }, { passive: true });

  // toque e arrasto
  function maisPerto(px, py) {
    var best = -1, bd = 1e9;
    for (var i = 0; i < N; i++) { var p = ponto(V[i]); var d = (p.x - px) * (p.x - px) + (p.y - py) * (p.y - py); if (d < bd) { bd = d; best = i; } }
    return { j: best, d: Math.sqrt(bd) };
  }
  var ini = null;
  cv.addEventListener('pointerdown', function (e) {
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    var m = maisPerto(x, y);
    if (m.d > 60) return;
    ini = { x: x, y: y, j: m.j, arrastou: false, id: e.pointerId, toque: e.pointerType !== 'mouse' };
    if (!ini.toque) { try { cv.setPointerCapture(e.pointerId); } catch (er) {} }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!ini || ini.toque || calmo) return;
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!ini.arrastou && Math.hypot(x - ini.x, y - ini.y) > 6) { ini.arrastou = true; cv.classList.add('arrastando'); }
    if (ini.arrastou) {
      var p = ponto(V[ini.j]);
      var b = base(V[ini.j].s);
      var off = horiz ? (m0y - y) : (m0x - x);
      arr = { j: ini.j, alvo: Math.max(-A * 1.3, Math.min(A * 1.3, off - b)) };
      acordar();
    }
  });
  function soltar(e) {
    if (!ini) return;
    if (!ini.arrastou) mostrar(ini.j);
    ini = null; arr = null; cv.classList.remove('arrastando');
  }
  cv.addEventListener('pointerup', soltar);
  cv.addEventListener('pointercancel', function () { ini = null; arr = null; cv.classList.remove('arrastando'); });

  // só anima quando está na tela
  if ('IntersectionObserver' in window) {
    var primeiraVez = true;
    new IntersectionObserver(function (es) {
      visivel = es[0].isIntersecting;
      if (visivel && primeiraVez) { primeiraVez = false; setTimeout(function () { empurrar(horiz ? 0.45 : 0.8); }, 250); }
    }, { threshold: 0.15 }).observe(cv);
  } else visivel = true;

  // o primeiro desenho espera o layout da página (sem forçar layout no carregamento): o ResizeObserver chama depois
  // da 1ª pintura; sem ele, um requestAnimationFrame duplo.
  var iniciou = false;
  function iniciarColuna() { if (!iniciou) { iniciou = true; lerCores(); } medir(); }
  if ('ResizeObserver' in window) new ResizeObserver(iniciarColuna).observe(cv);
  else { window.addEventListener('resize', medir); requestAnimationFrame(function () { requestAnimationFrame(iniciarColuna); }); }
  document.addEventListener('vt-tema', function () { if (!iniciou) return; lerCores(); desenhar(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (sel >= 0) posRotulo(); });
})();
