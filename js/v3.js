/* Vertebrale v3 · esboço de direção: vinheta, topo, menu de tela cheia, trilho da coluna, ferramenta "onde você sente",
   frentes, trilhos, passos, respiração, avaliações, agenda (mensagem pronta no WhatsApp), mapa sob demanda e entradas. */
(function () {
  'use strict';
  var d = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = d.classList.contains('calmo');
  var WA = '5527988393868';

  /* ——— vinheta: 12 vértebras sobem, o ensō se desenha em volta, o nome entra; a saída abre um círculo (prazo 2,2 s, vigia 3 s) ——— */
  var feito = false;
  function pronto() { if (feito) return; feito = true; d.classList.add('pronto'); var v = $('#vinheta'); if (v) v.classList.add('fim'); try { sessionStorage.setItem('vt3-vinheta', '1'); } catch (e) {} }
  if (d.classList.contains('sem-vinheta')) requestAnimationFrame(function () { requestAnimationFrame(pronto); });
  else {
    var g = $('#vin-vert');
    if (g) for (var i = 0; i < 12; i++) { var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); var w = 13 + i * 0.9; r.setAttribute('x', -w / 2 + Math.sin(i * 0.55 + 0.4) * 5); r.setAttribute('y', -58 + i * 10); r.setAttribute('width', w); r.setAttribute('height', 7); r.setAttribute('rx', 3); r.style.animationDelay = (0.5 - i * 0.04) + 's'; g.appendChild(r); }
    var nm = $('.vin-nome'); if (nm) { nm.innerHTML = nm.textContent.split('').map(function (c, k) { return '<span style="animation-delay:' + (1.05 + k * 0.035).toFixed(3) + 's">' + c + '</span>'; }).join(''); }
    setTimeout(pronto, 2200); setTimeout(pronto, 3000);
    ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, pronto, { once: true, passive: true }); });
  }

  /* ——— tema ——— */
  var modo = $('#modo');
  function rotuloModo() { modo.setAttribute('aria-label', d.getAttribute('data-tema') === 'escuro' ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'); }
  rotuloModo();
  var modo2 = $('#modo2'); if (modo2) modo2.addEventListener('click', function () { modo.click(); });
  modo.addEventListener('click', function () {
    var t = d.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
    d.setAttribute('data-tema', t); try { localStorage.setItem('vt3-tema', t); } catch (e) {}
    rotuloModo(); document.dispatchEvent(new CustomEvent('vt-tema'));
  });

  /* ——— topo sólido depois da abertura ——— */
  var topo = $('#topo'), ab = $('#abertura');
  var escuras = [].slice.call(document.querySelectorAll('.mat-noite, .respire'));
  function topoEstado() {
    topo.classList.toggle('solido', ab.getBoundingClientRect().bottom < 90);
    var sob = escuras.some(function (s) { var r = s.getBoundingClientRect(); return r.top < 40 && r.bottom > 40; });
    topo.classList.toggle('escuro', sob);
  }

  /* ——— menu de tela cheia ——— */
  var mb = $('#menu-bt'), menu = $('#menu');
  function menuAbrir(sim) {
    d.classList.toggle('menu-aberto', sim);
    mb.setAttribute('aria-expanded', sim ? 'true' : 'false');
    menu.setAttribute('aria-hidden', sim ? 'false' : 'true');
    mb.querySelector('span').textContent = sim ? 'Fechar' : 'Menu';
    document.body.style.overflow = sim ? 'hidden' : '';
    if (sim) { var a = menu.querySelector('a'); setTimeout(function () { a && a.focus(); }, 300); }
  }
  mb.addEventListener('click', function () { menuAbrir(!d.classList.contains('menu-aberto')); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menuAbrir(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.classList.contains('menu-aberto')) { menuAbrir(false); mb.focus(); } });

  /* ——— trilho da coluna: uma vértebra por seção ——— */
  var secs = $$('main > section[data-vert]');
  var tc = $('#trilho-coluna');
  secs.forEach(function (s) {
    var a = document.createElement('a'); a.href = '#' + s.id; a.innerHTML = '<i></i><span>' + s.dataset.nome + '</span>'; a.setAttribute('aria-label', s.dataset.nome); tc.appendChild(a);
  });
  var marcas = $$('a', tc);
  function trilhoEstado() {
    var meio = innerHeight * 0.45, on = 0;
    secs.forEach(function (s, k) { if (s.getBoundingClientRect().top < meio) on = k; });
    marcas.forEach(function (m, k) { m.classList.toggle('on', k === on); });
    var s = secs[on]; tc.classList.toggle('sobre-escuro', /abertura|manifesto|respire|agenda|fecho/.test(s.id));
  }
  var agendado = false;
  function aoRolar() { if (agendado) return; agendado = true; requestAnimationFrame(function () { agendado = false; topoEstado(); trilhoEstado(); }); }
  addEventListener('scroll', aoRolar, { passive: true }); addEventListener('resize', aoRolar); aoRolar();

  /* ——— selo e horário (fuso de Vitória) ——— */
  function agoraES() {
    var p = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var dia = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].indexOf(o.weekday.replace('.', '').toLowerCase());
    return { dia: dia, h: +o.hour + (+o.minute) / 60 };
  }
  var ag = agoraES(), aberto = ag.dia >= 1 && ag.dia <= 5 && ag.h >= 8 && ag.h < 19;
  if (aberto) { $('#selo-tit').textContent = 'Aberto agora'; $('#selo-sub').textContent = 'até as 19h'; }
  $('#vi-agora').textContent = aberto ? 'Aberto agora, até as 19h.' : (ag.dia >= 1 && ag.dia <= 5 && ag.h < 8 ? 'Abre hoje às 8h.' : 'Fechado agora. Abre no próximo dia útil, às 8h.');

  /* ——— dados das frentes ——— */
  var F = [
    { id: 'osteopatia', nome: 'Osteopatia', g: 'corpo', img: 'osteopatia', txt: 'A origem da casa, desde 2008. Avaliação e cuidado manual que olham o corpo como um todo, de bebês a adultos.', conv: 'Conversa com a fisioterapia e a massoterapia.' },
    { id: 'fisioterapia', nome: 'Fisioterapia', g: 'corpo', img: 'fisioterapia', txt: 'Avaliação individual e um plano de movimento acompanhado pela equipe.', conv: 'Conversa com a osteopatia e a reumatologia.' },
    { id: 'massoterapia', nome: 'Massoterapia', g: 'corpo', img: 'massoterapia', txt: 'Massagens terapêuticas e relaxantes, numa sala preparada para isso.', conv: 'Conversa com a osteopatia e o mindfulness.' },
    { id: 'nutricao', nome: 'Nutrição', g: 'metab', img: 'nutricao', voz: 'Ela foi muito atenciosa, paciente, me escutou e não teve pressa. Fez um avaliação completa dos meus hábitos, não só os nutricionais.', txt: 'Uma consulta que olha os hábitos, não só o prato, e monta um plano para a sua rotina.', conv: 'Conversa com a endocrinologia e a cardiologia.' },
    { id: 'endocrinologia', nome: 'Endocrinologia', g: 'metab', img: 'endocrinologia', txt: 'Consulta médica de endocrinologia, em diálogo com a nutrição.', conv: 'Conversa com a nutrição.' },
    { id: 'cardiologia', nome: 'Cardiologia', g: 'metab', img: 'cardiologia', txt: 'Consulta médica de cardiologia, como parte do cuidado com o estilo de vida.', conv: 'Conversa com a nutrição e o sono.' },
    { id: 'reumatologia', nome: 'Reumatologia', g: 'medicas', img: 'reumatologia', txt: 'Consulta médica de reumatologia, no mesmo endereço da osteopatia e da fisioterapia.', conv: 'Conversa com a fisioterapia.' },
    { id: 'geriatria', nome: 'Geriatria', g: 'medicas', img: 'geriatria', txt: 'Consulta médica de geriatria, com olhar para a pessoa inteira.', conv: 'Conversa com todas as frentes.' },
    { id: 'infectologia', nome: 'Infectologia', g: 'medicas', img: 'infectologia', txt: 'Consulta médica de infectologia.', conv: 'No mesmo endereço das outras frentes.' },
    { id: 'psiquiatria', nome: 'Psiquiatria', g: 'mente', img: 'psiquiatria', txt: 'Consulta médica de psiquiatria, com escuta e acompanhamento.', conv: 'Conversa com o sono e o mindfulness.' },
    { id: 'sono', nome: 'Medicina do sono', g: 'mente', img: 'sono', txt: 'Consulta médica dedicada ao sono e à rotina de descanso.', conv: 'Conversa com a psiquiatria e o mindfulness.' },
    { id: 'mindfulness', nome: 'Mindfulness', g: 'mente', img: 'mindfulness', txt: 'Práticas e turmas de meditação mindfulness, em encontros na clínica.', conv: 'Conversa com a massoterapia e o sono.' }
  ];
  var GR = [['todas', 'Todas'], ['corpo', 'Corpo em movimento'], ['metab', 'Alimentação e metabolismo'], ['medicas', 'Especialidades médicas'], ['mente', 'Mente e descanso']];
  function porId(id) { for (var k = 0; k < F.length; k++) if (F[k].id === id) return F[k]; }
  var DIM = { osteopatia: [1068, 1600], fisioterapia: [1217, 1600], massoterapia: [1067, 1600], nutricao: [1280, 1600], endocrinologia: [1064, 1600], cardiologia: [1068, 1600], reumatologia: [1600, 1067], geriatria: [1600, 1067], infectologia: [1200, 1600], psiquiatria: [1067, 1600], sono: [1200, 1600], mindfulness: [1600, 1067] };

  /* ——— II · onde você sente ——— */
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
  var resLista = $('#res-lista'), resTit = $('#res-tit'), escolhaCol = null;
  function caminho(chave) {
    var c = CAMINHO[chave]; if (!c) return;
    escolhaCol = c;
    resTit.innerHTML = c[0] + ' <em>na casa</em>';
    resLista.innerHTML = c[1].map(function (id) { var f = porId(id); return '<li><img decoding="async" src="assets/img/' + f.img + '-800.webp" alt="" width="80" height="80" loading="lazy"><span><b>' + f.nome + '</b><small>' + f.conv + '</small></span></li>'; }).join('');
    agFrente(c[1][0], true);
  }
  resLista.innerHTML = '<li class="res-vazio">As frentes aparecem aqui, com o caminho de cuidado.</li>';
  document.addEventListener('vt-regiao', function (e) { $$('[data-rotina]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); caminho(e.detail); });
  $$('[data-rotina]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-rotina]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (window.vtColuna) window.vtColuna.limpar();
      caminho(b.dataset.rotina);
    });
  });

  /* ——— IV · frentes: 12 painéis, cada um com foto, texto e agendar; abas por grupo ——— */
  var abas = $('#fr-abas'), ftr = $('#fr-trilho');
  abas.innerHTML = GR.map(function (g, k) { return '<button type="button" class="chip" role="tab" data-g="' + g[0] + '" aria-selected="' + (k === 0) + '">' + g[1] + '</button>'; }).join('');
  ftr.innerHTML = F.map(function (f, k) {
    var w = DIM[f.img][0], hh = DIM[f.img][1];
    return '<article class="fr-cartao" id="frente-' + f.id + '" data-g="' + f.g + '"><figure class="fr-foto"><img decoding="async" src="assets/img/' + f.img + '-1600.webp" srcset="assets/img/' + f.img + '-800.webp ' + Math.round(w / 2) + 'w, assets/img/' + f.img + '-1600.webp ' + w + 'w" sizes="(max-width: 760px) 80vw, 360px" alt="" width="' + w + '" height="' + hh + '" loading="lazy"></figure>' +
      '<p class="fr-n">' + String(k + 1).padStart(2, '0') + ' · ' + GR.filter(function (g) { return g[0] === f.g; })[0][1] + '</p><h3 class="fr-nome">' + f.nome + '</h3><p class="fr-desc">' + f.txt + '</p><p class="fr-conversa">' + f.conv + '</p>' +
      (f.voz ? '<blockquote class="fr-voz"><p>' + f.voz + '</p><footer>Avaliação no Google · há 2 anos</footer></blockquote>' : '') +
      '<a class="bt bt-linha fr-agendar" href="#agenda" data-frente="' + f.id + '">Agendar ' + f.nome.toLowerCase() + '</a></article>';
  }).join('');
  abas.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var grupo = b.dataset.g;
    $$('button', abas).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    $$('.fr-cartao', ftr).forEach(function (c) { c.hidden = grupo !== 'todas' && c.dataset.g !== grupo; });
    ftr.scrollTo({ left: 0, behavior: calmo ? 'auto' : 'smooth' }); ftr.dispatchEvent(new Event('scroll'));
  });
  ftr.addEventListener('click', function (e) { var a = e.target.closest('.fr-agendar'); if (a) agFrente(a.dataset.frente); });

  /* ——— III · estilo de vida: pilar → frentes ——— */
  var PIL = { prato: ['nutricao', 'endocrinologia', 'cardiologia'], mov: ['fisioterapia', 'osteopatia', 'massoterapia'], sono: ['sono', 'psiquiatria', 'mindfulness'], estresse: ['mindfulness', 'massoterapia', 'psiquiatria'], relacoes: ['psiquiatria', 'mindfulness', 'geriatria'], risco: ['cardiologia', 'psiquiatria', 'infectologia'] };
  var esRes = $('#es-res');
  $$('.pilar').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.pilar').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      esRes.innerHTML = '<p class="rot">' + b.querySelector('strong').textContent + ' na casa</p><ul>' + PIL[b.dataset.pilar].map(function (id) { var f = porId(id); return '<li><a href="#frente-' + f.id + '">' + f.nome + '</a></li>'; }).join('') + '</ul>';
    });
  });

  /* ——— trilhos com contador ——— */
  function trilho(id, n, ant, prox) {
    var t = $(id), itens = function () { return [].slice.call(t.children).filter(function (c) { return !c.hidden; }); };
    function idx() { var x = t.scrollLeft, best = 0, bd = 1e9; itens().forEach(function (c, k) { var dd = Math.abs(c.offsetLeft - t.offsetLeft - x - parseFloat(getComputedStyle(t).paddingLeft)); if (dd < bd) { bd = dd; best = k; } }); return best; }
    var pend = false; var tot = $(n.replace('-n', '-t')); if (tot) tot.textContent = String(itens().length).padStart(2, '0');
    t.addEventListener('scroll', function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; $(n).textContent = String(idx() + 1).padStart(2, '0'); }); }, { passive: true });
    function ir(k) { var c = itens()[Math.max(0, Math.min(itens().length - 1, k))]; t.scrollTo({ left: c.offsetLeft - t.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft), behavior: calmo ? 'auto' : 'smooth' }); }
    $(ant).addEventListener('click', function () { ir(idx() - 1); });
    $(prox).addEventListener('click', function () { ir(idx() + 1); });
  }
  trilho('#casa-trilho', '#casa-n', '#casa-ant', '#casa-prox');
  trilho('#fr-trilho', '#fr-n', '#fr-ant', '#fr-prox');

  /* ——— V · passos ——— */
  var arco = $('.arco'), arcoImg = $('#arco-img');
  $$('.passo').forEach(function (p) {
    p.addEventListener('click', function () {
      $$('.passo').forEach(function (x) { x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
      arco.classList.add('troca');
      setTimeout(function () { arcoImg.src = 'assets/img/' + p.dataset.img; arcoImg.alt = p.dataset.alt || ''; $('#arco-leg').textContent = p.querySelector('strong').textContent; arco.classList.remove('troca'); }, calmo ? 0 : 250);
    });
  });

  /* ——— VI · respire ——— */
  var rBt = $('#resp-bt'), rEnso = $('#resp-enso'), rFase = $('#resp-fase'), rN = $('#resp-n'), rTimer = null;
  var FASES = [['Inspire', 4000, true], ['Segure', 2000, true], ['Expire', 6000, false]];
  function respirar(sim) {
    clearTimeout(rTimer); rBt.setAttribute('aria-pressed', sim ? 'true' : 'false'); rBt.textContent = sim ? 'Parar' : 'Respirar um minuto';
    if (!sim) { rEnso.classList.remove('entra'); rFase.textContent = 'Pronto'; return; }
    var ciclo = 0, f = 0; rN.textContent = '0';
    (function passo() {
      var fase = FASES[f];
      rFase.textContent = fase[0];
      rEnso.style.transitionDuration = calmo ? '0s' : (fase[1] / 1000) + 's';
      rEnso.classList.toggle('entra', fase[2]);
      rTimer = setTimeout(function () {
        f = (f + 1) % 3; if (f === 0) { ciclo++; rN.textContent = ciclo; if (ciclo >= 5) { respirar(false); rFase.textContent = 'Obrigado'; return; } }
        passo();
      }, fase[1]);
    })();
  }
  rBt.addEventListener('click', function () { respirar(rBt.getAttribute('aria-pressed') !== 'true'); });

  /* ——— IX · agenda ——— */
  var etapa = 1, esc = { frente: null, dia: null, hora: null };
  var agF = $('#ag-frentes'), agD = $('#ag-dias'), agH = $('#ag-horas');
  agF.innerHTML = F.map(function (f) { return '<button type="button" class="chip" data-f="' + f.id + '" aria-pressed="false">' + f.nome + '</button>'; }).join('');
  var DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var dias = [], dt = new Date(); dt.setHours(12, 0, 0, 0);
  if (!(ag.dia >= 1 && ag.dia <= 5 && ag.h < 17)) dt.setDate(dt.getDate() + 1);
  var FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  function feriado(x) { return FERIADOS.indexOf(String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0')) >= 0; }
  while (dias.length < 10) { if (dt.getDay() >= 1 && dt.getDay() <= 5 && !feriado(dt)) dias.push(new Date(dt)); dt.setDate(dt.getDate() + 1); }
  agD.innerHTML = dias.map(function (x, k) { return '<button type="button" class="dia" data-d="' + k + '" aria-pressed="false"><small>' + DS[x.getDay()] + '</small><b>' + x.getDate() + '</b><small>' + MS[x.getMonth()] + '</small></button>'; }).join('');
  var HS = ['8h', '9h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', 'Qualquer hora'];
  agH.innerHTML = HS.map(function (h) { return '<button type="button" class="chip" data-h="' + h + '" aria-pressed="false">' + h + '</button>'; }).join('');
  function marcar(cont, attr, val) { $$('button', cont).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset[attr] === String(val) ? 'true' : 'false'); }); }
  function agFrente(id, quieto) { esc.frente = id; marcar(agF, 'f', id); if (!quieto || etapa === 1) atualizar(); }
  window.agFrente = agFrente;
  agF.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { agFrente(b.dataset.f); } });
  agD.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { esc.dia = +b.dataset.d; marcar(agD, 'd', esc.dia); atualizar(); } });
  agH.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { esc.hora = b.dataset.h; marcar(agH, 'h', esc.hora); atualizar(); } });
  var seguir = $('#ag-seguir'), voltar = $('#ag-voltar'), enviar = $('#ag-enviar'), nome = $('#ag-nome'), obs = $('#ag-obs');
  function mensagem() {
    var f = esc.frente ? porId(esc.frente).nome.toLowerCase() : '';
    var x = esc.dia != null ? dias[esc.dia] : null;
    var DL = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'], ML = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    var quando = x ? DL[x.getDay()] + ', ' + x.getDate() + ' de ' + ML[x.getMonth()] : '';
    var h = esc.hora === 'Qualquer hora' ? 'em qualquer horário' : (esc.hora ? 'por volta das ' + esc.hora : '');
    var t = 'Olá, Vertebrale! Meu nome é ' + (nome.value.trim() || '…') + '. Gostaria de agendar ' + f + (quando ? ' para ' + quando : '') + (h ? ', ' + h : '') + '.';
    if (obs.value.trim()) t += ' ' + obs.value.trim();
    return t;
  }
  function atualizar() {
    $$('.ag-etapa').forEach(function (s) { s.classList.toggle('on', +s.dataset.etapa === etapa); });
    $$('.ag-passos li').forEach(function (li) { var p = +li.dataset.p; li.classList.toggle('on', p === etapa); li.classList.toggle('feito', p < etapa); });
    var ok = etapa === 1 ? !!esc.frente : etapa === 2 ? esc.dia != null : etapa === 3 ? !!esc.hora : !!nome.value.trim();
    seguir.disabled = !ok; voltar.hidden = etapa === 1;
    seguir.hidden = etapa === 4; enviar.hidden = etapa !== 4;
    $('#ag-msg').textContent = mensagem();
    enviar.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(mensagem());
    enviar.classList.toggle('desligado', !ok); enviar.setAttribute('aria-disabled', ok ? 'false' : 'true');
  }
  seguir.addEventListener('click', function () { if (etapa < 4) { etapa++; atualizar(); var l = $('.ag-etapa.on legend'); l && l.setAttribute('tabindex', '-1'); l && l.focus({ preventScroll: true }); } });
  voltar.addEventListener('click', function () { if (etapa > 1) { etapa--; atualizar(); } });
  nome.addEventListener('input', atualizar); obs.addEventListener('input', atualizar);
  enviar.addEventListener('click', function (e) { if (enviar.getAttribute('aria-disabled') === 'true') { e.preventDefault(); nome.focus(); } });
  $('#res-bt').addEventListener('click', function () { if (escolhaCol) agFrente(escolhaCol[1][0]); etapa = esc.frente ? 2 : 1; atualizar(); });
  atualizar();

  /* ——— X · mapa sob demanda ——— */
  $('#vi-carregar').addEventListener('click', function () {
    var b = this; b.setAttribute('aria-pressed', 'true');
    var f = document.createElement('iframe'); f.title = 'Mapa: Vertebrale, R. Madeira de Freitas, 244, Praia do Canto, Vitória'; f.loading = 'lazy'; f.setAttribute('allow', 'fullscreen');
    f.src = 'https://www.google.com/maps?q=R.+Madeira+de+Freitas,+244+-+Praia+do+Canto,+Vit%C3%B3ria+-+ES&output=embed';
    $('#vi-mapa').appendChild(f); b.hidden = true;
  });

  /* ——— entradas e o ensō do fecho ——— */
  if ('IntersectionObserver' in window && !calmo) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv, #fecho-enso, [data-entrada]').forEach(function (el) { io.observe(el); });
  } else $$('.rv, #fecho-enso, [data-entrada]').forEach(function (el) { el.classList.add('vis'); });
})();
