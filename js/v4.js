/* Vertebrale v4.1 · tema claro/escuro (chave vt4-tema), mapa do cuidado, agenda que termina no WhatsApp, aberto agora */
(function () {
  var d = document.documentElement, bt = document.getElementById('modo');
  function rotulo() {
    if (!bt) return;
    bt.setAttribute('aria-label', d.getAttribute('data-tema') === 'escuro' ? 'Mudar para o modo claro' : 'Mudar para o modo escuro');
  }
  rotulo();
  if (bt) bt.addEventListener('click', function () {
    var novo = d.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
    d.setAttribute('data-tema', novo);
    try { localStorage.setItem('vt4-tema', novo); } catch (e) {}
    rotulo();
  });

  var WA = 'https://wa.me/5527988393868?text=';

  /* hora de Vitória, qualquer que seja o fuso do aparelho */
  function agoraES() {
    try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })); } catch (e) { return new Date(); }
  }

  /* ---------- mapa do cuidado ---------- */
  var FRENTE = {
    osteopatia: ['Osteopatia', 'Conversa com a fisioterapia e a massoterapia.'],
    fisioterapia: ['Fisioterapia', 'Conversa com a osteopatia e a reumatologia.'],
    massoterapia: ['Massoterapia', 'Conversa com a osteopatia e o mindfulness.'],
    nutricao: ['Nutrição', 'Conversa com a endocrinologia e a cardiologia.'],
    endocrinologia: ['Endocrinologia', 'Conversa com a nutrição.'],
    cardiologia: ['Cardiologia', 'Conversa com a nutrição e o sono.'],
    reumatologia: ['Reumatologia', 'Conversa com a fisioterapia.'],
    geriatria: ['Geriatria', 'Conversa com todas as frentes.'],
    psiquiatria: ['Psiquiatria', 'Conversa com o sono e o mindfulness.'],
    sono: ['Medicina do sono', 'Conversa com a psiquiatria e o mindfulness.'],
    mindfulness: ['Mindfulness', 'Conversa com a massoterapia e o sono.']
  };
  var CAMINHO = {
    C: ['Pescoço e ombros', ['osteopatia', 'fisioterapia', 'massoterapia', 'mindfulness']],
    T: ['Costas e postura', ['osteopatia', 'fisioterapia', 'massoterapia']],
    L: ['A lombar', ['osteopatia', 'fisioterapia', 'reumatologia', 'nutricao']],
    S: ['Quadril e sacro', ['osteopatia', 'fisioterapia', 'reumatologia', 'geriatria']],
    sentado: ['Trabalho sentado', ['osteopatia', 'fisioterapia', 'mindfulness']],
    treino: ['Depois do treino', ['fisioterapia', 'osteopatia', 'nutricao', 'massoterapia']],
    sono: ['Quando o sono falha', ['sono', 'psiquiatria', 'mindfulness']],
    estresse: ['Rotina de estresse', ['mindfulness', 'massoterapia', 'psiquiatria']],
    prato: ['Alimentação', ['nutricao', 'endocrinologia', 'cardiologia']]
  };
  var mpBts = document.querySelectorAll('.mp-bt'), resTit = document.getElementById('mapa-res-tit'),
      lista = document.getElementById('mapa-lista'), levar = document.getElementById('mapa-levar'), atual = 'C';
  function mostrar(k) {
    var c = CAMINHO[k]; if (!c || !lista) return;
    atual = k;
    Array.prototype.forEach.call(mpBts, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k ? 'true' : 'false'); });
    Array.prototype.forEach.call(document.querySelectorAll('.mapa-pontos g'), function (g) { g.classList.toggle('on', g.getAttribute('data-seg') === k); });
    resTit.textContent = c[0];
    lista.innerHTML = '';
    c[1].forEach(function (f) {
      var li = document.createElement('li'), s = document.createElement('strong'), p = document.createElement('span');
      s.textContent = FRENTE[f][0]; p.textContent = FRENTE[f][1];
      li.appendChild(s); li.appendChild(p); lista.appendChild(li);
    });
    levar.setAttribute('data-frente', FRENTE[c[1][0]][0]);
  }
  Array.prototype.forEach.call(mpBts, function (b) { b.addEventListener('click', function () { mostrar(b.getAttribute('data-k')); }); });
  mostrar('C');

  /* ---------- agenda ---------- */
  var sel = document.getElementById('ag-frente'), diasEl = document.getElementById('ag-dias'), horasEl = document.getElementById('ag-horas'),
      nome = document.getElementById('ag-nome'), obs = document.getElementById('ag-obs'), msgEl = document.getElementById('ag-msg'),
      enviar = document.getElementById('ag-enviar'), dia = null, hora = null, hojeChave = '';
  var SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  /* feriados nacionais de data fixa: a agenda não oferece esses dias */
  var FERIADO = ['01/01', '21/04', '01/05', '07/09', '12/10', '02/11', '15/11', '20/11', '25/12'];
  function dd(n) { return (n < 10 ? '0' : '') + n; }
  function grupo(el, itens, aoEscolher) {
    el.innerHTML = '';
    itens.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ag-op'; b.textContent = it.rotulo; b.setAttribute('aria-pressed', 'false'); b.value = it.valor;
      if (it.aria) b.setAttribute('aria-label', it.aria);
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(el.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        aoEscolher(it.valor);
      });
      el.appendChild(b);
    });
  }
  function montarHoras() {
    var agora = agoraES(), hs = [];
    for (var h = 8; h <= 18; h++) hs.push({ rotulo: h + 'h', valor: h + 'h', h: h });
    grupo(horasEl, hs, function (v) { hora = v; escrever(); });
    Array.prototype.forEach.call(horasEl.children, function (b, i) {
      b.disabled = dia === hojeChave && hs[i].h <= agora.getHours();
      if (b.disabled && hora === b.value) hora = null;
    });
    if (hora) Array.prototype.forEach.call(horasEl.children, function (b) { if (b.value === hora) b.setAttribute('aria-pressed', 'true'); });
  }
  function montarDias() {
    var t = agoraES(), lista = [], n = 0, x = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    hojeChave = dd(x.getDate()) + '/' + dd(x.getMonth() + 1);
    if (t.getHours() >= 18) x.setDate(x.getDate() + 1);
    while (lista.length < 6 && n < 14) {
      var w = x.getDay();
      var chave0 = dd(x.getDate()) + '/' + dd(x.getMonth() + 1);
      if (w > 0 && w < 6 && FERIADO.indexOf(chave0) < 0) {
        var chave = dd(x.getDate()) + '/' + dd(x.getMonth() + 1);
        lista.push({ rotulo: SEM[w] + ' ' + chave, valor: chave, aria: (chave === hojeChave ? 'hoje, ' : '') + SEM[w] + ' ' + chave });
      }
      x.setDate(x.getDate() + 1); n++;
    }
    grupo(diasEl, lista, function (v) { dia = v; montarHoras(); escrever(); });
  }
  function escrever() {
    var linhas = ['Olá! Vim pelo site e quero agendar.'];
    if (sel && sel.value) linhas.push('Frente: ' + sel.value);
    if (dia) {
      var b = diasEl.querySelector('[aria-pressed="true"]');
      linhas.push('Dia: ' + (b ? b.textContent : dia));
    }
    if (hora) linhas.push('Horário de preferência: ' + hora);
    if (nome && nome.value.trim()) linhas.push('Nome: ' + nome.value.trim());
    if (obs && obs.value.trim()) linhas.push('Observação: ' + obs.value.trim());
    var m = linhas.join('\n');
    msgEl.textContent = m;
    enviar.href = WA + encodeURIComponent(m);
    guardar();
  }
  /* rascunho: o que a pessoa escolheu e digitou volta se a página for atualizada */
  var RASC = 'vt-agenda-rascunho';
  function guardar() {
    try { sessionStorage.setItem(RASC, JSON.stringify({ f: sel ? sel.value : '', d: dia, h: hora, n: nome ? nome.value : '', o: obs ? obs.value : '' })); } catch (e) {}
  }
  function restaurar() {
    var r = null;
    try { r = JSON.parse(sessionStorage.getItem(RASC) || 'null'); } catch (e) {}
    if (!r) return;
    if (sel && r.f && Array.prototype.some.call(sel.options, function (o) { return o.value === r.f; })) sel.value = r.f;
    if (nome && r.n) nome.value = r.n;
    if (obs && r.o) obs.value = r.o;
    if (r.d) Array.prototype.forEach.call(diasEl.children, function (b) { if (b.value === r.d) { b.setAttribute('aria-pressed', 'true'); dia = r.d; } });
    if (dia && r.h) hora = r.h;
  }
  if (sel && diasEl && horasEl) {
    montarDias(); restaurar(); montarHoras();
    [sel, nome, obs].forEach(function (el) { el.addEventListener('input', escrever); el.addEventListener('change', escrever); });
    escrever();
  }
  if (levar) levar.addEventListener('click', function () {
    var f = levar.getAttribute('data-frente');
    if (sel && f) sel.value = f;
    if (obs && !obs.value.trim()) obs.value = 'Pelo mapa do cuidado: ' + CAMINHO[atual][0] + '.';
    escrever();
  });

  /* ---------- aberto agora ---------- */
  var ag = document.getElementById('local-agora');
  if (ag) {
    var t = agoraES(), w = t.getDay(), h = t.getHours(), txt, cls;
    if (w > 0 && w < 6 && h >= 8 && h < 19) { txt = 'Aberto agora · fecha às 19h'; cls = 'aberto'; }
    else {
      cls = 'fechado';
      if (w > 0 && w < 6 && h < 8) txt = 'Fechado agora · abre hoje às 8h';
      else if (w >= 1 && w <= 4) txt = 'Fechado agora · abre amanhã às 8h';
      else txt = 'Fechado agora · abre segunda às 8h';
    }
    ag.textContent = txt; ag.classList.add(cls);
  }
})();
