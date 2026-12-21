// Briga de Família: sons e música feitos na hora com Web Audio, sem arquivos de áudio
window.SOM = (function () {
  var ctx = null, mestre = null, bus = null, musBus = null, ligado = localStorage.getItem('bf-som') !== '0';
  var ruidoBuf = null, musica = null, leadBus = null, acBus = null, eco = null, medidor = null;

  function inicia() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    mestre = ctx.createGain(); mestre.gain.value = ligado ? 1 : 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    mestre.connect(comp); comp.connect(ctx.destination);
    bus = ctx.createGain(); bus.gain.value = 0.55; bus.connect(mestre);
    musBus = ctx.createGain(); musBus.gain.value = 0.16; musBus.connect(mestre);
    // melodia com eco e um pouco menos de agudo; acordes mais abafados para não brigar com a melodia
    leadBus = ctx.createGain(); var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; leadBus.connect(lp); lp.connect(musBus);
    eco = ctx.createDelay(1); var volta = ctx.createGain(), molhado = ctx.createGain(); volta.gain.value = 0.3; molhado.gain.value = 0.28;
    lp.connect(eco); eco.connect(volta); volta.connect(eco); eco.connect(molhado); molhado.connect(musBus);
    acBus = ctx.createGain(); var lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 2200; acBus.connect(lp2); lp2.connect(musBus);
    medidor = ctx.createAnalyser(); medidor.fftSize = 2048; mestre.connect(medidor);
    ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = ruidoBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (musica) tocaMusica(musica, true);
  }

  // ---------- peças básicas
  function env(g, t, a, s, v) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + s); }
  function tom(tipo, f0, f1, dur, vol, quando, destino) {
    var t = ctx.currentTime + (quando || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, 0.005, dur, vol); o.connect(g); g.connect(destino || bus); o.start(t); o.stop(t + dur + 0.05);
  }
  function ruido(dur, vol, filtro, f0, f1, quando, q) {
    var t = ctx.currentTime + (quando || 0), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; fl.type = filtro; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.004, dur, vol); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function nota(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  // ---------- efeitos
  var SONS = {
    vento: function () { ruido(0.14, 0.25, 'bandpass', 600, 2400, 0, 1.5); },
    soco: function () { tom('sine', 180, 50, 0.12, 0.9); ruido(0.06, 0.5, 'lowpass', 2500, 400); tom('square', 90, 40, 0.05, 0.15); },
    chute: function () { tom('sine', 140, 38, 0.18, 1); ruido(0.1, 0.6, 'lowpass', 1800, 250); tom('triangle', 70, 30, 0.12, 0.4); },
    pesado: function () { tom('sine', 120, 30, 0.3, 1); ruido(0.2, 0.7, 'lowpass', 3000, 200); tom('sawtooth', 60, 30, 0.2, 0.25); },
    bloqueio: function () { tom('square', 1200, 900, 0.07, 0.18); tom('triangle', 1800, 1500, 0.12, 0.2, 0.01); ruido(0.05, 0.25, 'highpass', 3000); },
    especial: function () { [0, 4, 7, 12].forEach(function (n, i) { tom('square', nota(64 + n), nota(64 + n), 0.07, 0.16, i * 0.045); }); ruido(0.25, 0.2, 'bandpass', 800, 4000, 0, 2); },
    projetil: function () { tom('square', 900, 300, 0.18, 0.12); ruido(0.18, 0.18, 'bandpass', 3000, 900, 0, 3); },
    final: function () { [0, 3, 7, 10, 12, 15].forEach(function (n, i) { tom('sawtooth', nota(52 + n), nota(52 + n), 0.12, 0.14, i * 0.06); }); tom('sine', 60, 30, 0.9, 0.9, 0.36); ruido(0.8, 0.35, 'lowpass', 4000, 200, 0.36); },
    ko: function () { tom('sine', 100, 25, 0.8, 1); ruido(0.6, 0.6, 'lowpass', 2500, 120); [0, -3, -7, -12].forEach(function (n, i) { tom('square', nota(60 + n), nota(60 + n), 0.16, 0.12, 0.25 + i * 0.16); }); },
    round: function () { tom('square', nota(72), nota(72), 0.1, 0.16); tom('square', nota(72), nota(72), 0.1, 0.16, 0.16); },
    briga: function () { [60, 64, 67, 72].forEach(function (n) { tom('sawtooth', nota(n), nota(n), 0.35, 0.09); }); ruido(0.3, 0.25, 'bandpass', 1200, 400, 0, 1); },
    menu: function () { tom('square', nota(84), nota(84), 0.04, 0.1); },
    ok: function () { tom('square', nota(79), nota(79), 0.05, 0.12); tom('square', nota(86), nota(86), 0.08, 0.12, 0.06); },
    volta: function () { tom('square', nota(79), nota(72), 0.08, 0.1); },
    tic: function () { tom('square', 1800, 1800, 0.025, 0.08); },
    vitoria: function () { [0, 4, 7, 12, 7, 12, 16].forEach(function (n, i) { tom('square', nota(67 + n), nota(67 + n), 0.14, 0.13, i * 0.11); }); },
    derrota: function () { [0, -2, -5, -9].forEach(function (n, i) { tom('triangle', nota(64 + n), nota(64 + n), 0.28, 0.2, i * 0.22); }); },
    passo: function () { ruido(0.03, 0.08, 'lowpass', 600); },
    latido: function () { tom('sawtooth', 520, 300, 0.09, 0.2); ruido(0.08, 0.2, 'bandpass', 1200, 700, 0, 2); tom('sawtooth', 560, 320, 0.08, 0.18, 0.13); }
  };
  function toca(nome) { if (!ctx || !ligado || !SONS[nome]) return; try { SONS[nome](); } catch (e) { } }

  // ---------- música: uma por mapa, mais menu, vitória e derrota.
  // Cada tema tem partes de 4 compassos (8 colcheias por compasso): acordes por compasso e melodia em notas
  // ("E5", "F#4", "Bb5"), "-" segura a nota anterior, "." é pausa. A forma diz a ordem das partes.
  // Baixo, acordes e bateria seguem estilos prontos, montados a partir dos acordes.
  var BAIXO = { rock: 'rrrrrrrr', oitava: 'rorororo', pulo: 'r...f...', walk: 'r.t.f.a.', sincopa: 'r..r.ro.', longo: 'r---f---', bossa: 'r..fr..f' };
  var ACORDE = { bloco: [[0, 3], [4, 3]], off: [[1, 0.5], [3, 0.5], [5, 0.5], [7, 0.5]], chick: [[2, 1], [6, 1]], pad: [[0, 8]], bossa: [[0, 1.5], [3, 1], [6, 1.5]], power: [[0, 0.8], [1, 0.8], [2, 0.8], [3, 0.8], [4, 0.8], [5, 0.8], [6, 0.8], [7, 0.8]] };
  var BATERIA = {
    rock: { K: 'x...x.x.', S: '..x...x.', H: 'xxxxxxxx', vira: true },
    anime: { K: 'x..xx...', S: '..x...x.', H: 'xxxxxxxx', vira: true },
    electro: { K: 'x.x.x.x.', C: '..x...x.', H: 'x.x.x.x.', O: '.x.x.x.x' },
    funk: { K: 'x..x.x..', S: '..x...x.', H: 'xxxxxxxx' },
    calmo: { K: 'x.......', R: '....x...', H: '..x...x.' },
    bossa: { K: 'x..xx..x', R: '..x..x..', H: 'xxxxxxxx' },
    pulo: { K: 'x...x...', S: '..x...x.', H: '.x.x.x.x' },
    balada: { K: 'x....x..', S: '....x...', H: 'x.x.x.x.' }
  };
  var TEMAS = {
    menu: { bpm: 120, lead: 'square', baixo: 'oitava', acorde: 'bloco', bateria: 'funk', forma: 'AABB', partes: {
      A: ['C G Am F', 'E5 - G5 - C6 - B5 A5 | G5 - - - E5 - D5 - | C5 - E5 - A5 - G5 E5 | F5 - - - . . . .'],
      B: ['F G Em Am', 'A5 - A5 G5 F5 - A5 - | B5 - - G5 D5 - - - | G5 - G5 F5 E5 - G5 - | A5 - - - C6 - B5 -'] } },
    kaue: { bpm: 140, lead: 'sawtooth', baixo: 'oitava', acorde: 'off', bateria: 'electro', forma: 'AABB', partes: {
      A: ['Am F C G', 'A4 . A4 C5 . E5 . A5 | . F5 . E5 C5 - A4 - | G4 . C5 . E5 . G5 . | B4 - D5 - G5 - - -'],
      B: ['Am F G E', 'E5 E5 . E5 D5 C5 B4 C5 | A4 - - - C5 - F5 - | D5 - B4 - G5 - F5 - | G#5 - E5 - B4 - G#4 -'] } },
    ota: { bpm: 168, lead: 'square', baixo: 'rock', acorde: 'bloco', bateria: 'anime', forma: 'AABC', partes: {
      A: ['Am F G C', 'A4 - C5 - E5 - D5 C5 | A4 - - - . . C5 D5 | B4 - D5 - G5 - F5 E5 | E5 - - - . . . .'],
      B: ['F G Em Am', 'C6 - - B5 A5 - G5 - | B5 - - A5 G5 - D5 - | G5 - - F5 E5 - D5 - | E5 - C5 - A4 - - -'],
      C: ['F G C C', 'A5 - A5 - G5 - F5 - | D5 - - G5 - - B5 - | C6 - - - G5 - E5 - | C6 - - - - - - -'] } },
    veio: { bpm: 100, swing: 0.3, lead: 'triangle', baixo: 'walk', acorde: 'bossa', bateria: 'calmo', forma: 'AABA', partes: {
      A: ['Cmaj7 Am7 Dm7 G7', 'E5 - G5 - B5 - A5 - | C6 - A5 - E5 - . . | F5 - A5 - C6 - B5 A5 | G5 - - - F5 - D5 -'],
      B: ['Em7 A7 Dm7 G7', 'G5 - B5 - D6 - B5 - | C#6 - A5 - G5 - E5 - | F5 - A5 - D5 - F5 - | B4 - D5 - F5 - G5 -'] } },
    yuri: { bpm: 124, lead: 'square', baixo: 'oitava', acorde: 'arpejo', bateria: 'electro', forma: 'AABB', partes: {
      A: ['Dm Bb C Am', 'D5 - - - F5 - A5 - | D6 - - - C6 - Bb5 - | C6 - - - G5 - E5 - | A5 - - - - - . .'],
      B: ['Bb C Dm Dm', 'F5 - Bb5 - D6 - C6 Bb5 | G5 - C6 - E6 - D6 C6 | D6 - - - A5 - F5 - | E5 - F5 - A5 - - -'] } },
    sirlei: { bpm: 120, vol: 1.6, lead: 'square', baixo: 'pulo', acorde: 'chick', bateria: 'pulo', forma: 'AABA', partes: {
      A: ['G C G D', 'D5 - B4 - G4 - B4 - | C5 - E5 - G5 - E5 - | D5 - B4 - G4 - A4 B4 | A4 - - - F#4 - - -'],
      B: ['C G D G', 'E5 - E5 - G5 - E5 - | D5 - B4 - G4 - - - | A4 - B4 - C5 - D5 - | G4 - - - . . . .'] } },
    mona: { bpm: 84, lead: 'sine', baixo: 'bossa', acorde: 'pad', bateria: 'balada', forma: 'AABA', partes: {
      A: ['Am Dm E7 Am', 'E5 - - - - - D5 C5 | F5 - - - - - E5 D5 | G#4 - B4 - D5 - - - | C5 - - - A4 - - -'],
      B: ['F Dm E7 Am', 'A5 - - - G5 F5 E5 F5 | A5 - - - F5 - D5 - | E5 - - D5 B4 - G#4 - | A4 - - - - - . .'] } },
    enf: { bpm: 108, lead: 'triangle', baixo: 'bossa', acorde: 'bossa', bateria: 'bossa', bip: true, forma: 'AABA', partes: {
      A: ['Fmaj7 Dm7 Gm7 C7', 'A5 - - G5 A5 - C6 - | F5 - - - D5 - - - | Bb5 - - A5 G5 - F5 - | E5 - G5 - - - . .'],
      B: ['Am7 Dm7 Gm7 C7', 'C6 - - B5 C6 - A5 - | F5 - A5 - D6 - - - | D6 - - C6 Bb5 - G5 - | E5 - - - C5 - - -'] } },
    ricari: { bpm: 112, vol: 1.35, swing: 0.12, lead: 'square', baixo: 'sincopa', acorde: 'off', bateria: 'funk', forma: 'AABB', partes: {
      A: ['Em C G D', 'B4 . E5 . G5 - F#5 E5 | . E5 - - G5 . E5 . | D5 - - B4 D5 . G5 . | F#5 - - - A5 - F#5 -'],
      B: ['C D Em Em', 'G5 - E5 - C5 - E5 G5 | A5 - F#5 - D5 - F#5 A5 | B5 - - - G5 - E5 - | B4 - - - . . . .'] } },
    fran: { bpm: 156, lead: 'sawtooth', baixo: 'rock', acorde: 'power', bateria: 'rock', forma: 'AABB', partes: {
      A: ['E5 E5 C5 D5', 'E5 - G5 - A5 - B5 - | D6 - B5 - A5 G5 E5 - | C5 - E5 - G5 - E5 - | D5 - F#5 - A5 - - -'],
      B: ['A5 A5 C5 D5', 'A5 - - - G5 - A5 - | C6 - B5 - A5 - - - | G5 - - - E5 - G5 - | A5 - B5 - D6 - B5 -'] } },
    vitoria: { bpm: 132, lead: 'square', baixo: 'rock', acorde: 'bloco', bateria: 'rock', forma: 'A', partes: {
      A: ['C F G C', 'C5 - E5 - G5 - C6 - | A5 - - - C6 - A5 - | B5 - G5 - D6 - B5 - | C6 - - - - - - -'] } },
    derrota: { bpm: 80, lead: 'triangle', baixo: 'longo', acorde: 'pad', bateria: 'calmo', forma: 'A', partes: {
      A: ['Am F Dm E', 'E5 - - - C5 - - - | A4 - - - C5 - - - | F5 - - - D5 - - - | B4 - - - G#4 - - -'] } }
  };
  var NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], sus4: [0, 5, 7], '5': [0, 7, 12] };
  function classe(s) { return (NOTA[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12; }
  function midi(s) { var m = /^([A-G])([#b]?)(\d)$/.exec(s); return m ? classe(m[1] + m[2]) + 12 * (+m[3] + 1) : 0; }
  function acorde(s) { var m = /^([A-G][#b]?)(.*)$/.exec(s), r = classe(m[1]); return { r: r, iv: QUAL[m[2]] || QUAL[''], menor: /^m(?!aj)/.test(m[2]) }; }
  function prepara(tm) {
    if (tm.pr) return tm.pr;
    var pr = {};
    Object.keys(tm.partes).forEach(function (k) {
      var ac = tm.partes[k][0].split(' ').map(acorde), tk = tm.partes[k][1].replace(/\|/g, ' ').split(/\s+/).filter(Boolean), mel = [];
      for (var i = 0; i < tk.length; i++) { if (tk[i] === '-' || tk[i] === '.') { mel.push(null); continue; } var d = 1; while (tk[i + d] === '-') d++; mel.push({ n: midi(tk[i]), d: d }); }
      pr[k] = { ac: ac, mel: mel };
    });
    return (tm.pr = pr);
  }
  // instrumentos
  function voz(tipo, f, t, dur, vol, dest, vib) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.setTargetAtTime(vol * 0.6, t + 0.02, Math.max(0.05, dur * 0.4)); g.gain.setTargetAtTime(0.0001, t + dur * 0.9, 0.025);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.25);
    if (vib && dur > 0.3) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + dur * 0.7); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.25); }
  }
  function batida(t, filtro, fr, dur, vol, q) {
    var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; fl.type = filtro; fl.frequency.value = fr; fl.Q.value = q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(musBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function bumbo(t, v) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(musBus); o.start(t); o.stop(t + 0.22); }
  function caixa(t, v) { batida(t, 'bandpass', 1800, 0.14, v, 0.7); var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(130, t + 0.08); g.gain.setValueAtTime(v * 0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); o.connect(g); g.connect(musBus); o.start(t); o.stop(t + 0.12); }
  function bateria(est, k, compasso, t, passo, fimParte) {
    var b = BATERIA[est]; if (!b) return;
    var vira = b.vira && fimParte && k >= 4;
    if (b.K && b.K[k] === 'x' || (vira && k === 4)) bumbo(t, 0.75);
    if ((b.S && b.S[k] === 'x') || vira) caixa(t, vira ? 0.28 + (k - 4) * 0.05 : 0.4);
    if (b.C && b.C[k] === 'x') { batida(t, 'bandpass', 1200, 0.03, 0.4, 1.2); batida(t + 0.012, 'bandpass', 1300, 0.05, 0.35, 1.2); batida(t + 0.024, 'bandpass', 1200, 0.12, 0.35, 1.2); }
    if (b.R && b.R[k] === 'x') { batida(t, 'bandpass', 3200, 0.03, 0.35, 3); voz('square', 1700, t, 0.02, 0.05, musBus); }
    if (b.H && b.H[k] === 'x') batida(t, 'highpass', 7500, 0.03, k % 2 ? 0.08 : 0.12);
    if (b.O && b.O[k] === 'x') batida(t, 'highpass', 6500, 0.16, 0.09);
  }
  var seq = null, MUS_VOL = { lead: { square: 0.085, sawtooth: 0.07, triangle: 0.2, sine: 0.22 } };
  function tocaMusica(nome, forca) {
    if (!forca && musica === nome) return;
    musica = nome; if (seq) { clearInterval(seq.id); seq = null; }
    if (!ctx || !nome) return;
    var tm = TEMAS[nome] || TEMAS.menu, pr = prepara(tm), passo = 60 / tm.bpm / 2, i = 0, prox = ctx.currentTime + 0.12, n = tm.forma.length * 32;
    eco.delayTime.setValueAtTime(passo * 3, ctx.currentTime); musBus.gain.setTargetAtTime(0.16 * (tm.vol || 1), ctx.currentTime, 0.1);
    seq = { id: setInterval(function () {
      if (!ligado) { prox = ctx.currentTime + 0.1; return; }
      while (prox < ctx.currentTime + 0.3) {
        var pos = i % n, parte = pr[tm.forma[pos / 32 | 0]], s = pos % 32, comp = s / 8 | 0, k = s % 8;
        var t = prox + (k % 2 ? passo * (tm.swing || 0) : 0);
        var ac = parte.ac[comp], prox2 = parte.ac[(comp + 1) % 4];
        // baixo
        var bt = BAIXO[tm.baixo][k];
        if (bt !== '.' && bt !== '-') {
          var rb = 36 + ac.r; if (rb > 43) rb -= 12;
          var nb = bt === 'o' ? rb + 12 : bt === 'f' ? rb + 7 : bt === 't' ? rb + (ac.menor ? 3 : 4) : bt === 'a' ? (36 + prox2.r > 43 ? 24 + prox2.r : 36 + prox2.r) - 1 : rb, db = 1;
          while (BAIXO[tm.baixo][k + db] === '-') db++;
          voz('triangle', nota(nb), t, passo * db * 0.92, 0.42, musBus);
        }
        // acordes
        var notas = ac.iv.map(function (iv) { var m = 48 + ac.r + iv; while (m < 55) m += 12; return m; });
        if (tm.acorde === 'arpejo') { var ord = [0, 1, 2, 1 + notas.length - 2, 0, 2, 1, 2]; voz('square', nota(notas[ord[k] % notas.length] + 12), t, passo * 0.9, 0.045, acBus); }
        else ACORDE[tm.acorde].forEach(function (h) {
          if (h[0] !== k) return;
          var tipo = tm.acorde === 'pad' ? 'triangle' : tm.acorde === 'power' ? 'sawtooth' : 'square', v = tm.acorde === 'pad' ? 0.07 : tm.acorde === 'power' ? 0.05 : 0.04;
          (tm.acorde === 'power' ? [nota(40 + ac.r), nota(47 + ac.r)] : notas.map(nota)).forEach(function (f) { voz(tipo, f, t, passo * h[1], v, acBus); });
        });
        // melodia
        var m = parte.mel[s]; if (m) voz(tm.lead, nota(m.n), t, passo * m.d * 0.95, MUS_VOL.lead[tm.lead] || 0.08, leadBus, true);
        // bateria e o bip do monitor cardíaco na enfermaria
        bateria(tm.bateria, k, comp, t, passo, comp === 3);
        if (tm.bip && k === 0) voz('sine', 1760, t, 0.06, 0.05, musBus);
        prox += passo; i++;
      }
    }, 60) };
  }
  function liga(b) {
    ligado = b; localStorage.setItem('bf-som', b ? '1' : '0');
    if (mestre) mestre.gain.setTargetAtTime(b ? 1 : 0, ctx.currentTime, 0.05);
  }
  // nível do som saindo agora (para testes): pico e média
  function nivel() { if (!medidor) return null; var d = new Float32Array(medidor.fftSize); medidor.getFloatTimeDomainData(d); var p = 0, q = 0; for (var i = 0; i < d.length; i++) { p = Math.max(p, Math.abs(d[i])); q += d[i] * d[i]; } return { pico: p, rms: Math.sqrt(q / d.length), tema: musica }; }
  return { inicia: inicia, toca: toca, musica: tocaMusica, liga: liga, ligado: function () { return ligado; }, nivel: nivel, temas: function () { return Object.keys(TEMAS); } };
})();
