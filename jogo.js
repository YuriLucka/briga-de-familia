// Briga de Família: luta 1 jogador contra a máquina, celular deitado e em tela cheia.
// A arte vem de arte.js (window.ARTE): lutadores, golpes, cenários, golpes finais e capa.
(function () {
  'use strict';
  var A = window.ARTE, W = 384, H = 216, CHAO = 200;
  // a arte é desenhada numa tela pequena (384x216) e ampliada sem suavizar;
  // os textos não: ficam numa fila e são escritos por cima, na resolução real da tela, com contorno
  var cv = document.getElementById('tela'), vg = cv.getContext('2d');
  var miuda = document.createElement('canvas'); miuda.width = W; miuda.height = H;
  var g = miuda.getContext('2d'); g.imageSmoothingEnabled = false;
  var FILA = [], CONTORNO = false, CORPO = false;
  g.fillText = function (t, x, y, mw) { FILA.push({ t: String(t), x: x, y: y, mw: mw, m: g.getTransform(), font: g.font, cor: g.fillStyle, al: g.textAlign, bl: g.textBaseline, a: g.globalAlpha, c: CONTORNO, corpo: CORPO }); };
  g.strokeText = function (t, x, y, mw) { FILA.push({ t: String(t), x: x, y: y, mw: mw, m: g.getTransform(), font: g.font, cor: g.strokeStyle, al: g.textAlign, bl: g.textBaseline, a: g.globalAlpha, s: true, lw: g.lineWidth, lj: g.lineJoin }); };
  function ajustaTela() {
    var r = cv.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1), w = Math.max(W, Math.round(r.width * d)), h = Math.max(H, Math.round(r.height * d));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function apresenta() {
    ajustaTela();
    var k = cv.width / W, ky = cv.height / H;
    vg.setTransform(1, 0, 0, 1, 0, 0); vg.globalAlpha = 1; vg.imageSmoothingEnabled = false; vg.drawImage(miuda, 0, 0, cv.width, cv.height);
    FILA.forEach(function (q) {
      var m = q.m; vg.setTransform(m.a * k, m.b * ky, m.c * k, m.d * ky, m.e * k, m.f * ky);
      vg.globalAlpha = q.a; vg.textAlign = q.al; vg.textBaseline = q.bl;
      // fonte pixelada só nos títulos grandes; nos textos pequenos ela confunde letras (C parece O), então vai uma condensada legível
      var tam = parseFloat((/([\d.]+)px/.exec(q.font) || [0, 8])[1]);
      vg.font = q.corpo ? q.font.replace(/"Pixelify Sans",?\s*/, '').replace('Barlow', '"Barlow", system-ui')
        : tam < 18 ? q.font.replace(/^bold /, '800 ').replace(/"Pixelify Sans"/, '"Barlow Condensed"').replace(/([\d.]+)px/, (tam * 1.12).toFixed(1) + 'px') : q.font;
      function escreveTxt(fn) { if (q.mw === undefined) vg[fn](q.t, q.x, q.y); else vg[fn](q.t, q.x, q.y, q.mw); }
      if (q.s) { vg.strokeStyle = q.cor; vg.lineWidth = q.lw; vg.lineJoin = q.lj || 'round'; escreveTxt('strokeText'); return; }
      if (q.c) { vg.lineJoin = 'round'; vg.strokeStyle = 'rgba(20,6,12,0.95)'; vg.lineWidth = Math.max(1.6, tam * 0.32); escreveTxt('strokeText'); }
      vg.fillStyle = q.cor; escreveTxt('fillText');
    });
    FILA = []; vg.setTransform(1, 0, 0, 1, 0, 0); vg.globalAlpha = 1;
  }

  var Q = ['kaue', 'ota', 'veio', 'yuri', 'sirlei', 'mona', 'enf', 'ricari', 'fran'];
  var NOME = { kaue: 'Kaue', veio: 'Véio', yuri: 'Yuri', sirlei: 'Sirlei', mona: 'Mona', ricari: 'Ricari', fran: 'Fran', enf: 'Mona Plantão', ota: 'Kaue Otaku' };
  var NOME_GOLPE = {
    lata: 'Lata voadora', gole: 'Gole e investida', gancho: 'Gancho', respingo: 'Respingo', moldura: 'Moldura', borrao: 'Borrão',
    binario: 'Código binário', ctrlz: 'Ctrl+Z', monitor: 'Monitor voador', pinscher: 'Pinscher', pitbull: 'Pitbull', buldogue: 'Buldogue',
    suspiro: 'Suspiro', rebolada: 'Rebolada', romance: 'Romance', esmalte: 'Esmalte', alicate: 'Alicate', critica: 'Crítica',
    tatuagem: 'Tatuagem', violada: 'Violada', mosh: 'Mosh', prontuario: 'Letra de plantão', injecao: 'Só uma picadinha', pressao: 'Medir a pressão', pedra: 'Bola de pedra', grito: 'Grito de anime', choro: 'Choro de emoção'
  };
  var BIO = {
    kaue: 'Joga no PC, vive na academia e não larga o energético.', veio: 'Pintor. Transforma qualquer briga num quadro.',
    yuri: 'Programador. Resolve tudo com código, ou com o monitor.', sirlei: 'Não sai de casa sem os três cachorros.',
    mona: 'Maratona dorama e lê romance picante sem vergonha nenhuma.', ricari: 'Baixinha porém nervosa. Nail designer de mão cheia.',
    fran: 'Tatuadora. Não larga o violão nem no meio da briga.',
    enf: 'Técnico de enfermagem. Doze horas de plantão, café frio e paciência infinita, até acabar.',
    ota: 'Maratona anime no fim de semana e passa o resto da semana costurando cosplay.'
  };
  var DESC = {
    soco: 'Soco rápido de curta distância.', chute: 'Chute de média distância, alcança mais que o soco.', defesa: 'Segure para bloquear: o golpe tira bem menos vida.',
    pincelada: 'Pincelada certeira, como quem termina um quadro.', lixa: 'Golpe de lixa de unha, rápido e afiado.', violao: 'Pancada de violão no ritmo da música.',
    lata: 'Arremessa uma lata de energético de longe.', gole: 'Toma um gole e parte pra cima com tudo.', gancho: 'Gancho de baixo pra cima, de perto.',
    respingo: 'Sacode o pincel e manda tinta longe.', moldura: 'Prende o adversário dentro de uma moldura.', borrao: 'Borra o chão de tinta embaixo do adversário.',
    binario: 'Dispara uma linha de código binário.', ctrlz: 'Desfaz a posição e reaparece atrás do adversário. Não dá dano.', monitor: 'Arremessa o monitor. O backup fica pra depois.',
    pinscher: 'Solta o pinscher, que corre e morde.', pitbull: 'A pitbull salta no adversário. O mais forte dos três.', buldogue: 'O buldogue vai devagar, mas chega.',
    suspiro: 'Suspira e manda um coração apaixonado.', rebolada: 'Vira de costas e empurra o adversário na rebolada.', romance: 'Lê o romance e faz uma pose que ninguém esperava.',
    esmalte: 'Arremessa um vidro de esmalte.', alicate: 'Belisca com o alicate de cutícula.', critica: 'Critica a unha do adversário: dano psicológico, passa pela defesa.',
    tatuagem: 'Faz uma tatuagem engraçada no adversário.', violada: 'Gira o violão e acerta em cheio.', mosh: 'Pula no adversário como num show de rock.',
    prancheta: 'Pancada com a prancheta do plantão.', prontuario: 'Rabisca uma anotação que só ele entende e atira. Quem tenta ler fica com os comandos trocados.',
    injecao: 'Avança com uma seringa gigante. O adversário fica tonto.', pressao: 'Prende a braçadeira no braço do adversário e bombeia. Passa pela defesa.',
    pedra: 'Arremessa a bola de pedra presa na corrente. Ela vai longe e volta.', grito: 'Grita o nome do golpe tão alto que o grito empurra o adversário longe.',
    choro: 'Lembra do final do anime e chora. O chão molhado derruba o adversário. Passa pela defesa.'
  };
  var DESC_SOCO = { sirlei: 'Empurrão com bronca incluída.', yuri: 'Soco de quem passou a noite programando.', kaue: 'Soco de quem treina todo dia na academia.', mona: 'Soco entre um capítulo e outro.', ota: 'Soco com a corrente enrolada no punho.' };
  var DESC_FIM = {
    kaue: 'Toma 5 energéticos seguidos e sai dando murro.', veio: 'Pinta o adversário num quadro, pincelada por pincelada, e assina.',
    yuri: 'Formata o adversário, que vira bebê por alguns segundos e apanha.', sirlei: 'Tricota um casulo de lã em volta do adversário.',
    mona: 'Três poses do livro e uma chave de coxa no fim.', ricari: 'Manda a Isa, que chora e chama as avós Sirlei e Conceição.',
    fran: 'Chama a Camila, que obriga o adversário a posar para fotos. Distraído, leva um socão.',
    enf: 'Deita o adversário na maca e sai empurrando até bater na parede. Ele volta engessado.',
    ota: 'Vira abertura de anime: sequência com o mangual e "continua no próximo episódio".'
  };
  var NOME_BASICO = { prancheta: 'Prancheta', soco: 'Soco', pincelada: 'Pincelada', lixa: 'Lixa', violao: 'Violão', chute: 'Chute', defesa: 'Defesa' };
  var COMANDO = ['Soco', 'Chute', 'Segure Defesa', 'Especial', 'Frente + Especial', 'Baixo + Especial', 'Final (barra cheia)'];
  var COMANDO_PC = ['Z', 'X', 'Segure C', 'V', 'Seta para frente + V', 'Seta para baixo + V', 'B (barra cheia)'];
  var FIM = {
    kaue: [A.finalKaue, A.FIM_K], veio: [A.finalVeio, A.FIM_V], yuri: [A.finalYuri, A.FIM_Y], sirlei: [A.finalSirlei, A.FIM_S],
    mona: [A.finalMona, A.FIM_M], ricari: [A.finalRicari, A.FIM_R], fran: [A.finalFran, A.FIM_F], enf: [A.finalEnf, A.FIM_E], ota: [A.finalOta, A.FIM_O]
  };
  // projéteis: [início, fim, distância percorrida em função do tempo, dano]
  var PROJ = {
    lata: [0.25, 0.85, function (tt) { return 50 + (tt - 0.25) / 0.6 * 150; }, 11],
    respingo: [0.3, 1.1, function (tt) { return 40 + (tt - 0.3) * 200; }, 10],
    binario: [0.1, 1.2, function (tt) { return 42 + (tt - 0.1) * 160; }, 9],
    monitor: [0.3, 1.0, function (tt) { return 10 + (tt - 0.3) / 0.6 * 190; }, 13],
    esmalte: [0.35, 0.95, function (tt) { return 32 + (tt - 0.35) / 0.6 * 160; }, 10],
    suspiro: [0.25, 1.15, function (tt) { return 30 + (tt - 0.25) / 0.9 * 150; }, 9],
    pinscher: [0.15, 1.1, function (tt) { return -24 + (tt - 0.15) * 260; }, 8],
    pitbull: [0.15, 1.3, function (tt) { return 38 + (tt - 0.15) * 170; }, 12],
    buldogue: [0.15, 1.6, function (tt) { return 22 + (tt - 0.15) * 90; }, 10],
    pedra: [0.2, 0.75, function (tt) { return 64 + (tt - 0.2) / 0.55 * 150; }, 12],
    prontuario: [0.45, 1.3, function (tt) { return 34 + (tt - 0.45) * 190; }, 7]
  };
  // golpes de contato (o momento e o alcance vêm da tabela IMP da arte)
  // alcance extra além do desenho do golpe (corpo do adversário e golpes de agarrar)
  var ALCANCE = { romance: 46, gancho: 10 };
  var DANO = { soco: 6, pincelada: 6, lixa: 6, violao: 7, chute: 8, gancho: 13, gole: 12, borrao: 11, rebolada: 11, romance: 15, alicate: 10, violada: 12, mosh: 12, prancheta: 7, injecao: 12 };
  // golpes especiais sem contato direto: [momento, distância mínima, distância máxima, dano, passa pela defesa]
  var TRUQUE = { moldura: [0.7, 50, 135, 12, false], critica: [1.5, 0, 999, 11, true], tatuagem: [1.5, 0, 135, 12, false], pressao: [0.55, 0, 66, 12, true], grito: [0.6, 0, 170, 10, false], choro: [1.0, 0, 130, 11, true] };
  var DIF = [
    { nome: 'FÁCIL', pensa: 0.5, bloq: 0.12, agre: 0.35, mult: 0.7 },
    { nome: 'NORMAL', pensa: 0.3, bloq: 0.35, agre: 0.55, mult: 1 },
    { nome: 'DIFÍCIL', pensa: 0.16, bloq: 0.6, agre: 0.75, mult: 1.15 }
  ];

  var PC = /[?&]pc\b/.test(location.search);
  var TOQUE = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  var raiz = document.documentElement;
  var PODE_FS = !!(raiz.requestFullscreen || raiz.webkitRequestFullscreen);

  var FUNDOS = {};
  function fundo(q) { return FUNDOS[q] || (FUNDOS[q] = A.CENARIOS[q]()); }
  function golpesDe(q) { return Object.keys(A.MOV[q]); }
  function escreve(txt, x, y, tam, cor, sombra, al) { CONTORNO = true; A.texto(g, txt, x, y, tam, cor || '#fff4dc', null, al); CONTORNO = false; }
  function texto(txt, x, y, tam, cor, al) { escreve(txt, x, y, tam, cor, null, al); }
  // texto corrido (bio, descrições, dicas): fonte comum, mais fácil de ler que a pixelada
  function corpo(txt, x, y, tam, cor, al) { CORPO = true; escreve(txt, x, y, tam, cor, null, al); CORPO = false; }
  function sorteia(l) { return l[Math.floor(Math.random() * l.length)]; }

  // ---------- estado geral
  var estado = 'titulo', T = 0, eT = 0, botoesTela = [];
  var esc = { sel: 0, dif: 1, fase: 'p1', p1: 0, cpu: 1, mapa: 0, ale: false };
  var luta = null, pausado = false, pausaMenu = false;

  // ---------- entrada
  function novaEntrada() { return { esq: false, dir: false, baixo: false, defesa: false, acao: null, acaoT: 0 }; }
  var entJ = novaEntrada(), entC = novaEntrada();
  // sem mouse: só toque na tela do celular e teclado
  function eMouse(e) { return e.pointerType === 'mouse'; }

  var controles = document.getElementById('controles'), botaoFinal = document.querySelector('.b.final'); var botaoEsp = document.querySelector('.b.especial');
  document.querySelectorAll('#botoes .b').forEach(function (b) {
    var nome = b.dataset.b;
    function solta() { b.classList.remove('on'); if (nome === 'defesa') entJ.defesa = false; }
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault(); if (eMouse(e)) return; try { b.setPointerCapture(e.pointerId); } catch (er) { }
      b.classList.add('on');
      if (nome === 'defesa') entJ.defesa = true; else { entJ.acao = nome; entJ.acaoT = 0.2; }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, solta); });
  });
  // analógico flutuante: a base aparece onde o dedo encosta na metade esquerda; o pino segue o dedo
  var ana = document.getElementById('analogico'), base = ana.querySelector('.base'), pino = ana.querySelector('.pino'), anaDedo = null, anaC = null;
  function anaSolta() {
    anaDedo = null; ana.classList.remove('ativo', 'baixo', 'dir', 'esq'); base.style.left = base.style.top = ''; pino.style.transform = '';
    entJ.esq = entJ.dir = entJ.baixo = false;
  }
  function anaMove(e) {
    var raio = base.offsetWidth * 0.42, dx = e.clientX - anaC[0], dy = e.clientY - anaC[1], d = Math.hypot(dx, dy);
    if (d > raio) { dx *= raio / d; dy *= raio / d; }
    pino.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    var nx = dx / raio, ny = dy / raio;
    entJ.dir = nx > 0.35; entJ.esq = nx < -0.35; entJ.baixo = ny > 0.5;
    ana.classList.toggle('baixo', entJ.baixo); ana.classList.toggle('dir', entJ.dir); ana.classList.toggle('esq', entJ.esq);
  }
  ana.addEventListener('pointerdown', function (e) {
    e.preventDefault(); if (eMouse(e) || anaDedo !== null) return;
    try { ana.setPointerCapture(e.pointerId); } catch (er) { }
    anaDedo = e.pointerId; var r = ana.getBoundingClientRect();
    anaC = [e.clientX, e.clientY]; base.style.left = (e.clientX - r.left) + 'px'; base.style.top = (e.clientY - r.top) + 'px';
    ana.classList.add('ativo'); anaMove(e);
  });
  ana.addEventListener('pointermove', function (e) { if (e.pointerId === anaDedo) anaMove(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { ana.addEventListener(ev, function (e) { if (e.pointerId === anaDedo) anaSolta(); }); });
  document.getElementById('pausa').addEventListener('pointerdown', function (e) { if (!eMouse(e)) abrePausa(); });
  function abrePausa() { if (estado === 'luta' && luta && luta.fase === 'luta' && !pausaMenu) { pausaMenu = true; foco = 0; controles.hidden = true; entJ = novaEntrada(); } }

  // teclado, para testar no computador com ?pc
  var TECLA = { ArrowLeft: 'esq', ArrowRight: 'dir', ArrowDown: 'baixo', c: 'defesa' }, ACAO = { z: 'soco', x: 'chute', v: 'especial', b: 'final' };
  var foco = 0, botoesMenu = [];
  function menuTecla(k) {
    var ok = k === 'Enter' || k === ' ' || k === 'z';
    if (estado === 'titulo') { if (ok) vai('escolha'); return true; }
    if (estado === 'escolha') {
      // cursor na grade 5x2: os 9 rostos e o sorteio
      var n = Q.length + 1, c = esc.ale ? Q.length : esc.sel, cols = GRADE.cols;
      if (k === 'ArrowLeft') c = (c + n - 1) % n; else if (k === 'ArrowRight') c = (c + 1) % n;
      else if (k === 'ArrowUp' || k === 'ArrowDown') c = (c + cols) % (cols * 2) < n ? (c + cols) % (cols * 2) : c;
      else if (k === 'd') esc.dif = (esc.dif + 1) % 3; else if (k === '1' || k === '2' || k === '3') esc.dif = +k - 1;
      else if ((k === 'g' || k === 'x') && !esc.ale) abreGolpes(); else if (k === 'Escape' || k === 'Backspace') voltaEscolha(); else if (ok) { confirma(); return true; }
      if (c === Q.length) esc.ale = true; else { esc.sel = c; esc.ale = false; }
      return true;
    }
    if (estado === 'golpes') {
      var n = listaGolpes(Q[esc.sel]).length;
      if (k === 'ArrowUp') { esc.mov = (esc.mov + n - 1) % n; esc.t0 = T; } else if (k === 'ArrowDown') { esc.mov = (esc.mov + 1) % n; esc.t0 = T; }
      else if (k === 'ArrowLeft' || k === 'ArrowRight') { esc.sel = (esc.sel + (k === 'ArrowLeft' ? Q.length - 1 : 1)) % Q.length; esc.mov = 0; esc.t0 = T; }
      else if (k === 'Escape' || k === 'Backspace' || k === 'x') vai('escolha'); else if (ok) { vai('escolha'); confirma(); }
      return true;
    }
    if (estado === 'mapa') {
      var nm = Q.length + 1;
      if (k === 'ArrowLeft') esc.mapa = (esc.mapa + nm - 1) % nm; else if (k === 'ArrowRight') esc.mapa = (esc.mapa + 1) % nm;
      else if (k === 'ArrowUp' || k === 'ArrowDown') esc.mapa = (esc.mapa + 5) % 10 < nm ? (esc.mapa + 5) % 10 : esc.mapa;
      else if (k === 'Escape' || k === 'Backspace' || k === 'x') vai('escolha'); else if (ok) comecaLuta();
      return true;
    }
    if (estado === 'luta' && luta) {
      var menu = pausaMenu || luta.fase === 'fim';
      if (!menu) { if (k === 'Escape' || k === 'p' || k === 'Enter') { abrePausa(); return true; } return false; }
      if (pausaMenu && (k === 'Escape' || k === 'p')) { pausaMenu = false; controles.hidden = false; return true; }
      if (!botoesMenu.length) return true;
      if (k === 'ArrowLeft' || k === 'ArrowUp') foco = (foco + botoesMenu.length - 1) % botoesMenu.length;
      else if (k === 'ArrowRight' || k === 'ArrowDown') foco = (foco + 1) % botoesMenu.length;
      else if (ok) botoesMenu[Math.min(foco, botoesMenu.length - 1)].f();
      return true;
    }
    return false;
  }
  addEventListener('keydown', function (e) {
    if (window.SOM) { SOM.inicia(); if (e.key === 'm' || e.key === 'M') SOM.liga(!SOM.ligado()); }
    if (e.key === ' ' || e.key.indexOf('Arrow') === 0) e.preventDefault();
    if (!e.repeat && estado !== 'luta' || (luta && (pausaMenu || luta.fase === 'fim'))) { var e0 = estado; if (!e.repeat && menuTecla(e.key.length === 1 ? e.key.toLowerCase() : e.key)) { if (estado === e0) som('menu'); return; } }
    else if (!e.repeat && menuTecla(e.key.length === 1 ? e.key.toLowerCase() : e.key)) return;
    if (TECLA[e.key]) entJ[TECLA[e.key]] = true;
    if (ACAO[e.key] && !e.repeat) { entJ.acao = ACAO[e.key]; entJ.acaoT = 0.2; }
  });
  addEventListener('keyup', function (e) { if (TECLA[e.key]) entJ[TECLA[e.key]] = false; });
  addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // toques na tela (menus)
  cv.addEventListener('pointerdown', function (e) {
    if (eMouse(e)) return;
    if (window.SOM) SOM.inicia();
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (estado === 'titulo') { telaCheia(); vai('escolha'); return; }
    for (var i = botoesTela.length - 1; i >= 0; i--) { var b = botoesTela[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { var e0 = estado; b.f(); if (estado === e0) som('menu'); return; } }
  });

  // ---------- tela cheia e celular deitado
  function emTelaCheia() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement) ||
      (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function telaCheia() {
    var rq = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
    var trava = function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () { }); confere(); };
    if (!rq || emTelaCheia()) { trava(); return; }
    try { var pr = rq.call(raiz, { navigationUI: 'hide' }); if (pr && pr.then) pr.then(trava, confere); else trava(); } catch (er) { confere(); }
  }
  var aviso = document.getElementById('aviso'), avIco = document.getElementById('aviso-ico'), avTit = document.getElementById('aviso-titulo'),
    avTxt = document.getElementById('aviso-texto'), avBot = document.getElementById('aviso-botao');
  avBot.addEventListener('pointerdown', function (e) { if (!eMouse(e)) telaCheia(); });
  function mostraAviso(tit, txt, botao, gira) {
    avTit.textContent = tit; avTxt.textContent = txt; avBot.hidden = !botao; if (botao) avBot.textContent = botao;
    avIco.classList.toggle('gira', !!gira); aviso.hidden = false;
  }
  function confere() {
    var deitado = innerWidth > innerHeight;
    if (!TOQUE && !PC) mostraAviso('Jogue no celular', 'Briga de Família foi feito para celular deitado. Abra este endereço no navegador do celular: ' + location.href.split('?')[0]);
    else if (!deitado) mostraAviso('Gire o celular', 'O jogo só roda com o celular deitado.', null, true);
    else if (TOQUE && PODE_FS && !PC && !emTelaCheia() && estado !== 'titulo') mostraAviso('Tela cheia', 'O jogo roda em tela cheia. Toque no botão para voltar.', 'Voltar para a tela cheia');
    else aviso.hidden = true;
    pausado = !aviso.hidden;
    if (pausado) { entJ = novaEntrada(); anaSolta(); }
  }
  ['resize', 'orientationchange', 'fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { addEventListener(ev, function () { setTimeout(confere, 60); }); });
  document.addEventListener('fullscreenchange', confere); document.addEventListener('webkitfullscreenchange', confere);
  document.addEventListener('visibilitychange', function () { if (document.hidden && estado === 'luta') { pausaMenu = true; controles.hidden = true; } });

  function som(n) { if (window.SOM) SOM.toca(n); }
  function vai(e) { foco = 0;
    if (e === 'escolha' && estado !== 'golpes' && estado !== 'mapa') { esc.fase = 'p1'; esc.ale = false; esc.sel = esc.p1; }
    if (window.SOM) { if (e !== estado && e !== 'luta' && estado !== 'titulo') som(e === 'escolha' && (estado === 'golpes' || estado === 'luta') ? 'volta' : 'ok'); SOM.musica(e === 'luta' && luta ? luta.mapa : 'menu'); }
    estado = e; eT = 0; controles.hidden = e !== 'luta'; confere();
  }

  // ---------- lutadores
  function novoLutador(q, x, dir) {
    return { q: q, x: x, x0: x, dir: dir, hp: 100, hpVis: 100, med: 0, mov: null, tt: 0, acertou: false, golpeado: 0, bloq: false, bloqT: 0, anda: 0, ko: false, cai: 0, alc: 9999, alvo: 0, fase: Math.random() * 3, vit: 0 };
  }
  function comeca(f, mov) {
    var ks = golpesDe(f.q), esp = ks.indexOf(mov) >= 3;
    if (f.q === 'sirlei' && esp) som('latido'); else if (esp) { som('especial'); if (PROJ[mov]) setTimeout(function () { som('projetil'); }, 180); } else som('vento');
    f.mov = mov; f.tt = 0; f.acertou = false; f.x0 = f.x; f.alc = 9999; f.bloq = false; }
  function limites(f) { f.x = Math.max(22, Math.min(W - 22, f.x)); }

  function novaLuta(qj, qc, dif, mapa) {
    luta = { mapa: mapa || qc, j: novoLutador(qj, 120, 1), c: novoLutador(qc, 264, -1), dif: dif, round: 1, tempo: 99, fase: 'intro', fT: 0, fx: [], pt: [], clarao: 0, treme: 0, para: 0, lento: 0, fin: null, ia: { t: 0.6, bloq: 0, anda: 0 }, msg: '', vencedor: null, combo: 0, comboT: 0 };
    entJ = novaEntrada(); entC = novaEntrada();
  }
  function novoRound() {
    var j = luta.j, c = luta.c;
    [j, c].forEach(function (f) { f.hp = f.hpVis = 100; f.mov = null; f.golpeado = 0; f.ko = false; f.cai = 0; f.bloq = false; f.bloqT = 0; f.alc = 9999; f.confuso = 0; f.tonto = 0; });
    j.x = 120; j.dir = 1; c.x = 264; c.dir = -1;
    luta.tempo = 99; luta.fase = 'intro'; luta.fT = 0; luta.fx = []; luta.pt = []; luta.clarao = 0; luta.fin = null; luta.ia = { t: 0.6, bloq: 0, anda: 0 };
    entJ = novaEntrada(); entC = novaEntrada();
  }

  // ---------- partículas: faíscas de golpe, poeira no chão
  function faiscas(x, y, n, cores, forca, dir) {
    for (var i = 0; i < n; i++) { var a = (Math.random() - 0.5) * 2.6 + (dir > 0 ? 0 : Math.PI), v = (40 + Math.random() * 110) * forca;
      luta.pt.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 260, vida: 0.25 + Math.random() * 0.3, t: 0, cor: cores[i % cores.length], tam: Math.random() < 0.3 ? 2 : 1, tipo: 'f' }); }
  }
  function poeiraChao(x, n, lado) {
    for (var i = 0; i < n; i++) luta.pt.push({ x: x + (Math.random() - 0.5) * 10, y: CHAO - 1, vx: (lado || (Math.random() - 0.5) * 2) * (10 + Math.random() * 30), vy: -6 - Math.random() * 14, g: 10, vida: 0.4 + Math.random() * 0.4, t: 0, cor: 'rgba(230,215,190,0.55)', tam: 3 + Math.random() * 3, tipo: 'p' });
  }
  function acerta(f, o, dano, passa, x, y, preso) {
    if (o.ko) return;
    if (o.mov === 'ctrlz' && o.tt > 0.3 && o.tt < 0.75) return;
    f.acertou = true;
    var bloqueou = !passa && o.bloq && !o.mov && o.golpeado <= 0;
    var mult = f === luta.c ? DIF[luta.dif].mult : 1;
    if (bloqueou) {
      dano = Math.max(1, Math.round(dano * 0.15)); o.bloqT = 0.4; o.x += f.dir * 6;
      som('bloqueio'); faiscas(o.x - f.dir * 20, CHAO - 82, 10, ['#a8e4ff', '#ffffff', '#4fd1e8'], 0.8, -f.dir); poeiraChao(o.x, 3, f.dir);
      luta.fx.push({ tipo: 'txt', txt: 'BLOQUEOU', x: o.x, y: CHAO - 126, k: 0, cor: '#a8e4ff' });
    } else {
      o.golpeado = preso ? 0.9 : 0.34; o.mov = null; if (!preso) o.x += f.dir * 12; luta.para = 0.07; luta.treme = 0.18;
      luta.fx.push({ tipo: 'imp', x: x, y: y, k: 0 });
      var forte = dano >= 12 || preso;
      som(forte ? 'pesado' : f.mov === 'chute' ? 'chute' : 'soco');
      faiscas(x, y, forte ? 22 : 12, ['#fff4dc', '#ffd23f', '#ff8f2e', '#ffffff'], forte ? 1.3 : 1, f.dir); poeiraChao(o.x, forte ? 6 : 3, f.dir);
      if (forte) { luta.clarao = Math.max(luta.clarao, 0.25); luta.treme = 0.26; luta.para = 0.1; }
      if (f.mov === 'prontuario') { o.confuso = 2.2; luta.fx.push({ tipo: 'txt', txt: 'LETRA ILEGÍVEL', x: o.x, y: CHAO - 140, k: 0, cor: '#c9a8f0' }); }
      if (f.mov === 'injecao') o.tonto = 1.0;
      if (f.mov === 'pressao') o.golpeado = 1.2;
      if (f.mov === 'grito') { o.x += f.dir * 36; luta.fx.push({ tipo: 'txt', txt: 'QUE VERGONHA', x: o.x, y: CHAO - 140, k: 0, cor: '#ffd23f' }); }
      if (f.mov === 'choro') { o.golpeado = 1.1; luta.fx.push({ tipo: 'txt', txt: 'ESCORREGOU!', x: o.x, y: CHAO - 140, k: 0, cor: '#8ad0f4' }); }
      if (f === luta.j) { luta.combo = luta.comboT > 0 ? luta.combo + 1 : 1; luta.comboT = 0.9; if (luta.combo > 1) luta.fx.push({ tipo: 'txt', txt: luta.combo + ' HITS', x: 70, y: 52, k: 0, cor: '#ffd23f', fixo: true }); }
    }
    limites(o);
    o.hp = Math.max(0, o.hp - dano * mult);
    f.med = Math.min(100, f.med + dano * 1.7); o.med = Math.min(100, o.med + dano * 0.8);
    if (o.hp <= 0) nocaute(o);
  }
  function nocaute(o) {
    o.ko = true; o.mov = null; luta.fase = 'ko'; luta.fT = 0; luta.lento = 0.9; luta.msg = 'K.O.';
    som('ko'); luta.clarao = 0.7; luta.treme = 0.5; luta.para = 0.18; faiscas(o.x, CHAO - 80, 40, ['#fff4dc', '#ffd23f', '#ff8f2e', '#e0402f'], 1.6, -o.dir);
    luta.vencedor = o === luta.c ? luta.j : luta.c;
  }

  function checaGolpe(f, o, antes) {
    if (f.acertou || o.ko) return;
    var m = f.mov, tt = f.tt, im = A.IMP[f.q] && A.IMP[f.q][m], dist = (o.x - f.x) * f.dir;
    if (PROJ[m]) {
      var p = PROJ[m], d0 = (o.x - f.x0) * f.dir;
      if (tt >= p[0] && tt <= p[1] && d0 > 0 && p[2](tt) >= d0 - 14) { f.alc = d0 + 4; acerta(f, o, p[3], false, o.x - f.dir * 8, CHAO - 80); }
    } else if (im) {
      if (antes < im[0] && tt >= im[0] && dist <= im[1] + 22 + (ALCANCE[m] || 0) && dist > -12) acerta(f, o, DANO[m] || 8, false, f.x + f.dir * Math.min(dist, im[1]), CHAO + im[2], m === 'injecao');
    } else if (TRUQUE[m]) {
      var r = TRUQUE[m];
      if (antes < r[0] && tt >= r[0] && dist >= r[1] && dist <= r[2]) acerta(f, o, r[3], r[4], o.x, CHAO - 80, m === 'moldura' || m === 'pressao' || m === 'choro');
    }
  }

  function controla(f, o, ent, dt) {
    f.anda = 0; f.bloq = false;
    if (f.ko || f.golpeado > 0 || f.mov) return;
    if (o.x !== f.x) f.dir = o.x > f.x ? 1 : -1;
    // com a letra do prontuário na cabeça, esquerda e direita ficam trocadas
    var vaiDir = f.confuso > 0 ? ent.esq : ent.dir, vaiEsq = f.confuso > 0 ? ent.dir : ent.esq;
    var frente = f.dir > 0 ? vaiDir : vaiEsq;
    if (ent.acao) {
      var a = ent.acao, ks = golpesDe(f.q); ent.acao = null;
      if (a === 'soco') { comeca(f, ks[0]); return; }
      if (a === 'chute') { comeca(f, 'chute'); return; }
      if (a === 'especial') { comeca(f, ent.baixo ? ks[5] : frente ? ks[4] : ks[3]); return; }
      if (a === 'final' && f.med >= 100 && !o.ko) { iniciaFinal(f, o); return; }
    }
    if (ent.defesa) { f.bloq = true; return; }
    var v = vaiDir ? 1 : vaiEsq ? -1 : 0;
    if (v) { f.x += v * (v === f.dir ? 62 : 46) * dt; f.anda = v; limites(f); f.passo = (f.passo || 0) + dt; if (f.passo > 0.3) { f.passo = 0; poeiraChao(f.x - v * 8, 1, -v); } }
  }

  function avanca(f, o, dt) {
    if (f.golpeado > 0) f.golpeado -= dt;
    if (f.bloqT > 0) f.bloqT -= dt;
    if (f.confuso > 0) f.confuso -= dt;
    if (f.tonto > 0) { f.tonto -= dt; if (f.golpeado < f.tonto) f.golpeado = f.tonto; }
    if (!f.mov) return;
    var antes = f.tt, m = f.mov; f.tt += dt;
    var d = A.desloc(m, Math.min(f.tt, A.MOV[f.q][m]));
    if (d[0]) {
      // quem avança empurra o adversário; só para na parede
      var nx = f.x0 + f.dir * d[0]; f.x = nx; limites(f);
      if ((o.x - f.x) * f.dir < 28) { o.x = f.x + f.dir * 28; limites(o); if ((o.x - f.x) * f.dir < 28) { f.x = o.x - f.dir * 28; } }
    }
    if (m === 'ctrlz' && antes < 0.6 && f.tt >= 0.6) { f.alvo = o.x + f.dir * 36; f.x = Math.max(22, Math.min(W - 22, f.alvo)); }
    checaGolpe(f, o, antes);
    if (f.tt >= A.MOV[f.q][m]) { f.mov = null; f.alc = 9999; if (o.x !== f.x) f.dir = o.x > f.x ? 1 : -1; }
  }

  function separa(a, b) {
    if (a.mov === 'ctrlz' || b.mov === 'ctrlz') return;
    var d = b.x - a.x, min = 30;
    if (Math.abs(d) < min) {
      var s = d >= 0 ? 1 : -1, falta = min - Math.abs(d);
      a.x -= s * falta / 2; b.x += s * falta / 2; limites(a); limites(b);
      if (Math.abs(b.x - a.x) < min) { if (a.x <= 22 || a.x >= W - 22) b.x = a.x + s * min; else a.x = b.x - s * min; }
    }
  }

  // ---------- máquina
  function pensa(dt) {
    var c = luta.c, j = luta.j, ia = luta.ia, D = DIF[luta.dif];
    if (window.JOGO && window.JOGO.calma) { entC.esq = entC.dir = entC.baixo = entC.defesa = false; return; }
    entC.esq = entC.dir = entC.baixo = false; entC.defesa = ia.bloq > 0;
    if (ia.bloq > 0) ia.bloq -= dt;
    if (ia.anda) { if (ia.anda > 0) entC.dir = true; else entC.esq = true; }
    ia.t -= dt; if (ia.t > 0) return;
    ia.t = D.pensa * (0.7 + Math.random() * 0.6); ia.anda = 0;
    if (c.mov || c.golpeado > 0) return;
    var dist = Math.abs(j.x - c.x), frente = j.x > c.x ? 1 : -1, ks = golpesDe(c.q), r = Math.random();
    if (j.mov && j.tt < 0.35 && Math.random() < D.bloq) { ia.bloq = 0.5; return; }
    if (c.med >= 100 && r < 0.5) { entC.acao = 'final'; return; }
    function especial(i) { entC.acao = 'especial'; if (i === 4) { if (frente > 0) entC.dir = true; else entC.esq = true; } if (i === 5) entC.baixo = true; }
    if (dist > 110) {
      if (r < 0.35 * D.agre && PROJ[ks[3]]) especial(3);
      else if (r < 0.2 * D.agre && PROJ[ks[5]]) especial(5);
      else ia.anda = frente;
    } else if (dist > 62) {
      if (r < D.agre * 0.5) especial(sorteia([3, 4, 5]));
      else if (r < D.agre) { ia.anda = frente; }
      else ia.anda = Math.random() < 0.3 ? -frente : 0;
    } else {
      if (r < D.agre) { var a = sorteia(['soco', 'soco', 'chute', 'chute', 'e']); if (a === 'e') especial(sorteia([3, 4, 5])); else entC.acao = a; }
      else if (r < D.agre + 0.15) ia.anda = -frente;
      else if (Math.random() < 0.4) ia.bloq = 0.4;
    }
  }

  // ---------- golpe final
  function iniciaFinal(f, o) {
    o.mov = null; o.golpeado = 0; f.mov = null;
    luta.fin = { f: f, o: o, t: 0, dur: FIM[f.q][1] }; som('final'); luta.clarao = 0.6;
    luta.fase = 'final'; controles.hidden = true;
  }
  function terminaFinal() {
    var fin = luta.fin, mult = fin.f === luta.c ? DIF[luta.dif].mult : 1;
    fin.f.med = 0; fin.o.hp = Math.max(0, fin.o.hp - 30 * mult); fin.o.hpVis = Math.min(fin.o.hpVis, fin.o.hp + 30);
    luta.fin = null; luta.fase = 'luta'; controles.hidden = false;
    fin.o.golpeado = 0.5;
    if (fin.o.hp <= 0) nocaute(fin.o);
  }

  // ---------- atualização
  function atualizaLuta(dt) {
    var L = luta, j = L.j, c = L.c;
    var fT0 = L.fT; L.fT += dt;
    if (L.clarao > 0) L.clarao = Math.max(0, L.clarao - dt * 2.2);
    L.pt.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; if (q.tipo === 'f' && q.y > CHAO) { q.y = CHAO; q.vy *= -0.35; q.vx *= 0.6; } if (q.tipo === 'p') { q.vx *= 0.94; q.tam += dt * 6; } });
    L.pt = L.pt.filter(function (q) { return q.t < q.vida; });
    if (L.fase === 'intro') { if (fT0 === 0) som('round'); if (fT0 < 1.1 && L.fT >= 1.1) som('briga'); }
    if (L.fase === 'ko') [L.j, L.c].forEach(function (f) { if (f.ko && f.cai < 1 && f.cai + dt * 2.5 >= 1) { poeiraChao(f.x - f.dir * 40, 10); poeiraChao(f.x - f.dir * 20, 6); L.treme = 0.2; som('chute'); } });
    if (L.fase === 'luta' && L.tempo < 10.5 && Math.ceil(L.tempo) !== Math.ceil(L.tempo - dt)) som('tic');
    if (L.fase === 'final') { L.fin.t += dt; if (L.fin.t >= L.fin.dur) terminaFinal(); return; }
    if (entJ.acaoT > 0) { entJ.acaoT -= dt; if (entJ.acaoT <= 0) entJ.acao = null; }
    if (L.para > 0) { L.para -= dt; return; }
    if (L.lento > 0) { L.lento -= dt; dt *= 0.35; }
    if (L.treme > 0) L.treme -= dt;
    if (L.comboT > 0) L.comboT -= dt;
    L.fx.forEach(function (e) { e.k += dt / (e.tipo === 'imp' ? 0.28 : 0.9); }); L.fx = L.fx.filter(function (e) { return e.k < 1; });
    [j, c].forEach(function (f) { f.hpVis += (f.hp - f.hpVis) * Math.min(1, dt * 3); });

    if (L.fase === 'fim') return;
    if (L.fase === 'intro') { if (L.fT > 2.0) { L.fase = 'luta'; L.fT = 0; } return; }
    if (L.fase === 'ko') {
      [j, c].forEach(function (f) { if (f.ko) f.cai = Math.min(1, f.cai + dt * 2.5); });
      avanca(j, c, dt); avanca(c, j, dt);
      if (L.fT > 3.0) fimRound();
      return;
    }
    L.tempo -= dt;
    if (L.tempo <= 0) {
      L.tempo = 0; L.fase = 'ko'; L.fT = 0; L.msg = 'TEMPO!';
      L.vencedor = j.hp > c.hp ? j : c.hp > j.hp ? c : null;
      return;
    }
    pensa(dt);
    controla(j, c, entJ, dt); controla(c, j, entC, dt);
    avanca(j, c, dt); avanca(c, j, dt);
    separa(j, c);
  }
  function fimRound() {
    var L = luta;
    if (L.vencedor) L.vencedor.vit++;
    if (L.j.vit >= 2 || L.c.vit >= 2) { L.fase = 'fim'; L.fT = 0; controles.hidden = true; som(L.j.vit >= 2 ? 'vitoria' : 'derrota'); if (window.SOM) setTimeout(function () { if (luta === L && L.fase === 'fim') SOM.musica(L.j.vit >= 2 ? 'vitoria' : 'derrota'); }, 1200); if (window.SOM) SOM.musica(null); return; }
    if (L.vencedor) L.round++;
    novoRound();
  }

  // ---------- desenho
  function outro(f) { return f === luta.j ? luta.c : luta.j; }
  function desenhaLutador(f) {
    var p = { t: T + f.fase }, mov = '__', tt = 0, d = [0, 0];
    if (f.mov) { mov = f.mov; tt = f.tt; d = A.desloc(mov, Math.min(tt, A.MOV[f.q][mov])); }
    else if (f.golpeado > 0 || f.ko) { p.hit = 1; p.flash = f.ko ? 0 : (T * 20 | 0) % 2 ? 0.45 : 0; }
    else if (f.bloq || f.bloqT > 0) p.defesa = true;
    else if (f.anda) p.anda = true;
    else p.parado = true;
    var Xc = f.x - f.dir * d[0];
    if (mov === 'ctrlz') Xc = f.tt < 0.6 ? f.x0 : f.x - f.dir * 96;
    if (f.golpeado > 0) Xc += Math.round(Math.sin(T * 90));
    g.save();
    if (f.ko) { g.translate(f.x, CHAO); g.rotate(-f.dir * f.cai * 1.45); g.translate(-f.x, -CHAO); }
    if (f.dir < 0) { g.translate(Xc * 2, 0); g.scale(-1, 1); }
    if (PROJ[mov] && f.alc < 9999) { g.beginPath(); g.rect(Xc - 400, 0, 400 + f.alc, H); g.clip(); }
    A.esp(f.dir < 0); A.alvo(Math.max(30, (outro(f).x - Xc) * f.dir));
    A.golpe(g, f.q, mov, tt, T + f.fase, Math.round(Xc), CHAO, p);
    A.alvo(0);
    if (f.bloqT > 0) A.escudo(g, Xc + 30, CHAO - 80, Math.min(1, f.bloqT * 3));
    A.esp(false);
    g.restore();
    var topo = CHAO - (TOPO_CABECA[f.q] || 115) - 8;
    if (f.tonto > 0 && !f.ko) A.estrelas(g, f.x, topo, T);
    if (f.confuso > 0 && !f.ko) for (var qi = 0; qi < 3; qi++) texto('?', f.x - 10 + qi * 10, topo - 4 + Math.round(Math.sin(T * 8 + qi * 2) * 3), 9, qi % 2 ? '#c9a8f0' : '#fff4dc');
  }
  // ---------- HUD: barras inclinadas em pixel, retrato, placa de nome, emblema do tempo e barra de especial
  // linha a linha, cada uma deslocada 1 px: dá a inclinação sem serrilhado
  function inclinada(x, y, w, h, cores, inv, ini, fim) {
    for (var r = 0; r < h; r++) {
      var dx = inv ? -(h - 1 - r) : (h - 1 - r), a = Math.round(ini === undefined ? 0 : ini), b = Math.round(fim === undefined ? w : fim);
      if (b <= a) continue;
      g.fillStyle = typeof cores === 'string' ? cores : cores[Math.min(cores.length - 1, Math.floor(r / h * cores.length))];
      if (inv) g.fillRect(x + w - b + dx, y + r, b - a, 1); else g.fillRect(x + a + dx, y + r, b - a, 1);
    }
  }
  var RAMPA_HP = {
    alto: ['#fff6b8', '#ffe35a', '#ffd23f', '#f5b52a', '#e8961e', '#b86a12'],
    medio: ['#ffe0a0', '#ffb04a', '#ff9a2f', '#f07a1e', '#d45e14', '#a0420c'],
    baixo: ['#ffc0a8', '#ff6a50', '#e0402f', '#c82a22', '#a01a18', '#701010']
  };
  var RAMPA_ESP = ['#c8fff0', '#6af0d8', '#3ddcc8', '#22b4a8', '#16807a'];
  var RAMPA_CHEIA = ['#fff8d0', '#ffe070', '#ffb03a', '#ff7a2f', '#d4501a'];
  var TOPO_CABECA = { kaue: 124, veio: 104, yuri: 120, sirlei: 98, mona: 110, ricari: 97, fran: 99, enf: 112, ota: 124 };
  function retrato(f, x, y, inv) {
    g.fillStyle = '#1a0a10'; g.fillRect(x - 1, y - 1, 30, 30);
    g.fillStyle = '#c89a3a'; g.fillRect(x, y, 28, 28); g.fillStyle = '#f0d080'; g.fillRect(x, y, 28, 1); g.fillRect(x, y, 1, 28);
    var r = g.createLinearGradient(0, y + 2, 0, y + 26); r.addColorStop(0, '#4a2440'); r.addColorStop(1, '#1e0c18');
    g.fillStyle = r; g.fillRect(x + 2, y + 2, 24, 24);
    g.save(); g.beginPath(); g.rect(x + 2, y + 2, 24, 24); g.clip();
    var cx = x + 14, pe = y + 2 + (TOPO_CABECA[f.q] || 115) - 2;
    if (inv) { g.translate(cx * 2, 0); g.scale(-1, 1); }
    A.lutador(g, f.q, cx - 2, pe, false, f.golpeado > 0 ? { t: T, hit: 1 } : { t: T + f.fase, parado: true }, f.golpeado > 0 && (T * 20 | 0) % 2 ? 0.4 : 0);
    g.restore();
    if (f.hp <= 25 && (T * 4 | 0) % 2) { g.fillStyle = 'rgba(224,64,47,0.28)'; g.fillRect(x + 2, y + 2, 24, 24); }
  }
  function barraVida(f, inv) {
    var w = 122, h = 9, x = inv ? W - 42 - w : 42, y = 6;
    inclinada(x - 2, y - 2, w + 4, h + 4, '#1a0a10', inv);
    inclinada(x - 1, y - 1, w + 2, h + 2, ['#f0d080', '#c89a3a', '#c89a3a', '#8a6420'], inv);
    inclinada(x, y, w, h, ['#140810', '#2a1218', '#2a1218', '#3a1a20'], inv);
    var vis = w * Math.max(f.hp, f.hpVis) / 100, v = w * f.hp / 100;
    inclinada(x, y, w, h, ['#ffb0a0', '#f05040', '#e0402f', '#b02420'], inv, v, vis);
    var cores = f.hp > 50 ? RAMPA_HP.alto : f.hp > 25 ? RAMPA_HP.medio : RAMPA_HP.baixo;
    if (f.hp <= 25 && (T * 5 | 0) % 2) cores = RAMPA_HP.medio;
    inclinada(x, y, w, h, cores, inv, 0, v);
    // marcas a cada 10%
    for (var k = 1; k < 10; k++) { var mx = inv ? x + w - Math.round(w * k / 10) : x + Math.round(w * k / 10); for (var r = 2; r < h - 1; r++) { g.fillStyle = 'rgba(26,10,16,0.22)'; g.fillRect(mx + (inv ? -(h - 1 - r) : (h - 1 - r)), y + r, 1, 1); } }
    // brilho que corre na barra
    var bx = ((T * 0.6 + (inv ? 0.5 : 0)) % 1.4) * w;
    if (bx < v) inclinada(x, y + 1, w, 2, 'rgba(255,255,255,0.35)', inv, Math.max(0, bx - 6), Math.min(v, bx + 6));
  }
  function barraEspecial(f, inv) {
    var w = 78, h = 5, x = inv ? W - 34 - w - 14 : 48, y = 19, cheia = f.med >= 100;
    inclinada(x - 1, y - 1, w + 2, h + 2, '#1a0a10', inv);
    inclinada(x, y, w, h, '#20323a', inv);
    var v = Math.round(w * f.med / 100);
    var cores = cheia ? ((T * 8 | 0) % 2 ? RAMPA_CHEIA : RAMPA_ESP) : RAMPA_ESP;
    inclinada(x, y, w, h, cores, inv, 0, v);
    for (var k = 1; k < 4; k++) { var mx = inv ? x + w - Math.round(w * k / 4) : x + Math.round(w * k / 4); for (var r = 0; r < h; r++) { g.fillStyle = '#1a0a10'; g.fillRect(mx + (inv ? -(h - 1 - r) : (h - 1 - r)), y + r, 1, 1); } }
    var lx = inv ? x - 6 : x + w + 8;
    if (cheia) {
      var q = 1 + Math.sin(T * 12) * 0.08;
      g.save(); g.translate(lx, y + 3); g.scale(q, q); escreve('FINAL!', 0, 0, 8, (T * 8 | 0) % 2 ? '#ffd23f' : '#fff4dc', '#1a0a10', inv ? 'right' : 'left'); g.restore();
      for (var i = 0; i < 4; i++) { var a = T * 6 + i * 1.57, sx = (inv ? x + w - v : x + v) + Math.cos(a) * 4, sy = y + 2 + Math.sin(a) * 4; g.fillStyle = i % 2 ? '#ffd23f' : '#fff4dc'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
    } else escreve('ESPECIAL', lx, y + 3, 7, '#9fe0d6', '#1a0a10', inv ? 'right' : 'left');
  }
  function placaNome(f, inv) {
    var nome = NOME[f.q].toUpperCase(); g.font = 'bold 8px "Pixelify Sans", sans-serif';
    var w = Math.ceil(g.measureText(nome).width) + 14, h = 9, x = inv ? W - 34 - w - 6 : 40, y = 27;
    inclinada(x - 1, y - 1, w + 2, h + 2, '#1a0a10', inv);
    inclinada(x, y, w, h, ['#e0457b', '#c0306a', '#c0306a', '#8a1f4a'], inv);
    escreve(nome, inv ? x + w - 6 : x + 6, y + 5, 8, '#fff4dc', '#1a0a10', inv ? 'right' : 'left');
  }
  function relogio(L) {
    var x = 192, y = 3, s = Math.ceil(L.tempo), urg = L.tempo < 10 && L.fase === 'luta';
    // emblema octogonal: cantos cortados em degrau
    function emblema(d, cor, alt) {
      for (var r = 0; r < alt; r++) { var m = Math.max(0, 6 - r, 6 - (alt - 1 - r)); g.fillStyle = cor; g.fillRect(x - 19 + d + m, y + r + d, 38 - d * 2 - m * 2, 1); }
    }
    emblema(-1, '#1a0a10', 31); emblema(0, '#f0d080', 29); emblema(1, '#c89a3a', 27); emblema(2, urg && (T * 4 | 0) % 2 ? '#5a1418' : '#2a1218', 25);
    var gr = g.createLinearGradient(0, y + 3, 0, y + 14); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 14, y + 3, 28, 10);
    var q = urg ? 1 + Math.max(0, Math.sin((L.tempo % 1) * Math.PI)) * 0.15 : 1;
    g.save(); g.translate(x, y + 14); g.scale(q, q);
    escreve(String(s < 10 ? '0' + s : s), 0, 0, 16, urg ? '#ff6a50' : '#ffd23f', '#1a0a10');
    g.restore();
    // vitórias: losangos dos dois lados do emblema
    for (var i = 0; i < 2; i++) { gema(x - 6 - i * 10, y + 35, L.j.vit > i); gema(x + 6 + i * 10, y + 35, L.c.vit > i); }
  }
  function gema(x, y, on) {
    var c = on ? ['#fff6b8', '#ffd23f', '#c87010'] : ['#5a3a40', '#3a1a20', '#2a1218'];
    g.fillStyle = '#1a0a10'; g.fillRect(x - 1, y - 4, 3, 9); g.fillRect(x - 4, y - 1, 9, 3); g.fillRect(x - 2, y - 3, 5, 7); g.fillRect(x - 3, y - 2, 7, 5);
    g.fillStyle = c[1]; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5); g.fillRect(x, y - 3, 1, 7); g.fillRect(x - 3, y, 7, 1);
    g.fillStyle = c[0]; g.fillRect(x - 1, y - 2, 1, 2); g.fillStyle = c[2]; g.fillRect(x + 1, y + 1, 1, 2);
  }
  function hud() {
    var L = luta;
    g.fillStyle = 'rgba(20,8,14,0.35)'; g.fillRect(0, 0, W, 40);
    barraVida(L.j, false); barraVida(L.c, true);
    barraEspecial(L.j, false); barraEspecial(L.c, true);
    placaNome(L.j, false); placaNome(L.c, true);
    retrato(L.j, 6, 5, false); retrato(L.c, W - 34, 5, true);
    relogio(L);
  }
  function desenhaLuta() {
    var L = luta;
    if (L.fase === 'final') {
      A.vit(L.fin.o.q); FIM[L.fin.f.q][0](g, fundo(L.mapa), L.fin.t); A.vit(null);
      if (L.fin.t < 1.2) { texto('GOLPE FINAL', 192, 40, 16, '#ff7a2f'); texto(NOME[L.fin.f.q].toUpperCase(), 192, 58, 9, '#fff4dc'); }
      return;
    }
    var tr = L.treme > 0 ? Math.round(Math.sin(T * 80) * 2) : 0;
    g.save(); g.translate(tr, 0);
    g.drawImage(fundo(L.mapa), 0, 0);
    var a = L.j, b = L.c;
    var primeiro = a.mov && !b.mov ? b : a, segundo = primeiro === a ? b : a;
    desenhaLutador(primeiro); desenhaLutador(segundo);
    L.fx.forEach(function (e) { if (e.tipo === 'imp') A.impacto(g, e.x, e.y, e.k); });
    L.pt.forEach(function (q) {
      var k = 1 - q.t / q.vida;
      if (q.tipo === 'p') { g.globalAlpha = k * 0.8; g.fillStyle = q.cor; g.beginPath(); g.arc(Math.round(q.x), Math.round(q.y), q.tam, 0, 6.29); g.fill(); g.globalAlpha = 1; }
      else { g.fillStyle = k > 0.5 ? q.cor : '#ff8f2e'; g.fillRect(Math.round(q.x), Math.round(q.y), q.tam, q.tam); if (q.tam > 1 && k > 0.6) { g.fillStyle = 'rgba(255,240,200,0.5)'; g.fillRect(Math.round(q.x - q.vx * 0.02), Math.round(q.y - q.vy * 0.02), 1, 1); } }
    });
    g.restore();
    if (L.clarao > 0) { g.fillStyle = 'rgba(255,248,230,' + Math.min(0.6, L.clarao) + ')'; g.fillRect(0, 0, W, H); }
    A.luz(g);
    L.fx.forEach(function (e) { if (e.tipo === 'txt') { g.globalAlpha = Math.max(0, 1 - e.k); texto(e.txt, e.x, e.y - (e.fixo ? 0 : e.k * 14), 9, e.cor); g.globalAlpha = 1; } });
    hud();
    if (L.fase === 'intro') {
      var faixaW = Math.min(1, L.fT * 5) * W;
      g.fillStyle = 'rgba(20,8,14,0.7)'; g.fillRect(192 - faixaW / 2, 80, faixaW, 32); g.fillStyle = '#ff7a2f'; g.fillRect(192 - faixaW / 2, 80, faixaW, 1); g.fillRect(192 - faixaW / 2, 111, faixaW, 1);
      if (L.fT < 1.1) { var e1 = Math.min(1, L.fT * 5), sl = 1 + (1 - e1) * 1.5; texto('ROUND ' + L.round, 192 + (1 - e1) * -60, 96, Math.round(22 * sl), '#fff4dc'); }
      else { var k = Math.min(1, (L.fT - 1.1) * 6), sb = k < 1 ? 2.2 - k * 1.2 : 1 + Math.sin((L.fT - 1.27) * 20) * 0.04 * Math.max(0, 1 - (L.fT - 1.27) * 2); texto('BRIGA!', 192, 96, Math.round(28 * sb), '#ff7a2f'); }
    }
    if (L.fase === 'ko' && L.fT > 0.3) {
      var kk = Math.min(1, (L.fT - 0.3) * 5); g.fillStyle = 'rgba(20,8,14,' + 0.6 * kk + ')'; g.fillRect(0, 72, W, 34);
      texto(L.msg, 192, 90, Math.round(28 * (kk < 1 ? 2.4 - kk * 1.4 : 1)), (T * 8 | 0) % 2 ? '#e0402f' : '#ff6a50');
      if (L.fT > 1.4) texto(L.vencedor ? NOME[L.vencedor.q].toUpperCase() + ' VENCE O ROUND' : 'EMPATE', 192, 116, 10, '#fff4dc');
    }
    if (L.fase === 'fim') {
      g.fillStyle = 'rgba(20,8,14,' + Math.min(0.7, L.fT) + ')'; g.fillRect(0, 0, W, H);
      var ganhou = L.j.vit >= 2;
      texto(ganhou ? 'VOCÊ VENCEU!' : 'VOCÊ PERDEU', 192, 70, 24, ganhou ? '#ffd23f' : '#e0402f');
      corpo(NOME[(ganhou ? L.j : L.c).q] + ' ganhou a briga de família', 192, 94, 10, '#fff4dc');
      if (L.fT > 0.8) {
        botao('REVANCHE', 96, 124, 88, 24, function () { novaLuta(L.j.q, L.c.q, L.dif, L.mapa); vai('luta'); }, true);
        botao('TROCAR LUTADOR', 200, 124, 100, 24, function () { vai('escolha'); });
      }
    }
    if (pausaMenu) {
      g.fillStyle = 'rgba(20,8,14,0.75)'; g.fillRect(0, 0, W, H);
      texto('PAUSA', 192, 70, 22, '#ffd23f');
      botao('CONTINUAR', 96, 104, 88, 24, function () { pausaMenu = false; controles.hidden = false; }, true);
      botao('SAIR', 200, 104, 88, 24, function () { pausaMenu = false; vai('escolha'); });
      if (window.SOM) botao(SOM.ligado() ? 'SOM: LIGADO' : 'SOM: DESLIGADO', 132, 136, 120, 20, function () { SOM.liga(!SOM.ligado()); });
    }
  }
  function botao(txt, x, y, w, h, f, forte) {
    g.fillStyle = '#1a0a10'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle = forte ? '#ffd23f' : '#c0306a'; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x, y, w, 2);
    if (forte) A.texto(g, txt, x + w / 2, y + h / 2 + 1, 11, '#1a0a10', null); else escreve(txt, x + w / 2, y + h / 2 + 1, 11, '#fff4dc', null);
    botoesTela.push({ x: x, y: y, w: w, h: h, f: f });
    if (estado === 'luta') {
      var i = botoesMenu.length; botoesMenu.push({ f: f });
      if (!TOQUE && i === foco) { g.fillStyle = '#fff4dc'; g.fillRect(x - 3, y - 3, w + 6, 2); g.fillRect(x - 3, y + h + 1, w + 6, 2); g.fillRect(x - 3, y - 3, 2, h + 6); g.fillRect(x + w + 1, y - 3, 2, h + 6); }
    }
  }
  // P1 escolhe, depois escolhe a máquina, depois o mapa
  function confirma() {
    if (esc.fase === 'p1') {
      if (esc.ale) esc.sel = Math.random() * Q.length | 0;
      esc.p1 = esc.sel; esc.ale = false; esc.fase = 'cpu'; esc.sel = (esc.p1 + 1) % Q.length; som('ok');
      return;
    }
    if (esc.ale) { var outros = []; for (var i = 0; i < Q.length; i++) if (i !== esc.p1) outros.push(i); esc.sel = sorteia(outros); }
    if (esc.sel === esc.p1) return;
    esc.cpu = esc.sel; esc.ale = false; esc.mapa = esc.cpu; esc.t0 = T; vai('mapa');
  }
  function voltaEscolha() { if (esc.fase === 'cpu') { esc.fase = 'p1'; esc.sel = esc.p1; esc.ale = false; som('volta'); } }
  function comecaLuta() {
    var m = esc.mapa === Q.length ? (Math.random() * Q.length | 0) : esc.mapa;
    novaLuta(Q[esc.p1], Q[esc.cpu], esc.dif, Q[m]); vai('vs');
  }

  function desenhaTitulo() {
    A.capa(g, null, T);
    if ((T * 2 | 0) % 2 === 0) texto(TOQUE ? 'TOQUE PARA JOGAR' : 'APERTE ENTER PARA JOGAR', 192, 204, 11, '#fff4dc');
  }
  // ---------- escolha de lutador: grade de quadrados com o rosto de cada um, o escolhido grande ao lado
  var COR_Q = { kaue: '#e06e17', veio: '#3a948a', yuri: '#3ddc84', sirlei: '#e0457b', mona: '#c0306a', ricari: '#ff8fb8', fran: '#8c4ead', enf: '#38a197', ota: '#c8a050' };
  var AJ_ROSTO = { ricari: [6, -3], fran: [5, -4], sirlei: [6, 2], veio: [4, 0], yuri: [3, 0] };
  var GRADE = { x: 93, y: 37, lado: 37, vao: 3, cols: 5 };
  function quadroGrade(k) { return { x: GRADE.x + (k % GRADE.cols) * (GRADE.lado + GRADE.vao), y: GRADE.y + (k / GRADE.cols | 0) * (GRADE.lado + GRADE.vao) }; }
  function rosto(q, x, y, lado, apagado) {
    var r = g.createLinearGradient(0, y, 0, y + lado); r.addColorStop(0, COR_Q[q]); r.addColorStop(1, '#1a0a10');
    g.fillStyle = r; g.fillRect(x, y, lado, lado);
    g.save(); g.beginPath(); g.rect(x, y, lado, lado); g.clip();
    // rosto em dobro: o centro do rosto fica no meio do quadro
    g.translate(x + lado / 2, y + lado / 2 + 3); g.scale(2, 2);
    A.lutador(g, q, -(AJ_ROSTO[q] || [4, 0])[0], (TOPO_CABECA[q] || 115) - 19 - (AJ_ROSTO[q] || [4, 0])[1], false, { t: T + q.length, parado: true });
    g.restore();
    if (apagado) { g.fillStyle = 'rgba(20,8,14,0.38)'; g.fillRect(x, y, lado, lado); }
  }
  function fliperama(titulo, cor) {
    // fundo de fliperama: gradiente, grade em perspectiva no chão e linhas de varredura
    var r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, '#120614'); r.addColorStop(0.55, '#2a0c2a'); r.addColorStop(1, '#0a0410'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(224,69,123,0.35)'; g.lineWidth = 1; g.beginPath();
    for (var i = -12; i <= 12; i++) { g.moveTo(192 + i * 8, 140); g.lineTo(192 + i * 60, H); }
    for (var k = 0; k < 7; k++) { var yy = 140 + Math.pow(k / 6, 1.8) * 76 + ((T * 12) % 1) * (k / 6) * 6; g.moveTo(0, yy); g.lineTo(W, yy); }
    g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (var y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    g.fillStyle = '#1a0a10'; g.fillRect(0, 0, W, 22); g.fillStyle = cor; g.fillRect(0, 22, W, 1);
    texto(titulo, 192, 11, 13, (T * 3 | 0) % 2 ? '#ffd23f' : '#fff4dc');
  }
  function lutadorGrande(q, x, flip, rotulo, cor, travado) {
    var rg = g.createRadialGradient(x, 130, 6, x, 130, 70); rg.addColorStop(0, (q ? COR_Q[q] : '#888888') + '55'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - 80, 40, 160, 150);
    A.sombra(g, x, 181, 20);
    if (q) A.lutador(g, q, x, 180, flip, { t: T + (flip ? 1 : 0), parado: true });
    else { g.save(); g.filter = 'brightness(0)'; g.globalAlpha = 0.8; A.lutador(g, Q[(T * 3 | 0) % Q.length], x, 180, flip, { t: T, parado: true }); g.restore(); texto('?', x, 118, 30, cor); }
    g.fillStyle = cor; g.fillRect(x - 46, 28, 30, 9); texto(rotulo, x - 31, 33, 7, '#fff4dc');
    texto(q ? NOME[q].toUpperCase() : '???', x, 190, 11, travado ? '#ffd23f' : '#fff4dc');
    if (travado) texto('PRONTO', x, 44, 8, '#3ddcc8');
  }
  function desenhaEscolha() {
    var cpu = esc.fase === 'cpu', ale = !!esc.ale, cur = ale ? null : Q[esc.sel];
    fliperama(cpu ? 'ESCOLHA A MÁQUINA' : 'ESCOLHA SEU LUTADOR', cpu ? '#4fd1e8' : '#e0402f');
    lutadorGrande(cpu ? Q[esc.p1] : cur, 52, false, 'P1', '#e0402f', cpu);
    lutadorGrande(cpu ? cur : null, 332, true, 'CPU', '#2b7ad8', false);
    // grade de rostos; o último quadro sorteia
    var borda = null;
    for (var k = 0; k < Q.length + 1; k++) (function (k) {
      var p = quadroGrade(k), L = GRADE.lado, on = ale ? k === Q.length : k === esc.sel, bloq = cpu && k === esc.p1;
      g.fillStyle = '#1a0a10'; g.fillRect(p.x - 2, p.y - 2, L + 4, L + 4);
      if (k < Q.length) rosto(Q[k], p.x, p.y, L, !on);
      else { var r2 = g.createLinearGradient(0, p.y, 0, p.y + L); r2.addColorStop(0, '#4a2440'); r2.addColorStop(1, '#1a0a10'); g.fillStyle = r2; g.fillRect(p.x, p.y, L, L); texto('?', p.x + L / 2, p.y + L / 2 - 2, 22, on ? '#ffd23f' : '#c8b8a0'); }
      g.fillStyle = 'rgba(20,8,14,0.75)'; g.fillRect(p.x, p.y + L - 9, L, 9);
      texto(k < Q.length ? (Q[k] === 'enf' ? 'PLANTÃO' : Q[k] === 'ota' ? 'OTAKU' : NOME[Q[k]].toUpperCase()) : 'SORTEIO', p.x + L / 2, p.y + L - 4, 7, on ? '#ffd23f' : '#e8dcc4');
      if (k === esc.p1 && cpu) { g.fillStyle = '#e0402f'; g.fillRect(p.x, p.y, 13, 7); texto('P1', p.x + 6, p.y + 4, 6, '#fff4dc'); g.fillStyle = 'rgba(20,8,14,0.45)'; g.fillRect(p.x, p.y, L, L); }
      // a borda do escolhido é desenhada depois da grade toda, senão os quadros vizinhos cobrem um pedaço dela
      if (on) borda = function () {
        var cc = cpu ? '#4fd1e8' : '#e0402f', pis = (T * 6 | 0) % 2 ? cc : '#fff4dc';
        g.fillStyle = pis; g.fillRect(p.x - 3, p.y - 3, L + 6, 2); g.fillRect(p.x - 3, p.y + L + 1, L + 6, 2); g.fillRect(p.x - 3, p.y - 3, 2, L + 6); g.fillRect(p.x + L + 1, p.y - 3, 2, L + 6);
        g.fillStyle = cpu ? '#2b7ad8' : '#e0402f'; g.fillRect(p.x + L - 19, p.y, 19, 8); texto(cpu ? 'CPU' : 'P1', p.x + L - 9.5, p.y + 4, 6, '#fff4dc');
      };
      botoesTela.push({ x: p.x, y: p.y, w: L, h: L, f: function () {
        if (bloq) return;
        var era = k === Q.length ? esc.ale : esc.sel === k && !esc.ale;
        if (k === Q.length) esc.ale = true; else { esc.sel = k; esc.ale = false; }
        if (era) confirma();
      } });
    })(k);
    if (borda) borda();
    // jeito de ser de quem está no cursor
    var gy = GRADE.y + 2 * (GRADE.lado + GRADE.vao) + 2;
    var txt = ale ? 'A máquina sorteia.' : BIO[cur];
    CORPO = true; var lin = quebra(txt, 170, 8); CORPO = false;
    lin.slice(0, 2).forEach(function (l, i) { corpo(l, 192, gy + 4 + i * 9, 8, '#f4ead6'); });
    corpo(TOQUE ? 'Toque duas vezes no rosto para escolher' : 'Setas: lutador  ·  Enter: escolher  ·  G: golpes  ·  D: dificuldade' + (cpu ? '  ·  Esc: voltar' : ''), 192, gy + 24, 7, '#ffd23f');
    for (var d = 0; d < 3; d++) (function (k) {
      var bx = 109 + k * 56, on = esc.dif === k;
      g.fillStyle = '#1a0a10'; g.fillRect(bx - 1, 197, 54, 16); g.fillStyle = on ? '#3ddcc8' : '#3a1a20'; g.fillRect(bx, 198, 52, 14);
      if (on) A.texto(g, DIF[k].nome, bx + 26, 205, 9, '#1a0a10', null); else escreve(DIF[k].nome, bx + 26, 205, 9, '#e8dcc4', null);
      botoesTela.push({ x: bx, y: 198, w: 52, h: 14, f: function () { esc.dif = k; } });
    })(d);
    if (cpu) botao('VOLTAR', 4, 196, 52, 18, voltaEscolha); else if (!ale) botao('GOLPES', 4, 196, 52, 18, abreGolpes);
    if (!(cpu && !ale && esc.sel === esc.p1)) botao('ESCOLHER', 280, 196, 100, 18, confirma, true);
  }
  // ---------- escolha do mapa
  var NOME_MAPA = { kaue: 'Loja de bebidas', veio: 'Ateliê do Véio', yuri: 'Laboratório do Yuri', sirlei: 'Quintal da Sirlei', mona: 'Biblioteca do Mona', ricari: 'Salão da Ricari', fran: 'Show da Fran', enf: 'Enfermaria do Mona', ota: 'Convenção de Anime' };
  function desenhaMapa() {
    fliperama('ESCOLHA O MAPA', '#ffd23f');
    var m = esc.mapa, ale = m === Q.length, px = 96, py = 28, pw = 192, ph = 108;
    g.fillStyle = '#1a0a10'; g.fillRect(px - 3, py - 3, pw + 6, ph + 6); g.fillStyle = '#c89a3a'; g.fillRect(px - 2, py - 2, pw + 4, ph + 4);
    if (ale) { g.fillStyle = '#2a1030'; g.fillRect(px, py, pw, ph); g.globalAlpha = 0.35; g.drawImage(fundo(Q[(T * 4 | 0) % Q.length]), px, py, pw, ph); g.globalAlpha = 1; texto('?', 192, py + ph / 2, 36, '#ffd23f'); }
    else g.drawImage(fundo(Q[m]), px, py, pw, ph);
    g.fillStyle = 'rgba(20,8,14,0.75)'; g.fillRect(px, py + ph - 14, pw, 14);
    texto(ale ? 'SORTEIO' : NOME_MAPA[Q[m]].toUpperCase(), 192, py + ph - 7, 9, '#ffd23f');
    // quem vai lutar, pequenos nos cantos
    A.lutador(g, Q[esc.p1], 46, 136, false, { t: T, parado: true }); A.lutador(g, Q[esc.cpu], 338, 136, true, { t: T + 1, parado: true });
    texto('P1', 46, 142, 8, '#ff6a50'); texto('CPU', 338, 142, 8, '#4fd1e8');
    for (var k = 0; k < Q.length + 1; k++) (function (k) {
      var tw = 44, th = 25, tx = 192 - (5 * tw + 4 * 5) / 2 + (k % 5) * (tw + 5), ty = 146 + (k / 5 | 0) * (th + 4), on = k === m;
      g.fillStyle = on ? ((T * 6 | 0) % 2 ? '#ffd23f' : '#fff4dc') : '#1a0a10'; g.fillRect(tx - 2, ty - 2, tw + 4, th + 4);
      if (k < Q.length) { g.drawImage(fundo(Q[k]), tx, ty, tw, th); if (!on) { g.fillStyle = 'rgba(20,8,14,0.4)'; g.fillRect(tx, ty, tw, th); } }
      else { g.fillStyle = '#4a2440'; g.fillRect(tx, ty, tw, th); texto('?', tx + tw / 2, ty + th / 2, 14, on ? '#ffd23f' : '#c8b8a0'); }
      botoesTela.push({ x: tx, y: ty, w: tw, h: th, f: function () { if (esc.mapa === k) comecaLuta(); else esc.mapa = k; } });
    })(k);
    if (!TOQUE) corpo('Setas: mapa  ·  Enter: lutar  ·  Esc: voltar', 192, 208, 7, '#9fe0d6');
    botao('VOLTAR', 4, 196, 52, 18, function () { vai('escolha'); });
    botao('LUTAR!', 316, 196, 64, 18, comecaLuta, true);
  }
  // ---------- lista de golpes: cada golpe em animação, com descrição e comando
  var prev = document.createElement('canvas'); prev.width = W; prev.height = H; var pg = prev.getContext('2d'); pg.imageSmoothingEnabled = false;
  function abreGolpes() { esc.mov = 0; esc.t0 = T; vai('golpes'); }
  function quebra(txt, larg, tam) {
    g.font = CORPO ? 'bold ' + tam + 'px Barlow, system-ui, sans-serif' : 'bold ' + tam + 'px "Pixelify Sans", Barlow, sans-serif';
    var pal = txt.split(' '), lin = [], l = '';
    pal.forEach(function (p) { var t = l ? l + ' ' + p : p; if (g.measureText(t).width > larg && l) { lin.push(l); l = p; } else l = t; });
    if (l) lin.push(l); return lin;
  }
  function listaGolpes(q) {
    var ks = golpesDe(q);
    return ks.map(function (m, i) {
      var nome = i < 3 ? NOME_BASICO[m] : NOME_GOLPE[m], d = i === 0 ? (DESC_SOCO[q] || DESC[m]) : DESC[m];
      return { mov: m, nome: nome, desc: d, cmd: (TOQUE ? COMANDO : COMANDO_PC)[i] };
    }).concat([{ mov: 'final', nome: 'Golpe final', desc: DESC_FIM[q], cmd: (TOQUE ? COMANDO : COMANDO_PC)[6] }]);
  }
  function desenhaPrevia(q, item, t) {
    var alvo = q === 'kaue' ? 'yuri' : 'kaue', X = 150, d = 82;
    if (item.mov === 'final') {
      var fim = FIM[q], tt = t % (fim[1] + 0.8);
      A.vit(alvo); fim[0](pg, fundo(q), Math.min(tt, fim[1])); A.vit(null); return;
    }
    var dur = A.MOV[q][item.mov], tt2 = t % (dur + 0.7);
    pg.drawImage(fundo(q), 0, 0);
    A.sombra(pg, X + d, CHAO + 1, 18); A.lutador(pg, alvo, X + d, CHAO, true, { t: t + 1, parado: true });
    pg.save();
    if (PROJ[item.mov]) { pg.beginPath(); pg.rect(X - 400, 0, 400 + d + 2, H); pg.clip(); }
    A.alvo(d); A.golpe(pg, q, item.mov, tt2, t, X, CHAO, { t: t, parado: true }); A.alvo(0);
    pg.restore();
    A.luz(pg);
  }
  function desenhaGolpes() {
    var q = Q[esc.sel], itens = listaGolpes(q), it = itens[esc.mov];
    g.fillStyle = '#140a0e'; g.fillRect(0, 0, W, H);
    var r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, '#3a1428'); r.addColorStop(1, '#140a0e'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    texto(NOME[q].toUpperCase(), 10, 12, 14, '#ffd23f', 'left');
    corpo(BIO[q], 10, 27, 9, '#f4ead6', 'left');
    // lista
    itens.forEach(function (m, i) {
      var y = 38 + i * 21, on = i === esc.mov;
      g.fillStyle = '#1a0a10'; g.fillRect(7, y - 1, 140, 20);
      g.fillStyle = on ? '#c0306a' : (m.mov === 'final' ? '#4a1a20' : '#2a1218'); g.fillRect(8, y, 138, 18);
      if (on) { g.fillStyle = '#e0457b'; g.fillRect(8, y, 138, 1); g.fillStyle = '#ffd23f'; g.fillRect(8, y, 2, 18); }
      escreve(m.nome, 14, y + 6, 9, on ? '#fff4dc' : '#f4ead6', '#1a0a10', 'left');
      CORPO = true; escreve(m.cmd, 14, y + 14, 7, on ? '#ffd23f' : '#9fe0d6', '#1a0a10', 'left'); CORPO = false;
      (function (k) { botoesTela.push({ x: 8, y: y, w: 138, h: 18, f: function () { esc.mov = k; esc.t0 = T; } }); })(i);
    });
    // prévia animada
    var px = 156, py = 38, pw = 220, ph = 124;
    desenhaPrevia(q, it, T - esc.t0);
    g.fillStyle = '#1a0a10'; g.fillRect(px - 2, py - 2, pw + 4, ph + 4); g.fillStyle = '#c89a3a'; g.fillRect(px - 1, py - 1, pw + 2, ph + 2);
    var sx = it.mov === 'final' ? 0 : 60, sw = it.mov === 'final' ? W : 264, sh = sw * ph / pw;
    g.drawImage(prev, sx, H - sh, sw, sh, px, py, pw, ph);
    // descrição e comando
    texto(it.cmd.toUpperCase(), px, py + ph + 9, 9, '#ffd23f', 'left');
    CORPO = true; var lin = quebra(it.desc, pw, 8); CORPO = false;
    lin.slice(0, 2).forEach(function (l, i) { corpo(l, px, py + ph + 20 + i * 10, 8, '#f4ead6', 'left'); });
    if (!TOQUE) corpo('Setas: golpe e lutador  ·  Esc: voltar  ·  Enter: escolher', 184, 202, 7, '#9fe0d6');
    botao('VOLTAR', 8, 192, 70, 20, function () { vai('escolha'); });
    if (!(esc.fase === 'cpu' && esc.sel === esc.p1)) botao('ESCOLHER', 290, 192, 86, 20, function () { vai('escolha'); confirma(); }, true);
  }
  function desenhaVs() {
    var L = luta, f = fundo(L.mapa);
    g.drawImage(f, 0, 0); g.fillStyle = 'rgba(20,8,14,0.55)'; g.fillRect(0, 0, W, H);
    var k = Math.min(1, eT * 3);
    A.sombra(g, 110 - (1 - k) * 80, 181, 18); A.lutador(g, L.j.q, Math.round(110 - (1 - k) * 80), 180, false, { t: T, parado: true });
    A.sombra(g, 274 + (1 - k) * 80, 181, 18); A.lutador(g, L.c.q, Math.round(274 + (1 - k) * 80), 180, true, { t: T + 1, parado: true });
    texto('VS', 192, 100, 30, '#ff7a2f');
    texto(NOME[L.j.q].toUpperCase(), 110, 196, 12, '#ffd23f'); texto(NOME[L.c.q].toUpperCase(), 274, 196, 12, '#ffd23f');
    texto('DIFICULDADE: ' + DIF[L.dif].nome, 192, 16, 9, '#f4ead6');
    if (eT > 2.2) vai('luta');
  }

  // ---------- laço principal
  var ultimo = performance.now();
  function quadro(agora) {
    var dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!pausado && !(window.JOGO && window.JOGO.congela)) {
      T += dt; eT += dt;
      if (estado === 'luta' && !pausaMenu) atualizaLuta(dt);
    }
    botoesTela = []; botoesMenu = []; FILA = [];
    g.save();
    if (estado === 'titulo') desenhaTitulo();
    else if (estado === 'escolha') desenhaEscolha();
    else if (estado === 'vs') desenhaVs();
    else if (estado === 'golpes') desenhaGolpes();
    else if (estado === 'mapa') desenhaMapa();
    else if (estado === 'luta') desenhaLuta();
    g.restore();
    apresenta();
    if (estado === 'luta' && luta) {
      var cheia = luta.j.med >= 100;
      botaoFinal.disabled = !cheia; botaoFinal.classList.toggle('cheia', cheia);
      botaoEsp.style.setProperty('--esp', (Math.min(100, luta.j.med) / 100 * 3).toFixed(2));
    }
    requestAnimationFrame(quadro);
  }
  confere();
  requestAnimationFrame(quadro);
  window.JOGO = { passo: function (dt) { T += dt; atualizaLuta(dt); }, desenha: function () { botoesTela = []; FILA = []; desenhaLuta(); apresenta(); }, tela: function () { return miuda; }, comeca: comeca, estado: function () { return estado; }, luta: function () { return luta; }, entJ: function () { return entJ; }, vai: vai, novaLuta: novaLuta, esc: esc };
})();
