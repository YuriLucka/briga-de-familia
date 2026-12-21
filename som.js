// Briga de Família: sons e música feitos na hora com Web Audio, sem arquivos de áudio
window.SOM = (function () {
  var ctx = null, mestre = null, bus = null, musBus = null, ligado = localStorage.getItem('bf-som') !== '0';
  var ruidoBuf = null, musica = null;

  function inicia() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    mestre = ctx.createGain(); mestre.gain.value = ligado ? 1 : 0;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    mestre.connect(comp); comp.connect(ctx.destination);
    bus = ctx.createGain(); bus.gain.value = 0.55; bus.connect(mestre);
    musBus = ctx.createGain(); musBus.gain.value = 0.16; musBus.connect(mestre);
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

  // ---------- música: sequência curta em loop, baixo + acordes + bateria
  var TEMAS = {
    menu: { bpm: 112, baixo: [45, 45, 52, 45, 41, 41, 48, 41, 43, 43, 50, 43, 40, 40, 47, 52], acordes: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]], mel: [69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 67, 69, 72, 0, 71, 0] },
    luta: { bpm: 150, baixo: [40, 40, 52, 40, 40, 52, 43, 45, 40, 40, 52, 40, 38, 38, 50, 43], acordes: [[52, 55, 59], [52, 55, 59], [48, 52, 55], [50, 54, 57]], mel: [76, 0, 74, 76, 0, 79, 0, 76, 74, 0, 71, 0, 72, 74, 0, 0] }
  };
  var seq = null;
  function tocaMusica(nome, forca) {
    if (!forca && musica === nome) return;
    musica = nome; if (seq) { clearInterval(seq.id); seq = null; }
    if (!ctx || !nome || !TEMAS[nome]) return;
    var tm = TEMAS[nome], passo = 60 / tm.bpm / 2, i = 0, prox = ctx.currentTime + 0.1;
    seq = { id: setInterval(function () {
      if (!ligado) { prox = ctx.currentTime + 0.1; return; }
      while (prox < ctx.currentTime + 0.25) {
        var k = i % 16, comp = (i / 16 | 0) % 4;
        var b = tm.baixo[k]; if (b) tom('triangle', nota(b), nota(b), passo * 0.9, 0.5, prox - ctx.currentTime, musBus);
        if (k % 4 === 0) tm.acordes[comp].forEach(function (n) { tom('square', nota(n), nota(n), passo * 1.6, 0.06, prox - ctx.currentTime, musBus); });
        var m = tm.mel[k]; if (m && comp % 2 === 1) tom('square', nota(m), nota(m), passo * 0.8, 0.09, prox - ctx.currentTime, musBus);
        var q = prox - ctx.currentTime;
        if (k % 4 === 0) { var tt = ctx.currentTime + q, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, tt); o.frequency.exponentialRampToValueAtTime(40, tt + 0.12); env(g, tt, 0.003, 0.14, 0.7); o.connect(g); g.connect(musBus); o.start(tt); o.stop(tt + 0.2); }
        if (k % 8 === 4) { var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g2 = ctx.createGain(); s.buffer = ruidoBuf; f.type = 'highpass'; f.frequency.value = 1500; env(g2, ctx.currentTime + q, 0.003, 0.12, 0.35); s.connect(f); f.connect(g2); g2.connect(musBus); s.start(ctx.currentTime + q); s.stop(ctx.currentTime + q + 0.16); }
        if (k % 2 === 1) { var s2 = ctx.createBufferSource(), f2 = ctx.createBiquadFilter(), g3 = ctx.createGain(); s2.buffer = ruidoBuf; f2.type = 'highpass'; f2.frequency.value = 7000; env(g3, ctx.currentTime + q, 0.002, 0.03, 0.12); s2.connect(f2); f2.connect(g3); g3.connect(musBus); s2.start(ctx.currentTime + q); s2.stop(ctx.currentTime + q + 0.05); }
        prox += passo; i++;
      }
    }, 60) };
  }
  function liga(b) {
    ligado = b; localStorage.setItem('bf-som', b ? '1' : '0');
    if (mestre) mestre.gain.setTargetAtTime(b ? 1 : 0, ctx.currentTime, 0.05);
  }
  return { inicia: inicia, toca: toca, musica: tocaMusica, liga: liga, ligado: function () { return ligado; } };
})();
