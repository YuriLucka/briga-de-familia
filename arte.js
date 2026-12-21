window.ARTE = (function () {
// Tinta & Lata: arte em pixel desenhada por código, com volume e luz. Corpo de função: devolve as peças no fim.
var W = 384, H = 216, CHAO = 200;
// jogo: VIT é quem apanha nos golpes finais; ESP avisa que o golpe está espelhado, para os textos não saírem ao contrário
var VIT = null, ESP = false, ALVO = 0;
var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
var cores = {};
function C(h) { if (cores[h]) return cores[h]; var n = parseInt(h.slice(1), 16); return (cores[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); }
function rampa(a) { return a.map(C); }
// o braço de trás fica um tom mais escuro: está mais longe e na sombra do corpo
// punho do braço de trás: contorno escuro para não se misturar com o pescoço e o peito
function punhoTras(S, x, y, R) { S.ell(x, y, 5.4, 5, rampa(['#2a1610', '#3a2016']), 0); S.ell(x - 1.5, y + 2.4, 2.9, 2.3, rampa(['#2a1610', '#3a2016']), 0); punho(S, x, y, R, 0.1); S.line(x - 2, y + 4, x + 2, y + 4, R[1]); }
// braço direito na guarda, na camada da frente: ombro, cotovelo e punho, com contorno escuro para separar da roupa e do braço esquerdo
function bracoDir(S, x, y, o, c, m, R, r1, r2, mao, manga) {
  var CT = rampa(['#1e120c', '#2a1810']);
  S.cap(o[0] + x, o[1] + y, c[0] + x, c[1] + y, r1 + 1, r2 + 1, CT, 0); S.cap(c[0] + x, c[1] + y, m[0] + x, m[1] + y, r2 + 1, r2, CT, 0);
  S.cap(o[0] + x, o[1] + y, c[0] + x, c[1] + y, r1, r2, R, -0.2); S.cap(c[0] + x, c[1] + y, m[0] + x, m[1] + y, r2, r2 - 0.8, R, -0.1);
  if (manga) S.rect(m[0] - 2 + x, m[1] - 2 + y, 5, 1, R[0]);
  punhoTras(S, m[0] + 2 + x, m[1] - 3 + y, mao);
}
function escuro(R) { return [R[0], R[0]].concat(R.slice(0, -2)); }
var INK = C('#1a0f14'), LUZ = [-0.45, -0.6, 0.66];

// --- buffer de pixels: cada forma acende pela própria curvatura
function Spr(w, h, ox, oy) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.c = new Uint32Array(w * h); }
Spr.prototype.limpa = function () { this.c.fill(0); };
Spr.prototype.set = function (x, y, col) { x = Math.round(x) + this.ox; y = Math.round(y) + this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = typeof col === 'string' ? C(col) : col; };
Spr.prototype.rect = function (x, y, w, h, col) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, col); };
Spr.prototype.line = function (x0, y0, x1, y1, col) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (var i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col); };
Spr.prototype.tom = function (R, l, x, y) { var v = (l * 0.5 + 0.5) * (R.length - 1) + BAY[(y & 3) * 4 + (x & 3)] / 16 - 0.47; return R[Math.max(0, Math.min(R.length - 1, Math.round(v)))]; };
Spr.prototype.pinta = function (x, y, R, l) { var X = Math.round(x) + this.ox, Y = Math.round(y) + this.oy; if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.c[Y * this.w + X] = this.tom(R, l, X, Y); };
/** cápsula afinando de r0 a r1: braço, perna, pescoço */
Spr.prototype.cap = function (x0, y0, x1, y1, r0, r1, R, b) {
  b = b || 0; var dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
  for (var y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (var x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
    var px = x + 0.5, py = y + 0.5, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)), cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t, nx = (px - cx) / r, ny = (py - cy) / r, q = nx * nx + ny * ny;
    if (q > 1) continue; this.pinta(x, y, R, nx * LUZ[0] + ny * LUZ[1] + Math.sqrt(1 - q) * LUZ[2] + b);
  }
};
Spr.prototype.ell = function (cx, cy, rx, ry, R, b) {
  b = b || 0;
  for (var y = Math.floor(cy - ry); y <= cy + ry; y++) for (var x = Math.floor(cx - rx); x <= cx + rx; x++) {
    var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, q = nx * nx + ny * ny; if (q > 1) continue;
    this.pinta(x, y, R, nx * LUZ[0] + ny * LUZ[1] + Math.sqrt(1 - q) * LUZ[2] + b);
  }
};
Spr.prototype.caixa = function (x, y, w, h, R, b) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.pinta(x + i, y + j, R, (b || 0) - (j / h) * 0.5 + (1 - i / w) * 0.2); };
Spr.prototype.poly = function (pts, R, b) {
  var ys = pts.map(function (p) { return p[1]; }), xs0 = pts.map(function (p) { return p[0]; }), y0 = Math.floor(Math.min.apply(0, ys)), y1 = Math.ceil(Math.max.apply(0, ys)), xa = Math.min.apply(0, xs0), xb = Math.max.apply(0, xs0);
  for (var y = y0; y < y1; y++) {
    var Y = y + 0.5, xs = [];
    for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= Y) !== (q[1] <= Y)) xs.push(p[0] + (Y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
    xs.sort(function (a, c) { return a - c; });
    for (var j = 0; j + 1 < xs.length; j += 2) for (var x = Math.round(xs[j]); x < Math.round(xs[j + 1]); x++) this.pinta(x, y, R, (b || 0) + 0.3 - (x - xa) / (xb - xa + 1) * 0.6 - (y - y0) / (y1 - y0 + 1) * 0.3);
  }
};
/** contorno escuro em volta de tudo, e leva para a tela; flash: clarão de golpe recebido */
Spr.prototype.poe = function (g, X, Y, flip, flash, semContorno, extra) {
  var w = this.w, h = this.h, c = this.c;
  if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.cx = this.cv.getContext('2d'); this.img = this.cx.createImageData(w, h); this.u = new Uint32Array(this.img.data.buffer); }
  var u = this.u; u.set(c);
  if (!semContorno) {
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = y * w + x; if (c[i]) continue; if ((x > 0 && c[i - 1]) || (x < w - 1 && c[i + 1]) || (y > 0 && c[i - w]) || (y < h - 1 && c[i + w])) u[i] = INK; }
    // luz de recorte: pixel de borda virado para cima e para a esquerda ganha brilho; o de baixo, sombra
    for (var y2 = 1; y2 < h - 1; y2++) for (var x2 = 1; x2 < w - 1; x2++) {
      var j2 = y2 * w + x2, cc = c[j2]; if (!cc) continue;
      var k2 = !c[j2 - w] && !c[j2 - w - 1] ? 1.22 : !c[j2 - 1] ? 1.1 : !c[j2 + w] ? 0.82 : 0; if (!k2) continue;
      var r2 = Math.min(255, (cc & 255) * k2) | 0, g2 = Math.min(255, (cc >> 8 & 255) * k2) | 0, b2 = Math.min(255, (cc >> 16 & 255) * k2) | 0;
      u[j2] = (0xff000000 | (b2 << 16) | (g2 << 8) | r2) >>> 0;
    }
  }
  if (flash) { var k = C('#fff4dc'); for (var j = 0; j < u.length; j++) if (u[j] && u[j] !== INK && (BAY[((j / w | 0) & 3) * 4 + (j % w & 3)] / 16) < flash) u[j] = k; }
  this.cx.putImageData(this.img, 0, 0);
  if (extra) { this.cx.save(); this.cx.globalCompositeOperation = 'source-atop'; this.cx.translate(this.ox, this.oy); extra(this.cx); this.cx.restore(); }
  g.save(); g.translate(X, 0); if (flip) g.scale(-1, 1); g.drawImage(this.cv, -this.ox, Y - this.oy); g.restore();
};
var lerp = function (a, b, k) { return a + (b - a) * k; };

// --- paletas
var KP = rampa(['#603a28', '#8a5838', '#b27b53', '#cc9a6e', '#e3b98f', '#f1d0ac']);
var KH = rampa(['#120a08', '#1f140e', '#2e2017', '#423022', '#57402f']);
var TK = rampa(['#0d0f16', '#171b27', '#232a3c', '#323c56', '#465277', '#5d6b96']);
var JE = rampa(['#162340', '#21345f', '#2e4884', '#3f60a6', '#5a7fc4', '#7f9fdc']);
var TE = rampa(['#6f6960', '#a39c90', '#cdc6b9', '#e8e3d8', '#fbf9f3']);
var LA = rampa(['#7a2e08', '#b44d0f', '#e06e17', '#ff8f2e', '#ffb766', '#ffe0b0']);
var VP = rampa(['#74463a', '#a36d58', '#ca9377', '#e3b296', '#f3cfb4', '#fbe6d6']);
var VH = rampa(['#8b867e', '#b4aea4', '#d5d0c7', '#e9e5dd', '#f9f7f2']);
var CA = rampa(['#1c3533', '#29504b', '#386a63', '#4f877d', '#6fa79a', '#97c6b6']);
var AV = rampa(['#655a48', '#91836b', '#b9aa8d', '#d4c7aa', '#ebe1c8', '#f8f2e2']);
var CP = rampa(['#1f150e', '#302118', '#463224', '#5e4532', '#785b44']);
var SP = rampa(['#0f0907', '#1b110c', '#2a1b13', '#3d281d', '#54382a']);
var MA = rampa(['#3a2210', '#5c3719', '#7e4f25', '#a06a35', '#c48d4d', '#e2b16c']);
var OURO = rampa(['#4d3510', '#7a5a1c', '#a8842e', '#d2ac48', '#efd27a', '#fff0b5']);

function punho(S, x, y, R, b) { S.ell(x, y, 4, 3.8, R, b); S.ell(x + 1.5, y, 2.6, 3.4, R, (b || 0) + 0.25); S.line(x + 1, y - 1, x + 3, y - 1, R[1]); S.line(x + 1, y + 1, x + 3, y + 1, R[1]); S.set(x + 4, y - 2, R[1]); S.set(x + 4, y + 2, R[1]); S.cap(x - 2.5, y + 1.6, x + 0.5, y + 2.6, 1.3, 1.1, R, (b || 0) - 0.1); S.set(x - 3, y + 3, R[1]); }
// pé calçado com calcanhar, peito do pé e bico; x é o tornozelo; tras encurta o bico (pé de trás em escorço)
function pe(S, x, R, sola, b, tras, baixo) {
  var bico = tras ? 7 : 10, alto = baixo ? -5 : -8;
  S.ell(x - 2, -4, 4.2, 3.8, R, b - 0.2);
  S.poly([[x - 5, -1], [x - 5, alto + 2], [x - 3, alto], [x + 2, alto], [x + bico - 2, -5], [x + bico, -3], [x + bico, -1]], R, b);
  S.ell(x + bico - 2, -3, 3, 2.6, R, b + 0.15);
  S.rect(x - 6, -1, bico + 8, 2, sola); S.line(x - 6, -2, x + bico + 1, -2, sola);
}
function tenis(S, x, b, tras, cor) { cor = cor || '#d23b2f'; pe(S, x, TE, '#4d4740', b, tras); S.line(x - 3, -6, x + 3, -3, cor); S.line(x - 2, -4, x + 4, -2, cor); S.set(x, -7, '#9a948a'); S.set(x + 2, -6, '#9a948a'); S.set(x + 4, -5, '#9a948a'); }

// perna da frente em chute: quadril fixo, joelho e pé vão para a frente na altura do quadril
function chutePe(S, hip, joe, tor, k, R1, R2, r1, r2, r3, calcado) {
  var kx = lerp(joe[0], hip[0] + 14, k), ky = lerp(joe[1], hip[1] - 2, k), ax = lerp(tor[0], hip[0] + 30, k), ay = lerp(tor[1], hip[1] - 6, k);
  S.cap(hip[0], hip[1], kx, ky, r1, r2, R1); S.cap(kx, ky, ax, ay, r2 * 0.8, r3, R2);
  var ox = S.ox, oy = S.oy; S.ox += Math.round(ax); S.oy += Math.round(ay);
  if (k > 0.45) calcado(true); else { S.oy += 5; calcado(false); }
  S.ox = ox; S.oy = oy;
}
// pé de lado no chute: a sola fica virada para a tela, bico para cima e para a frente; origem no tornozelo
var SOLA_BR = rampa(['#7a746a', '#a8a296', '#d2ccc0', '#eeeae0']), SOLA_PR = rampa(['#060404', '#140e0b', '#261a14', '#38281e']);
function peChute(S, R, sola, cano) {
  if (cano) S.cap(-2, 0, 1, -1, cano[1], cano[1], cano[0]);
  S.cap(0, 2, 5, -9, 4, 4.6, R, 0.05);
  S.cap(2, 3, 8, -10, 3.2, 3.9, sola, 0.35);
  for (var i = 0; i < 5; i++) { var tx = 3 + i * 1.2, ty = 1 - i * 2.5; S.set(tx, ty, sola[0]); S.set(tx + 2, ty - 1, sola[0]); }
  S.line(1, 4, 4, 5, sola[0]); S.set(9, -12, sola[1]);
}

// --- Kaue: alto, fortinho, pele café com leite claro; regata escura e bermuda jeans
function kaue(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 5) * 0.7 + 0.2) : 0, k = p.soco || 0, hit = p.hit || 0, gole = p.gole, dash = p.dash, anda = p.anda;
  var ch = p.chute || 0, ga = p.gancho || 0, ar = p.arremesso, s2 = p.soco2 || 0;
  var x = (dash ? 6 : 0) - hit * 4 - ch * 4, y = b - Math.round(ga * 6), pa = anda ? Math.sin(t * 14) * 5 : 0;
  // pernas
  S.cap(-6, -54, -12 - pa * 0.5, -30, 7.6, 6.3, JE, -0.45); S.cap(-12 - pa * 0.5, -30, -15 - pa, -7, 5, 3.9, KP, -0.4); tenis(S, -15 - pa, -0.4, true);
  if (ch) {
    var jx = lerp(14, 26, ch), jy = lerp(-30, -62, ch), px2 = lerp(18, 50, ch), py2 = lerp(-7, -70, ch);
    S.cap(6, -54, jx, jy, 8.2, 6.8, JE); S.cap(jx, jy, jx + 1, jy + 1, 7, 7, JE, -0.5); S.cap(jx, jy, px2, py2, 5.4, 4.1, KP); var ox = S.ox, oy = S.oy; S.ox += Math.round(px2); S.oy += Math.round(py2); if (ch > 0.45) { peChute(S, TE, SOLA_BR); S.line(-2, 1, 2, -8, '#d23b2f'); S.line(0, 2, 4, -7, '#d23b2f'); } else { S.oy += 5; tenis(S, 0, 0); } S.ox = ox; S.oy = oy;
  } else {
  S.cap(6, -54, 14 + pa * 0.5, -30, 8.2, 6.8, JE); S.cap(14 + pa * 0.5, -32, 14 + pa * 0.5, -30, 7, 7, JE, -0.5);
  S.cap(14 + pa * 0.5, -28, 18 + pa, -7, 5.4, 4.1, KP); tenis(S, 18 + pa, 0);
  }
  S.line(-10, -49, -12, -33, JE[1]); S.line(11, -48, 14, -34, JE[2]);
  // quadril e cinto
  S.ell(x * 0.3, -56, 11.5, 7, JE); S.rect(-11 + Math.round(x * 0.3), -63, 23, 3, '#17151c'); S.rect(-1 + Math.round(x * 0.3), -63, 4, 3, '#c9a94a'); S.line(5, -58, 9, -52, JE[1]);
  // braço de trás, parte de cima: fica atrás do tronco
  if (gole) S.cap(-12 + x, -89 + y, -15 + x, -74 + y, 5.2, 4.4, KP, -0.4);
  else if (s2 || dash) S.cap(-10 + x, -88 + y, -8 + x, -76 + y, 5.2, 4.2, KP, -0.4);
  // tronco: regata
  S.cap(x, -78 + y, x, -61 + y, 11.5, 11.5, TK); S.caixa(-11 + x, -61 + y, 24, 5, TK, -0.6); S.line(-11 + x, -57 + y, 12 + x, -57 + y, TK[0]); S.ell(1 + x, -85 + y, 16, 10.5, TK); S.ell(6 + x, -84 + y, 7, 5, TK, 0.25); S.ell(-5 + x, -84 + y, 6, 5, TK, 0.05);
  S.line(3 + x, -79 + y, 13 + x, -81 + y, TK[0]); S.line(-9 + x, -79 + y, 0 + x, -78 + y, TK[0]); S.line(2 + x, -70 + y, 2 + x, -64 + y, TK[1]);
  for (var xx = -10; xx <= 13; xx++) { var yy = -72 + y + Math.round((xx - 1) * (xx - 1) / 90); S.set(xx + x, yy, xx > 4 ? '#ff9a4a' : '#ff7a2f'); S.set(xx + x, yy + 1, xx > 4 ? '#e86a24' : '#c85a1c'); }
  if (p.tinta) { S.ell(4 + x, -80 + y, 5, 3.5, rampa(['#1d3e7a', '#2b5bb0', '#3d7bd8', '#6ea0ec'])); S.rect(1 + x, -77 + y, 2, 6, '#3d7bd8'); S.rect(7 + x, -76 + y, 1, 4, '#3d7bd8'); S.ell(10 + x, -88 + y, 2, 1.5, rampa(['#8a1f4a', '#c0306a', '#e0457b'])); }
  // ombros, trapézio, pescoço
  S.ell(-10 + x, -90 + y, 5.4, 5, KP, -0.3); S.ell(1 + x, -95 + y, 10, 3.6, KP, -0.1); S.cap(1 + x, -96 + y, 2 + x, -103 + y, 4.8, 4.4, KP, -0.15);
  S.poly([[-5 + x, -97 + y], [8 + x, -97 + y], [2 + x, -88 + y]], KP, 0.1); S.line(2 + x, -95 + y, 2 + x, -90 + y, KP[2]);
  S.cap(-6 + x, -97 + y, -8 + x, -84 + y, 2.3, 2.3, TK, 0.2); S.cap(8 + x, -97 + y, 10 + x, -84 + y, 2.3, 2.3, TK, 0.2);
  S.ell(12 + x, -91 + y, 5.8, 5.4, KP); S.set(14 + x, -94 + y, KP[4]);
  // cabeça
  var hx = 3 + x - hit * 3, hy = -111 + y;
  S.ell(hx, hy, 7.6, 9, KP); S.ell(hx + 1.5, hy + 5, 6.6, 4.6, KP); S.ell(hx - 4, hy, 2.3, 3.2, KP, -0.3); S.set(hx - 4, hy, KP[1]);
  for (var i = 0; i < 10; i++) S.set(hx - 1 + (i % 5) * 2 + (i > 4 ? 1 : 0), hy + 6 + (i > 4 ? 2 : 0), KP[2]);
  S.ell(hx - 0.5, hy - 5.5, 8.2, 5.4, KH); S.cap(hx - 7, hy - 4, hx - 6, hy + 2, 2.4, 1.8, KH, -0.2); S.ell(hx + 4, hy - 6.5, 4.4, 2.4, KH, 0.2);
  for (var j = 0; j < 5; j++) S.set(hx - 5 + j * 3, hy - 11 + (j % 2), KH[3]);
  // faixa de suor da academia
  for (var fz = -8; fz <= 7; fz++) { S.set(hx + fz, hy - 6 + Math.round(fz * 0.12), fz > 3 ? '#ff6a50' : '#d23b2f'); S.set(hx + fz, hy - 5 + Math.round(fz * 0.12), '#9a1e1a'); }
  S.set(hx - 9, hy - 5, '#d23b2f'); S.set(hx - 10, hy - 4, '#9a1e1a'); S.set(hx + 1, hy - 6, '#ffffff');
  S.rect(hx + 3, hy - 1, 3, 2, '#f4efe6'); S.set(hx + 5, hy - 1, '#2a1a12'); S.set(hx + 5, hy, '#2a1a12');
  S.rect(hx + 2, hy - 3, 5, 1, KH[0]); S.set(hx + 6, hy - 4, KH[0]);
  S.cap(hx + 7, hy - 1, hx + 8.6, hy + 3, 1.3, 1.7, KP, 0.25); S.set(hx + 7, hy + 3, KP[1]);
  if (hit) S.rect(hx + 5, hy + 4, 3, 2, '#3a1414'); else { S.rect(hx + 5, hy + 5, 3, 1, '#7a3b2e'); S.set(hx + 4, hy + 4, KP[2]); }
  if (p.tinta) { S.rect(hx + 2, hy + 1, 2, 2, '#3d7bd8'); S.set(hx + 1, hy + 3, '#3d7bd8'); }
  // braços que ficam na frente do corpo
  if (p.defesa) { S.cap(12 + x, -91 + y, 24 + x, -94 + y, 6.2, 5, KP); S.cap(24 + x, -94 + y, 19 + x, -110 + y, 5, 4.2, KP); punho(S, 18 + x, -112 + y, KP); } else if (gole) {
    S.cap(-15 + x, -74 + y, -12 + x, -62 + y, 4.4, 3.8, KP, -0.3); punho(S, -11 + x, -60 + y, KP, -0.3);
    S.cap(15 + x, -89 + y, 25 + x, -80 + y, 5.6, 4.6, KP); S.cap(25 + x, -80 + y, 13 + x, -104 + y, 4.6, 3.8, KP);
    S.cap(12 + x, -117 + y, 13 + x, -103 + y, 3.4, 3.4, LA); S.rect(10 + x, -112 + y, 6, 2, '#fff1d6'); S.rect(10 + x, -118 + y, 6, 1, '#c9ccd1'); punho(S, 14 + x, -106 + y, KP);
  } else if (dash) {
    S.cap(-8 + x, -74 + y, 2 + x, -84 + y, 4.2, 3.6, KP, -0.2); punho(S, 3 + x, -86 + y, KP, -0.2);
    S.cap(15 + x, -89 + y, 21 + x, -77 + y, 5.6, 4.6, KP); S.cap(21 + x, -77 + y, 13 + x, -85 + y, 4.6, 3.8, KP); punho(S, 12 + x, -86 + y, KP);
  } else if (ga) {
    
    var gx = lerp(22, 30, ga) + x, gy = lerp(-70, -132, ga) + y, gex = lerp(28, 26, ga) + x, gey = lerp(-74, -104, ga) + y;
    S.cap(12 + x, -91 + y, gex, gey, 5.6, 4.2, KP); S.cap(gex, gey, gx, gy, 4.4, 3.3, KP); punho(S, gx, gy, KP);
  } else if (ar !== undefined) {
    
    var tras = ar < 0.5, ax = tras ? -2 : 52, ay = tras ? -120 : -100, aex = tras ? 12 : 34, aey = tras ? -110 : -94;
    S.cap(12 + x, -91 + y, aex + x, aey + y, 5.6, 4.2, KP); S.cap(aex + x, aey + y, ax + x, ay + y, 4.4, 3.3, KP);
    if (tras) { S.cap(ax - 1 + x, ay - 6 + y, ax + x, ay + 4 + y, 3.4, 3.4, LA); S.rect(ax - 3 + x, ay - 1 + y, 6, 2, '#fff1d6'); }
    punho(S, ax + x, ay + y, KP);
  } else {
    if (s2) { var bx = lerp(13, 54, s2) + x, by = lerp(-92, -97, s2) + y, bex = lerp(-9, 18, s2) + x, bey = lerp(-75, -92, s2) + y; S.cap(-12 + x, -89 + y, bex, bey, 5.4, 4.6, KP, -0.15); S.cap(bex, bey, bx, by, 4.6, 4, KP, -0.15); punho(S, bx, by, KP, -0.15); }
    else {  }
    var fx = lerp(27, 56, k) + x, fy = lerp(-103, -95, k) + y, ex = lerp(26, 36, k) + x, ey = lerp(-78, -91, k) + y;
    S.cap(12 + x, -91 + y, ex, ey, 5.6, 4.2, KP); S.cap(ex, ey, fx, fy, 4.4, 3.3, KP); S.line(ex - 2, ey - 2, (ex + fx) / 2 - 1, (ey + fy) / 2 - 2, KP[4]); punho(S, fx, fy, KP);
  }
  // braço direito por último: é a camada mais da frente
  if (!gole && !dash && !s2) bracoDir(S, x, y, [-10, -89], [-5, -73], [9, -91], KP, 5.4, 4.2, KP);
}

// --- Kaue Otaku: o Kaue de cosplay de monge guerreiro de anime: casaco longo aberto, uniforme escuro, colar de contas, mangual de pedra e sandália com meia branca
var HAO = rampa(['#4a3418', '#6e4e26', '#94703a', '#b8925a', '#d4b07a', '#ead0a0']);
var UNI = rampa(['#0c1210', '#141c1a', '#1e2a26', '#2a3a34', '#3a4e46', '#4e665c']);
var CONTA = rampa(['#1a0c06', '#3a1e10', '#5a3018', '#7a4628']);
var PEDRA = rampa(['#3a3a40', '#5a5a62', '#7a7a84', '#9e9ea8', '#c4c4cc']);
var MEIA = rampa(['#b8b8b0', '#dcdcd4', '#f4f4ee', '#ffffff']);
function sandaliaMonge(S, x, b, tras) { pe(S, x, MEIA, '#5a3a20', b, tras); S.line(x - 2, -7, x + 3, -3, '#6e4e26'); S.line(x - 2, -6, x + 3, -2, '#4a3418'); }
function corrente(S, x0, y0, x1, y1, cai) { var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.5)); for (var i = 0; i <= n; i++) S.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + Math.sin(i / n * Math.PI) * (cai || 0), i % 2 ? '#d8dce2' : '#6a7280'); }
function bolaPedra(S, x, y) { S.ell(x, y, 5.6, 5.6, PEDRA, 0.1); S.set(x - 2, y - 2, '#e4e4ea'); S.set(x - 1, y - 3, '#e4e4ea'); S.line(x - 1, y + 1, x + 2, y + 3, PEDRA[0]); S.set(x + 3, y - 1, PEDRA[1]); }
function ota(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 5) * 0.7 + 0.2) : 0, k = p.soco || 0, hit = p.hit || 0, anda = p.anda;
  var ch = p.chute || 0, la = p.lanca || 0, gr = p.grita, cr = p.chora;
  var x = -hit * 4 - ch * 4, y = b + (cr ? 3 : 0), pa = anda ? Math.sin(t * 14) * 5 : 0;
  // casaco: a aba de trás cai até o joelho, atrás das pernas
  S.poly([[-16 + x, -94 + y], [-2 + x, -94 + y], [-1, -30], [-20 - pa * 0.3, -28]], HAO, -0.35);
  for (var hs = 0; hs < 4; hs++) S.line(-15 + hs * 3 + x * 0.6, -86 + y, -18 + hs * 4, -32, HAO[1]);
  // pernas: calça larga do uniforme
  S.cap(-6, -54, -13 - pa * 0.5, -30, 9, 8, UNI, -0.45); S.cap(-13 - pa * 0.5, -30, -15 - pa, -9, 7.6, 6, UNI, -0.4); sandaliaMonge(S, -15 - pa, -0.4, true);
  if (ch) chutePe(S, [6, -54], [14, -30], [18, -7], ch, UNI, UNI, 9, 7.6, 5.6, function (de) { if (de) peChute(S, MEIA, SOLA_PR); else sandaliaMonge(S, 0, 0, false); });
  else { S.cap(6, -54, 14 + pa * 0.5, -30, 9.4, 8, UNI); S.cap(14 + pa * 0.5, -30, 18 + pa, -9, 7.6, 6, UNI); sandaliaMonge(S, 18 + pa, 0, false); }
  S.line(-10, -49, -13, -33, UNI[1]); S.line(11, -48, 15, -34, UNI[3]);
  if (gr || cr) S.cap(-10 + x, -88 + y, -8 + x, -76 + y, 5.6, 4.6, UNI, -0.4);
  // tronco: uniforme escuro e faixa branca na cintura
  S.ell(x * 0.3, -56, 12, 7, UNI); S.cap(x, -78 + y, x, -61 + y, 11.5, 11.5, UNI); S.caixa(-11 + x, -61 + y, 24, 5, UNI, -0.6); S.ell(1 + x, -85 + y, 16, 10.5, UNI); S.ell(6 + x, -84 + y, 7, 5, UNI, 0.25);
  S.caixa(-11 + x, -66 + y, 24, 4, rampa(['#b8b4a8', '#dcd8cc', '#f2eee4']), 0.2); S.line(2 + x, -78 + y, 2 + x, -67 + y, UNI[0]);
  for (var bt = 0; bt < 3; bt++) S.set(3 + x, -76 + bt * 4 + y, '#c9a94a');
  // casaco: a frente aberta cai do ombro até o joelho
  S.poly([[8 + x, -97 + y], [17 + x, -94 + y], [19 + x * 0.5, -34], [10 + x * 0.5, -36], [7 + x, -70 + y]], HAO, 0.1);
  S.line(8 + x, -96 + y, 10 + x * 0.5, -36, HAO[1]); for (var hf = 0; hf < 5; hf++) S.set(13 + Math.round(x * 0.7), -86 + hf * 11 + y, HAO[1]);
  // ombros com o casaco, pescoço e colar de contas
  S.ell(-10 + x, -90 + y, 6.4, 5.8, HAO, -0.3); S.ell(1 + x, -95 + y, 10, 3.6, KP, -0.1); S.cap(1 + x, -96 + y, 2 + x, -103 + y, 4.8, 4.4, KP, -0.15);
  S.poly([[-5 + x, -97 + y], [8 + x, -97 + y], [2 + x, -88 + y]], KP, 0.1);
  S.ell(12 + x, -91 + y, 6.6, 6, HAO);
  for (var c = 0; c <= 10; c++) S.ell(2 + (c - 5) * 2.1 + x, -97 + (25 - (c - 5) * (c - 5)) * 0.55 + y, 1.7, 1.7, CONTA, 0.2);
  // cabeça
  var hx = 3 + x - hit * 3, hy = -111 + y - (gr ? 2 : 0);
  S.ell(hx, hy, 7.6, 9, KP); S.ell(hx + 1.5, hy + 5, 6.6, 4.6, KP); S.ell(hx - 4, hy, 2.3, 3.2, KP, -0.3); S.set(hx - 4, hy, KP[1]);
  for (var i = 0; i < 10; i++) S.set(hx - 1 + (i % 5) * 2 + (i > 4 ? 1 : 0), hy + 6 + (i > 4 ? 2 : 0), KP[2]);
  S.ell(hx - 0.5, hy - 5.5, 8.2, 5.4, KH); S.cap(hx - 7, hy - 4, hx - 6, hy + 2, 2.4, 1.8, KH, -0.2); S.ell(hx + 4, hy - 6.5, 4.4, 2.4, KH, 0.2);
  for (var j = 0; j < 5; j++) S.set(hx - 5 + j * 3, hy - 11 + (j % 2), KH[3]);
  S.line(hx + 1, hy - 5, hx + 1, hy - 2, KP[1]);
  if (cr || gr) { S.line(hx + 3, hy - 1, hx + 6, hy, '#2a1a12'); } else { S.rect(hx + 3, hy - 1, 3, 2, '#f4efe6'); S.set(hx + 5, hy - 1, '#2a1a12'); S.set(hx + 5, hy, '#2a1a12'); }
  S.rect(hx + 2, hy - 3, 5, 1, KH[0]); S.set(hx + 6, hy - 4, KH[0]);
  S.cap(hx + 7, hy - 1, hx + 8.6, hy + 3, 1.3, 1.7, KP, 0.25); S.set(hx + 7, hy + 3, KP[1]);
  // a lágrima de quem acabou de ver o episódio final
  S.line(hx + 4, hy + 1, hx + 4, hy + 4 + (cr ? 6 : 0), '#8ad0f4'); if (cr) S.line(hx + 6, hy + 1, hx + 7, hy + 9, '#8ad0f4');
  if (hit) S.rect(hx + 5, hy + 4, 3, 2, '#3a1414'); else if (gr) { S.rect(hx + 4, hy + 3, 5, 4, '#3a1414'); S.rect(hx + 5, hy + 3, 3, 1, '#f4efe6'); } else if (cr) { S.rect(hx + 4, hy + 5, 4, 2, '#5a2420'); } else S.rect(hx + 5, hy + 5, 3, 1, '#7a3b2e');
  // braços: manga escura do uniforme, mão na corrente
  if (p.defesa) { S.cap(12 + x, -91 + y, 24 + x, -94 + y, 6.2, 5, UNI); S.cap(24 + x, -94 + y, 19 + x, -110 + y, 5, 4.2, UNI); punho(S, 18 + x, -112 + y, KP); corrente(S, 18 + x, -108 + y, 26, -46, 0); bolaPedra(S, 26, -40); }
  else if (gr) {
    S.cap(12 + x, -91 + y, 24 + x, -80 + y, 6, 4.8, UNI); S.cap(24 + x, -80 + y, 20 + x, -68 + y, 4.8, 4, UNI); punho(S, 20 + x, -66 + y, KP); corrente(S, 20 + x, -63 + y, 28, -44, 0); bolaPedra(S, 28, -38);
    S.cap(-8 + x, -76 + y, -4 + x, -64 + y, 4.8, 4, UNI, -0.2); punho(S, -3 + x, -62 + y, KP, -0.2);
  } else if (cr) {
    S.cap(12 + x, -91 + y, 20 + x, -94 + y, 6, 4.8, UNI); S.cap(20 + x, -94 + y, hx + 7, hy + 2, 4.8, 4, UNI); punho(S, hx + 8, hy + 1, KP); bolaPedra(S, 24, -5);
    S.cap(-8 + x, -76 + y, hx + 2, hy + 6, 4.8, 4, UNI, -0.2); punho(S, hx + 3, hy + 5, KP, -0.2);
  } else {
    var fx = lerp(27, 56, Math.max(k, la)) + x, fy = lerp(-103, -95, Math.max(k, la)) + y, ex = lerp(26, 36, Math.max(k, la)) + x, ey = lerp(-78, -91, Math.max(k, la)) + y;
    S.cap(12 + x, -91 + y, ex, ey, 6, 4.6, UNI); S.cap(ex, ey, fx, fy, 4.8, 3.8, UNI); punho(S, fx, fy, KP);
    if (!p.semBola) { var bx = la ? fx + 8 : 30 + Math.round(Math.sin(t * 3) * 1.5), by = la ? fy + 4 : -40; corrente(S, fx, fy + 3, bx, by - 5, la ? 1 : 2); bolaPedra(S, bx, by); }
  }
  if (!gr && !cr) bracoDir(S, x, y, [-10, -89], [-5, -73], [9, -91], UNI, 5.8, 4.6, KP, true);
}
// bola de pedra voando na ponta da corrente (desenho no canvas, para os golpes)
function bolaVoa(g, mx, my, bx, by) {
  g.strokeStyle = '#6a7280'; g.lineWidth = 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(bx, by); g.stroke();
  g.strokeStyle = '#d8dce2'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(mx, my - 1); g.lineTo(bx, by - 1); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#1a0f14'; g.beginPath(); g.arc(Math.round(bx), Math.round(by), 7, 0, 6.29); g.fill();
  g.fillStyle = '#7a7a84'; g.beginPath(); g.arc(Math.round(bx), Math.round(by), 6, 0, 6.29); g.fill();
  g.fillStyle = '#c4c4cc'; g.fillRect(Math.round(bx) - 3, Math.round(by) - 3, 3, 2); g.fillStyle = '#4a4a52'; g.fillRect(Math.round(bx), Math.round(by) + 2, 3, 2);
}

// --- Véio: barriguinha, cabelo branco, quadro numa mão e pincel na outra
function quadro(S, x, y, w, h) {
  S.caixa(x, y, w, h, MA); S.rect(x, y, w, 1, MA[5]); S.rect(x, y, 1, h, MA[4]); S.rect(x + 2, y + 2, w - 4, 1, OURO[3]); S.rect(x + 2, y + 2, 1, h - 4, OURO[3]);
  var iw = w - 6, ih = h - 6, X = x + 3, Y = y + 3, ceu = rampa(['#f3c98a', '#e8b17a', '#a9c7dc', '#7fb0d6']);
  for (var j = 0; j < ih; j++) for (var i = 0; i < iw; i++) {
    var colina = j > ih * 0.55 + Math.sin(i * 0.35) * 2, mar = j > ih * 0.72;
    S.set(X + i, Y + j, mar ? ((i + j) % 5 ? '#3d7bd8' : '#6ea0ec') : colina ? ((i * 3 + j) % 7 ? '#5d9a5a' : '#3f7a3f') : ceu[Math.min(3, Math.floor(j / ih * 6 + BAY[(j & 3) * 4 + (i & 3)] / 16))]);
  }
  S.ell(X + iw * 0.7, Y + ih * 0.28, 2.6, 2.6, rampa(['#e0a020', '#f2c230', '#ffe27a'])); S.rect(X + 3, Y + ih * 0.5, 3, 3, '#d6453a'); S.set(X + 4, Y + ih * 0.5 - 1, '#8a2a22');
}
function sapato(S, x, b, tras) { pe(S, x, SP, '#0a0605', b, tras, true); S.set(x + (tras ? 4 : 6), -4, SP[4]); S.set(x + (tras ? 5 : 7), -4, SP[3]); S.line(x - 3, -5, x + 1, -5, SP[1]); }
function veio(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 3.2) * 0.7 + 0.2) : 0, k = p.pinta || 0, hit = p.hit || 0, mol = p.moldura, anda = p.anda;
  var x = -hit * 4, y = b, pa = anda ? Math.sin(t * 12) * 4 : 0;
  // pernas
  S.cap(-5, -42, -9 - pa * 0.5, -22, 6.6, 5.6, CP, -0.45); S.cap(-9 - pa * 0.5, -22, -11 - pa, -6, 5.3, 4.6, CP, -0.45); sapato(S, -11 - pa, -0.4, true);
  if (p.chute) chutePe(S, [5, -42], [10, -22], [12, -6], p.chute, CP, CP, 7.2, 6.1, 4.9, function (de) { if (de) peChute(S, SP, SOLA_PR); else sapato(S, 0, 0); }); else { S.cap(5, -42, 10 + pa * 0.5, -22, 7.2, 6.1, CP); S.cap(10 + pa * 0.5, -22, 12 + pa, -6, 5.7, 4.9, CP); sapato(S, 12 + pa, 0); }
  S.line(9, -34, 11, -10, CP[1]);
  // braço de trás com o quadro (ou erguido, desenhado depois)
  if (!mol) {
    S.cap(-9 + x, -70 + y, -14 + x, -56 + y, 5, 4.4, CA, -0.4); S.cap(-14 + x, -56 + y, -17 + x, -45 + y, 4, 3.4, VP, -0.35);
    quadro(S, -42 + x, -74 + y, 26, 33); S.ell(-17 + x, -44 + y, 3, 2.6, VP, -0.3);
  }
  // corpo: barriga, avental manchado de tinta
  S.ell(x * 0.3, -41, 12.5, 5, CP);
  S.ell(x, -66 + y, 13, 11, CA); S.ell(5 + x, -49 + y, 16, 15, CA);
  for (var j = -78; j < -36; j += 5) for (var i = -12; i < 21; i++) if (S.c[(j + y + S.oy) * S.w + i + x + S.ox]) S.set(i + x, j + y, CA[1]);
  S.ell(9 + x, -48 + y, 12, 13.5, AV); S.cap(6 + x, -70 + y, 7 + x, -58 + y, 6, 7.5, AV, 0.1);
  S.line(1 + x, -70 + y, -3 + x, -77 + y, AV[1]); S.line(12 + x, -70 + y, 9 + x, -77 + y, AV[2]);
  S.caixa(6 + x, -48 + y, 10, 7, AV, -0.5); S.line(6 + x, -48 + y, 15 + x, -48 + y, AV[1]);
  S.line(8 + x, -49 + y, 7 + x, -56 + y, '#c84b3a'); S.line(11 + x, -49 + y, 12 + x, -55 + y, '#3d7bd8'); S.set(7 + x, -57 + y, '#3a2a20'); S.set(12 + x, -56 + y, '#3a2a20');
  [[3, -60, '#d6453a'], [14, -58, '#3d7bd8'], [17, -44, '#f2c230'], [5, -39, '#5d9a5a'], [11, -65, '#e0457b'], [16, -52, '#d6453a']].forEach(function (s) { S.rect(s[0] + x, s[1] + y, 2, 2, s[2]); S.set(s[0] + x + 2, s[1] + y + 1, s[2]); });
  // cabeça
  var hx = 3 + x - hit * 3, hy = -91 + y;
  S.cap(1 + x, -76 + y, 2 + x, -82 + y, 4.3, 4, VP, -0.2);
  S.ell(hx, hy, 7.6, 8.6, VP); S.ell(hx + 1.5, hy + 4.5, 6.6, 5, VP); S.ell(hx - 4, hy + 0.5, 2.4, 3.4, VP, -0.3); S.set(hx - 4, hy + 1, VP[1]);
  S.ell(hx - 6, hy - 0.5, 3.6, 6.2, VH); S.ell(hx - 7, hy + 4, 2.6, 3, VH, -0.2); S.ell(hx - 3, hy - 6.5, 5, 2.6, VH, 0.1); S.set(hx + 1, hy - 9, VH[3]); S.set(hx + 3, hy - 9, VH[2]);
  // boina de pintor
  var BO = rampa(['#3a0a14', '#5a1220', '#7a1c2c', '#9a2a3a', '#b84050']);
  S.ell(hx - 2, hy - 7.5, 9, 3.6, BO, 0.1); S.ell(hx + 1, hy - 8.5, 6, 2.6, BO, 0.35); S.rect(hx - 1, hy - 12, 2, 2, BO[1]); S.line(hx - 10, hy - 5, hx + 6, hy - 5, BO[0]);
  S.line(hx + 1, hy - 4, hx + 5, hy - 4, VP[2]); S.line(hx + 2, hy - 3, hx + 5, hy - 3, VP[2]);
  S.rect(hx + 2, hy - 2, 6, 2, VH[3]); S.set(hx + 7, hy - 3, VH[4]);
  S.ell(hx + 5, hy + 0.5, 3, 2.6, rampa(['#1c1620', '#2b2230'])); S.ell(hx + 5, hy + 0.5, 2, 1.6, rampa(['#6f9fb4', '#9fd0e0', '#d4eef5'])); S.set(hx + 6, hy - 0.5, '#ffffff'); S.line(hx + 2, hy, hx - 3, hy - 1, '#2b2230');
  S.cap(hx + 7, hy - 1, hx + 9.6, hy + 3, 1.6, 2.2, VP, 0.25); S.set(hx + 9, hy + 3, '#d98a7a'); S.set(hx + 3, hy + 3, '#e39a88'); S.set(hx + 2, hy + 4, '#e39a88');
  S.ell(hx + 6, hy + 5, 4.2, 1.8, VH); S.set(hx + 2, hy + 6, VH[1]); S.set(hx + 10, hy + 6, VH[1]);
  if (hit) S.rect(hx + 5, hy + 7, 3, 2, '#3a1414'); else S.rect(hx + 5, hy + 7, 3, 1, '#8a4a3a');
  // quadro erguido acima da cabeça
  if (mol) { S.cap(-9 + x, -70 + y, -8 + x, -86 + y, 5, 4.4, CA, -0.3); S.cap(-8 + x, -86 + y, -2 + x, -100 + y, 4, 3.4, VP, -0.2); quadro(S, -16 + x, -134 + y, 32, 34); S.ell(-2 + x, -101 + y, 3, 2.6, VP); }
  // braço da frente e o pincel
  var bo = p.borrao || 0, ex = lerp(16, 24, k) + x + bo * 6, ey = lerp(-57, -68, k) + y + bo * 4, hx2 = lerp(22, 36, k) + x + bo * 8, hy2 = lerp(-63, -72, k) + y + bo * 22, a = lerp(-1.2, -0.1, k) + bo * 2.3;
  // defesa: antebraço em pé na frente do peito, pincel apontado para a frente, longe do rosto
  if (p.defesa) { ex = 24 + x; ey = -64 + y; hx2 = 24 + x; hy2 = -84 + y; a = -0.45; }
  S.cap(10 + x, -70 + y, ex, ey, 5.4, 4.6, CA); S.cap(ex, ey, ex, ey, 5, 5, CA, 0.3); S.cap(ex, ey, hx2, hy2, 4, 3.4, VP);
  var cs = Math.cos(a), sn = Math.sin(a);
  for (var s = -3; s < 15; s++) S.set(hx2 + cs * s, hy2 + sn * s, s < 12 ? (s % 4 ? '#c84b3a' : '#e06a58') : '#c9ccd1');
  for (var s2 = 15; s2 < 19; s2++) { S.set(hx2 + cs * s2, hy2 + sn * s2, s2 > 16 ? '#3d7bd8' : '#3a2a20'); S.set(hx2 + cs * s2 + 1, hy2 + sn * s2, s2 > 16 ? '#6ea0ec' : '#3a2a20'); }
  S.ell(hx2, hy2, 3.2, 2.8, VP); S.set(hx2 + 1, hy2 - 2, VP[1]);
}

// --- ateliê do Véio: 384x216, chão a partir de 160
function H2(x, y) { var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function palco() {
  var S = new Spr(W, H, 0, 0), x, y;
  var PAREDE = rampa(['#160d10', '#211416', '#2f1c1c', '#412720', '#573427', '#704530', '#8b5a3c']);
  for (y = 0; y < 122; y++) for (x = 0; x < W; x++) {
    var l = 1.6 - Math.hypot((x - 196) * 0.75, (y - 6) * 1.15) / 95 + (H2(x >> 1, y >> 1) - 0.5) * 0.18;
    S.pinta(x, y, PAREDE, l);
  }
  // tijolo aparente onde o reboco caiu
  for (y = 92; y < 120; y += 5) for (x = 296 + ((y / 5 | 0) % 2) * 6; x < 340; x += 12) { if (Math.hypot(x - 318, y - 106) > 22) continue; S.caixa(x, y, 11, 4, rampa(['#3a1a14', '#5a2a1e', '#7a3b28', '#93503a']), -0.2); }
  // lambri de madeira
  var LB = rampa(['#1f120c', '#2e1b12', '#40271a', '#553524', '#6b452f']);
  for (y = 122; y < 160; y++) for (x = 0; x < W; x++) S.pinta(x, y, LB, (x % 24 === 0 ? -1.2 : x % 24 === 1 ? 0.6 : 0) + (1 - (y - 122) / 38) * 0.3 + (H2(x, y >> 2) - 0.5) * 0.2 - Math.abs(x - 196) / 300);
  S.caixa(0, 118, W, 5, MA, 0.2); S.rect(0, 118, W, 1, MA[5]); S.rect(0, 158, W, 2, '#120a07');
  // janela à noite com cortinas
  S.caixa(24, 18, 104, 92, rampa(['#120b0c', '#1d1213', '#2a1a1a']), 0);
  var CEU = rampa(['#0b1328', '#111d3a', '#18284d', '#213462', '#2c4277']);
  for (y = 24; y < 102; y++) for (x = 30; x < 122; x++) S.pinta(x, y, CEU, -0.9 + (y - 24) / 78 * 1.7);
  for (var e = 0; e < 18; e++) S.set(32 + H2(e, 1) * 88, 26 + H2(e, 2) * 40, e % 3 ? '#8fa6d8' : '#f3ead0');
  S.ell(104, 38, 7, 7, rampa(['#c9c0a6', '#e6dcc0', '#f7f0da', '#fffbea'])); S.ell(107, 36, 5.6, 5.6, CEU, -0.6);
  [[30, 78, 16, 24], [46, 68, 12, 34], [58, 84, 18, 18], [76, 62, 14, 40], [90, 76, 12, 26], [102, 70, 20, 32]].forEach(function (r, i) {
    S.rect(r[0], r[1], r[2], r[3], '#070b18'); S.rect(r[0], r[1], r[2], 1, '#161f3a');
    for (var k = 0; k < 12; k++) if (H2(i, k) > 0.62) S.rect(r[0] + 2 + (k % 4) * 4, r[1] + 3 + (k / 4 | 0) * 7, 2, 3, H2(k, i) > 0.5 ? '#f6c25a' : '#e09a3a');
  });
  S.rect(74, 24, 4, 78, '#1d1213'); S.rect(30, 61, 92, 3, '#1d1213'); S.caixa(18, 106, 116, 6, MA, 0.3); S.rect(18, 106, 116, 1, MA[5]);
  var CO = rampa(['#2a080c', '#430f14', '#5e171c', '#7a2226', '#963233']);
  for (y = 10; y < 118; y++) { var onda = Math.sin(y * 0.15) * 1.5; for (x = 0; x < 30; x++) { S.pinta(10 + x + onda * (1 - x / 30), y, CO, Math.sin(x * 0.55) * 0.8 - 0.1); S.pinta(124 + x - onda * (x / 30), y, CO, Math.sin(x * 0.55 + 1) * 0.8 - 0.2); } }
  S.caixa(4, 8, 156, 4, rampa(['#2a1a10', '#3e2a1a', '#5a3d26']), 0.3);
  // quadro grande e dois pequenos
  S.caixa(160, 22, 80, 58, OURO, 0.2); S.caixa(164, 26, 72, 50, MA, -0.6);
  for (y = 29; y < 73; y++) for (x = 167; x < 233; x++) {
    var u = (x - 167) / 66, v = (y - 29) / 44, c = v < 0.5 ? (v < 0.25 ? '#2a2240' : '#43305a') : '#1f3d4f';
    if (Math.hypot(u - 0.3, v - 0.35) < 0.16) c = H2(x, y) > 0.5 ? '#d6453a' : '#e8634f';
    if (Math.hypot(u - 0.62, v - 0.3) < 0.2) c = H2(x, y) > 0.4 ? '#f2c230' : '#ffd860';
    if (Math.hypot(u - 0.8, v - 0.62) < 0.15) c = H2(x, y) > 0.5 ? '#3d7bd8' : '#6ea0ec';
    if (v > 0.6 + Math.sin(u * 9) * 0.06 && u < 0.6) c = H2(x, y) > 0.5 ? '#5d9a5a' : '#4b8a4c';
    S.set(x, y, c);
  }
  S.ell(214, 85, 6, 1.6, rampa(['#2a1a14', '#3a2418']));
  [[250, 30, 24, 30], [250, 66, 24, 22]].forEach(function (q, i) { S.caixa(q[0], q[1], q[2], q[3], MA, 0); S.rect(q[0] + 3, q[1] + 3, q[2] - 6, q[3] - 6, i ? '#e8dcc0' : '#9ecbe0'); S.ell(q[0] + q[2] / 2, q[1] + q[3] / 2 + 1, 5, 5, i ? rampa(['#a02a50', '#e0457b']) : rampa(['#3f7a3f', '#5d9a5a'])); });
  // prateleiras com latas, potes e livros
  S.caixa(284, 58, 96, 5, MA, 0.3); S.caixa(284, 92, 96, 5, MA, 0.3);
  [292, 360].forEach(function (q) { S.caixa(q, 63, 3, 8, MA, -0.6); S.caixa(q, 97, 3, 8, MA, -0.6); });
  var LT = rampa(['#4a4e56', '#6e737c', '#9a9fa8', '#c6cad1', '#e6e9ee']);
  [['#d6453a', 288], ['#3d7bd8', 302], ['#f2c230', 316], ['#5d9a5a', 344], ['#e0457b', 358]].forEach(function (q, i) {
    var h = i % 2 ? 12 : 14; for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < 12; xx++) S.pinta(q[1] + xx, 58 - h + yy, LT, Math.cos(xx / 11 * 3.1 - 0.6) * 0.9 - 0.2);
    S.rect(q[1], 58 - h + 4, 12, 5, q[0]); S.rect(q[1], 58 - h + 4, 12, 1, '#ffffff'); S.rect(q[1], 58 - h, 12, 1, LT[4]); S.set(q[1] + 3, 58 - h + 6, '#fff4dc');
    S.line(q[1] + 2, 58 - h + 9, q[1] + 2, 58 - h + 12, q[0]);
  });
  S.caixa(330, 40, 10, 18, rampa(['#2a4a55', '#3d6b7a', '#5a8e9e']), 0); for (var k2 = 0; k2 < 5; k2++) { S.line(331 + k2 * 2, 40, 329 + k2 * 3, 26 + k2 * 2, k2 % 2 ? '#c84b3a' : '#d9b27a'); S.set(329 + k2 * 3, 25 + k2 * 2, ['#3d7bd8', '#f2c230', '#d6453a', '#5d9a5a', '#e0457b'][k2]); }
  [['#7a2226', 8], ['#2c4a7a', 6], ['#5a6a2a', 7], ['#7a5a1c', 9], ['#3a2a4a', 6]].forEach(function (q, i, a) { var x0 = 296 + a.slice(0, i).reduce(function (s, r) { return s + r[1] + 1; }, 0); S.caixa(x0, 92 - 20 + (i % 2) * 2, q[1], 20 - (i % 2) * 2, rampa([q[0], q[0], '#c9a94a']), 0); S.rect(x0, 78, q[1], 1, '#c9a94a'); });
  S.ell(354, 84, 8, 7, rampa(['#3a5a3a', '#4f7a4a', '#6a9a5e'])); S.caixa(348, 84, 12, 8, rampa(['#7a3a20', '#a5552d', '#c46d3c']), 0);
  // chão de tábuas
  var TB = rampa(['#24150c', '#331f13', '#45291a', '#583522', '#6d432b', '#84543a']);
  for (y = 160; y < H; y++) {
    var fila = (y - 160) / 9 | 0, desl = (fila * 37) % 61;
    for (x = 0; x < W; x++) {
      var tab = ((x + desl) / 61 | 0), junta = (x + desl) % 61 === 0 || (y - 160) % 9 === 0;
      var l2 = (H2(tab, fila) - 0.5) * 0.7 + Math.sin(x * 0.4 + tab * 3 + Math.sin(y * 0.8) * 2) * 0.12 + 0.3 - Math.abs(x - 196) / 260 - (y - 160) / 140;
      S.pinta(x, y, TB, junta ? -1.6 : l2);
    }
  }
  // lona de pintor sob a luta
  var LO = rampa(['#5e5444', '#7d725e', '#9c907a', '#b7ab92', '#cdc2a8']);
  S.poly([[86, 174], [310, 170], [330, 212], [70, 214]], LO, -0.2);
  for (var d = 0; d < 7; d++) S.line(100 + d * 32, 172, 92 + d * 34, 213, LO[1]);
  [[120, 190, '#3d7bd8', 6], [250, 182, '#d6453a', 5], [190, 205, '#f2c230', 7], [290, 200, '#5d9a5a', 4], [150, 178, '#e0457b', 3], [220, 196, '#3d7bd8', 3]].forEach(function (s) { S.ell(s[0], s[1], s[3], s[3] * 0.45, rampa([s[2], s[2]])); for (var g = 0; g < 4; g++) S.set(s[0] + (H2(s[0], g) - 0.5) * s[3] * 4, s[1] + (H2(g, s[1]) - 0.5) * 4, s[2]); });
  // cavalete com tela à esquerda
  S.cap(12, 214, 26, 116, 1.6, 1.4, MA, 0); S.cap(46, 214, 32, 116, 1.6, 1.4, MA, -0.2); S.cap(29, 120, 30, 214, 1.4, 1.4, MA, -0.5); S.caixa(10, 168, 40, 3, MA, 0);
  S.caixa(8, 118, 44, 50, rampa(['#b5aa92', '#d6ccb4', '#ece4cf', '#f7f1e2']), 0.2);
  S.ell(22, 136, 8, 9, rampa(['#8a1f4a', '#c0306a', '#e0457b'])); S.ell(36, 146, 7, 6, rampa(['#1d3e7a', '#2b5bb0', '#3d7bd8'])); S.cap(14, 158, 44, 156, 1.5, 1.5, rampa(['#3f7a3f', '#5d9a5a']));
  // telas encostadas, balde e banquinho à direita
  S.poly([[338, 206], [344, 120], [384, 120], [384, 206]], rampa(['#8a7f68', '#b5aa92', '#d6ccb4']), 0); S.rect(344, 124, 40, 2, MA[3]); S.rect(362, 120, 2, 86, MA[2]);
  S.poly([[350, 210], [356, 136], [384, 136], [384, 210]], rampa(['#1c1630', '#2a2240', '#3a3058']), 0); S.ell(370, 160, 7, 7, rampa(['#e0a020', '#f2c230']));
  for (y = 0; y < 24; y++) for (x = 0; x < 20; x++) S.pinta(308 + x, 182 + y, LT, Math.cos(x / 19 * 3.1 - 0.6) * 0.9 - y / 40);
  S.rect(308, 190, 20, 7, '#d6453a'); S.rect(308, 190, 20, 1, '#ffffff'); S.ell(318, 182, 10, 2, LT, 0.4); S.cap(316, 172, 324, 182, 0.6, 0.6, LT, 0.5); S.rect(314, 197, 3, 9, '#d6453a');
  // luminária
  S.rect(196, 0, 1, 14, '#0d0709'); S.poly([[186, 20], [207, 20], [203, 13], [190, 13]], rampa(['#1c1c22', '#2b2b33', '#3d3d48']), 0); S.ell(196, 20, 4, 2, rampa(['#ffe9b0', '#fff6d8']));
  return fim(S);
}
/** luz quente da luminária, luar na lona, cantos escuros */
function luz(g) {
  var r = g.createRadialGradient(196, 30, 10, 196, 90, 260); r.addColorStop(0, 'rgba(255,214,150,0.20)'); r.addColorStop(0.45, 'rgba(255,170,100,0.05)'); r.addColorStop(1, 'rgba(8,3,6,0.6)');
  g.fillStyle = r; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(120,150,230,0.07)'; g.beginPath(); g.moveTo(30, 102); g.lineTo(122, 102); g.lineTo(190, 214); g.lineTo(60, 214); g.fill();
}
function sombra(g, x, y, w) { g.fillStyle = 'rgba(8,3,6,0.5)'; g.beginPath(); g.ellipse(x, y, w, 4, 0, 0, 6.29); g.fill(); }
function faisca(g, x, y, k) {
  var r = 4 + k * 14; g.fillStyle = '#fff4dc';
  for (var i = 0; i < 10; i++) { var a = i * 0.628 + 0.3; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); g.fillRect(Math.round(x + Math.cos(a) * r * 0.6), Math.round(y + Math.sin(a) * r * 0.6), 1, 1); }
  g.fillStyle = '#ffd23f'; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 3, 3);
}
function respingo(g, x, y, t) {
  var cs = ['#3d7bd8', '#6ea0ec', '#e0457b', '#3d7bd8'];
  g.fillStyle = '#2b5bb0'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 9, 7);
  for (var i = 0; i < 9; i++) { g.fillStyle = cs[i % 4]; g.fillRect(Math.round(x + i * 3 + 4), Math.round(y + Math.sin(t * 30 + i) * 2.5 + (i % 2) * 2 - 1), 4 - (i > 5 ? 2 : 0), 3); }
  g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) + 1, Math.round(y) - 2, 2, 1);
}
function moldura(g, x, y, k) {
  var w = 58, h = 132, X = Math.round(x - w / 2), Y = Math.round(y - h), a = Math.min(1, k * 4);
  g.globalAlpha = a; g.fillStyle = '#1a0f14'; g.fillRect(X - 1, Y - 1, w + 2, 7); g.fillRect(X - 1, Y + h - 6, w + 2, 7); g.fillRect(X - 1, Y - 1, 7, h + 2); g.fillRect(X + w - 6, Y - 1, 7, h + 2);
  g.fillStyle = '#a06a35'; g.fillRect(X, Y, w, 5); g.fillRect(X, Y + h - 5, w, 5); g.fillRect(X, Y, 5, h); g.fillRect(X + w - 5, Y, 5, h);
  g.fillStyle = '#efd27a'; g.fillRect(X + 4, Y + 4, w - 8, 1); g.fillRect(X + 4, Y + 4, 1, h - 8); g.fillStyle = '#e2b16c'; g.fillRect(X, Y, w, 1); g.fillRect(X, Y, 1, h);
  g.fillStyle = 'rgba(243,234,214,0.16)'; g.fillRect(X + 5, Y + 5, w - 10, h - 10); g.globalAlpha = 1;
}

// --- a luta demonstrativa: 7 s que se repetem
var sm = function (a, b, t) { var k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
var pulso = function (t, a, d) { return t > a && t < a + d ? Math.sin((t - a) / d * Math.PI) : 0; };
var GOLPES = [1.15, 1.45, 1.75];
function momento(t) {
  var kx = 124 + 76 * sm(0.6, 1.1, t) + 28 * sm(4.0, 4.25, t) - 16 * sm(4.3, 4.6, t) - 88 * sm(6.2, 6.95, t);
  var vx = 272 + 34 * sm(4.25, 4.6, t) - 34 * sm(6.2, 6.95, t);
  var soco = 0; GOLPES.forEach(function (a) { soco = Math.max(soco, pulso(t, a - 0.1, 0.24)); });
  var vhit = 0; GOLPES.forEach(function (a) { if (t > a && t < a + 0.15) vhit = 1; }); if (t > 4.22 && t < 4.6) vhit = 1;
  var khit = (t > 2.75 && t < 2.95) || (t > 5.55 && t < 5.75) ? 1 : 0;
  return {
    kx: kx, vx: vx, soco: soco, vhit: vhit, khit: khit, gole: t > 3.35 && t < 3.95, dash: t > 3.95 && t < 4.35, tinta: t > 2.75 && t < 6.6,
    kanda: (t > 0.6 && t < 1.1) || t > 6.2, vanda: t > 6.2, pinta: Math.min(1, pulso(t, 2.05, 0.4) + (t > 2.25 && t < 2.45 ? 0.6 : 0)), moldura: t > 4.95 && t < 6.0,
    tiro: t > 2.3 && t < 2.75 ? (t - 2.3) / 0.45 : -1, preso: t > 5.15 && t < 6.0 ? (t - 5.15) : -1,
  };
}
var SK = new Spr(170, 160, 70, 152), SV = new Spr(170, 160, 70, 152), SY = new Spr(170, 160, 70, 152), SS2 = new Spr(170, 160, 70, 152), SM = new Spr(170, 160, 70, 152), SR = new Spr(170, 160, 70, 152), SF = new Spr(170, 160, 70, 152), SE = new Spr(170, 160, 70, 152), SO = new Spr(170, 160, 70, 152), SI = new Spr(170, 160, 70, 152), SCo = new Spr(170, 160, 70, 152), SCa = new Spr(170, 160, 70, 152), SB = new Spr(170, 160, 70, 152);
function lutador(g, quem, X, Y, flip, p, flash) { var S = { kaue: SK, veio: SV, yuri: SY, sirlei: SS2, mona: SM, ricari: SR, fran: SF, enf: SE, ota: SO, isa: SI, conceicao: SCo, camila: SCa, bebe: SB }[quem]; S.limpa(); ({ kaue: kaue, veio: veio, yuri: yuri, sirlei: sirlei, mona: mona, ricari: ricari, fran: fran, enf: enf, ota: ota, isa: isa, conceicao: conceicao, camila: camila, bebe: bebe })[quem](S, p); S.poe(g, X, Y, flip, flash || 0); }
function SPRV() { var q = VIT || 'kaue'; return { s: { kaue: SK, veio: SV, yuri: SY, sirlei: SS2, mona: SM, ricari: SR, fran: SF, enf: SE, ota: SO }[q], f: { kaue: kaue, veio: veio, yuri: yuri, sirlei: sirlei, mona: mona, ricari: ricari, fran: fran, enf: enf, ota: ota }[q] }; }
function cena(g, fundo, t) {
  var m = momento(t);
  g.drawImage(fundo, 0, 0);
  sombra(g, m.kx, CHAO + 1, 20); sombra(g, m.vx, CHAO + 1, 19);
  var tremeK = m.khit ? Math.round(Math.sin(t * 90)) : 0, tremeV = m.vhit ? Math.round(Math.sin(t * 90)) : 0;
  if (m.preso >= 0) tremeK += Math.round(Math.sin(t * 60) * 0.7);
  lutador(g, 'veio', Math.round(m.vx) + tremeV, CHAO, true, { t: t, parado: !m.vanda && !m.vhit, pinta: m.pinta, hit: m.vhit, moldura: m.moldura, anda: m.vanda }, m.vhit && (t * 20 | 0) % 2 ? 0.45 : 0);
  lutador(g, 'kaue', Math.round(m.kx) + tremeK, CHAO, false, { t: t, parado: !m.kanda && !m.gole && !m.dash, soco: m.soco, hit: m.khit, gole: m.gole, dash: m.dash, anda: m.kanda, tinta: m.tinta }, m.khit && (t * 20 | 0) % 2 ? 0.45 : 0);
  if (m.tiro >= 0) respingo(g, lerp(m.vx - 40, m.kx + 12, m.tiro), CHAO - 72 + Math.sin(m.tiro * 3.14) * -8, t);
  if (m.preso >= 0) moldura(g, m.kx + 2, CHAO + 5, m.preso);
  GOLPES.forEach(function (a) { if (t > a && t < a + 0.12) faisca(g, m.kx + 56, CHAO - 96, (t - a) / 0.12); });
  if (t > 4.22 && t < 4.36) faisca(g, m.kx + 24, CHAO - 80, (t - 4.22) / 0.14);
  if (t > 2.75 && t < 2.87) faisca(g, m.kx + 12, CHAO - 76, (t - 2.75) / 0.12);
  luz(g);
}
/** O que o painel mostra em cada instante da luta demonstrativa. */
function painel(t) {
  var depois = function (lista, a) { var v = lista[0][1]; lista.forEach(function (q) { if (a >= q[0]) v = q[1]; }); return v; };
  var v2 = [[0, 100], [1.15, 94], [1.45, 88], [1.75, 82], [4.22, 64]], v1 = [[0, 100], [2.75, 88], [5.55, 76]];
  var hits = t > 1.15 && t < 2.6 ? (t > 1.75 ? 3 : t > 1.45 ? 2 : 1) : 0;
  return {
    vida1: depois(v1, t), vida2: depois(v2, t), rastro1: depois(v1, t - 0.6), rastro2: depois(v2, t - 0.6), hits: hits,
    esp1: depois([[0, 1.5], [1.75, 2.4], [3.35, 1.4], [5.55, 2.0]], t), esp2: depois([[0, 2.2], [2.05, 1.2], [4.22, 2.1], [4.95, 1.1]], t),
    faixa: t < 0.55 ? 'ROUND 2' : t < 1.05 ? 'LUTE!' : '', relogio: Math.max(0, 62 - Math.floor(t)),
  };
}
// --- Yuri: programador; moletom, óculos, fone no pescoço; luta com código binário e joga monitor
var YP = rampa(['#583523', '#815032', '#a8714b', '#c28f66', '#d9ad86', '#e9c5a1']);
var HO = rampa(['#121519', '#1c2128', '#28303a', '#38424f', '#4d5a6a', '#687788']);
var JD = rampa(['#0f1522', '#182134', '#23304b', '#314264', '#455a84']);
var TP = rampa(['#0b0b0d', '#18181d', '#26262e', '#383844', '#52525f']);
function monitorP(S, x, y) {
  S.caixa(x, y, 30, 21, rampa(['#101216', '#1b1e24', '#2a2e36', '#3a3f4a']), 0.3); S.rect(x + 2, y + 2, 26, 15, '#0d2a1f');
  for (var j = 0; j < 5; j++) for (var i = 0; i < 6; i++) if ((i * 7 + j * 3) % 5) S.set(x + 4 + i * 4, y + 4 + j * 3, (i + j) % 3 ? '#3ddc84' : '#a8f5c8');
  S.rect(x + 13, y + 21, 4, 4, '#2a2e36'); S.rect(x + 9, y + 25, 12, 2, '#3a3f4a'); S.set(x + 27, y + 18, '#3ddc84');
}
function yuri(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 4.2) * 0.7 + 0.2) : 0, k = p.soco || 0, hit = p.hit || 0, dg = p.digita, mo = p.monitor, anda = p.anda;
  var x = -hit * 4, y = b, pa = anda ? Math.sin(t * 13) * 4 : 0;
  // pernas
  S.cap(-5, -50, -10 - pa * 0.5, -27, 6.4, 5.4, JD, -0.45); S.cap(-10 - pa * 0.5, -27, -13 - pa, -7, 5, 4.2, JD, -0.45);
  pe(S, -13 - pa, TP, '#d8d4cc', -0.4, true);
  if (p.chute) chutePe(S, [5, -50], [12, -27], [16, -7], p.chute, JD, JD, 6.8, 5.8, 4.3, function (de) { if (de) { peChute(S, TP, SOLA_BR); S.line(-3, 1, 1, -9, '#4fd1e8'); } else { pe(S, 0, TP, '#e8e4dc', 0); S.line(-2, -4, 5, -4, '#4fd1e8'); } }); else { S.cap(5, -50, 12 + pa * 0.5, -27, 6.8, 5.8, JD); S.cap(12 + pa * 0.5, -27, 16 + pa, -7, 5.2, 4.3, JD); S.line(10, -45, 13, -31, JD[1]);
  pe(S, 16 + pa, TP, '#e8e4dc', 0); S.line(14 + pa, -4, 21 + pa, -4, '#4fd1e8'); }
  // braço de trás (manga), parte de cima
  if (dg || mo !== undefined) S.cap(-11 + x, -84 + y, -7 + x, -71 + y, 5.4, 4.8, HO, -0.45);
  // tronco: moletom com capuz
  S.ell(-4 + x, -88 + y, 9, 4.5, HO, -0.5);
  S.cap(x, -72 + y, x, -55 + y, 11.6, 12, HO); S.cap(-1 + x, -83 + y, 1 + x, -72 + y, 11, 12, HO); S.ell(9 + x, -84 + y, 5, 4, HO, 0.15); S.caixa(-11 + x, -54 + y, 24, 4, HO, -0.6);
  S.caixa(-3 + x, -66 + y, 14, 8, HO, -0.4); S.line(-3 + x, -66 + y, 10 + x, -66 + y, HO[1]);
  S.line(2 + x, -86 + y, 1 + x, -74 + y, '#c9ccd1'); S.line(6 + x, -86 + y, 7 + x, -75 + y, '#c9ccd1');
  [[0, 0], [-1, 1], [0, 2], [3, -1], [3, 0], [2, 1], [2, 2], [5, 0], [6, 1], [5, 2]].forEach(function (q) { S.set(2 + q[0] + x, -80 + q[1] + y, '#3ddc84'); });
  // pescoço, fone e cabeça
  S.cap(1 + x, -88 + y, 2 + x, -95 + y, 4.2, 4, YP, -0.2);
  S.cap(-5 + x, -90 + y, 9 + x, -90 + y, 1.6, 1.6, rampa(['#0b0b0d', '#2a2a31', '#3e3e48'])); S.ell(-5 + x, -90 + y, 3, 3, rampa(['#7a1a16', '#b42a22', '#d23b2f']), 0.1); S.ell(9 + x, -90 + y, 3, 3, rampa(['#7a1a16', '#b42a22', '#d23b2f']), 0.2);
  var hx = 3 + x - hit * 3, hy = -104 + y;
  S.ell(hx, hy, 7.2, 8.4, YP); S.ell(hx + 1.3, hy + 4.6, 6.2, 4.4, YP); S.ell(hx - 4, hy + 0.5, 2.2, 3.1, YP, -0.3); S.set(hx - 4, hy + 1, YP[1]);
  S.ell(hx - 0.5, hy - 5.2, 7.8, 4.6, KH); S.cap(hx - 7, hy - 4, hx - 6, hy + 1, 2.2, 1.8, KH, -0.2);
  [[-5, -10], [-2, -11], [1, -11], [4, -10], [6, -8]].forEach(function (q) { S.set(hx + q[0], hy + q[1], KH[2]); S.set(hx + q[0] + 1, hy + q[1] - 1, KH[1]); });
  S.rect(hx + 1, hy - 2, 7, 4, '#16161a'); S.rect(hx + 2, hy - 1, 5, 2, dg ? '#3ddc84' : '#9fd0e0'); S.set(hx + 6, hy - 1, '#ffffff'); S.line(hx + 1, hy - 1, hx - 3, hy - 1, '#16161a');
  S.rect(hx + 2, hy - 4, 5, 1, KH[0]); S.cap(hx + 7, hy, hx + 8.4, hy + 3, 1.2, 1.5, YP, 0.25);
  if (hit) S.rect(hx + 4, hy + 5, 3, 2, '#3a1414'); else S.rect(hx + 4, hy + 5, 3, 1, '#8a4a3a');
  // braços da frente
  if (p.defesa) {  S.cap(13 + x, -84 + y, 22 + x, -90 + y, 5.4, 4.6, HO); S.cap(22 + x, -90 + y, 17 + x, -106 + y, 4.6, 4.1, HO); S.ell(16 + x, -108 + y, 3.2, 2.8, YP); }
  else if (mo !== undefined && mo < 0.5) {
    S.cap(13 + x, -84 + y, 14 + x, -112 + y, 5.2, 4.4, HO); S.cap(-9 + x, -70 + y, -4 + x, -112 + y, 4.8, 4.2, HO, -0.2);
    monitorP(S, -11 + x, -140 + y); S.ell(-4 + x, -114 + y, 3, 2.6, YP); S.ell(14 + x, -114 + y, 3, 2.6, YP);
  } else if (mo !== undefined || dg) {
    var w = dg ? Math.round(Math.sin(t * 40)) : 0;
    // braço esquerdo (ombro da frente) primeiro; o direito fica por cima, como na guarda
    S.cap(13 + x, -84 + y, 26 + x, -76 + y, 5.4, 4.6, HO); S.cap(26 + x, -76 + y, 34 + x, -82 + y - w, 4.6, 4.2, HO); S.ell(37 + x, -82 + y - w, 3, 2.6, YP);
    if (dg) for (var i = 0; i < 4; i++) S.set(39 + x + i, -84 + y + ((i + Math.round(t * 30)) % 3), '#3ddc84');
    S.cap(-9 + x, -70 + y, 22 + x, -78 + y + w, 4.8, 4.2, HO, -0.15); S.ell(25 + x, -78 + y + w, 3, 2.6, YP, -0.1);
  } else {
    
    var fx = lerp(23, 50, k) + x, fy = lerp(-92, -88, k) + y, ex = lerp(22, 32, k) + x, ey = lerp(-71, -86, k) + y;
    S.cap(13 + x, -84 + y, ex, ey, 5, 4.2, HO); S.cap(ex, ey, fx, fy, 4.2, 3.8, HO); punho(S, fx + 2, fy, YP);
  }
  // braço direito por último: manga do moletom e a mão no queixo
  if (!dg && mo === undefined) bracoDir(S, x, y, [-11, -85], [-5, -70], [8, -86], HO, 5.2, 4.4, YP, true);
}
var DIG = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'] };
function digito(g, x, y, d) { var m = DIG[d]; for (var j = 0; j < 5; j++) for (var i = 0; i < 3; i++) if (m[j][i] === '1') { g.fillStyle = '#0a2a18'; g.fillRect(Math.round(x) + i + 1, Math.round(y) + j + 1, 1, 1); g.fillStyle = j === 0 ? '#a8f5c8' : '#3ddc84'; g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } }
function binario(g, x, y, q, semente) { for (var i = 0; i < 10; i++) { var dx = q * 160 - i * 6, a = (i * 7 + semente) % 2; if (dx < 0) continue; digito(g, x + dx, y + Math.sin(dx * 0.12 + i) * 5 + (i % 3) * 3 - 4, a); } }
function monitorVoa(g, x, y, a) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  g.fillStyle = '#1a0f14'; g.fillRect(-16, -12, 32, 23); g.fillStyle = '#2a2e36'; g.fillRect(-15, -11, 30, 21); g.fillStyle = '#0d2a1f'; g.fillRect(-13, -9, 26, 15);
  g.fillStyle = '#3ddc84'; for (var j = 0; j < 4; j++) g.fillRect(-11, -7 + j * 3, 6 + (j * 5) % 14, 1); g.fillStyle = '#3a3f4a'; g.fillRect(-3, 10, 6, 5); g.fillRect(-7, 14, 14, 2);
  g.restore();
}

// --- Sirlei: baixa, gordinha, cabelo cacheado curto, vestido; luta mandando três cachorros
var SP2 = rampa(['#5e3324', '#86503a', '#ab6f52', '#c88d6c', '#e0ab8a', '#f0c8aa']);
var CC = rampa(['#120a08', '#21140e', '#331f16', '#4a2e20', '#63402c']);
var VE = rampa(['#2e0c1e', '#4f1634', '#72224c', '#943264', '#b5487e', '#d46a9a']);
var SA = rampa(['#4a0f0c', '#7a1a16', '#b42a22', '#d6453a', '#ee7a68']);
function sirlei(S, p) {
  var VX = p.vest || VE;
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 3.6) * 0.7 + 0.2) : 0, k = p.manda || 0, hit = p.hit || 0, anda = p.anda;
  var x = -hit * 4, y = b, pa = anda ? Math.sin(t * 13) * 3 : 0;
  // pernas e sapatilhas
  S.cap(-5, -26, -7 - pa, -6, 4.6, 3.8, SP2, -0.4); pe(S, -7 - pa, SA, '#3a0a08', -0.4, true, true); S.line(-10 - pa, -5, -5 - pa, -5, SP2[3]);
  if (p.chute) chutePe(S, [5, -30], [8, -18], [8, -6], p.chute, SP2, SP2, 4.8, 4.4, 4, function (de) { if (de) { peChute(S, SA, rampa(['#2a0806', '#4a1410', '#6a221a', '#8a3424'])); S.set(-1, -3, '#fff4dc'); S.set(0, -5, '#fff4dc'); S.set(-1, -7, '#fff4dc'); } else pe(S, 0, SA, '#3a0a08', 0, false, true); }); else { S.cap(5, -26, 8 + pa, -6, 4.8, 4, SP2); pe(S, 8 + pa, SA, '#3a0a08', 0, false, true); } if (!p.chute) S.line(5 + pa, -5, 11 + pa, -5, SP2[3]); if (!p.chute) { S.set(14 + pa, -5, '#fff4dc'); S.set(15 + pa, -6, '#fff4dc'); S.set(13 + pa, -6, '#fff4dc'); }
  // braço de trás: mão na cintura
  S.cap(-12 + x, -64 + y, -19 + x, -52 + y, 5, 4.4, SP2, -0.45); S.cap(-19 + x, -52 + y, -11 + x, -44 + y, 4.2, 3.8, SP2, -0.45);
  // vestido rodado, corpo cheinho
  S.poly([[-12 + x, -46 + y], [14 + x, -46 + y], [21 + x, -22 + y], [-19 + x, -22 + y]], VX, 0);
  S.ell(1 + x, -42 + y, 15, 9, VX); S.ell(1 + x, -58 + y, 14, 14, VX); S.ell(6 + x, -60 + y, 7, 6, VX, 0.2);
  S.rect(-18 + x, -24 + y, 39, 2, VX[1]); for (var i = 0; i < 6; i++) S.line(-14 + i * 6 + x, -40 + y, -16 + i * 7 + x, -23 + y, VX[2]);
  [[-8, -36], [6, -32], [14, -28], [-2, -27], [-12, -29], [10, -52], [-4, -60], [4, -44]].forEach(function (q) { S.set(q[0] + x, q[1] + y, '#f2c230'); S.set(q[0] + x + 1, q[1] + y, '#ffe9a0'); S.set(q[0] + x, q[1] + y + 1, '#ee7a68'); });
  S.rect(-11 + x, -48 + y, 25, 2, VX[1]);
  S.poly([[-5 + x, -73 + y], [8 + x, -73 + y], [2 + x, -65 + y]], SP2, 0.1);
  for (var pr = 0; pr < 7; pr++) { var pxx = -4 + pr * 2 + x, pyy = -72 + Math.round(Math.sin(pr / 6 * Math.PI) * 4) + y; S.set(pxx, pyy, '#fbf6ec'); S.set(pxx, pyy + 1, '#b8b0a4'); }
  // cabeça e cachos
  var hx = 2 + x - hit * 3, hy = -82 + y;
  S.cap(1 + x, -70 + y, 2 + x, -75 + y, 4.2, 4, SP2, -0.2);
  S.ell(hx, hy, 7.2, 8, SP2); S.ell(hx + 1.4, hy + 4, 6.6, 4.8, SP2);
  if (p.liso) { S.ell(hx - 0.5, hy - 4.6, 8, 4.8, LS); S.cap(hx - 5, hy - 4, hx - 7, hy + 12, 4, 3, LS, -0.2); S.poly([[hx - 4, hy - 8], [hx + 7, hy - 6], [hx + 7, hy - 3], [hx + 2, hy - 4]], LS, 0.2); S.line(hx - 6, hy, hx - 7, hy + 10, LS[3]); S.set(hx - 2, hy - 8, LS[4]); }
  else [[-6, -6, 3.4], [-2, -9, 3.6], [3, -9, 3.4], [7, -6, 2.8], [-8, -1, 3.2], [-7, 4, 2.8], [-3, -4, 2.6], [8, -2, 2]].forEach(function (c) { S.ell(hx + c[0], hy + c[1], c[2], c[2], CC, 0.1); S.set(hx + c[0] - 1, hy + c[1] - 1, CC[4]); });
  S.set(hx - 4, hy + 6, '#f2c230'); S.set(hx - 4, hy + 7, '#f2c230');
  S.rect(hx + 3, hy - 1, 3, 2, '#f4efe6'); S.set(hx + 5, hy - 1, '#2a1a12'); S.set(hx + 5, hy, '#2a1a12'); S.rect(hx + 2, hy - 3, 5, 1, CC[0]); S.set(hx + 6, hy - 1, CC[0]);
  S.cap(hx + 7, hy, hx + 8.2, hy + 3, 1.2, 1.5, SP2, 0.25); S.set(hx + 3, hy + 3, '#d98a7a');
  if (hit) S.rect(hx + 4, hy + 5, 3, 2, '#3a1414'); else if (k > 0.2) S.ell(hx + 6, hy + 5.5, 1.5, 1.5, rampa(['#5a1418', '#8a2a2e'])); else S.rect(hx + 4, hy + 5, 4, 1, '#a8323a');
  // braço da frente: manda os cachorros
  var ex = lerp(19, 24, k) + x, ey = lerp(-52, -66, k) + y, hx2 = lerp(14, 40, k) + x, hy2 = lerp(-46, -72, k) + y;
  if (p.defesa) { ex = 22 + x; ey = -58 + y; hx2 = 15 + x; hy2 = -78 + y; }
  S.ell(13 + x, -64 + y, 5.6, 5, VX, 0.1); S.cap(13 + x, -62 + y, ex, ey, 4.8, 4.2, SP2); S.cap(ex, ey, hx2, hy2, 4.2, 3.6, SP2); S.ell(hx2, hy2, 3.2, 2.8, SP2);
  if (k > 0.5) S.line(hx2 + 2, hy2 - 2, hx2 + 5, hy2 - 4, SP2[3]);
}
// cachorros pequenos: pinscher amarelo, buldogue gordinho, pitbull baixinha e forte
var PI = rampa(['#6a3d08', '#9a5e12', '#c98a2a', '#e6ad48', '#f7cf78']);
var BU = rampa(['#0b0a0d', '#16151a', '#222128', '#323139', '#46454f']);
var PB = rampa(['#09090c', '#141419', '#211f27', '#33313b', '#4e4c58', '#6a6875']);
var BR = rampa(['#121116', '#1e1d24', '#2c2b33', '#3e3d47']);
function cao(S, tipo, t, corre, pula) {
  var pa = corre ? Math.sin(t * 30) * 3 : 0, up = pula ? -6 : 0;
  if (tipo === 'pinscher') {
    S.line(-5 + pa, -9 + up, -6 - pa, 0, PI[1]); S.line(5 - pa, -9 + up, 6 + pa, 0, PI[1]);
    S.ell(0, -11 + up, 7, 3.6, PI); S.line(-6, -12 + up, -9, -17 + up, PI[2]);
    S.line(-4 - pa, -9 + up, -3 + pa, 0, PI[2]); S.line(4 + pa, -9 + up, 5 - pa, 0, PI[2]);
    S.ell(8, -16 + up, 3.4, 3, PI); S.cap(10, -15 + up, 13, -14 + up, 1.5, 1.2, PI, 0.1); S.set(13, -15 + up, '#1a0f14');
    S.poly([[6, -18 + up], [7, -24 + up], [9, -18 + up]], PI, 0.2); S.set(9, -17 + up, '#1a0f14'); S.rect(5, -13 + up, 4, 1, '#d23b2f');
  } else if (tipo === 'buldogue') {
    S.cap(-6, -6 + up, -6 - pa * 0.5, 0, 2.4, 2.2, BU, -0.3); S.cap(5, -6 + up, 6 + pa * 0.5, 0, 2.4, 2.2, BU, -0.3);
    S.ell(0, -8 + up, 9, 6, BU); S.ell(3, -7 + up, 5, 4.5, BR, 0.1); S.ell(-9, -11 + up, 1.6, 1.6, BU);
    S.cap(-3, -6 + up, -3 + pa * 0.5, 0, 2.6, 2.4, BU); S.cap(7, -6 + up, 8 - pa * 0.5, 0, 2.6, 2.4, BU);
    S.ell(10, -11 + up, 5.8, 5.2, BU); S.ell(12, -9 + up, 3.8, 2.8, BR); S.rect(10, -6 + up, 6, 1, '#1a0f14'); S.set(11, -7 + up, '#fbf9f4'); S.set(14, -7 + up, '#fbf9f4');
    S.set(15, -11 + up, '#05050a'); S.set(16, -11 + up, '#05050a'); S.set(12, -14 + up, '#d9b35a'); S.set(11, -14 + up, '#fbf9f4'); S.line(9, -14 + up, 11, -13 + up, BU[1]); S.ell(7, -15 + up, 1.8, 1.4, BU, -0.2);
  } else {
    S.cap(-6, -8 + up, -7 - pa, 0, 2.6, 2.2, PB, -0.35); S.cap(5, -8 + up, 6 + pa, 0, 2.6, 2.2, PB, -0.35);
    S.ell(0, -10 + up, 9, 5.6, PB); S.ell(6, -10 + up, 6, 6.4, PB, 0.15); S.ell(-5, -10 + up, 4.6, 5, PB, -0.2); S.line(4, -14 + up, 9, -12 + up, PB[4]); S.line(-7, -13 + up, -3, -14 + up, PB[4]); S.line(-8, -12 + up, -11, -14 + up, PB[2]);
    S.cap(-3, -8 + up, -4 + pa, 0, 3.2, 2.6, PB); S.cap(8, -8 + up, 9 - pa, 0, 3.4, 2.6, PB);
    S.ell(11, -16 + up, 5.6, 4.8, PB); S.ell(14, -13 + up, 3.6, 2.8, PB, 0.2); S.set(17, -14 + up, '#05050a'); S.set(12, -18 + up, '#e8b25a'); S.set(11, -18 + up, '#fbf9f4');
    S.ell(8, -20 + up, 1.8, 1.4, PB, -0.2); S.rect(7, -12 + up, 6, 2, '#e0457b'); S.set(10, -10 + up, '#f2c230');
    if (pula) { S.rect(14, -11 + up, 3, 1, '#fbf9f4'); S.set(15, -10 + up, '#5a1418'); }
  }
}
var SC = new Spr(44, 36, 20, 32);
function cachorro(g, tipo, X, Y, flip, t, corre, pula) { SC.limpa(); cao(SC, tipo, t, corre, pula); SC.poe(g, Math.round(X), Math.round(Y), flip); }

// --- Mona: um pouco menor que o Kaue, mais quadril; camiseta marrom escura e bermuda bege
var CL = rampa(['#1a100b', '#2a1a12', '#3d271b', '#523526', '#6a4532', '#835842']);
var BG = rampa(['#4a3a24', '#6e5838', '#94794f', '#b59a6c', '#d2bb8e']);
var MP = rampa(['#7a4c36', '#a6714e', '#cc966d', '#e4b68b', '#f4d2ad', '#fbe6cc']);
function mona(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 4.6) * 0.7 + 0.2) : 0, k = p.soco || 0, hit = p.hit || 0, le = p.le, po = p.pose || 0, anda = p.anda;
  var x = -hit * 4 - Math.round(po * 3), y = b, pa = anda ? Math.sin(t * 14) * 4 : 0;
  // pernas
  S.cap(-6, -48, -11 - pa * 0.5, -27, 8, 6.4, BG, -0.45); S.cap(-11 - pa * 0.5, -27, -14 - pa, -7, 5, 4, MP, -0.4); tenis(S, -14 - pa, -0.4, true, '#8c4ead');
  if (po) {
    var jx = lerp(13, 20, po), jy = lerp(-27, -80, po), px = lerp(17, 26, po), py = lerp(-7, -124, po);
    S.cap(6, -48, jx, jy, 8.4, 6.8, BG); S.cap(jx, jy, px, py, 5.4, 4.2, MP); S.cap(px - 3, py - 1, px + 7, py + 2, 3.6, 3.2, TE); S.line(px - 1, py, px + 5, py + 2, '#8c4ead');
  } else if (p.chute) { chutePe(S, [6, -48], [13, -27], [17, -7], p.chute, BG, MP, 8.4, 6.8, 4.2, function (de) { if (de) { peChute(S, TE, SOLA_BR); S.line(-2, 0, 2, -8, '#8c4ead'); S.line(0, 1, 4, -7, '#8c4ead'); } else tenis(S, 0, 0, false, '#8c4ead'); }); } else { S.cap(6, -48, 13 + pa * 0.5, -27, 8.4, 6.8, BG); S.cap(13 + pa * 0.5, -27, 17 + pa, -7, 5.4, 4.2, MP); tenis(S, 17 + pa, 0, false, '#8c4ead'); }
  // quadril largo
  S.ell(-9, -50, 9, 9, BG, -0.25); S.ell(-1, -51, 13.5, 8.5, BG); S.rect(-12, -58, 24, 2, '#3a2a18');
  // braço de trás, parte de cima
  if (le || po) S.cap(-10 + x, -79 + y, -6 + x, -67 + y, 5, 4, MP, -0.4);
  // tronco: camiseta
  S.cap(x, -71 + y, x, -55 + y, 12, 12.5, CL); S.caixa(-12 + x, -55 + y, 26, 5, CL, -0.6); S.line(-12 + x, -51 + y, 13 + x, -51 + y, CL[0]); S.ell(1 + x, -77 + y, 13.5, 8.5, CL);
  if (le || po) S.cap(-7 + x, -81 + y, -8 + x, -76 + y, 4.4, 4, CL, -0.3); S.ell(11 + x, -82 + y, 5.6, 5, CL);
  var CZ = rampa(['#a02458', '#d23b70', '#f07aa4']); S.ell(1.5 + x, -74 + y, 2.2, 2, CZ, 0.2); S.ell(5.5 + x, -74 + y, 2.2, 2, CZ, 0.2); S.poly([[-0.5 + x, -73 + y], [7.5 + x, -73 + y], [3.5 + x, -68 + y]], CZ, 0.1); S.set(1 + x, -75 + y, '#ffd0e0');
  S.poly([[-4 + x, -86 + y], [7 + x, -86 + y], [2 + x, -81 + y]], MP, 0.1);
  // cabeça
  var hx = 3 + x - hit * 3, hy = -97 + y;
  S.cap(1 + x, -86 + y, 2 + x, -91 + y, 4.8, 4.5, MP, -0.15);
  S.ell(hx, hy, 7.8, 8.6, MP); S.ell(hx + 1.4, hy + 4.4, 7, 5, MP); S.ell(hx - 4, hy, 2.3, 3.1, MP, -0.3); S.set(hx - 4, hy, MP[1]);
  S.ell(hx - 0.5, hy - 5.4, 8.2, 4.6, KH); S.ell(hx + 4.5, hy - 6, 4, 2.4, KH, 0.25); S.cap(hx - 7, hy - 3, hx - 6.5, hy + 1, 2.2, 1.8, KH, -0.2);
  for (var j = 0; j < 4; j++) S.set(hx - 4 + j * 3, hy - 10, KH[3]);
  // máscara de dormir empurrada para a testa: maratona de dorama até de madrugada
  var MS = rampa(['#8a1a4a', '#c0306a', '#e0457b', '#ff8fb8']);
  S.ell(hx + 2.5, hy - 6, 6, 2.4, MS, 0.2); S.line(hx - 4, hy - 6, hx - 7, hy - 4, MS[1]);
  S.set(hx + 1, hy - 6, '#1a0a14'); S.set(hx + 2, hy - 5, '#1a0a14'); S.set(hx + 4, hy - 6, '#1a0a14'); S.set(hx + 5, hy - 5, '#1a0a14'); S.set(hx + 7, hy - 7, '#ffd0e0');
  S.rect(hx + 3, hy - 1, 3, 2, '#f4efe6'); S.set(hx + 5, hy - 1, '#2a1a12'); S.set(hx + 5, hy, '#2a1a12'); S.rect(hx + 2, hy - 3, 5, 1, KH[0]);
  S.cap(hx + 7, hy, hx + 8.6, hy + 3, 1.3, 1.6, MP, 0.25); S.set(hx + 3, hy + 3, '#d98a7a');
  if (hit) S.rect(hx + 5, hy + 5, 3, 2, '#3a1414'); else if (le || po) { S.rect(hx + 4, hy + 5, 4, 1, '#7a3b2e'); S.set(hx + 3, hy + 4, '#7a3b2e'); S.set(hx + 8, hy + 4, '#7a3b2e'); } else S.rect(hx + 5, hy + 5, 3, 1, '#7a3b2e');
  // braços da frente
  if (p.defesa) {  S.cap(11 + x, -82 + y, 24 + x, -86 + y, 5.4, 4, MP); S.cap(24 + x, -86 + y, 18 + x, -102 + y, 4.2, 3.2, MP); punho(S, 17 + x, -104 + y, MP); }
  else if (le) {
    S.cap(-9 + x, -66 + y, 10 + x, -88 + y, 5, 4.2, MP, -0.15); S.cap(14 + x, -79 + y, 24 + x, -78 + y, 6, 5, MP); S.cap(24 + x, -78 + y, 22 + x, -90 + y, 5, 4.2, MP);
    S.caixa(9 + x, -104 + y, 8, 14, rampa(['#6a1430', '#a0204a', '#c0306a']), 0); S.caixa(17 + x, -104 + y, 8, 14, rampa(['#6a1430', '#a0204a', '#c0306a']), 0.2);
    S.rect(10 + x, -103 + y, 6, 12, '#f4ead6'); S.rect(18 + x, -103 + y, 6, 12, '#fbf3e4'); for (var l = 0; l < 4; l++) { S.line(11 + x, -101 + l * 3 + y, 15 + x, -101 + l * 3 + y, '#b8ab94'); S.line(19 + x, -101 + l * 3 + y, 23 + x, -101 + l * 3 + y, '#b8ab94'); }
    S.ell(10 + x, -90 + y, 3, 2.6, MP); S.ell(23 + x, -90 + y, 3, 2.6, MP);
  } else if (po) {
    S.cap(-12 + x, -80 + y, -6 + x, -102 + y, 5.2, 4.4, MP, -0.15); S.cap(-6 + x, -102 + y, 2 + x, -118 + y, 4.4, 3.8, MP, -0.15);
    S.cap(14 + x, -80 + y, 14 + x, -102 + y, 5.6, 4.6, MP); S.cap(14 + x, -102 + y, 6 + x, -118 + y, 4.6, 3.8, MP); S.ell(4 + x, -119 + y, 3.4, 2.8, MP);
  } else {
    
    var fx = lerp(24, 52, k) + x, fy = lerp(-92, -86, k) + y, ex = lerp(23, 33, k) + x, ey = lerp(-68, -82, k) + y;
    S.cap(11 + x, -82 + y, ex, ey, 5.4, 4, MP); S.cap(ex, ey, fx, fy, 4.2, 3.2, MP); punho(S, fx, fy, MP);
  }
  // braço direito por último, sem manga, igual ao esquerdo
  if (!le && !po) { bracoDir(S, x, y, [-10, -80], [-5, -65], [8, -80], MP, 5, 4, MP); }
}
// --- Mona de Plantão: o mesmo Mona como técnico de enfermagem; pijama cirúrgico verde-água, touca, estetoscópio, crachá e tamanco branco
var SCR = rampa(['#0c3634', '#14504c', '#1d6a64', '#28857c', '#38a197', '#58bdb2']);
var CLG = rampa(['#7d8e98', '#a9bac4', '#d2e0e6', '#f2f8fa']);
var TCA = rampa(['#14504c', '#28857c', '#38a197', '#7ad4c8']);
var PAPEL = rampa(['#c8c0b0', '#ece6da', '#fbf8f2']);
function tamanco(S, x, b, tras) { pe(S, x, CLG, '#5a6a74', b, tras); S.set(x - 1, -6, '#7d8e98'); S.set(x + 2, -5, '#7d8e98'); S.set(x + 4, -4, '#7d8e98'); S.rect(x - 5, -7, 3, 1, '#7d8e98'); }
// prancheta com folha e prendedor; (x, y) é onde a mão segura, a é o giro
function prancheta(S, x, y, a) {
  var c = Math.cos(a), s = Math.sin(a);
  function P(u, v) { return [x + u * c - v * s, y + u * s + v * c]; }
  S.poly([P(-2, -7), P(11, -7), P(11, 8), P(-2, 8)], MA, 0.1);
  S.poly([P(-1, -5), P(10, -5), P(10, 7), P(-1, 7)], PAPEL, 0.3);
  for (var l = 0; l < 4; l++) { var a0 = P(1, -3 + l * 2.6), a1 = P(8 - (l % 2) * 2, -3 + l * 2.6); S.line(a0[0], a0[1], a1[0], a1[1], '#6a7ab0'); }
  var g0 = P(2, -8), g1 = P(7, -8); S.line(g0[0], g0[1], g1[0], g1[1], '#c9ccd1'); S.line(g0[0], g0[1] + 1, g1[0], g1[1] + 1, '#8a8e96');
}
// seringa gigante apontada para a frente; (x, y) é a mão que segura o corpo
function seringa(S, x, y) {
  S.rect(x - 10, y - 1, 10, 2, '#c9ccd1'); S.rect(x - 12, y - 4, 2, 8, '#a9b0ba');
  S.caixa(x, y - 4, 22, 8, rampa(['#8ab0c4', '#c4e0ec', '#eef8fc']), 0.3);
  S.rect(x + 2, y - 2, 15, 4, '#5ccf8a'); S.rect(x + 2, y - 2, 15, 1, '#b8f5cc');
  for (var i = 0; i < 5; i++) S.set(x + 3 + i * 4, y - 4, '#4a6a7a');
  S.rect(x - 1, y - 6, 2, 12, '#c9ccd1');
  S.rect(x + 22, y - 2, 3, 4, '#a9b0ba'); S.line(x + 25, y, x + 37, y, '#e8ecf0'); S.set(x + 37, y, '#ffffff');
}
function enf(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 4.6) * 0.7 + 0.2) : 0, k = p.soco || 0, hit = p.hit || 0, anda = p.anda;
  var es = p.escreve, inj = p.injecao, pr = p.pressao, pc = p.prancheta || 0;
  var x = -hit * 4 + (inj ? 3 : 0), y = b, pa = anda ? Math.sin(t * 14) * 4 : 0;
  // pernas: calça do pijama até o tornozelo e tamanco branco
  S.cap(-6, -48, -11 - pa * 0.5, -27, 8, 6.6, SCR, -0.45); S.cap(-11 - pa * 0.5, -27, -14 - pa, -8, 5.8, 4.8, SCR, -0.4); tamanco(S, -14 - pa, -0.4, true);
  if (p.chute) chutePe(S, [6, -48], [13, -27], [17, -7], p.chute, SCR, SCR, 8.4, 6.8, 5, function (de) { if (de) peChute(S, CLG, SOLA_BR); else tamanco(S, 0, 0, false); });
  else { S.cap(6, -48, 13 + pa * 0.5, -27, 8.4, 6.8, SCR); S.cap(13 + pa * 0.5, -27, 17 + pa, -8, 6, 5, SCR); tamanco(S, 17 + pa, 0, false); }
  // quadril, com o cordão da calça
  S.ell(-9, -50, 9, 9, SCR, -0.25); S.ell(-1, -51, 13.5, 8.5, SCR); S.rect(-12, -58, 24, 2, SCR[1]); S.line(2, -57, 1, -52, '#e8f4f2'); S.line(4, -57, 5, -53, '#e8f4f2');
  var tras = es || inj || pr;
  if (tras) S.cap(-10 + x, -79 + y, -6 + x, -67 + y, 5, 4, MP, -0.4);
  // tronco: blusa do pijama com decote em V, bolso com caneta e crachá
  S.cap(x, -71 + y, x, -55 + y, 12, 12.5, SCR); S.caixa(-12 + x, -55 + y, 26, 6, SCR, -0.6); S.line(-12 + x, -50 + y, 13 + x, -50 + y, SCR[0]); S.ell(1 + x, -77 + y, 13.5, 8.5, SCR);
  if (tras) S.cap(-7 + x, -81 + y, -8 + x, -76 + y, 4.4, 4, SCR, -0.3); S.ell(11 + x, -82 + y, 5.6, 5, SCR);
  S.poly([[-4 + x, -86 + y], [7 + x, -86 + y], [2 + x, -77 + y]], MP, 0.1); S.line(-4 + x, -86 + y, 2 + x, -77 + y, SCR[1]); S.line(7 + x, -86 + y, 2 + x, -77 + y, SCR[1]);
  S.rect(6 + x, -72 + y, 6, 5, SCR[2]); S.line(6 + x, -72 + y, 11 + x, -72 + y, SCR[1]); S.line(8 + x, -75 + y, 8 + x, -72 + y, '#3d7bd8'); S.set(8 + x, -76 + y, '#1a2a5a'); S.line(10 + x, -74 + y, 10 + x, -72 + y, '#d23b2f');
  S.rect(-6 + x, -71 + y, 6, 8, '#f4f4f0'); S.rect(-5 + x, -70 + y, 2, 3, '#c28f66'); S.line(-2 + x, -70 + y, -1 + x, -70 + y, '#6a7ab0'); S.line(-2 + x, -68 + y, -1 + x, -68 + y, '#6a7ab0'); S.rect(-6 + x, -65 + y, 6, 2, '#38a197');
  // estetoscópio no pescoço
  S.line(-5 + x, -86 + y, -7 + x, -76 + y, '#1e2228'); S.line(-7 + x, -76 + y, -5 + x, -72 + y, '#1e2228'); S.line(8 + x, -86 + y, 9 + x, -80 + y, '#1e2228');
  S.ell(9 + x, -78 + y, 2.2, 2, rampa(['#6a7280', '#a2aab6', '#e8ecf0']), 0.3);
  // cabeça com touca
  var hx = 3 + x - hit * 3, hy = -97 + y;
  S.cap(1 + x, -86 + y, 2 + x, -91 + y, 4.8, 4.5, MP, -0.15);
  S.ell(hx, hy, 7.8, 8.6, MP); S.ell(hx + 1.4, hy + 4.4, 7, 5, MP); S.ell(hx - 4, hy, 2.3, 3.1, MP, -0.3); S.set(hx - 4, hy, MP[1]);
  S.ell(hx - 0.5, hy - 4.6, 8.2, 4.2, KH); S.cap(hx - 7, hy - 3, hx - 6.5, hy + 1, 2.2, 1.8, KH, -0.2);
  S.ell(hx - 0.5, hy - 7, 8.8, 4.6, TCA, 0.1); S.rect(hx - 8, hy - 5, 17, 2, TCA[1]); S.ell(hx - 9, hy - 6, 2, 2, TCA, 0);
  [[-5, -9], [-1, -10], [3, -9], [6, -7], [-3, -6], [1, -7], [5, -5]].forEach(function (q) { S.set(hx + q[0], hy + q[1], '#d8f4f0'); });
  S.rect(hx + 3, hy - 1, 3, 2, '#f4efe6'); S.set(hx + 5, hy - 1, '#2a1a12'); S.set(hx + 5, hy, '#2a1a12'); S.rect(hx + 2, hy - 3, 5, 1, KH[0]);
  S.line(hx + 3, hy + 1, hx + 5, hy + 1, '#c08070');
  S.cap(hx + 7, hy, hx + 8.6, hy + 3, 1.3, 1.6, MP, 0.25); S.set(hx + 3, hy + 3, '#d98a7a');
  if (hit) S.rect(hx + 5, hy + 5, 3, 2, '#3a1414'); else if (es && es < 0.55) S.rect(hx + 4, hy + 5, 4, 1, '#7a3b2e'); else S.rect(hx + 5, hy + 5, 3, 1, '#7a3b2e');
  // braços: mangas curtas do pijama nos ombros
  if (p.defesa) { S.cap(11 + x, -82 + y, 24 + x, -86 + y, 5.4, 4, MP); S.cap(24 + x, -86 + y, 18 + x, -102 + y, 4.2, 3.2, MP); punho(S, 17 + x, -104 + y, MP); S.ell(12 + x, -82 + y, 5, 4.4, SCR, 0.1); }
  else if (es) {
    if (es < 0.55) {
      // escrevendo: a mão esquerda segura o papel, a direita rabisca por cima
      S.cap(11 + x, -82 + y, 20 + x, -72 + y, 5.4, 4, MP); S.cap(20 + x, -72 + y, 22 + x, -84 + y, 4.2, 3.4, MP); S.ell(12 + x, -82 + y, 5, 4.4, SCR, 0.1);
      S.caixa(18 + x, -96 + y, 10, 12, PAPEL, 0.3); for (var l = 0; l < 3; l++) S.line(19 + x, -93 + l * 3 + y, 19 + x + ((t * 30 + l * 3) % 7), -92 + l * 3 + y, '#3d4a8a');
      var w = Math.round(Math.sin(t * 40) * 2);
      S.cap(-9 + x, -66 + y, 22 + x + w, -88 + y, 5, 4, MP, -0.15); S.ell(24 + x + w, -89 + y, 3, 2.6, MP); S.line(25 + x + w, -90 + y, 29 + x + w, -94 + y, '#3d7bd8');
    } else {
      // atira o papel
      S.cap(11 + x, -82 + y, 26 + x, -90 + y, 5.4, 4, MP); S.cap(26 + x, -90 + y, 40 + x, -94 + y, 4.2, 3.4, MP); S.ell(43 + x, -94 + y, 3, 2.6, MP); S.ell(12 + x, -82 + y, 5, 4.4, SCR, 0.1);
      bracoDir(S, x, y, [-10, -80], [-5, -65], [8, -80], MP, 5, 4, MP);
    }
  } else if (inj) {
    S.cap(11 + x, -82 + y, 20 + x, -72 + y, 5.4, 4, MP); S.cap(20 + x, -72 + y, 26 + x, -78 + y, 4.2, 3.4, MP); S.ell(12 + x, -82 + y, 5, 4.4, SCR, 0.1);
    seringa(S, 24 + x, -78 + y); S.ell(26 + x, -77 + y, 3, 2.6, MP);
    S.cap(-9 + x, -66 + y, 10 + x, -76 + y, 5, 4, MP, -0.15); S.ell(12 + x, -77 + y, 3, 2.6, MP);
  } else if (pr) {
    // braço esquerdo esticado segura a braçadeira; o direito aperta a pera
    var ax = lerp(20, 34, pr), bb = p.bomba || 0;
    S.cap(11 + x, -82 + y, ax + x, -82 + y, 5.4, 4, MP); S.ell(12 + x, -82 + y, 5, 4.4, SCR, 0.1); S.ell(ax + 3 + x, -82 + y, 3, 2.6, MP);
    S.line(14 + x, -76 + y, ax + x, -80 + y, '#1e2228');
    S.cap(-9 + x, -66 + y, 10 + x, -74 + y, 5, 4, MP, -0.15);
    S.ell(14 + x, -75 + y, 3.6 - bb * 1.2, 3.2 - bb * 0.8, rampa(['#101216', '#26282e', '#3e4048']), 0.2); S.ell(12 + x, -74 + y, 3, 2.6, MP);
  } else {
    var fx = lerp(24, 52, k) + x, fy = lerp(-92, -86, k) + y, ex = lerp(23, 33, k) + x, ey = lerp(-68, -82, k) + y;
    if (pc) { fx = lerp(22, 46, pc) + x; fy = lerp(-104, -84, pc) + y; ex = lerp(24, 30, pc) + x; ey = lerp(-84, -86, pc) + y; }
    S.cap(11 + x, -82 + y, ex, ey, 5.4, 4, MP); S.cap(ex, ey, fx, fy, 4.2, 3.2, MP); punho(S, fx, fy, MP); S.ell(12 + x, -82 + y, 5, 4.4, SCR, 0.1);
    if (pc) prancheta(S, fx + 2, fy - 2, lerp(-1.2, 0.5, pc));
  }
  if (!tras) { bracoDir(S, x, y, [-10, -80], [-5, -65], [8, -80], MP, 5, 4, MP); S.ell(-9 + x, -79 + y, 4.6, 4, SCR, -0.2); }
}
// papel do prontuário voando, com a letra que só ele entende
function papelVoa(g, x, y, a) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  g.fillStyle = '#1a0f14'; g.fillRect(-6, -8, 12, 15); g.fillStyle = '#fbf8f2'; g.fillRect(-5, -7, 10, 13); g.fillStyle = '#e6dfd0'; g.fillRect(-5, 4, 10, 2);
  g.strokeStyle = '#3d4a8a'; g.lineWidth = 1; g.beginPath();
  for (var l = 0; l < 4; l++) { g.moveTo(-4, -5 + l * 3); for (var i = 0; i < 4; i++) g.lineTo(-3 + i * 2, -5 + l * 3 + (i % 2 ? -1 : 1)); }
  g.stroke(); g.restore();
}
// braçadeira do aparelho de pressão no braço do adversário, mangueira e relógio
function pressaoFx(g, X, Y, A, k, bomba, t) {
  if (k <= 0) return; var cx = X + A - 4, cy = Y - 82, alt = 6 + bomba * 4;
  g.strokeStyle = '#1e2228'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + 36, Y - 82); g.quadraticCurveTo((X + 36 + cx) / 2, Y - 66, cx - 4, cy); g.stroke();
  g.fillStyle = '#1a0f14'; g.fillRect(Math.round(cx - 6), Math.round(cy - alt / 2 - 1), 13, Math.round(alt + 2));
  g.fillStyle = '#3d7bd8'; g.fillRect(Math.round(cx - 5), Math.round(cy - alt / 2), 11, Math.round(alt)); g.fillStyle = '#8ab8f0'; g.fillRect(Math.round(cx - 5), Math.round(cy - alt / 2), 11, 1); g.fillStyle = '#e8ecf0'; g.fillRect(Math.round(cx - 1), Math.round(cy - alt / 2), 2, Math.round(alt));
  var mx = Math.round((X + 36 + cx) / 2), my = Y - 108;
  g.fillStyle = '#1a0f14'; g.beginPath(); g.arc(mx, my, 8, 0, 6.29); g.fill(); g.fillStyle = '#f4f4f0'; g.beginPath(); g.arc(mx, my, 7, 0, 6.29); g.fill();
  g.strokeStyle = '#d23b2f'; g.lineWidth = 1; var an = -2.4 + Math.min(1, k) * 3.6 + Math.sin(t * 30) * 0.15 * bomba; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(an) * 6, my + Math.sin(an) * 6); g.stroke();
  g.fillStyle = '#1e2228'; g.fillRect(mx - 1, my + 8, 2, 4);
}
function coracao(g, x, y, c, s) { s = s || 1; var m = ['01010', '11111', '11111', '01110', '00100']; for (var j = 0; j < 5; j++) for (var i = 0; i < 5; i++) if (m[j][i] === '1') { g.fillStyle = c; g.fillRect(Math.round(x + i * s), Math.round(y + j * s), s, s); } }

// --- Ricari: baixa, magra, delicada; nail designer: luta com lixa, alicate e esmalte; especial critica sua unha
var RP = rampa(['#7e5442', '#a87760', '#cd9c82', '#e6bca2', '#f5d7c2', '#fcebdf']);
var RH = rampa(['#140c09', '#24150f', '#3a2318', '#563424', '#7a4c30', '#a06a40']);
var RB = rampa(['#7a3a56', '#a85a7a', '#cf7f9e', '#eaa6c0', '#f8c8d8', '#fde4ec']);
var CN = rampa(['#0d0c10', '#18171d', '#25232c', '#36343f', '#4a4854']);
var NU = rampa(['#7a5a48', '#a8826a', '#cfa88c', '#e6c6aa']);
var LX = rampa(['#7a5a68', '#b48a9c', '#dcb4c4', '#f4d8e2']);
var MET = rampa(['#3a3f48', '#6a7280', '#a2aab6', '#d8dde4']);
function unhas(S, x, y) { S.set(x + 2, y - 1, '#e0457b'); S.set(x + 2, y, '#e0457b'); S.set(x + 1, y + 1, '#ff8fb8'); }
function sandalia(S, x, b, tras) { pe(S, x, NU, '#2a1a14', b, tras, true); S.set(x - 5, 0, '#2a1a14'); S.set(x - 5, -1, '#2a1a14'); S.line(x - 1, -5, x + 3, -4, '#f2c230'); }
function ricari(S, p) {
  var BL = p.camila ? CMB : RB, CB = p.camila ? CMH : RH, PN = p.saia ? RP : CN;
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 4) * 0.7 + 0.2) : 0, hit = p.hit || 0, anda = p.anda;
  var li = p.lixa || 0, al = p.alicate || 0, es = p.esmalte, cr = p.critica;
  var x = -hit * 4 + Math.round(al * 5), y = b, pa = anda ? Math.sin(t * 14) * 3.5 : 0;
  // pernas finas, calça preta justa
  S.cap(-4, -46, -7 - pa * 0.5, -24, 5, 3.6, PN, -0.45); S.cap(-7 - pa * 0.5, -24, -8 - pa, -7, 3.6, 2.4, PN, -0.45); sandalia(S, -8 - pa, -0.4, true);
  if (p.chute) chutePe(S, [4, -46], [7, -24], [9, -7], p.chute, PN, PN, 5.2, 3.8, 2.5, function (de) { if (de) { peChute(S, NU, rampa(['#1a100c', '#2a1a14', '#3e2a20', '#56402e'])); S.ell(9, -13, 1.6, 1.4, NU); S.ell(7, -14, 1.4, 1.3, NU); S.ell(5, -13, 1.3, 1.2, NU); S.line(4, -6, 7, -9, '#f2c230'); S.line(3, -5, 2, -9, '#f2c230'); } else sandalia(S, 0, 0); }); else { S.cap(4, -46, 7 + pa * 0.5, -24, 5.2, 3.8, PN); S.cap(7 + pa * 0.5, -24, 9 + pa, -7, 3.8, 2.5, PN); sandalia(S, 9 + pa, 0); }
  S.ell(0, -47, 9.5, 6.2, PN); S.ell(-5, -46, 5, 5, PN, -0.3);
  if (p.saia) { S.poly([[-9, -54], [10, -54], [14, -34], [-13, -34]], CMS, 0); S.rect(-13, -35, 28, 1, CMS[1]); for (var sq = 0; sq < 5; sq++) S.line(-8 + sq * 5, -52, -10 + sq * 6, -35, CMS[1]); }
  // braço de trás: mão na cintura
  S.cap(-7 + x, -71 + y, -12 + x, -60 + y, 2.8, 2.4, RP, -0.4); S.cap(-12 + x, -60 + y, -6 + x, -53 + y, 2.4, 2.1, RP, -0.4);
  // tronco: blusa rosa de alça, cintura fina
  S.cap(x, -66 + y, x, -57 + y, 7.6, 7.8, BL); S.caixa(-7 + x, -57 + y, 16, 10, BL, -0.6); S.line(-8 + x, -48 + y, 9 + x, -48 + y, BL[0]); S.ell(1 + x, -67 + y, 8, 6, BL); S.ell(5 + x, -67 + y, 3.6, 3.2, BL, 0.25);
  S.ell(-6 + x, -72 + y, 3, 2.4, RP, -0.3); S.ell(8 + x, -72 + y, 3.2, 2.6, RP);
  S.poly([[-3 + x, -74 + y], [6 + x, -74 + y], [2 + x, -69 + y]], RP, 0.1);
  S.line(-5 + x, -74 + y, -4 + x, -69 + y, BL[4]); S.line(7 + x, -74 + y, 6 + x, -69 + y, BL[4]); S.set(2 + x, -71 + y, '#f2c230');
  // pescoço, cabelo comprido atrás, rosto
  var hx = 2 + x - hit * 3 - (cr ? 1 : 0), hy = -84 + y;
  S.cap(1 + x, -73 + y, 1 + x, -78 + y, 2.4, 2.2, RP, -0.15);
  S.cap(hx - 4, hy - 2, hx - 7, hy + 20, 6, 3.4, CB, -0.3); S.cap(hx - 1, hy + 1, hx - 3, hy + 15, 3.6, 2.2, CB, -0.2);
  S.ell(hx, hy, 5.8, 6.6, RP); S.ell(hx + 1.2, hy + 3.4, 5, 3.6, RP);
  S.ell(hx - 1, hy - 4, 6.6, 4.2, CB); S.poly([[hx - 3, hy - 7], [hx + 6, hy - 5], [hx + 5, hy - 2], [hx + 1, hy - 3]], CB, 0.2); S.cap(hx - 5.5, hy - 3, hx - 5.5, hy + 6, 2.2, 1.6, CB, -0.2);
  S.set(hx - 3, hy - 7, CB[5]); S.set(hx, hy - 8, CB[5]); S.set(hx + 3, hy - 6, CB[5]); S.line(hx - 7, hy + 4, hx - 8, hy + 14, CB[4]);
  if (!p.camila) { S.caixa(hx - 9, hy - 3, 4, 5, rampa(['#a02458', '#e0457b', '#ff8fb8']), 0.3); S.set(hx - 8, hy - 3, '#ffd0e0'); S.line(-7 + x, -49 + y, 8 + x, -49 + y, '#e0b23a'); S.set(1 + x, -49 + y, '#fff0a0'); }
  S.rect(hx + 3, hy - 1, 2, 2, '#f4efe6'); S.set(hx + 4, hy - 1, '#2a1a12'); S.set(hx + 4, hy, '#2a1a12');
  S.line(hx + 2, hy - 2, hx + 5, hy - 2, '#120a08'); S.set(hx + 6, hy - 3, '#120a08'); S.line(hx + 2, hy - 4, hx + 5, hy - 4 - (cr ? 1 : 0), CB[1]);
  S.set(hx + 6, hy + 1, RP[2]); S.set(hx + 3, hy + 2, '#f08aa0'); S.set(hx + 2, hy + 2, '#f08aa0'); S.set(hx - 3, hy + 2, '#f2c230');
  if (hit) S.rect(hx + 3, hy + 4, 3, 2, '#3a1414'); else if (cr) { S.line(hx + 3, hy + 5, hx + 5, hy + 4, '#c0306a'); } else S.rect(hx + 3, hy + 4, 3, 1, '#d24a74');
  if (p.camila) { S.rect(hx + 2, hy + 4, 4, 1, '#b0102a'); S.set(hx + 3, hy + 5, '#d8203a'); S.set(hx + 4, hy + 5, '#d8203a'); S.line(hx + 1, hy - 3, hx + 7, hy - 3, '#16161a'); S.line(hx + 1, hy + 2, hx + 7, hy + 2, '#16161a'); S.line(hx + 1, hy - 3, hx + 1, hy + 2, '#16161a'); S.line(hx + 7, hy - 3, hx + 7, hy + 2, '#16161a'); S.line(hx + 1, hy - 2, hx - 4, hy - 1, '#16161a'); S.set(hx + 6, hy - 2, '#d8eef8'); S.set(hx - 3, hy + 3, '#f2c230'); S.set(hx - 3, hy + 4, '#f2c230'); }
  // braço da frente
  var ex, ey, mx, my;
  if (p.defesa) { ex = 17; ey = -66; mx = 12; my = -84; }
  else if (cr) { ex = 15; ey = -66; mx = 24; my = -76; }
  else if (es !== undefined) { if (es < 0.45) { ex = 6; ey = -82; mx = -1; my = -92; } else { ex = 20; ey = -74; mx = 32; my = -78; } }
  else if (al) { ex = lerp(15, 22, al); ey = lerp(-62, -60, al); mx = lerp(16, 36, al); my = lerp(-68, -60, al); }
  else { ex = lerp(15, 24, li); ey = lerp(-62, -72, li); mx = lerp(16, 38, li); my = lerp(-68, -74, li); }
  ex += x; ey += y; mx += x; my += y;
  S.cap(8 + x, -71 + y, ex, ey, 2.9, 2.5, RP); S.cap(ex, ey, mx, my, 2.5, 2.1, RP); S.ell(mx, my, 2.2, 2, RP);
  if (cr) { S.line(mx + 1, my - 1, mx + 4, my - 4, RP[3]); S.set(mx + 5, my - 5, '#e0457b'); S.set(mx + 4, my - 5, '#ff8fb8'); }
  else if (es !== undefined && es < 0.45) { S.caixa(mx - 2, my - 9, 5, 6, rampa(['#7a1430', '#c0306a', '#ee6a96']), 0.2); S.rect(mx - 1, my - 12, 3, 3, '#1a1418'); }
  else if (al || p.ferr === 'alicate') { S.line(mx, my, mx + 8, my - 4, MET[2]); S.line(mx, my - 3, mx + 8, my + 1, MET[3]); S.set(mx + 8, my - 4, MET[3]); S.set(mx + 8, my + 1, MET[3]); S.line(mx - 3, my + 1, mx, my, '#e0457b'); S.line(mx - 3, my - 4, mx, my - 3, '#e0457b'); }
  else if (p.camila) { S.caixa(mx - 3, my - 12, 7, 12, rampa(['#121216', '#22222a', '#34343e']), 0.2); S.rect(mx - 2, my - 11, 5, 9, '#9fd0e0'); S.set(mx - 1, my - 10, '#ffffff'); S.set(mx + 2, my - 11, '#ff8fb8'); }
  else { S.cap(mx + 1, my - 1, mx + 11, my - 6, 1.3, 1.1, LX, 0.2); S.set(mx + 6, my - 4, LX[0]); }
  unhas(S, mx, my);
}
function esmalteVoa(g, x, y, a) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  g.fillStyle = '#1a0f14'; g.fillRect(-3, -6, 7, 10); g.fillStyle = '#c0306a'; g.fillRect(-2, -3, 5, 6); g.fillStyle = '#ee6a96'; g.fillRect(-2, -3, 2, 4); g.fillStyle = '#2a2026'; g.fillRect(-1, -6, 3, 3);
  g.restore();
}
function balao(g, x, y, txt) { if (ESP) { g.save(); g.translate(x * 2, 0); g.scale(-1, 1); ESP = false; balao0(g, x, y, txt); ESP = true; g.restore(); return; } balao0(g, x, y, txt); }
function balao0(g, x, y, txt) {
  g.font = 'bold 8px Barlow, sans-serif'; var w = Math.ceil(g.measureText(txt).width) + 8;
  g.fillStyle = '#1a0f14'; g.fillRect(x - 1, y - 1, w + 2, 14); g.fillStyle = '#fde4ec'; g.fillRect(x, y, w, 12);
  g.fillStyle = '#1a0f14'; g.fillRect(x + 4, y + 12, 4, 2); g.fillRect(x + 3, y + 14, 2, 2); g.fillStyle = '#fde4ec'; g.fillRect(x + 5, y + 11, 2, 2);
  g.fillStyle = '#7a1430'; g.textBaseline = 'top'; g.fillText(txt, x + 4, y + 2);
}
function nuvemTriste(g, x, y, t) {
  g.fillStyle = '#5a5866'; g.beginPath(); g.ellipse(x, y, 12, 5, 0, 0, 6.29); g.ellipse(x - 6, y - 3, 6, 4, 0, 0, 6.29); g.ellipse(x + 5, y - 4, 7, 5, 0, 0, 6.29); g.fill();
  g.fillStyle = '#8a8898'; g.fillRect(x - 8, y - 7, 6, 1);
  g.fillStyle = '#6fa8dc'; for (var i = 0; i < 6; i++) { var gy = (t * 60 + i * 7) % 22; g.fillRect(Math.round(x - 10 + i * 4), Math.round(y + 5 + gy), 1, 3); }
}
function unhaQuebrada(g, x, y) {
  g.fillStyle = '#1a0f14'; g.fillRect(x - 1, y - 1, 9, 12); g.fillStyle = '#e6bca2'; g.fillRect(x, y + 5, 7, 6); g.fillStyle = '#e0457b'; g.fillRect(x, y, 7, 6); g.fillStyle = '#ff8fb8'; g.fillRect(x + 1, y + 1, 2, 2);
  g.fillStyle = '#1a0f14'; g.fillRect(x + 3, y, 1, 2); g.fillRect(x + 4, y + 2, 1, 2); g.fillRect(x + 3, y + 4, 1, 2);
}

// --- Fran: um pouco maior e mais fortinha que a Ricari; tatuadora roqueira, cabelo curto, camiseta de rock, bermuda, tênis de lona cano alto; bate com violão
var FP = rampa(['#74503e', '#9f735c', '#c4977c', '#ddb698', '#efd0b6', '#f9e4d4']);
var FH = rampa(['#0e0a10', '#1a1420', '#2a2034', '#3e2f4e', '#5a4470']);
var CR = rampa(['#0c0b0e', '#16151a', '#211f27', '#2e2c36', '#403e4a']);
var BJ = rampa(['#141a26', '#1f2838', '#2c384e', '#3d4c66', '#536482']);
var LO = rampa(['#4a0c10', '#7a1418', '#a8222a', '#cc3a40', '#e8645e']);
var MD = rampa(['#4a2410', '#7a3e1c', '#a85e2c', '#cc8444', '#e8a868', '#f6c88e']);
function allstar(S, x, b, tras) { pe(S, x, LO, '#efe9dc', b, tras); S.cap(x - 4, -9, x + 1, -8, 2.6, 2.4, LO, b); S.ell(x + (tras ? 5 : 8), -3, 2.4, 1.8, rampa(['#c8c2b4', '#efe9dc', '#fbf8f0']), 0.2); S.line(x - 6, -2, x + (tras ? 7 : 10), -2, '#efe9dc'); S.set(x - 4, -7, '#efe9dc'); S.set(x - 1, -8, '#efe9dc'); S.set(x + 1, -6, '#efe9dc'); S.set(x + 3, -5, '#efe9dc'); }
function violaoS(S, hx, hy, a) {
  var dx = Math.cos(a), dy = Math.sin(a), P = function (d, o) { return [hx + dx * d - dy * (o || 0), hy + dy * d + dx * (o || 0)]; };
  var c1 = P(36), c2 = P(24), h = P(-3), n = P(20), bo = P(29);
  S.ell(c1[0], c1[1], 10, 10, MD, 0.1); S.ell(c2[0], c2[1], 7.6, 7.6, MD, 0.1);
  S.ell(bo[0], bo[1], 3, 3, rampa(['#120a06', '#1e120a'])); var p2 = P(39); S.cap(p2[0] - dy * 4, p2[1] + dx * 4, p2[0] + dy * 4, p2[1] - dx * 4, 1.1, 1.1, rampa(['#1e0e06', '#2a1408', '#4a2410']));
  S.cap(h[0], h[1], n[0], n[1], 1.8, 1.8, rampa(['#2a1408', '#4a2410', '#6a3a1c'])); for (var k = 2; k < 18; k += 4) { var fr = P(k); S.set(fr[0], fr[1], '#c9ccd1'); }
  var hd = P(-9); S.cap(h[0], h[1], hd[0], hd[1], 2.4, 2, rampa(['#120a06', '#2a1408', '#4a2410']));
}
function fran(S, p) {
  var t = p.t || 0, b = p.parado ? Math.round(Math.sin(t * 4.4) * 0.7 + 0.2) : 0, hit = p.hit || 0, anda = p.anda;
  var vi = p.violao || 0, sm2 = p.smash, ta = p.tatua;
  var x = -hit * 4 + Math.round(vi * 4), y = b, pa = anda ? Math.sin(t * 14) * 4 : 0;
  // pernas, bermuda jeans e tênis de lona
  S.cap(-5, -50, -8 - pa * 0.5, -28, 6.4, 5, BJ, -0.45); S.cap(-8 - pa * 0.5, -30, -10 - pa, -9, 4.2, 3.2, FP, -0.4); allstar(S, -10 - pa, -0.4, true);
  if (p.chute) chutePe(S, [5, -50], [8, -30], [11, -9], p.chute, BJ, FP, 6.6, 5.2, 3.3, function (de) { if (de) { peChute(S, LO, SOLA_BR, [LO, 3]); S.cap(-3, -2, 1, -4, 2.8, 2.6, LO); S.set(-1, -3, '#efe9dc'); S.set(1, -5, '#efe9dc'); S.cap(6, -9, 8, -11, 2.4, 2.2, rampa(['#c8c2b4', '#efe9dc', '#fbf8f0']), 0.2); } else allstar(S, 0, 0); }); else { S.cap(5, -50, 8 + pa * 0.5, -28, 6.6, 5.2, BJ); S.cap(8 + pa * 0.5, -30, 11 + pa, -9, 4.4, 3.3, FP); allstar(S, 11 + pa, 0); }
  S.ell(0, -51, 11, 6.6, BJ); S.line(-10, -30, -5, -30, BJ[0]); S.line(4, -29, 12, -29, BJ[0]); S.set(9, -34, BJ[4]); S.set(-7, -36, BJ[4]);
  // violão nas costas (guarda) ou braço de trás
  var vb = !vi && !sm2 && !ta;
  S.cap(-8 + x, -78 + y, -15 + x, -65 + y, 4, 3.4, FP, -0.4); S.cap(-15 + x, -65 + y, -11 + x, -56 + y, 3.4, 3, FP, -0.4); S.ell(-11 + x, -55 + y, 2.6, 2.2, FP, -0.3);
  S.set(-11 + x, -70 + y, '#1f6f78'); S.set(-12 + x, -68 + y, '#1f6f78'); S.set(-10 + x, -67 + y, '#d23b2f');
  S.cap(-15 + x, -61 + y, -12 + x, -58 + y, 2.6, 2.6, rampa(['#08070a', '#16141a', '#24212a']), 0); S.set(-14 + x, -61 + y, '#e6e6ee'); S.set(-12 + x, -59 + y, '#e6e6ee');
  // tronco: camiseta de rock, reta
  S.cap(x, -74 + y, x, -55 + y, 9.6, 10, CR); S.caixa(-10 + x, -56 + y, 21, 5, CR, -0.6); S.line(-10 + x, -52 + y, 10 + x, -52 + y, CR[0]);
  S.ell(1 + x, -73 + y, 10.4, 7.4, CR); S.ell(5 + x, -72 + y, 4.4, 3.8, CR, 0.25);
  S.ell(-8 + x, -78 + y, 4.6, 3.8, CR, -0.3); S.ell(10 + x, -78 + y, 4.8, 4, CR);
  // estampa: caveira com raio
  S.ell(2 + x, -66 + y, 3.4, 3, rampa(['#b8b2a6', '#e6e0d4', '#fbf8f0']), 0.1); S.set(1 + x, -66 + y, '#0c0b0e'); S.set(3 + x, -66 + y, '#0c0b0e'); S.rect(1 + x, -63 + y, 3, 1, '#e6e0d4'); S.set(2 + x, -63 + y, '#0c0b0e');
  S.line(-3 + x, -70 + y, -1 + x, -67 + y, '#e0b23a'); S.line(-1 + x, -67 + y, -3 + x, -64 + y, '#e0b23a'); S.line(5 + x, -61 + y, 8 + x, -59 + y, LO[3]);
  S.poly([[-2 + x, -81 + y], [5 + x, -81 + y], [2 + x, -77 + y]], FP, 0.1);
  // cabeça: cabelo curto, piercings
  var hx = 2 + x - hit * 3, hy = -90 + y;
  S.cap(1 + x, -80 + y, 1 + x, -84 + y, 3.2, 3, FP, -0.15);
  S.ell(hx, hy, 6.4, 7, FP); S.ell(hx + 1.3, hy + 3.6, 5.6, 4, FP); S.ell(hx - 4, hy + 0.5, 1.8, 2.6, FP, -0.3);
  S.ell(hx - 1, hy - 4.4, 7.2, 4.4, FH); S.poly([[hx - 4, hy - 8], [hx + 7, hy - 6], [hx + 7, hy - 2], [hx + 3, hy - 4], [hx, hy - 3]], FH, 0.2); S.cap(hx - 6.5, hy - 4, hx - 6, hy + 2, 2.4, 1.6, FH, -0.2);
  S.set(hx + 6, hy - 3, '#b48ae0'); S.set(hx + 5, hy - 5, '#b48ae0'); S.set(hx + 2, hy - 8, FH[4]); S.set(hx - 2, hy - 8, FH[4]);
  S.rect(hx + 3, hy - 1, 2, 2, '#f4efe6'); S.set(hx + 4, hy - 1, '#2a1a12'); S.set(hx + 4, hy, '#2a1a12'); S.line(hx + 2, hy - 2, hx + 5, hy - 2, '#120a08');
  S.line(hx + 2, hy - 4, hx + 5, hy - 3, FH[1]); S.set(hx + 6, hy + 1, FP[2]); S.set(hx - 4, hy - 1, '#c9ccd1'); S.set(hx - 4, hy + 1, '#c9ccd1'); S.set(hx + 6, hy + 3, '#c9ccd1');
  if (hit) S.rect(hx + 3, hy + 4, 3, 2, '#3a1414'); else if (vi || sm2) S.rect(hx + 3, hy + 4, 4, 2, '#5a1418'); else S.rect(hx + 3, hy + 4, 3, 1, '#8a3a3a');
  // braço da frente
  var mx, my, ex, ey, ang;
  if (p.defesa) { ex = 20; ey = -70; mx = 14; my = -92; }
  else if (ta) { ex = 18; ey = -70; mx = 30; my = -76; }
  else if (sm2 !== undefined) { var q = sm2; ex = lerp(12, 22, q); ey = lerp(-92, -78, q); mx = lerp(10, 32, q); my = lerp(-104, -72, q); ang = lerp(-1.9, 0.6, q); }
  else if (p.chute) { ex = 12; ey = -92; mx = 8; my = -104; ang = -1.9; }
  else if (p.soco) { var sk = p.soco; ex = lerp(16, 26, sk); ey = lerp(-68, -80, sk); mx = lerp(14, 48, sk); my = lerp(-80, -84, sk); }
  else if (vi) { ex = lerp(16, 24, vi); ey = lerp(-68, -76, vi); mx = lerp(12, 34, vi); my = lerp(-82, -76, vi); ang = lerp(-2.6, 0.05, vi); }
  else { ex = 16; ey = -64; mx = 22; my = -58; ang = 1.62; }
  ex += x; ey += y; mx += x; my += y;
  S.cap(10 + x, -78 + y, ex, ey, 4.2, 3.6, FP); S.cap(ex, ey, mx, my, 3.6, 3, FP); S.ell(mx, my, 2.8, 2.5, FP);
  S.set(Math.round((ex + mx) / 2), Math.round((ey + my) / 2), '#1f6f78'); S.set(Math.round((ex + mx) / 2) + 1, Math.round((ey + my) / 2) - 1, '#1f6f78'); S.ell(10 + x, -78 + y, 4.8, 4, CR);
  if (ta) { S.cap(mx + 1, my - 1, mx + 9, my - 4, 1.8, 1.4, rampa(['#1a1c22', '#3a3f48', '#6a7280', '#a2aab6'])); S.line(mx + 9, my - 4, mx + 12, my - 5, '#c9ccd1'); }
  else if (ang !== undefined) violaoS(S, mx, my, ang);
  if (p.soco) S.ell(mx + 1, my, 3.8, 3.4, FP);
}
function tattoo(g, x, y, q, t) { if (ESP) { g.save(); g.translate(x * 2, 0); g.scale(-1, 1); ESP = false; tattoo0(g, x, y, q, t); ESP = true; g.restore(); return; } tattoo0(g, x, y, q, t); }
function tattoo0(g, x, y, q, t) {
  // tatuagem engraçada que aparece traço a traço: coração com faixa "AMO MINHA SOGRA"
  g.save(); g.beginPath(); g.rect(x - 40, y - 30, 80 * q, 60); g.clip();
  g.fillStyle = '#1a0f14'; g.fillRect(x - 39, y - 23, 78, 42); g.fillStyle = 'rgba(253,228,236,0.95)'; g.fillRect(x - 38, y - 22, 76, 40);
  g.fillStyle = '#1a2a3a'; g.beginPath(); g.arc(x - 6, y - 8, 8, 0, 6.29); g.arc(x + 6, y - 8, 8, 0, 6.29); g.moveTo(x - 14, y - 6); g.lineTo(x, y + 10); g.lineTo(x + 14, y - 6); g.fill();
  g.fillStyle = '#d23b2f'; g.beginPath(); g.arc(x - 6, y - 8, 6, 0, 6.29); g.arc(x + 6, y - 8, 6, 0, 6.29); g.moveTo(x - 12, y - 6); g.lineTo(x, y + 7); g.lineTo(x + 12, y - 6); g.fill();
  g.fillStyle = '#1a2a3a'; g.beginPath(); g.moveTo(x - 37, y - 6); g.lineTo(x + 37, y - 6); g.lineTo(x + 33, y); g.lineTo(x + 37, y + 6); g.lineTo(x - 37, y + 6); g.lineTo(x - 33, y); g.fill(); g.fillStyle = '#f2c230'; g.fillRect(x - 32, y - 5, 64, 10);
  g.font = 'bold 7px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a2a3a'; g.fillText('AMO MINHA SOGRA', x, y + 0.5, 62);
  g.restore(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}

// --- vitrine de golpes: um lutador sozinho num recorte do ateliê, 192x144
function lata(g, x, y, a) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = '#1a0f14'; g.fillRect(-4, -7, 9, 14); g.fillStyle = '#e06e17'; g.fillRect(-3, -6, 7, 12); g.fillStyle = '#ffb766'; g.fillRect(-3, -6, 2, 12); g.fillStyle = '#fff1d6'; g.fillRect(-3, -2, 7, 3); g.fillStyle = '#c9ccd1'; g.fillRect(-3, -6, 7, 1); g.restore(); }
function poca(g, x, y, k) {
  if (k <= 0) return; var w = 34 * Math.min(1, k * 2);
  g.fillStyle = '#1a0f14'; g.beginPath(); g.ellipse(x, y, w / 2 + 1, 4.5, 0, 0, 6.29); g.fill();
  g.fillStyle = '#2b5bb0'; g.beginPath(); g.ellipse(x, y, w / 2, 3.5, 0, 0, 6.29); g.fill();
  g.fillStyle = '#e0457b'; g.beginPath(); g.ellipse(x + w * 0.2, y + 0.5, w / 5, 1.8, 0, 0, 6.29); g.fill();
  g.fillStyle = '#9fc4f5'; g.fillRect(Math.round(x - w / 4), Math.round(y - 2), 5, 1);
}

// --- efeitos de golpe: onde e quando cada golpe acerta, relativo ao pé do lutador
var IMP = {
  kaue: { soco: [0.15, 56, -96], chute: [0.25, 52, -72], gancho: [0.3, 32, -134], gole: [0.9, 40, -90] },
  veio: { pincelada: [0.2, 54, -78], chute: [0.25, 40, -56], borrao: [0.3, 46, -40] },
  yuri: { soco: [0.15, 56, -92], chute: [0.25, 40, -60] },
  sirlei: { soco: [0.25, 46, -72], chute: [0.25, 40, -40] },
  mona: { soco: [0.15, 56, -88], chute: [0.25, 40, -58], rebolada: [0.3, 18, -52], romance: [1.5, 30, -124] },
  ricari: { lixa: [0.15, 52, -82], alicate: [0.25, 46, -64], chute: [0.25, 38, -54] },
  ota: { soco: [0.15, 56, -96], chute: [0.25, 52, -72] },
  enf: { prancheta: [0.15, 54, -84], chute: [0.25, 40, -58], injecao: [0.5, 42, -78] },
  fran: { violao: [0.2, 62, -78], violada: [0.4, 54, -68], chute: [0.25, 39, -58], mosh: [0.8, 30, -60] }
};
// deslocamento do lutador nos golpes que andam
function desloc(mov, tt) {
  if (mov === 'gole') return [tt < 0.65 ? 0 : tt < 1.0 ? 40 * sm(0.65, 0.9, tt) : 40 * (1 - sm(1.0, 1.5, tt)), 0];
  if (mov === 'rebolada') return [46 * Math.sin(Math.min(1, tt / 0.8) * Math.PI), 0];
  if (mov === 'injecao') return [tt < 0.2 ? 0 : tt < 0.8 ? 50 * sm(0.2, 0.5, tt) : 50 * (1 - sm(0.8, 1.25, tt)), 0];
  if (mov === 'mosh') { var q = Math.min(1, Math.max(0, tt) / 0.8); return [70 * q, -Math.round(Math.sin(q * Math.PI) * 30)]; }
  return [0, 0];
}
// estouro do impacto: núcleo branco, raios e anel que abre
function impacto(g, x, y, k, cor) {
  if (k < 0 || k > 1) return; cor = cor || '#ffd23f';
  g.save(); g.translate(Math.round(x), Math.round(y));
  if (k < 0.3) { g.fillStyle = '#ffffff'; var r0 = 7 * (1 - k); g.beginPath(); g.arc(0, 0, r0, 0, 6.29); g.fill(); }
  g.strokeStyle = cor; g.lineWidth = 2; g.globalAlpha = 1 - k;
  for (var i = 0; i < 8; i++) { var a = i * 0.785 + 0.3, r1 = 5 + k * 10, r2 = r1 + (i % 2 ? 5 : 9) * (1 - k * 0.5); g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); g.stroke(); }
  g.lineWidth = 1; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 4 + k * 16, 0, 6.29); g.stroke();
  g.restore(); faisca(g, x, y, k);
}
// rastro do golpe: um arco claro do começo do movimento até o ponto de contato
function rastro(g, x0, y0, x1, y1, k) {
  if (k <= 0 || k >= 1) return;
  g.save(); g.lineCap = 'round';
  for (var i = 0; i < 3; i++) { g.globalAlpha = (1 - k) * (0.5 - i * 0.14); g.strokeStyle = i ? '#fff4dc' : '#ffffff'; g.lineWidth = 5 - i * 1.5; g.beginPath(); g.moveTo(x0, y0 + i * 2); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 10 + i * 3, x1, y1); g.stroke(); }
  g.restore();
}
// falha de imagem: faixas do lutador deslocadas para os lados, com bordas verde e magenta
function glitch(g, x, y, sem) {
  for (var i = 0; i < 6; i++) {
    var yb = Math.round(y - 120 + H2(i, sem) * 116), h = 3 + Math.floor(H2(i + 9, sem) * 7), dx = Math.round((H2(i + 3, sem) - 0.5) * 16);
    var m = g.getTransform(), sx = Math.round(m.a < 0 ? m.a * (x + 45) + m.e : m.a * (x - 45) + m.e), sy = Math.round(m.d * yb + m.f), sw = Math.round(90 * Math.abs(m.a)), sh = Math.max(1, Math.round(h * m.d));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(g.canvas, sx, sy, sw, sh, sx + dx, sy, sw, sh);
    g.fillStyle = i % 2 ? 'rgba(61,220,132,0.35)' : 'rgba(224,69,123,0.3)'; g.fillRect(sx + 15 + dx, sy, sw - 30, 1);
    g.restore();
  }
}
var MOV = { kaue: { soco: 0.5, chute: 0.7, defesa: 1.0, lata: 1.3, gole: 1.5, gancho: 0.8 }, veio: { pincelada: 0.5, chute: 0.7, defesa: 1.0, respingo: 1.1, moldura: 1.6, borrao: 1.8 }, yuri: { soco: 0.5, chute: 0.7, defesa: 1.0, binario: 1.2, ctrlz: 1.3, monitor: 1.4 }, sirlei: { soco: 0.6, chute: 0.7, defesa: 1.0, pinscher: 1.1, pitbull: 1.3, buldogue: 1.6 }, mona: { soco: 0.5, chute: 0.7, defesa: 1.0, suspiro: 1.3, rebolada: 1.0, romance: 2.1 }, ricari: { lixa: 0.5, chute: 0.7, defesa: 1.0, esmalte: 1.2, alicate: 0.7, critica: 2.4 }, fran: { violao: 0.7, chute: 0.7, defesa: 1.0, tatuagem: 2.6, violada: 0.9, mosh: 1.2 } , enf: { prancheta: 0.5, chute: 0.7, defesa: 1.0, prontuario: 1.3, injecao: 1.3, pressao: 1.7 }, ota: { soco: 0.5, chute: 0.7, defesa: 1.0, pedra: 1.3, grito: 1.5, choro: 1.8 } };
function vitrine(g, fundo, quem, mov, tt, t) {
  var im = (IMP[quem] || {})[mov], tr = im && tt > im[0] && tt < im[0] + 0.16 ? Math.round((1 - (tt - im[0]) / 0.16) * 2) * (Math.floor(tt * 60) % 2 ? 1 : -1) : 0;
  g.drawImage(fundo, 96 - tr, 62, 192, 144, 0, 0, 192, 144); g.save(); g.translate(tr, 0);
  var X = 56, Y = 144, p = { t: t, parado: true }, k;
  if (tt < (MOV[quem][mov] || 0)) {
    p.parado = false;
    if (mov === 'soco') p.soco = pulso(tt, 0, 0.3);
    if (mov === 'chute') p.chute = pulso(tt, 0, 0.5);
    if (mov === 'gancho') p.gancho = pulso(tt, 0, 0.6);
    if (mov === 'gole') { if (tt < 0.65) p.gole = true; else if (tt < 1.0) p.dash = true; X += desloc(mov, tt)[0]; }
    if (mov === 'lata' && tt < 0.8) p.arremesso = Math.min(1, tt / 0.45);
    if (mov === 'pincelada') p.pinta = pulso(tt, 0, 0.4);
    if (mov === 'respingo') p.pinta = Math.min(1, pulso(tt, 0, 0.5) + (tt > 0.2 && tt < 0.4 ? 0.6 : 0));
    if (mov === 'moldura') p.moldura = true;
    if (mov === 'borrao') p.borrao = pulso(tt, 0, 0.6);
    if (quem === 'yuri' && mov === 'binario') p.digita = tt < 0.9;
    if (mov === 'monitor') p.monitor = Math.min(1, tt / 0.55);
    if (quem === 'sirlei' && mov !== 'chute' && mov !== 'defesa') p.manda = pulso(tt, 0, 0.6);
    if (mov === 'defesa') { p.defesa = true; X -= Math.round(pulso(tt, 0.3, 0.3) * 4); }
    if (mov === 'lixa') p.lixa = pulso(tt, 0, 0.35);
    if (mov === 'alicate') { p.alicate = pulso(tt, 0, 0.5); p.ferr = 'alicate'; }
    if (mov === 'esmalte' && tt < 0.85) p.esmalte = Math.min(1, tt / 0.5);
    if (mov === 'critica') p.critica = true;
    if (mov === 'violao') p.violao = pulso(tt, 0, 0.45);
    if (mov === 'violada') p.smash = tt < 0.25 ? 0 : Math.min(1, (tt - 0.25) / 0.15) * (tt < 0.7 ? 1 : 1 - (tt - 0.7) / 0.2);
    if (mov === 'tatuagem') p.tatua = true;
    if (mov === 'suspiro') p.soco = pulso(tt, 0.1, 0.4) * 0.5;
    if (mov === 'rebolada') { X += desloc(mov, tt)[0]; p.anda = true; }
    if (mov === 'mosh') { var mq2 = Math.min(1, tt / 0.8), dm = desloc(mov, tt); X += dm[0]; Y += dm[1]; p.smash = mq2 < 0.6 ? 0 : 1; }
    if (mov === 'romance') { if (tt < 1.1) p.le = true; else p.pose = pulso(tt, 1.1, 0.9) > 0.5 ? 1 : pulso(tt, 1.1, 0.9) * 2; }
  }
  sombra(g, X, Y + 1, 18);
  if (quem === 'veio' && mov === 'borrao') poca(g, X + 58, Y + 2, tt < 1.8 ? (tt - 0.25) * 1.4 : 0);
  var caes = quem === 'sirlei' ? { pinscher: [X - 24, 0], buldogue: [X + 22, 0], pitbull: [X + 38, 0] } : null;
  if (caes && caes[mov] && tt < (MOV.sirlei[mov] || 0)) {
    var c0 = caes[mov], u = Math.max(0, tt - 0.15), d = mov === 'pinscher' ? u * 260 : mov === 'buldogue' ? u * 90 : u * 170;
    caes[mov] = [c0[0] + d, 0, true, mov === 'pitbull' && u > 0.25 && u < 0.75];
  }
  if (caes) ['pinscher', 'pitbull'].forEach(function (c) { var q = caes[c]; if (q[0] < 200 && !q[2]) { sombra(g, q[0], Y + 1, 8); cachorro(g, c, q[0], Y + (q[3] ? -10 : 0), false, t, q[2], q[3]); } });
  if (mov === 'ctrlz' && tt < 1.3) {
    var fase = tt < 0.35 ? 0 : tt < 0.6 ? 1 : 2, XZ = fase === 2 ? X + 96 : X;
    if (fase === 0) { lutador(g, quem, Math.round(X) + (Math.floor(tt * 30) % 2 ? 2 : 0), Y, false, p, tt > 0.25 && Math.floor(tt * 40) % 3 === 0 ? 0.5 : 0); glitch(g, Math.round(X), Y, Math.floor(tt * 24)); }
    if (fase === 2) { sombra(g, XZ, Y + 1, 18); lutador(g, quem, Math.round(XZ), Y, true, p); if (tt < 0.8) glitch(g, Math.round(XZ), Y, Math.floor(tt * 24)); }
    for (var z = 0; z < 14; z++) { var zx = (fase === 2 ? XZ : X) + (H2(z, Math.floor(tt * 20)) - 0.5) * 40, zy = Y - H2(z + 7, Math.floor(tt * 20)) * 110; g.fillStyle = z % 3 ? '#3ddc84' : '#a8f5c8'; if (fase === 1 || tt < 0.75) g.fillRect(Math.round(zx), Math.round(zy), 3, 3); }
    if (tt > 0.3 && tt < 1.1) texto(g, 'CTRL+Z', fase === 2 ? XZ : X, Y - 128, 10, '#3ddc84', '#06140c');
  } else {
    var ativo = (mov === 'gole' && tt > 0.65 && tt < 1.0) || (mov === 'rebolada' && tt > 0.1 && tt < 0.8) || (mov === 'mosh' && tt > 0.05 && tt < 0.8);
    if (ativo) { var d0 = desloc(mov, tt); [0.12, 0.06].forEach(function (dt, i) { var d1 = desloc(mov, tt - dt); g.save(); g.globalAlpha = 0.18 + i * 0.12; lutador(g, quem, Math.round(X - d0[0] + d1[0]), Y - d0[1] + d1[1], mov === 'rebolada', p, 0.6); g.restore(); }); }
    lutador(g, quem, Math.round(X), Y, mov === 'rebolada' && tt > 0.1 && tt < 0.85, p);
  }
  if (caes) { var q2 = caes.buldogue; if (q2[0] < 210) { sombra(g, q2[0], Y + 2, 9); cachorro(g, 'buldogue', q2[0], Y + 1, false, t, q2[2]); } ['pinscher', 'pitbull'].forEach(function (c) { var q = caes[c]; if (q[2] && q[0] < 200) { sombra(g, q[0], Y + 1, 8); cachorro(g, c, q[0], Y + (q[3] ? -10 : 0), false, t, true, q[3]); } }); }
  if (mov === 'romance' && tt < 2.1) for (var h = 0; h < 5; h++) { var hy = (tt * 30 + h * 13) % 50; coracao(g, X - 20 + h * 12 + (tt > 1.1 ? 20 : 0), Y - 110 - hy, h % 2 ? '#e0457b' : '#ff8fb8'); }
  if (quem === 'kaue' && mov === 'lata' && tt > 0.25 && tt < 1.3) { var q = (tt - 0.25) / 0.6; lata(g, X + 50 + q * 150, Y - 100 + q * q * 30, q * 9); }
  if (quem === 'veio' && mov === 'respingo' && tt > 0.3 && tt < 1.1) { var rx = X + 40 + (tt - 0.3) * 200; for (var gt = 1; gt < 6; gt++) { g.fillStyle = gt % 2 ? '#3d7bd8' : '#e0457b'; g.fillRect(Math.round(rx - gt * 8), Math.round(Y - 71 + gt * gt * 0.6), 2, 2); } respingo(g, rx, Y - 72, t); }
  if (quem === 'yuri' && mov === 'binario' && tt < 1.2) binario(g, X + 42, Y - 86, Math.max(0, tt - 0.1), 3);
  if (quem === 'yuri' && mov === 'monitor' && tt > 0.3 && tt < 1.4) { var mq = (tt - 0.3) / 0.6; monitorVoa(g, X + 10 + mq * 190, Y - 126 + mq * 30 + mq * mq * 20, mq * 7); }
  if (quem === 'veio' && mov === 'moldura' && tt > 0.3) moldura(g, X + 92, Y + 5, Math.min(1, (tt - 0.3) * 2));
  if (mov === 'esmalte' && tt > 0.35 && tt < 1.2) { var eq = (tt - 0.35) / 0.6; esmalteVoa(g, X + 32 + eq * 160, Y - 80 + eq * eq * 40, eq * 10); g.fillStyle = '#e0457b'; for (var d2 = 1; d2 < 5; d2++) g.fillRect(Math.round(X + 32 + eq * 160 - d2 * 7), Math.round(Y - 78 + eq * eq * 40 + d2), 2, 1); }
  if (mov === 'critica' && tt < 2.4) {
    if (tt > 0.15) balao(g, X + 12, Y - 122, tt < 1.1 ? 'Que unha é essa?' : 'Cutícula horrível...');
    if (tt > 0.9) { var nq = Math.min(1, (tt - 0.9) * 3); nuvemTriste(g, X + 110, Y - 104 + (1 - nq) * 10, t); }
    if (tt > 1.3) { unhaQuebrada(g, X + 106, Y - 80 + Math.min(20, (tt - 1.3) * 30)); }
    if (tt > 1.5) texto(g, 'DANO PSICOLÓGICO', X + 82, Y - 30, 8, '#c9a8f0', '#1a0f14');
  }
  if (mov === 'defesa' && tt < 1.0) { escudo(g, X + 30, Y - 80, Math.min(1, tt * 4) * (1 - Math.max(0, tt - 0.7) / 0.3)); if (tt > 0.3 && tt < 0.45) faisca(g, X + 36, Y - 84, (tt - 0.3) / 0.15); if (tt > 0.3 && tt < 0.9) texto(g, 'BLOQUEOU', X + 30, Y - 128, 10, '#a8e4ff', '#1a0f14'); }
  if (mov === 'suspiro' && tt > 0.25 && tt < 1.3) { var sq = (tt - 0.25) / 0.9, sx = X + 30 + sq * 150, sy = Y - 96 + Math.sin(sq * 12) * 4; g.save(); g.globalAlpha = 0.35; coracao(g, sx - 12, sy - 4, '#ff8fb8', 2); g.restore(); coracao(g, sx - 4, sy - 6, '#e0457b', 3); }
  if (mov === 'rebolada' && tt < 1.0) { if (tt < 0.8) texto(g, 'TUM TUM', X - 6, Y - 124, 9, '#ff8fb8', '#1a0f14'); }
  if (mov === 'mosh' && tt < 1.2) { if (tt < 0.5) texto(g, 'MOSH!', X + 10, Y - 120, 11, '#ffd23f', '#1a0f14'); if (tt > 0.8) { g.fillStyle = 'rgba(214,200,180,0.6)'; for (var pz = 0; pz < 6; pz++) g.fillRect(Math.round(X - 20 + pz * 9 - (tt - 0.8) * 30 * (pz < 3 ? 1 : -1)), Y - 2 - pz % 2 * 2, 4, 2); } }
  if (im) {
    var ki = (tt - im[0]) / 0.2, kr = (tt - im[0] + 0.12) / 0.14, lim = ['soco', 'chute', 'pincelada', 'lixa', 'alicate', 'violao', 'gancho'].indexOf(mov) >= 0;
    if (lim) rastro(g, X + 16, Y + im[2] + (mov === 'chute' ? 40 : mov === 'gancho' ? 50 : 8), X + im[1] - 4, Y + im[2], kr);
    impacto(g, X + im[1], Y + im[2], ki, mov === 'romance' || mov === 'rebolada' ? '#ff8fb8' : mov === 'pincelada' || mov === 'borrao' ? '#6ea0ec' : '#ffd23f');
  }
  g.restore();
  if (mov === 'tatuagem' && tt < 2.6) {
    if (tt < 1.6) { g.font = 'bold 8px Barlow, sans-serif'; g.fillStyle = '#c9ccd1'; g.fillText(Math.floor(tt * 12) % 2 ? 'bzzz' : 'bzz', X + 44 + (Math.floor(tt * 30) % 2), Y - 86); }
    if (tt > 0.3) tattoo(g, X + 82, Y - 92, Math.min(1, (tt - 0.3) / 1.2), t);
  }
  luz(g);
}
// golpe: o mesmo desenho da vitrine, sem fundo, em qualquer posição (usado pelo jogo)
function golpe(g, quem, mov, tt, t, X, Y, pe) {
  var im = (IMP[quem] || {})[mov];
  var p = pe || { t: t, parado: true }, k;
  if (tt < (MOV[quem][mov] || 0)) {
    p.parado = false;
    if (mov === 'soco') p.soco = pulso(tt, 0, 0.3);
    if (mov === 'chute') p.chute = pulso(tt, 0, 0.5);
    if (mov === 'gancho') p.gancho = pulso(tt, 0, 0.6);
    if (mov === 'gole') { if (tt < 0.65) p.gole = true; else if (tt < 1.0) p.dash = true; X += desloc(mov, tt)[0]; }
    if (mov === 'lata' && tt < 0.8) p.arremesso = Math.min(1, tt / 0.45);
    if (mov === 'pincelada') p.pinta = pulso(tt, 0, 0.4);
    if (mov === 'respingo') p.pinta = Math.min(1, pulso(tt, 0, 0.5) + (tt > 0.2 && tt < 0.4 ? 0.6 : 0));
    if (mov === 'moldura') p.moldura = true;
    if (mov === 'borrao') p.borrao = pulso(tt, 0, 0.6);
    if (quem === 'yuri' && mov === 'binario') p.digita = tt < 0.9;
    if (mov === 'monitor') p.monitor = Math.min(1, tt / 0.55);
    if (quem === 'sirlei' && mov !== 'chute' && mov !== 'defesa') p.manda = pulso(tt, 0, 0.6);
    if (mov === 'defesa') { p.defesa = true; X -= Math.round(pulso(tt, 0.3, 0.3) * 4); }
    if (mov === 'lixa') p.lixa = pulso(tt, 0, 0.35);
    if (mov === 'alicate') { p.alicate = pulso(tt, 0, 0.5); p.ferr = 'alicate'; }
    if (mov === 'esmalte' && tt < 0.85) p.esmalte = Math.min(1, tt / 0.5);
    if (mov === 'critica') p.critica = true;
    if (mov === 'violao') p.violao = pulso(tt, 0, 0.45);
    if (mov === 'violada') p.smash = tt < 0.25 ? 0 : Math.min(1, (tt - 0.25) / 0.15) * (tt < 0.7 ? 1 : 1 - (tt - 0.7) / 0.2);
    if (mov === 'tatuagem') p.tatua = true;
    if (mov === 'suspiro') p.soco = pulso(tt, 0.1, 0.4) * 0.5;
    if (mov === 'rebolada') { X += desloc(mov, tt)[0]; p.anda = true; }
    if (mov === 'mosh') { var mq2 = Math.min(1, tt / 0.8), dm = desloc(mov, tt); X += dm[0]; Y += dm[1]; p.smash = mq2 < 0.6 ? 0 : 1; }
    if (mov === 'romance') { if (tt < 1.1) p.le = true; else p.pose = pulso(tt, 1.1, 0.9) > 0.5 ? 1 : pulso(tt, 1.1, 0.9) * 2; }
    if (mov === 'prancheta') p.prancheta = pulso(tt, 0, 0.35);
    if (mov === 'pedra') { p.lanca = tt < 0.25 ? tt / 0.25 : tt < 0.95 ? 1 : Math.max(0, 1 - (tt - 0.95) / 0.3); p.semBola = tt > 0.2 && tt < 1.15; }
    if (mov === 'grito') p.grita = tt > 0.1 && tt < 1.4;
    if (mov === 'choro') p.chora = tt > 0.1 && tt < 1.7;
    if (mov === 'prontuario') p.escreve = Math.min(1, tt / 0.8);
    if (mov === 'injecao') { p.injecao = true; X += desloc(mov, tt)[0]; }
    if (mov === 'pressao') { p.pressao = Math.min(1, tt / 0.35); p.bomba = tt > 0.5 && tt < 1.5 ? (Math.sin(tt * 16) + 1) / 2 : 0; }
  }
  sombra(g, X, Y + 1, 18);
  if (quem === 'veio' && mov === 'borrao') poca(g, X + (ALVO || 58), Y + 2, tt < 1.8 ? (tt - 0.25) * 1.4 : 0);
  var caes = quem === 'sirlei' ? { pinscher: [X - 24, 0], buldogue: [X + 22, 0], pitbull: [X + 38, 0] } : null;
  if (caes && caes[mov] && tt < (MOV.sirlei[mov] || 0)) {
    var c0 = caes[mov], u = Math.max(0, tt - 0.15), d = mov === 'pinscher' ? u * 260 : mov === 'buldogue' ? u * 90 : u * 170;
    caes[mov] = [c0[0] + d, 0, true, mov === 'pitbull' && u > 0.25 && u < 0.75];
  }
  if (caes) ['pinscher', 'pitbull'].forEach(function (c) { var q = caes[c]; if (q[0] < X + 260 && !q[2]) { sombra(g, q[0], Y + 1, 8); cachorro(g, c, q[0], Y + (q[3] ? -10 : 0), false, t, q[2], q[3]); } });
  if (mov === 'ctrlz' && tt < 1.3) {
    var fase = tt < 0.35 ? 0 : tt < 0.6 ? 1 : 2, XZ = fase === 2 ? X + 96 : X;
    if (fase === 0) { lutador(g, quem, Math.round(X) + (Math.floor(tt * 30) % 2 ? 2 : 0), Y, false, p, tt > 0.25 && Math.floor(tt * 40) % 3 === 0 ? 0.5 : 0); glitch(g, Math.round(X), Y, Math.floor(tt * 24)); }
    if (fase === 2) { sombra(g, XZ, Y + 1, 18); lutador(g, quem, Math.round(XZ), Y, true, p); if (tt < 0.8) glitch(g, Math.round(XZ), Y, Math.floor(tt * 24)); }
    for (var z = 0; z < 14; z++) { var zx = (fase === 2 ? XZ : X) + (H2(z, Math.floor(tt * 20)) - 0.5) * 40, zy = Y - H2(z + 7, Math.floor(tt * 20)) * 110; g.fillStyle = z % 3 ? '#3ddc84' : '#a8f5c8'; if (fase === 1 || tt < 0.75) g.fillRect(Math.round(zx), Math.round(zy), 3, 3); }
    if (tt > 0.3 && tt < 1.1) texto(g, 'CTRL+Z', fase === 2 ? XZ : X, Y - 128, 10, '#3ddc84', '#06140c');
  } else {
    var ativo = (mov === 'gole' && tt > 0.65 && tt < 1.0) || (mov === 'rebolada' && tt > 0.1 && tt < 0.8) || (mov === 'injecao' && tt > 0.2 && tt < 0.55) || (mov === 'mosh' && tt > 0.05 && tt < 0.8);
    if (ativo) { var d0 = desloc(mov, tt); [0.12, 0.06].forEach(function (dt, i) { var d1 = desloc(mov, tt - dt); g.save(); g.globalAlpha = 0.18 + i * 0.12; lutador(g, quem, Math.round(X - d0[0] + d1[0]), Y - d0[1] + d1[1], mov === 'rebolada', p, 0.6); g.restore(); }); }
    lutador(g, quem, Math.round(X), Y, mov === 'rebolada' && tt > 0.1 && tt < 0.85, p, p.flash || 0);
  }
  if (caes) { var q2 = caes.buldogue; if (q2[0] < X + 270) { sombra(g, q2[0], Y + 2, 9); cachorro(g, 'buldogue', q2[0], Y + 1, false, t, q2[2]); } ['pinscher', 'pitbull'].forEach(function (c) { var q = caes[c]; if (q[2] && q[0] < X + 260) { sombra(g, q[0], Y + 1, 8); cachorro(g, c, q[0], Y + (q[3] ? -10 : 0), false, t, true, q[3]); } }); }
  if (mov === 'romance' && tt < 2.1) for (var h = 0; h < 5; h++) { var hy = (tt * 30 + h * 13) % 50; coracao(g, X - 20 + h * 12 + (tt > 1.1 ? 20 : 0), Y - 110 - hy, h % 2 ? '#e0457b' : '#ff8fb8'); }
  if (quem === 'kaue' && mov === 'lata' && tt > 0.25 && tt < 1.3) { var q = (tt - 0.25) / 0.6; lata(g, X + 50 + q * 150, Y - 100 + q * q * 30, q * 9); }
  if (quem === 'veio' && mov === 'respingo' && tt > 0.3 && tt < 1.1) { var rx = X + 40 + (tt - 0.3) * 200; for (var gt = 1; gt < 6; gt++) { g.fillStyle = gt % 2 ? '#3d7bd8' : '#e0457b'; g.fillRect(Math.round(rx - gt * 8), Math.round(Y - 71 + gt * gt * 0.6), 2, 2); } respingo(g, rx, Y - 72, t); }
  if (quem === 'yuri' && mov === 'binario' && tt < 1.2) binario(g, X + 42, Y - 86, Math.max(0, tt - 0.1), 3);
  if (quem === 'yuri' && mov === 'monitor' && tt > 0.3 && tt < 1.4) { var mq = (tt - 0.3) / 0.6; monitorVoa(g, X + 10 + mq * 190, Y - 126 + mq * 30 + mq * mq * 20, mq * 7); }
  if (quem === 'veio' && mov === 'moldura' && tt > 0.3) moldura(g, X + (ALVO || 92), Y + 5, Math.min(1, (tt - 0.3) * 2));
  if (mov === 'esmalte' && tt > 0.35 && tt < 1.2) { var eq = (tt - 0.35) / 0.6; esmalteVoa(g, X + 32 + eq * 160, Y - 80 + eq * eq * 40, eq * 10); g.fillStyle = '#e0457b'; for (var d2 = 1; d2 < 5; d2++) g.fillRect(Math.round(X + 32 + eq * 160 - d2 * 7), Math.round(Y - 78 + eq * eq * 40 + d2), 2, 1); }
  if (mov === 'critica' && tt < 2.4) {
    if (tt > 0.15) balao(g, X + 12, Y - 122, tt < 1.1 ? 'Que unha é essa?' : 'Cutícula horrível...');
    if (tt > 0.9) { var nq = Math.min(1, (tt - 0.9) * 3); nuvemTriste(g, X + (ALVO || 110), Y - 104 + (1 - nq) * 10, t); }
    if (tt > 1.3) { unhaQuebrada(g, X + (ALVO ? ALVO - 4 : 106), Y - 80 + Math.min(20, (tt - 1.3) * 30)); }
    if (tt > 1.5) texto(g, 'DANO PSICOLÓGICO', X + (ALVO || 82), Y - 30, 8, '#c9a8f0', '#1a0f14');
  }
  if (mov === 'pedra' && tt > 0.2 && tt < 1.15) {
    var ida = tt < 0.75 ? (tt - 0.2) / 0.55 : 1 - (tt - 0.75) / 0.4, pbx = X + 64 + Math.max(0, ida) * 150;
    bolaVoa(g, X + 56, Y - 95, pbx, Y - 95 + Math.sin(ida * Math.PI) * -10);
  }
  if (mov === 'grito' && tt > 0.25 && tt < 1.45) {
    var gk = Math.min(1, (tt - 0.25) * 4);
    g.strokeStyle = 'rgba(255,244,220,0.7)'; g.lineWidth = 2; for (var on = 0; on < 3; on++) { var rr = ((tt - 0.25) * 140 + on * 30) % 110; g.beginPath(); g.arc(X + 14, Y - 110, rr, -0.6, 0.6); g.stroke(); }
    texto(g, 'TÉCNICA SECRETA', X + 70, Y - 146, Math.round(8 + gk * 4), '#ffd23f', '#1a0f14'); if (tt > 0.6) texto(g, 'PEDRA ROLANTE!!!', X + 76, Y - 132, 10 + Math.round(Math.sin(tt * 30)), '#ff6a50', '#1a0f14');
  }
  if (mov === 'choro' && tt < 1.8) {
    var alc = (ALVO || 100) + 24, pw = Math.min(1, Math.max(0, tt - 0.2) / 0.7) * alc;
    if (pw > 0) { g.fillStyle = 'rgba(120,190,240,0.55)'; g.beginPath(); g.ellipse(X + 6 + pw / 2, Y + 1, pw / 2, 3, 0, 0, 6.29); g.fill(); g.fillStyle = 'rgba(220,240,255,0.7)'; g.fillRect(Math.round(X + 10 + pw * 0.3), Y - 1, Math.round(pw * 0.3), 1); }
    for (var lg = 0; lg < 6; lg++) { var lq = (tt * 2 + lg / 6) % 1; g.fillStyle = '#8ad0f4'; g.fillRect(Math.round(X + 10 + (lg % 2 ? 6 : -4) + lq * (lg % 2 ? 14 : -10)), Math.round(Y - 108 + lq * lq * 100), 2, 3); }
    if (tt > 0.15 && tt < 1.0) texto(g, 'BUÁÁÁ', X + 4, Y - 134, 9, '#8ad0f4', '#1a0f14');
  }
  if (mov === 'prontuario' && tt < 1.4) {
    if (tt > 0.05 && tt < 0.7) balao(g, X + 6, Y - 128, 'Só eu entendo');
    if (tt > 0.45) papelVoa(g, X + 34 + (tt - 0.45) * 190, Y - 92 + Math.sin(tt * 18) * 3, tt * 9);
  }
  if (mov === 'injecao' && tt < 1.0 && tt > 0.15) texto(g, 'SÓ UMA PICADINHA', X + 20, Y - 128, 8, '#7ae0a0', '#1a0f14');
  if (mov === 'pressao' && tt < 1.7) {
    var al = ALVO && ALVO < 70 ? ALVO : 44;
    pressaoFx(g, X, Y, al, Math.min(1, Math.max(0, tt - 0.3) * 2), p.bomba || 0, t);
    if (tt > 0.8 && tt < 1.6) texto(g, '20 POR 12!', X + al, Y - 132, 9, '#ff6a50', '#1a0f14');
  }
  if (mov === 'defesa' && tt < 1.0) { escudo(g, X + 30, Y - 80, Math.min(1, tt * 4) * (1 - Math.max(0, tt - 0.7) / 0.3)); if (tt > 0.3 && tt < 0.45) faisca(g, X + 36, Y - 84, (tt - 0.3) / 0.15); if (tt > 0.3 && tt < 0.9) texto(g, 'BLOQUEOU', X + 30, Y - 128, 10, '#a8e4ff', '#1a0f14'); }
  if (mov === 'suspiro' && tt > 0.25 && tt < 1.3) { var sq = (tt - 0.25) / 0.9, sx = X + 30 + sq * 150, sy = Y - 96 + Math.sin(sq * 12) * 4; g.save(); g.globalAlpha = 0.35; coracao(g, sx - 12, sy - 4, '#ff8fb8', 2); g.restore(); coracao(g, sx - 4, sy - 6, '#e0457b', 3); }
  if (mov === 'rebolada' && tt < 1.0) { if (tt < 0.8) texto(g, 'TUM TUM', X - 6, Y - 124, 9, '#ff8fb8', '#1a0f14'); }
  if (mov === 'mosh' && tt < 1.2) { if (tt < 0.5) texto(g, 'MOSH!', X + 10, Y - 120, 11, '#ffd23f', '#1a0f14'); if (tt > 0.8) { g.fillStyle = 'rgba(214,200,180,0.6)'; for (var pz = 0; pz < 6; pz++) g.fillRect(Math.round(X - 20 + pz * 9 - (tt - 0.8) * 30 * (pz < 3 ? 1 : -1)), Y - 2 - pz % 2 * 2, 4, 2); } }
  if (im) {
    var ki = (tt - im[0]) / 0.2, kr = (tt - im[0] + 0.12) / 0.14, lim = ['soco', 'chute', 'pincelada', 'lixa', 'alicate', 'violao', 'gancho', 'prancheta'].indexOf(mov) >= 0;
    if (lim) rastro(g, X + 16, Y + im[2] + (mov === 'chute' ? 40 : mov === 'gancho' ? 50 : 8), X + im[1] - 4, Y + im[2], kr);
    impacto(g, X + im[1], Y + im[2], ki, mov === 'injecao' ? '#7ae0a0' : mov === 'romance' || mov === 'rebolada' ? '#ff8fb8' : mov === 'pincelada' || mov === 'borrao' ? '#6ea0ec' : '#ffd23f');
  }
  if (mov === 'tatuagem' && tt < 2.6) {
    if (tt < 1.6) { g.font = 'bold 8px Barlow, sans-serif'; g.fillStyle = '#c9ccd1'; g.fillText(Math.floor(tt * 12) % 2 ? 'bzzz' : 'bzz', X + 44 + (Math.floor(tt * 30) % 2), Y - 86); }
    if (tt > 0.3) tattoo(g, X + (ALVO ? ALVO + 22 : 82), Y - (ALVO ? 150 : 92), Math.min(1, (tt - 0.3) / 1.2), t);
  }
}

// --- golpes finais
function estrelas(g, x, y, t) { for (var i = 0; i < 4; i++) { var a = t * 5 + i * 1.57; g.fillStyle = i % 2 ? '#ffd23f' : '#fff4dc'; g.fillRect(Math.round(x + Math.cos(a) * 11), Math.round(y + Math.sin(a) * 3), 2, 2); } }
function aura(g, x, y, k, t) { for (var i = 0; i < 40 * k; i++) { var a = (i * 2.4 + t * 9) % 6.28, r = 26 + ((i * 7 + t * 60) % 20); g.fillStyle = i % 3 ? '#ff8f2e' : '#ffd23f'; g.fillRect(Math.round(x + Math.cos(a) * r * 0.7), Math.round(y - 60 + Math.sin(a) * r * 1.6), 1, 2 + (i % 2)); } }
var FIM_K = 5.6, FIM_V = 6.6;
function finalKaue(g, fundo, t) {
  var kx = 150, vx = 214, vy = 0, hits = 0, txt = '', tre = 0, latas = Math.min(5, Math.floor(t / 0.42) + (t > 0.3 ? 1 : 0));
  g.drawImage(fundo, 0, 0);
  var p = { t: t }, pv = { t: t, hit: 0 }, flash = 0;
  if (t < 2.1) { p.gole = (t % 0.42) < 0.3; p.parado = !p.gole; tre = latas * 0.35; pv.parado = true; }
  else if (t < 4.3) { var f = (t * 14) % 2 < 1; p.soco = f ? 1 : 0; p.soco2 = f ? 0 : 1; pv.hit = 1; flash = (t * 20 | 0) % 2 ? 0.4 : 0; vx += (t - 2.1) * 6; hits = Math.floor((t - 2.1) * 13); tre = 1.5; }
  else if (t < 4.9) { p.gancho = pulso(t, 4.3, 0.6); var q = (t - 4.3) / 0.6; vx += 13 + q * 70; vy = -Math.sin(q * 3.14) * 50; pv.hit = 1; hits = 29; tre = 2; }
  else { p.parado = true; hits = 29; txt = 'ENERGIA TOTAL'; vx = 400; }
  for (var i = 0; i < Math.min(5, latas); i++) lata(g, kx - 30 - i * 9, CHAO - 4, 1.57 + i * 0.3);
  if (vx < 380) { sombra(g, vx, CHAO + 1, 19); lutador(g, VIT || 'veio', Math.round(vx) + (pv.hit ? Math.round(Math.sin(t * 90)) : 0), CHAO + Math.round(vy), true, pv, flash); if (t < 2.1) estrelas(g, vx, CHAO - 104, t); }
  sombra(g, kx, CHAO + 1, 20);
  if (t > 0.4 && t < 4.9) aura(g, kx, CHAO, Math.min(1, latas / 5), t);
  var tx = Math.round((Math.sin(t * 70) * tre));
  if (t > 2.1 && t < 4.3) { g.globalAlpha = 0.35; var p2 = { t: t, soco: p.soco2, soco2: p.soco }; lutador(g, 'kaue', kx - 3, CHAO, false, p2); g.globalAlpha = 1; }
  lutador(g, 'kaue', kx + tx, CHAO, false, p);
  if (t > 2.1 && t < 4.3) faisca(g, kx + 56 + ((t * 30 | 0) % 3) * 2, CHAO - 96 + ((t * 40 | 0) % 4) * 3, (t * 14) % 1);
  luz(g); if (t > 2.1 && t < 4.9 && (t * 20 | 0) % 3 === 0) { g.fillStyle = 'rgba(255,240,200,0.08)'; g.fillRect(0, 0, W, H); }
  return { hits: hits, txt: txt, treme: tre };
}
var TRACOS = [[-34, -40, 40, -70, '#3d7bd8'], [-34, -100, 40, -86, '#e0457b'], [-30, -20, 36, -44, '#f2c230'], [-30, -80, 38, -112, '#5d9a5a'], [-34, -60, 40, -50, '#d6453a'], [-30, -122, 36, -104, '#f2c230'], [-34, -8, 40, -24, '#3d7bd8'], [-30, -90, 38, -60, '#e0457b']];
function bolha(g, x, y, k) {
  if (k <= 0) return; var r = 22 * Math.min(1, k * 3);
  g.fillStyle = '#1a0f14'; [[x - 14, y + 26, 3], [x - 8, y + 18, 4.5]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], c[2] + 1, 0, 6.29); g.fill(); });
  g.beginPath(); g.ellipse(x, y, r + 1, r * 0.72 + 1, 0, 0, 6.29); g.fill(); g.fillStyle = '#fff4dc';
  [[x - 14, y + 26, 3], [x - 8, y + 18, 4.5]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 6.29); g.fill(); });
  g.beginPath(); g.ellipse(x, y, r, r * 0.72, 0, 0, 6.29); g.fill();
  if (k > 0.35) { g.fillStyle = '#a06a35'; g.fillRect(x - 9, y - 11, 18, 22); g.fillStyle = '#f3ead6'; g.fillRect(x - 7, y - 9, 14, 18); g.fillStyle = '#d9a679'; g.fillRect(x - 2, y - 7, 5, 5); g.fillStyle = '#232a3c'; g.fillRect(x - 3, y - 2, 7, 6); g.fillStyle = '#3d7bd8'; g.fillRect(x - 3, y + 4, 7, 4); g.fillStyle = '#e0457b'; g.fillRect(x - 7, y + 6, 4, 3); g.fillStyle = '#f2c230'; g.fillRect(x + 3, y - 9, 4, 3); }
}
function finalVeio(g, fundo, t) {
  var kx = 168, vx = 236, hits = 0, txt = '', flipV = true, pv = { t: t }, feitos = 0, parcial = 0;
  g.drawImage(fundo, 0, 0);
  if (t < 1.3) { pv.parado = true; }
  else if (t < 4.1) {
    var i = Math.floor((t - 1.3) / 0.35), u = ((t - 1.3) % 0.35) / 0.35; feitos = i; parcial = u; hits = i + 1;
    vx = i % 2 ? kx - 46 : kx + 46; flipV = !(i % 2); pv.pinta = pulso(u, 0, 1);
  } else { feitos = 8; hits = 8; pv.parado = t > 4.9; vx = kx + 50; pv.pinta = t < 4.9 ? 0.4 : 0; }
  var mol = t > 4.1, assina = t > 4.9 ? Math.min(1, (t - 4.9) / 0.9) : 0; if (t > 5.8) txt = 'OBRA-PRIMA';
  sombra(g, kx, CHAO + 1, 20);
  var tinta = function (c) {
    for (var j = 0; j < Math.min(8, feitos + 1); j++) {
      var s = TRACOS[j], q = j < feitos ? 1 : parcial; c.strokeStyle = s[4]; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[0] + (s[2] - s[0]) * q, s[1] + (s[3] - s[1]) * q); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(s[0], s[1] - 3); c.lineTo(s[0] + (s[2] - s[0]) * q, s[1] - 3 + (s[3] - s[1]) * q); c.stroke();
    }
  };
  var VS = SPRV(); VS.s.limpa(); VS.f(VS.s, { t: t, hit: t > 1.3 && t < 4.1 ? 1 : 0, parado: !mol && t < 1.3 }); VS.s.poe(g, kx + (t > 1.3 && t < 4.1 ? Math.round(Math.sin(t * 60)) : 0), CHAO, false, 0, false, t > 1.3 ? tinta : null);
  if (t < 1.3) estrelas(g, kx, CHAO - 126, t);
  if (mol) moldura(g, kx + 3, CHAO + 6, Math.min(1, (t - 4.1) * 1.5));
  sombra(g, vx, CHAO + 1, 18); lutador(g, 'veio', Math.round(vx), CHAO, flipV, pv);
  if (t < 1.4) bolha(g, vx - 30, CHAO - 136, t / 1.2);
  if (assina > 0) { g.strokeStyle = '#1a0f14'; g.lineWidth = 2; g.beginPath(); var x0 = kx + 6, y0 = CHAO - 12; for (var n = 0; n <= assina * 20; n++) { var a = n / 20; var xx = x0 + a * 18, yy = y0 + Math.sin(a * 12) * 3 - (a < 0.3 ? a * 10 : 3); if (n === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); } g.stroke(); }
  luz(g);
  return { hits: hits, txt: txt };
}
// --- cenários: um por lutador, mais a sala de jantar da capa
function area(S, x0, y0, w, h, R, f) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) S.pinta(x, y, R, f(x, y)); }
function pisoPersp(S, y0, R1, R2, passo, xadrez) {
  for (var y = y0; y < H; y++) {
    var k = 1 + (y - y0) / 40, lin = Math.floor(Math.pow(y - y0, 0.8) / 5);
    for (var x = 0; x < W; x++) {
      var u = (x - 192) / k + 192, col = Math.floor(u / passo), alt = xadrez && R2 ? (col + lin) % 2 : 0;
      var l = 0.6 - (y - y0) / 120 + (H2(x >> 2, y >> 1) - 0.5) * 0.15 - Math.abs(x - 192) / 500;
      if (Math.abs(u - col * passo) < 0.6 / k + 0.4) l -= 0.9;
      S.pinta(x, y, alt ? R2 : R1, l);
    }
  }
  S.rect(0, y0, W, 1, '#0c0608');
}
function fim(S, extra) { var dt = DET[CEN]; if (dt) { dt.s(S); rodape(S, dt.piso); } var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var g2 = cv.getContext('2d'); S.poe(g2, 0, 0, false, 0, true); if (extra) extra(g2); if (dt && dt.g) dt.g(g2); return cv; }
function texto(g, txt, x, y, tam, cor, sombraCor, al) { if (ESP) { g.save(); g.translate(x * 2, 0); g.scale(-1, 1); ESP = false; texto0(g, txt, x, y, tam, cor, sombraCor, al); ESP = true; g.restore(); return; } texto0(g, txt, x, y, tam, cor, sombraCor, al); }
function texto0(g, txt, x, y, tam, cor, sombraCor, al) { g.font = 'bold ' + tam + 'px "Pixelify Sans", Barlow, sans-serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; if (sombraCor) { g.fillStyle = sombraCor; g.fillText(txt, x + 1, y + 1); } g.fillStyle = cor; g.fillText(txt, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
function neon(g, pts, cor) { g.save(); g.lineJoin = 'round'; g.strokeStyle = cor; g.globalAlpha = 0.3; g.lineWidth = 5; g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); g.globalAlpha = 1; g.lineWidth = 1.6; g.strokeStyle = '#fff4fa'; g.stroke(); g.restore(); }
function vinheta(g, cor) { var r = g.createRadialGradient(192, 90, 30, 192, 110, 250); r.addColorStop(0, cor || 'rgba(255,220,170,0.10)'); r.addColorStop(1, 'rgba(8,3,6,0.55)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }

// --- acabamento dos cenários: reflexo no piso, poças de luz, poeira no ar e silhuetas em primeiro plano
function reflexo(g, y0, h, a) {
  var cv = g.canvas;
  for (var i = 0; i < h; i += 2) { g.globalAlpha = a * (1 - i / h); g.drawImage(cv, 0, y0 - 1 - i - 2, W, 2, 0, y0 + i, W, 2); }
  g.globalAlpha = 1;
}
function pocaLuz(g, x, y, rx, ry, cor, a) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, ry / rx);
  var r = g.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, 'rgba(' + cor + ',' + a + ')'); r.addColorStop(1, 'rgba(' + cor + ',0)');
  g.fillStyle = r; g.beginPath(); g.arc(0, 0, rx, 0, 6.29); g.fill(); g.restore();
}
function poeira(g, n, cor, sem, y0, y1) { g.fillStyle = cor; for (var i = 0; i < n; i++) g.fillRect(Math.round(H2(i, sem) * W), Math.round(y0 + H2(i + 50, sem) * (y1 - y0)), 1, 1); }
function silhueta(g, cor, desenha) { g.save(); g.fillStyle = cor; g.beginPath(); desenha(g); g.fill(); g.restore(); }

function salaJantar() {
  var S = new Spr(W, H, 0, 0);
  var PA = rampa(['#2a2416', '#3a3420', '#4e472c', '#635b3a', '#7a7048', '#938858']);
  area(S, 0, 0, W, 128, PA, function (x, y) { return 1.2 - Math.hypot(x - 200, y - 10) / 160 + (x % 16 < 8 ? 0.25 : -0.1) + (x % 16 === 4 && y % 6 === 0 ? 0.5 : 0); });
  var LB = rampa(['#1c120c', '#2a1a12', '#3c271a', '#523624', '#6a4630']);
  area(S, 0, 128, W, 34, LB, function (x, y) { return 0.3 - (y - 128) / 60 + (x % 32 < 2 ? -0.8 : 0) + (x % 32 === 2 ? 0.5 : 0); });
  S.caixa(0, 124, W, 5, MA, 0.2); S.rect(0, 124, W, 1, MA[5]);
  // janela ao entardecer
  S.caixa(22, 20, 92, 86, rampa(['#120b0c', '#2a1a1a', '#3a2620']), 0);
  var CEU = rampa(['#3a2050', '#6a3060', '#b04a5a', '#e2784e', '#f4a85a', '#fcd488']);
  area(S, 28, 26, 80, 74, CEU, function (x, y) { return -1 + (y - 26) / 74 * 2; });
  S.ell(80, 86, 9, 9, rampa(['#f4a85a', '#fcd488', '#fff0c0'])); area(S, 28, 88, 80, 12, rampa(['#1a1020', '#2a1830']), function () { return 0; });
  S.rect(67, 26, 2, 74, '#2a1a1a'); S.rect(28, 62, 80, 2, '#2a1a1a');
  var CT = rampa(['#3a0e14', '#5a1820', '#7a2430', '#9a3440']);
  for (var i = 0; i < 3; i++) { S.cap(16 + i * 4, 16, 14 + i * 3, 112, 4, 6, CT, -0.2); S.cap(116 - i * 4, 16, 118 - i * 3, 112, 4, 6, CT); }
  S.caixa(10, 12, 116, 5, MA, 0.3);
  // retratos de família tortos
  [[148, 30, 36, 44, 0], [194, 22, 30, 36, 1], [232, 34, 40, 30, 2], [158, 84, 24, 22, 3], [284, 26, 26, 32, 4]].forEach(function (q) {
    S.caixa(q[0], q[1], q[2], q[3], OURO, 0.2); area(S, q[0] + 3, q[1] + 3, q[2] - 6, q[3] - 6, rampa(['#4a5a6a', '#6a7a88', '#8a9aa6', '#b8c4cc']), function (x, y) { return 0.3 - (y - q[1]) / q[3]; });
    var n = q[4] === 2 ? 3 : q[4] === 0 ? 2 : 1;
    for (var k = 0; k < n; k++) { var cx = q[0] + (k + 1) * q[2] / (n + 1); S.ell(cx, q[1] + q[3] * 0.45, 3.4, 4, rampa(['#3a2418', '#5a3a28', '#7a5038']), 0); S.ell(cx, q[1] + q[3] - 6, 5, 5, rampa(['#2a2430', '#3a3448', '#4a4660']), 0); }
  });
  // cristaleira
  S.caixa(318, 40, 58, 122, rampa(['#1e120a', '#2e1c10', '#43291a', '#5a3824', '#714830']), 0.1);
  area(S, 323, 46, 48, 66, rampa(['#1a2028', '#28323c', '#3c4854', '#56636e']), function (x, y) { return 0.2 + ((x + y) % 23 < 2 ? 1 : 0) - (y - 46) / 120; });
  for (var r = 0; r < 3; r++) { S.rect(323, 66 + r * 22, 48, 2, '#5a3824'); for (var p = 0; p < 4; p++) S.ell(330 + p * 11, 62 + r * 22, 4, 4, rampa(['#b8b2a6', '#e6e0d4', '#fbf8f0']), 0.2); }
  S.caixa(323, 118, 48, 40, rampa(['#2e1c10', '#43291a', '#5a3824']), 0); S.rect(346, 118, 2, 40, '#1e120a'); S.set(341, 138, OURO[3]); S.set(352, 138, OURO[3]);
  // lustre
  S.rect(196, 0, 1, 10, '#0d0709'); S.caixa(180, 10, 33, 3, OURO, 0.3); for (var c = 0; c < 5; c++) { S.rect(182 + c * 7, 4, 2, 6, '#f4efe6'); S.ell(183 + c * 7, 3, 1.4, 2, rampa(['#ffb040', '#ffe9b0'])); }
  pisoPersp(S, 162, rampa(['#2a160c', '#3c2214', '#52301c', '#6a4026', '#825232']), null, 28, false);
  return fim(S);
}

function salaoUnhas() {
  var S = new Spr(W, H, 0, 0);
  var RO = rampa(['#5a2a3a', '#7a3a50', '#a05068', '#c26a84', '#dc8aa2', '#eeaec0', '#f8d0dc']);
  area(S, 0, 0, W, 160, RO, function (x, y) { return 1 - Math.hypot(x - 192, y - 20) / 200 + ((x + 8) % 40 < 1 ? -0.4 : 0) + (H2(x >> 1, y >> 1) - 0.5) * 0.1; });
  S.caixa(0, 150, W, 10, rampa(['#c8b8bc', '#e6dadc', '#f8f0f2']), 0.3);
  // espelho com lâmpadas
  S.caixa(20, 30, 70, 92, rampa(['#b8a8ac', '#e6dadc', '#fbf6f6']), 0.2);
  area(S, 27, 37, 56, 78, rampa(['#6a7c8c', '#8a9cac', '#aebcc8', '#d4dee6']), function (x, y) { return 0.4 - (y - 37) / 100 + ((x - y + 200) % 31 < 3 ? 0.9 : 0); });
  for (var i = 0; i < 6; i++) { S.ell(23, 36 + i * 16, 2.6, 2.6, rampa(['#ffd890', '#fff4d0', '#ffffff']), 0.4); S.ell(87, 36 + i * 16, 2.6, 2.6, rampa(['#ffd890', '#fff4d0', '#ffffff']), 0.4); }
  // prateleira de esmaltes
  var cores = ['#e0457b', '#c0306a', '#ff8fb8', '#d6453a', '#f2c230', '#3d7bd8', '#4fd1e8', '#8c4ead', '#2a2a30', '#f4efe6', '#5aa06a', '#ff7a2f'];
  for (var r = 0; r < 3; r++) { S.caixa(250, 40 + r * 26, 116, 4, rampa(['#d8ccd0', '#f0e6e8', '#ffffff']), 0.3); for (var k = 0; k < 12; k++) { var c = cores[(k * 5 + r * 3) % cores.length]; S.caixa(254 + k * 9, 29 + r * 26, 6, 11, rampa([c, c, '#ffffff']), 0); S.rect(255 + k * 9, 25 + r * 26, 4, 4, '#2a2026'); S.set(255 + k * 9, 31 + r * 26, '#ffffff'); } }
  // mesa de manicure com luminária, esmaltes e banquinho
  S.caixa(122, 112, 104, 8, rampa(['#c8b8bc', '#ece2e4', '#ffffff']), 0.4); S.caixa(128, 120, 92, 40, rampa(['#d8c8cc', '#efe5e7', '#fbf6f6']), 0); S.rect(172, 120, 2, 40, '#c8b8bc'); S.set(150, 138, OURO[3]); S.set(196, 138, OURO[3]);
  S.cap(140, 112, 146, 84, 1, 1, rampa(['#8a8a92', '#c8c8d0'])); S.cap(146, 84, 162, 80, 1, 1, rampa(['#8a8a92', '#c8c8d0'])); S.ell(164, 84, 7, 4, rampa(['#e0457b', '#f08aae', '#ffd0e0']), 0.3);
  S.ell(196, 108, 10, 4, rampa(['#b8c4cc', '#e6eef2']), 0.3); S.rect(186, 102, 3, 6, '#e0457b'); S.rect(202, 100, 3, 8, '#3d7bd8'); S.cap(212, 110, 222, 107, 1, 1, LX);
  S.ell(108, 150, 12, 6, rampa(['#a04a6a', '#d06a92', '#f08aae', '#ffbad2']), 0.2); S.rect(106, 150, 4, 10, '#8a8a92');
  // vaso de planta
  S.caixa(232, 132, 14, 18, rampa(['#e6dadc', '#ffffff']), 0); for (var f = 0; f < 8; f++) S.cap(239, 132, 230 + f * 2.6, 108 + (f % 3) * 5, 1.6, 1, rampa(['#1e5a2e', '#2e7a3e', '#4a9e56']), 0.2);
  // pendentes do teto
  [140, 244].forEach(function (lx) { S.line(lx, 0, lx, 16, '#8a6a74'); S.poly([[lx - 9, 26], [lx + 9, 26], [lx + 5, 16], [lx - 5, 16]], rampa(['#a04a6a', '#d06a92', '#f08aae', '#ffd0e0']), 0.3); S.ell(lx, 27, 3, 1.6, rampa(['#ffd890', '#ffffff']), 0.5); });
  // quadros com fotos de unhas
  [[98, 34], [98, 66]].forEach(function (q, n) { S.caixa(q[0], q[1], 18, 24, OURO, 0.3); area(S, q[0] + 2, q[1] + 2, 14, 20, rampa(['#e8c8d0', '#f8e4ea']), function () { return 0.5; });
    S.ell(q[0] + 9, q[1] + 15, 5, 4, RP, 0.1); for (var u = 0; u < 4; u++) { S.cap(q[0] + 5 + u * 2.6, q[1] + 12, q[0] + 5 + u * 2.6, q[1] + 6 + Math.abs(u - 1.5), 1.2, 1.1, RP); S.set(q[0] + 5 + u * 2.6, q[1] + 6 + Math.abs(u - 1.5), n ? '#8c4ead' : '#e0457b'); } });
  // cadeira de pedicure, de couro rosa
  var CO = rampa(['#6a1a3a', '#8a2a52', '#b04070', '#d0608e', '#e888aa']);
  S.caixa(308, 98, 34, 34, CO, 0.2); for (var cs = 0; cs < 3; cs++) S.line(312, 106 + cs * 9, 338, 106 + cs * 9, CO[1]);
  S.caixa(302, 128, 46, 10, CO, 0.3); S.caixa(298, 116, 8, 18, CO, 0.2); S.caixa(344, 116, 8, 18, CO, 0.2);
  S.caixa(322, 138, 6, 14, rampa(['#8a8a92', '#c8c8d0', '#ffffff']), 0.3); S.ell(325, 153, 14, 3, rampa(['#8a8a92', '#c8c8d0', '#ffffff']), 0.3);
  S.caixa(352, 140, 18, 4, rampa(['#8a8a92', '#c8c8d0']), 0.2); S.ell(361, 152, 12, 4, rampa(['#a8d8e8', '#d4f0fa', '#ffffff']), 0.4);
  pisoPersp(S, 160, rampa(['#c8b8bc', '#e0d4d6', '#f2eaec', '#fbf6f6']), rampa(['#a07080', '#c48ea0', '#dcaabb', '#f0c8d4']), 26, true);
  // tapetinho na frente da cadeira
  S.ell(330, 176, 34, 6, rampa(['#c06a8a', '#dc8aa2', '#eeaec0']), 0.2);
  return fim(S, function (g) {
    reflexo(g, 161, 34, 0.22); [140, 244].forEach(function (lx) { pocaLuz(g, lx, 30, 30, 22, '255,230,200', 0.35); pocaLuz(g, lx, 182, 60, 10, '255,220,235', 0.18); });
    poeira(g, 26, 'rgba(255,255,255,0.5)', 7, 20, 150);
    silhueta(g, 'rgba(60,16,34,0.9)', function (c) { [[-2, 0.2, 30], [10, -0.4, 34], [22, 0.6, 24], [372, -0.3, 26], [384, 0.3, 30]].forEach(function (f) { c.save(); c.translate(f[0], 218); c.rotate(f[1]); c.moveTo(0, 0); c.quadraticCurveTo(-8, -f[2] / 2, 0, -f[2]); c.quadraticCurveTo(8, -f[2] / 2, 0, 0); c.restore(); }); c.rect(366, 206, 18, 10); });

    neon(g, [[192, 66], [180, 54], [176, 42], [184, 34], [192, 40], [200, 34], [208, 42], [204, 54], [192, 66]], '#ff4fa0');
    texto(g, 'NAILS', 192, 80, 12, '#fff4fa', '#ff4fa0');
    vinheta(g, 'rgba(255,200,230,0.12)');
  });
}

function laboratorio() {
  var S = new Spr(W, H, 0, 0);
  var AZ = rampa(['#0a0e16', '#101624', '#182034', '#222c46', '#2e3a5a', '#3e4c72']);
  area(S, 0, 0, W, 160, AZ, function (x, y) { return 0.8 - Math.hypot(x - 192, y - 40) / 220 + (x % 48 < 1 || y % 40 < 1 ? -0.5 : 0) + (x % 48 === 1 ? 0.3 : 0); });
  S.caixa(120, 4, 150, 5, rampa(['#8a9cb0', '#d0e0f0', '#ffffff']), 0.5);
  // racks de servidor
  var RK = rampa(['#08090c', '#121419', '#1c1f26', '#282c36', '#363b48']);
  [12, 54, 330].forEach(function (rx) { S.caixa(rx, 26, 38, 134, RK, 0.1); for (var j = 0; j < 14; j++) { S.rect(rx + 3, 30 + j * 9, 32, 7, '#14161c'); S.rect(rx + 3, 30 + j * 9, 32, 1, '#2e323c'); for (var l = 0; l < 4; l++) S.set(rx + 6 + l * 3, 33 + j * 9, H2(rx + l, j) > 0.5 ? '#3ddc84' : H2(j, l + rx) > 0.7 ? '#ffb040' : '#1d5a3a'); S.rect(rx + 22, 32 + j * 9, 10, 2, '#0a0b0e'); } });
  // mesa com três monitores de código
  S.caixa(112, 118, 206, 6, rampa(['#2a2e38', '#3e4450', '#5a6270']), 0.3); S.rect(120, 124, 4, 36, '#1c1f26'); S.rect(306, 124, 4, 36, '#1c1f26');
  [[124, 66, 54, 40], [184, 58, 60, 46], [250, 66, 54, 40]].forEach(function (m, i) {
    S.caixa(m[0], m[1], m[2], m[3], RK, 0.1); area(S, m[0] + 3, m[1] + 3, m[2] - 6, m[3] - 8, rampa(['#061810', '#0a2418', '#0f3020']), function () { return 0; });
    for (var l = 0; l < (m[3] - 12) / 4; l++) { var w = 6 + H2(l, i) * (m[2] - 20); S.rect(m[0] + 5 + (l % 3) * 3, m[1] + 6 + l * 4, w, 1, l % 4 === 0 ? '#ffd23f' : l % 3 === 0 ? '#4fd1e8' : '#3ddc84'); }
    S.rect(m[0] + m[2] / 2 - 2, m[1] + m[3], 4, 118 - m[1] - m[3], '#1c1f26');
  });
  S.caixa(186, 112, 46, 5, RK, 0.3); S.ell(250, 114, 5, 3, RK, 0.3); S.caixa(140, 108, 10, 10, rampa(['#e6e0d4', '#ffffff']), 0); S.rect(150, 110, 2, 4, '#e6e0d4');
  // quadro branco com diagrama
  S.caixa(104, 18, 84, 34, rampa(['#c8ccd2', '#e6eaee', '#fbfcfd']), 0.3);
  [[112, 24, 16, 8], [140, 24, 16, 8], [166, 30, 14, 8], [124, 38, 18, 8]].forEach(function (b) { S.rect(b[0], b[1], b[2], 1, '#2b5bb0'); S.rect(b[0], b[1] + b[3], b[2], 1, '#2b5bb0'); S.rect(b[0], b[1], 1, b[3], '#2b5bb0'); S.rect(b[0] + b[2], b[1], 1, b[3] + 1, '#2b5bb0'); });
  S.line(128, 28, 140, 28, '#d23b2f'); S.line(156, 28, 166, 34, '#d23b2f'); S.line(132, 32, 132, 38, '#d23b2f');
  // cabos pendurados
  for (var c = 0; c < 4; c++) for (var x = 0; x < 120; x++) S.set(100 + c * 50 + x, 12 + Math.sin(x / 120 * 3.14) * (10 + c * 3), ['#d23b2f', '#3d7bd8', '#f2c230', '#3ddc84'][c]);
  // post-its nos monitores, pato de borracha e caneca
  [[126, 68, '#ffd23f'], [172, 70, '#ff8fb8'], [292, 68, '#4fd1e8'], [296, 74, '#ffd23f']].forEach(function (p) { S.caixa(p[0], p[1], 6, 6, rampa([p[2], p[2], '#ffffff']), 0.1); S.line(p[0] + 1, p[1] + 2, p[0] + 4, p[1] + 2, '#6a5a40'); });
  var PT = rampa(['#a07a10', '#d8a820', '#f2c230', '#ffe070']); S.ell(292, 112, 6, 4.4, PT, 0.2); S.ell(297, 106, 3.6, 3.4, PT, 0.3); S.poly([[300, 106], [304, 107], [300, 108]], rampa(['#c0501a', '#ff7a2f']), 0.3); S.set(298, 105, '#1a0f14');
  // fita de LED embaixo da mesa
  S.rect(124, 124, 182, 1, '#4fd1e8');
  // cadeira de escritório
  var CD = rampa(['#08090c', '#121419', '#1c1f26', '#282c36', '#363b48']);
  S.caixa(198, 112, 32, 30, CD, 0.2); S.rect(202, 118, 24, 1, CD[4]); S.caixa(194, 140, 40, 6, CD, 0.3); S.rect(212, 146, 4, 8, CD[2]);
  S.line(198, 158, 230, 158, CD[3]); S.line(206, 154, 222, 154, CD[3]); S.ell(198, 158, 2, 1.6, CD, 0); S.ell(230, 158, 2, 1.6, CD, 0);
  // calhas de cabo no chão
  for (var cb = 0; cb < 3; cb++) for (var cx = 0; cx < 70; cx++) S.set(50 + cx, 156 + cb * 2 + Math.round(Math.sin(cx / 9 + cb) * 1.5), ['#d23b2f', '#3d7bd8', '#3ddc84'][cb]);
  pisoPersp(S, 160, rampa(['#141820', '#1e242e', '#2a323e', '#3a4452']), rampa(['#10141a', '#181e26', '#222a34', '#2e3844']), 30, true);
  // cabos pelo chão até a mesa
  for (var cb2 = 0; cb2 < 2; cb2++) for (var x3 = 0; x3 < 140; x3++) S.set(60 + x3, 172 + cb2 * 3 + Math.round(Math.sin(x3 / 14 + cb2 * 2) * 3), cb2 ? '#2b5bb0' : '#a02a2a');
  return fim(S, function (g) {
    reflexo(g, 161, 40, 0.26); pocaLuz(g, 214, 124, 120, 10, '79,209,232', 0.25); pocaLuz(g, 214, 176, 110, 14, '61,220,132', 0.14);
    [[31, 70], [73, 110], [349, 50]].forEach(function (p, i) { pocaLuz(g, p[0], p[1], 10, 10, i % 2 ? '61,220,132' : '255,90,90', 0.25); });
    poeira(g, 30, 'rgba(160,220,255,0.45)', 3, 20, 150);
    silhueta(g, 'rgba(4,6,10,0.9)', function (c) { c.rect(352, 176, 32, 40); c.rect(346, 186, 8, 30); });
    g.fillStyle = '#3ddc84'; g.fillRect(358, 184, 2, 1); g.fillRect(364, 184, 2, 1); g.fillStyle = '#d23b2f'; g.fillRect(370, 184, 2, 1);
 var r = g.createRadialGradient(214, 80, 10, 214, 90, 150); r.addColorStop(0, 'rgba(61,220,132,0.14)'); r.addColorStop(1, 'rgba(61,220,132,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); vinheta(g, 'rgba(120,180,255,0.06)'); });
}

function lojaBebidas() {
  var S = new Spr(W, H, 0, 0);
  var PA = rampa(['#1e2420', '#2a332c', '#38443a', '#4a584c', '#5e6e60', '#76887a']);
  area(S, 0, 0, W, 160, PA, function (x, y) { return 1 - Math.hypot(x - 192, y) / 220 + (H2(x >> 1, y >> 1) - 0.5) * 0.1; });
  S.caixa(0, 0, W, 12, rampa(['#0e1210', '#1a201c']), 0); [60, 192, 324].forEach(function (x) { S.caixa(x - 40, 2, 80, 4, rampa(['#c0d8d0', '#f0fff8', '#ffffff']), 0.6); });
  // geladeiras de porta de vidro; a primeira só de energético laranja
  var latas = [['#e06e17', '#ffb766'], ['#2f6ad8', '#7ab8f4'], ['#2e8a3e', '#6ad07a'], ['#c0306a', '#ff8fb8'], ['#c8c8d0', '#ffffff'], ['#f2c230', '#fff0a0']];
  for (var d = 0; d < 3; d++) {
    var gx = 8 + d * 62; S.caixa(gx, 22, 58, 138, rampa(['#8a9098', '#b8bec6', '#dce2e8']), 0.2);
    area(S, gx + 4, 26, 50, 124, rampa(['#a8d8e8', '#c8f0ff', '#e8fbff']), function (x, y) { return 0.2 - (y - 26) / 300; });
    for (var r = 0; r < 5; r++) { S.rect(gx + 4, 48 + r * 24, 50, 2, '#9aa4ac'); for (var k = 0; k < 6; k++) { var L = latas[d === 0 ? 0 : (k + r + d) % latas.length]; S.rect(gx + 6 + k * 8, 34 + r * 24, 6, 13, L[0]); S.rect(gx + 6 + k * 8, 34 + r * 24, 2, 13, L[1]); S.rect(gx + 6 + k * 8, 34 + r * 24, 6, 1, '#d8dde4'); } }
    S.rect(gx + 50, 70, 2, 30, '#5a6068'); S.line(gx + 8, 30, gx + 20, 60, '#ffffff');
  }
  // prateleira de garrafas e balcão com caixa registradora
  for (var p = 0; p < 3; p++) { S.caixa(206, 36 + p * 30, 170, 4, MA, 0.3); for (var b = 0; b < 15; b++) { var cg = ['#2f6a3a', '#6a3a1a', '#8a1a2a', '#c8a040', '#2a4a6a'][(b + p) % 5]; S.caixa(210 + b * 11, 14 + p * 30, 6, 22, rampa([cg, cg, '#ffffff']), 0); S.rect(212 + b * 11, 8 + p * 30, 2, 6, cg); S.rect(210 + b * 11, 24 + p * 30, 6, 5, '#f3e6d4'); } }
  S.caixa(240, 118, 144, 42, rampa(['#3a2418', '#52341f', '#6a4428', '#825432']), 0.1); S.caixa(236, 112, 148, 7, MA, 0.4);
  S.caixa(300, 92, 30, 20, rampa(['#1c1f26', '#2c303a', '#40444f']), 0.2); S.rect(304, 95, 22, 6, '#3ddc84'); S.caixa(296, 106, 38, 6, rampa(['#2c303a', '#40444f']), 0);
  // etiquetas de preço nas prateleiras de garrafa
  for (var pp2 = 0; pp2 < 3; pp2++) for (var bb = 0; bb < 15; bb += 3) S.caixa(211 + bb * 11, 40 + pp2 * 30, 7, 3, rampa(['#c8a020', '#ffd23f', '#fff0a0']), 0.2);
  // caixas de energético empilhadas
  var CXB = rampa(['#5a2a0a', '#8a4410', '#c0601a', '#e07e2a', '#f4a050']);
  [[198, 136, 22, 24], [214, 136, 22, 24], [205, 114, 22, 22]].forEach(function (c) { S.caixa(c[0], c[1], c[2], c[3], CXB, 0.15); S.rect(c[0] + 2, c[1] + c[3] / 2 - 3, c[2] - 4, 5, '#1a0f14'); S.rect(c[0] + 3, c[1] + c[3] / 2 - 2, c[2] - 6, 3, '#ffd23f'); });
  pisoPersp(S, 160, rampa(['#8a8c84', '#a8aaa0', '#c8cabe', '#e0e2d6']), rampa(['#4a4c46', '#5e605a', '#74766e', '#8a8c84']), 24, true);
  // cestinha de compras no chão
  var CE = rampa(['#7a1414', '#a82020', '#d23b2f', '#f06a5a']); S.caixa(344, 172, 26, 12, CE, 0.2); for (var gr2 = 0; gr2 < 5; gr2++) S.rect(346 + gr2 * 5, 174, 1, 8, CE[0]); S.cap(346, 172, 368, 172, 1, 1, rampa(['#5a5a62', '#8a8a92'])); S.rect(350, 170, 6, 3, '#e06e17'); S.rect(358, 169, 5, 4, '#2f6ad8');
  return fim(S, function (g) {
    reflexo(g, 161, 46, 0.3); [60, 192, 324].forEach(function (x) { pocaLuz(g, x, 8, 60, 14, '220,255,240', 0.3); pocaLuz(g, x, 186, 70, 10, '230,255,245', 0.12); });
    pocaLuz(g, 70, 90, 80, 70, '160,220,255', 0.12);
    g.fillStyle = '#1a0f14'; g.fillRect(203, 120, 26, 8); texto(g, 'VOLTZ', 216, 124, 6, '#ffd23f');
    poeira(g, 18, 'rgba(255,255,255,0.4)', 11, 20, 150);
    silhueta(g, 'rgba(10,14,12,0.9)', function (c) { c.rect(0, 196, 46, 20); c.rect(4, 186, 38, 12); c.rect(44, 204, 24, 12); });
    g.fillStyle = 'rgba(224,110,23,0.55)'; g.fillRect(6, 188, 6, 8); g.fillRect(16, 188, 6, 8); g.fillRect(26, 188, 6, 8);

    g.fillStyle = '#1a0f14'; g.fillRect(250, 124, 84, 20); g.fillStyle = '#ffd23f'; g.fillRect(251, 125, 82, 18); texto(g, 'PROMOÇÃO', 292, 134, 11, '#1a0f14');
    g.fillStyle = '#1a0f14'; g.fillRect(14, 12, 54, 10); texto(g, 'ENERGIA', 41, 17, 8, '#ff7a2f');
    vinheta(g, 'rgba(200,255,230,0.08)');
  });
}

function biblioteca() {
  var S = new Spr(W, H, 0, 0);
  var VI = rampa(['#1a0810', '#2a0c18', '#3e1424', '#561c32', '#702842']);
  area(S, 0, 0, W, 160, VI, function (x, y) { var c = x % 20, d = y % 20; return 0.8 - Math.hypot(x - 192, y - 60) / 200 + ((c === 10 && d === 11) || (c === 9 && d === 10) || (c === 11 && d === 10) || (c === 10 && d === 12) ? 0.9 : 0); });
  var ES = rampa(['#120a06', '#1e120a', '#2e1c10', '#43291a', '#5a3824']);
  var capas = ['#a0204a', '#c0306a', '#e0457b', '#6a1430', '#8c4ead', '#4a2463', '#d6453a', '#2a1a2a', '#f08aae', '#7a1a16'];
  [[6, 116], [262, 116]].forEach(function (e, n) {
    S.caixa(e[0], 10, e[1], 150, ES, 0.1);
    for (var r = 0; r < 5; r++) {
      S.rect(e[0] + 4, 38 + r * 28, e[1] - 8, 4, ES[3]);
      var x = e[0] + 6;
      while (x < e[0] + e[1] - 12) { var w = 3 + Math.floor(H2(x, r + n * 9) * 4), h = 16 + Math.floor(H2(r, x) * 8), c = capas[Math.floor(H2(x + n, r * 3) * capas.length)]; S.caixa(x, 38 + r * 28 - h, w, h, rampa([c, c, '#ffffff']), 0); if (h > 20) S.set(x + 1, 38 + r * 28 - h + 4, '#f2c230'); if (H2(x, r) > 0.8) S.set(x + 1, 38 + r * 28 - 8, '#ff8fb8'); x += w + (H2(x, r * 7) > 0.9 ? 4 : 0); }
    }
  });
  // escada de biblioteca
  S.cap(244, 160, 262, 20, 1.6, 1.6, MA); S.cap(256, 160, 274, 20, 1.6, 1.6, MA); for (var d = 0; d < 7; d++) S.line(246 + d * 2.6, 150 - d * 20, 258 + d * 2.6, 150 - d * 20, MA[4]);
  // poltrona de veludo e abajur
  S.ell(176, 128, 22, 18, rampa(['#3a0612', '#5a0c1c', '#7a1428', '#9a2036', '#b83448']), 0.1); S.caixa(156, 132, 40, 16, rampa(['#5a0c1c', '#7a1428', '#9a2036']), 0.2); S.ell(156, 138, 6, 12, rampa(['#3a0612', '#5a0c1c', '#7a1428']), 0); S.ell(196, 138, 6, 12, rampa(['#5a0c1c', '#7a1428', '#9a2036']), 0.2);
  S.rect(160, 150, 3, 10, OURO[2]); S.rect(190, 150, 3, 10, OURO[2]);
  S.rect(222, 96, 2, 62, OURO[2]); S.poly([[212, 98], [234, 98], [228, 82], [218, 82]], rampa(['#a0204a', '#e0457b', '#ff8fb8']), 0.3); S.caixa(214, 156, 18, 3, OURO, 0);
  S.caixa(130, 62, 72, 4, ES, 0.2); for (var k = 0; k < 6; k++) S.caixa(136 + k * 10, 48, 8, 14, rampa(['#6a1430', '#c0306a', '#ff8fb8']), 0);
  // quadro de coração com moldura dourada
  S.caixa(232, 12, 22, 26, OURO, 0.3); area(S, 234, 14, 18, 22, rampa(['#3a0612', '#5a0c1c']), function () { return 0.5; });
  S.ell(240, 23, 3, 3, rampa(['#a0204a', '#e0457b', '#ff8fb8']), 0.3); S.ell(246, 23, 3, 3, rampa(['#a0204a', '#e0457b', '#ff8fb8']), 0.3); S.poly([[237, 24], [249, 24], [243, 31]], rampa(['#a0204a', '#e0457b', '#ff8fb8']), 0.3);
  // mesinha com vela e taça
  S.caixa(128, 136, 22, 3, MA, 0.3); S.rect(138, 139, 2, 20, MA[1]); S.rect(132, 157, 14, 2, MA[1]);
  S.caixa(132, 126, 4, 10, rampa(['#e6dccc', '#fbf6ec']), 0.3); S.set(134, 124, '#ffd23f'); S.set(134, 123, '#fff4c0');
  S.line(144, 128, 144, 135, '#c8c8d0'); S.ell(144, 126, 3, 2.4, rampa(['#6a0a1a', '#a0102a', '#d0304a']), 0.3); S.rect(142, 135, 5, 1, '#c8c8d0');
  // livros empilhados no chão junto da estante
  [['#a0204a', 10], ['#4a2463', 12], ['#e0457b', 9], ['#6a1430', 11]].forEach(function (lv, i) { S.caixa(108 - lv[1] / 2 + (i % 2), 156 - i * 4, lv[1] + 6, 4, rampa([lv[0], lv[0], '#ffffff']), 0.1); });
  pisoPersp(S, 160, rampa(['#3a0812', '#520c1a', '#6a1424', '#821c30']), null, 400, false);
  // tapete redondo
  S.ell(192, 190, 128, 18, rampa(['#4a0a1a', '#6a1226', '#8a1e34', '#a83044']), 0.05); S.ell(192, 190, 112, 14, rampa(['#6a1226', '#8a1e34', '#a83044', '#c84a5a']), 0.1);
  for (var tp = 0; tp < 24; tp++) { var ta = tp / 24 * 6.283; S.set(192 + Math.cos(ta) * 120, 190 + Math.sin(ta) * 16, '#ffd23f'); }
  S.ell(192, 190, 40, 5, rampa(['#8a1e34', '#c84a5a', '#e07a8a']), 0.2);
  return fim(S, function (g) {
    pocaLuz(g, 134, 122, 26, 22, '255,200,120', 0.45); pocaLuz(g, 223, 186, 90, 16, '255,120,170', 0.18);
    for (var hz = 0; hz < 8; hz++) { g.globalAlpha = 0.35; coracao(g, 40 + H2(hz, 4) * 300, 20 + H2(hz, 5) * 120, hz % 2 ? '#ff8fb8' : '#e0457b'); } g.globalAlpha = 1;
    poeira(g, 30, 'rgba(255,200,220,0.45)', 13, 70, 160);
    silhueta(g, 'rgba(26,6,12,0.92)', function (c) { c.rect(0, 198, 40, 18); c.rect(4, 190, 30, 9); c.rect(10, 182, 26, 9); c.rect(350, 200, 34, 16); c.rect(356, 192, 28, 9); });

    var r = g.createRadialGradient(223, 92, 5, 223, 110, 140); r.addColorStop(0, 'rgba(255,120,170,0.25)'); r.addColorStop(1, 'rgba(255,120,170,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1a0f14'; g.fillRect(134, 22, 64, 18); g.fillStyle = '#2a0c18'; g.fillRect(135, 23, 62, 16); texto(g, 'ROMANCE', 166, 31, 9, '#ff8fb8'); texto(g, '+18', 166, 74, 8, '#ffd23f', '#1a0f14');
    vinheta(g, 'rgba(255,130,180,0.08)');
  });
}

// --- enfermaria do Mona: azulejo, janela com persiana, armário de remédios, soro, leito com cortina e relógio de plantão
function enfermaria() {
  var S = new Spr(W, H, 0, 0);
  var PA = rampa(['#3a5a58', '#4e7470', '#64908a', '#7eaaa2', '#9cc4bc', '#bcdcd4']);
  area(S, 0, 0, W, 100, PA, function (x, y) { return 0.8 - Math.hypot(x - 192, y - 40) / 330 + (H2(x >> 1, y >> 1) - 0.5) * 0.08; });
  var AZ = rampa(['#7a98a0', '#a4bcc4', '#c8dce2', '#e6f2f4']);
  area(S, 0, 100, W, 60, AZ, function (x, y) { return (x % 12 === 0 || (y - 100) % 12 === 0) ? 0.1 : 0.72 - (y - 100) / 160 + (H2(x / 12 | 0, (y - 100) / 12 | 0) - 0.5) * 0.18; });
  S.rect(0, 99, W, 2, '#3e6460'); S.rect(0, 101, W, 1, '#e6f2f4');
  // janela com persiana
  S.caixa(16, 18, 66, 62, rampa(['#c8d4d8', '#e6eef0', '#f8fcfc']), 0.2);
  area(S, 20, 22, 58, 54, rampa(['#4a8ac8', '#7ab4e4', '#b4dcf4', '#e0f2fc']), function (x, y) { return 0.85 - y / 160 + (H2(x >> 2, y >> 2) - 0.5) * 0.05; });
  S.ell(36, 60, 16, 8, rampa(['#4a7a5a', '#6a9a6e', '#8ab486']), 0.1); S.ell(64, 64, 18, 7, rampa(['#4a7a5a', '#6a9a6e', '#8ab486']), 0.2);
  for (var pz = 0; pz < 9; pz++) S.caixa(20, 22 + pz * 5, 58, 2, rampa(['#c8d4d8', '#eef4f6', '#ffffff']), 0.3);
  S.rect(48, 18, 1, 62, '#9aa8ac'); S.rect(14, 80, 70, 3, '#d0dcdf');
  // armário de remédios com porta de vidro
  S.caixa(98, 30, 54, 66, rampa(['#b8c8cc', '#dbe6e8', '#f2f8f8']), 0.1);
  area(S, 102, 34, 46, 58, rampa(['#5a8890', '#7eaab0', '#a8ccd0']), function (x, y) { return 0.6 + ((x + y) % 23 < 3 ? 0.3 : 0); });
  S.rect(125, 34, 1, 58, '#c8d4d8'); S.rect(102, 52, 46, 2, '#e6eef0'); S.rect(102, 72, 46, 2, '#e6eef0');
  var fr = ['#d23b2f', '#f2c230', '#3d7bd8', '#ffffff', '#e0457b', '#5ccf8a', '#8c4ead'];
  [36, 56, 76].forEach(function (py, r) { for (var i = 0; i < 6; i++) { var c = fr[(i * 3 + r) % fr.length], h = 7 + (i + r) % 3 * 3, bx = 104 + i * 7 + (i > 2 ? 2 : 0); S.caixa(bx, py + 16 - h, 5, h, rampa([c, c, '#ffffff']), 0.1); S.rect(bx, py + 16 - h, 5, 1, '#f4f4f0'); } });
  S.caixa(119, 42, 12, 9, rampa(['#d6453a', '#f05a4a', '#ff8a7a']), 0.1); S.rect(124, 43, 2, 7, '#ffffff'); S.rect(121, 46, 8, 2, '#ffffff');
  // carrinho de curativo
  S.caixa(104, 122, 40, 3, rampa(['#8a9aa4', '#c8d4d8', '#eef4f6']), 0.2); S.caixa(104, 142, 40, 3, rampa(['#8a9aa4', '#c8d4d8', '#eef4f6']), 0.2);
  S.rect(105, 124, 2, 32, '#8a9aa4'); S.rect(141, 124, 2, 32, '#8a9aa4'); S.ell(106, 157, 2, 2, rampa(['#101216', '#2a2e36']), 0); S.ell(142, 157, 2, 2, rampa(['#101216', '#2a2e36']), 0);
  S.caixa(108, 116, 12, 6, rampa(['#e6eef0', '#ffffff']), 0.2); S.caixa(124, 118, 8, 4, rampa(['#5ccf8a', '#a8f0c4']), 0.2); S.caixa(110, 136, 26, 6, rampa(['#3d7bd8', '#7ab4e4']), 0.2);
  // álcool em gel na parede
  S.caixa(166, 66, 10, 18, rampa(['#c8d4d8', '#eef4f6', '#ffffff']), 0.2); S.rect(168, 72, 6, 7, '#7ad4e8'); S.rect(169, 84, 3, 3, '#8a9aa4');
  // relógio de plantão e placa
  S.ell(192, 24, 11, 11, rampa(['#1a2024', '#3a4448', '#6a767a']), 0); S.ell(192, 24, 9, 9, rampa(['#d8e0e2', '#f4f8f8', '#ffffff']), 0.3);
  for (var h = 0; h < 12; h++) S.set(192 + Math.round(Math.cos(h / 12 * 6.283) * 7), 24 + Math.round(Math.sin(h / 12 * 6.283) * 7), '#3a4448');
  S.line(192, 24, 192, 18, '#1a2024'); S.line(192, 24, 196, 27, '#1a2024'); S.line(192, 24, 186, 28, '#d23b2f');
  S.caixa(160, 40, 64, 13, rampa(['#14504c', '#1d6a64', '#28857c']), 0.1);
  // suporte de soro
  S.rect(252, 36, 2, 122, '#9aa8ac'); S.rect(246, 36, 14, 2, '#9aa8ac'); S.ell(253, 158, 8, 2, rampa(['#4a5458', '#8a9aa4']), 0);
  S.caixa(244, 40, 10, 16, rampa(['#a8d0dc', '#d4ecf4', '#f4fcff']), 0.3); S.rect(246, 47, 6, 8, '#f2e6a0'); S.rect(248, 56, 2, 3, '#c9ccd1'); S.line(249, 59, 256, 120, '#d4ecf4');
  // cortina no trilho e leito
  S.rect(272, 14, 112, 2, '#8a9aa4');
  for (var cx = 274; cx < 306; cx++) { var dob = Math.sin((cx - 274) * 0.55); for (var cy = 16; cy < 142; cy++) S.pinta(cx, cy, rampa(['#6a90b4', '#8ab0d0', '#b0cce4', '#d0e2f2']), 0.55 + dob * 0.3 - cy / 600); }
  for (var cr = 0; cr < 5; cr++) S.ell(276 + cr * 7, 16, 1.6, 1.6, rampa(['#6a767a', '#c8d4d8']), 0);
  S.caixa(306, 116, 76, 6, rampa(['#8a9aa4', '#c8d4d8', '#eef4f6']), 0.2); S.rect(308, 122, 3, 34, '#8a9aa4'); S.rect(376, 122, 3, 34, '#8a9aa4');
  S.caixa(304, 88, 4, 40, rampa(['#8a9aa4', '#c8d4d8', '#eef4f6']), 0.2);
  S.caixa(308, 104, 74, 12, rampa(['#c8d4d8', '#eef4f6', '#ffffff']), 0.3); S.ell(322, 102, 12, 5, rampa(['#d8e0e2', '#f4f8f8', '#ffffff']), 0.3);
  S.caixa(334, 102, 48, 12, rampa(['#14504c', '#28857c', '#38a197', '#58bdb2']), 0.2); S.line(334, 105, 381, 105, '#7ad4c8');
  S.ell(310, 157, 2.5, 2.5, rampa(['#101216', '#2a2e36']), 0); S.ell(377, 157, 2.5, 2.5, rampa(['#101216', '#2a2e36']), 0);
  // piso vinílico
  pisoPersp(S, 160, rampa(['#6a8a86', '#88a8a2', '#a8c4be', '#c4dcd6']), rampa(['#5a7a76', '#789894', '#98b4ae', '#b4ccc6']), 28, true);
  return fim(S, function (g) {
    // luz fria das lâmpadas fluorescentes
    g.fillStyle = '#f4fffc'; g.fillRect(110, 0, 70, 3); g.fillRect(214, 0, 70, 3);
    var r = g.createLinearGradient(0, 0, 0, 120); r.addColorStop(0, 'rgba(220,255,250,0.22)'); r.addColorStop(1, 'rgba(220,255,250,0)'); g.fillStyle = r; g.fillRect(90, 0, 214, 120);
    pocaLuz(g, 50, 172, 70, 12, '255,250,220', 0.25); pocaLuz(g, 192, 182, 110, 16, '220,255,250', 0.18);
    texto(g, 'ENFERMARIA', 192, 47, 8, '#e6f8f4');
    poeira(g, 18, 'rgba(255,255,255,0.4)', 21, 20, 150);
    silhueta(g, 'rgba(10,24,24,0.9)', function (c) { c.rect(0, 200, 34, 16); c.rect(354, 198, 30, 18); c.rect(360, 190, 24, 9); });
    vinheta(g, 'rgba(200,255,240,0.06)');
  });
}

// --- Convenção de Anime: telão, faixas, estandes de bonecos e pelúcias, público e luzes coloridas
function convencao() {
  var S = new Spr(W, H, 0, 0);
  area(S, 0, 0, W, 160, rampa(['#0a0614', '#120a22', '#1c1232', '#281a44', '#36245a']), function (x, y) { return 0.7 - y / 260 + (H2(x >> 2, y >> 2) - 0.5) * 0.08 - Math.abs(x - 192) / 700; });
  // treliça de luz no teto
  S.rect(0, 6, W, 2, '#3a3a4a'); S.rect(0, 16, W, 2, '#3a3a4a'); for (var tx = 0; tx < W; tx += 12) { S.line(tx, 8, tx + 6, 16, '#4a4a5a'); S.line(tx + 6, 16, tx + 12, 8, '#4a4a5a'); }
  [40, 110, 270, 340].forEach(function (lx, i) { S.caixa(lx - 4, 18, 8, 7, rampa(['#1a1a22', '#2a2a36', '#3a3a4a']), 0.2); S.rect(lx - 3, 25, 6, 1, ['#ff6ad0', '#4fd1e8', '#ffd23f', '#7ae06a'][i]); });
  // telão
  S.caixa(130, 26, 124, 70, rampa(['#0c0c12', '#16161e', '#22222c']), 0.1);
  area(S, 134, 30, 116, 62, rampa(['#3a0a2a', '#7a1a3a', '#c8403a', '#f08a3a', '#ffd06a']), function (x, y) { return 0.9 - (y - 30) / 70; });
  S.ell(192, 70, 14, 14, rampa(['#ffe08a', '#fff0c0', '#ffffff']), 0.3);
  S.poly([[134, 92], [160, 74], [180, 84], [204, 70], [228, 82], [250, 76], [250, 92]], rampa(['#1a0612', '#2a0c1c']), 0);
  S.poly([[198, 92], [200, 70], [204, 64], [208, 70], [210, 92]], rampa(['#0c0408', '#1a0812']), 0); S.ell(204, 61, 3.4, 3.6, rampa(['#0c0408', '#1a0812']), 0); S.line(208, 66, 222, 52, '#d8dce2');
  // faixas penduradas
  [[8, '#d23b2f'], [54, '#3d7bd8'], [304, '#8c4ead'], [350, '#38a197']].forEach(function (f, i) {
    S.caixa(f[0], 20, 26, 60, rampa([f[1], f[1], '#ffffff']), 0.05); S.poly([[f[0], 80], [f[0] + 26, 80], [f[0] + 13, 88]], rampa([f[1], f[1]]), 0);
    S.ell(f[0] + 13, 40, 7, 7, rampa(['#f4f4ee', '#ffffff']), 0.4); S.ell(f[0] + 13, 40, 3, 3, rampa([f[1], f[1]]), 0); for (var l = 0; l < 3; l++) S.rect(f[0] + 6, 54 + l * 6, 14 - l * 3, 2, '#f4f4ee');
  });
  // estande de bonecos (esquerda)
  S.caixa(8, 96, 104, 44, rampa(['#2a1a3a', '#3a2650', '#4a3266']), 0.1);
  for (var pr = 0; pr < 2; pr++) { S.rect(12, 112 + pr * 16, 96, 2, '#8a7aa0'); for (var bq = 0; bq < 8; bq++) { var cor = ['#d23b2f', '#3d7bd8', '#f2c230', '#e0457b', '#5ccf8a', '#ff8f2e', '#c9ccd1', '#8c4ead'][(bq + pr * 3) % 8]; S.caixa(15 + bq * 12, 104 + pr * 16, 6, 8, rampa([cor, cor, '#ffffff']), 0.1); S.ell(18 + bq * 12, 102 + pr * 16, 2.6, 2.6, KP, 0.2); S.ell(18 + bq * 12, 100 + pr * 16, 2.8, 1.6, rampa([['#1a1a1a', '#f2c230', '#e0457b', '#3d7bd8'][bq % 4], '#ffffff']), 0); } }
  S.caixa(2, 140, 116, 18, rampa(['#7a1414', '#a82020', '#d23b2f']), 0.1); S.rect(2, 140, 116, 2, '#f2c230');
  // estande de pelúcias (direita)
  S.caixa(272, 96, 104, 44, rampa(['#1a2a3a', '#243a50', '#304a66']), 0.1);
  for (var pl = 0; pl < 7; pl++) { var pc = ['#ff8fb8', '#ffd23f', '#8ad0f4', '#ffffff', '#7ae06a', '#ff8f2e', '#c9a8f0'][pl], px = 282 + pl * 14, py = 128 - (pl % 2) * 6; S.ell(px, py, 6, 6, rampa([pc, pc, '#ffffff']), 0.2); S.ell(px - 3, py - 6, 2, 2.4, rampa([pc, '#ffffff']), 0); S.ell(px + 3, py - 6, 2, 2.4, rampa([pc, '#ffffff']), 0); S.set(px - 2, py - 1, '#1a0f14'); S.set(px + 2, py - 1, '#1a0f14'); S.set(px, py + 1, '#e0457b'); }
  S.caixa(266, 140, 116, 18, rampa(['#14406a', '#1e5a90', '#3d7bd8']), 0.1); S.rect(266, 140, 116, 2, '#4fd1e8');
  // público no fundo
  for (var pb = 0; pb < 26; pb++) { var bx = 118 + pb * 6 + (pb % 2) * 2, by = 150 - (pb % 3) * 2; S.ell(bx, by, 3.2, 3.6, rampa(['#0a0612', '#160e22', '#22162e']), 0); S.caixa(bx - 4, by + 3, 8, 8, rampa(['#0a0612', '#160e22']), 0); }
  // carpete
  pisoPersp(S, 160, rampa(['#1a1e3a', '#242a50', '#303866', '#3e4880']), null, 60, false);
  return fim(S, function (g) {
    [[40, '255,106,208'], [110, '79,209,232'], [270, '255,210,63'], [340, '122,224,106']].forEach(function (l) {
      g.save(); g.globalCompositeOperation = 'lighter'; var r = g.createLinearGradient(0, 26, 0, 200); r.addColorStop(0, 'rgba(' + l[1] + ',0.28)'); r.addColorStop(1, 'rgba(' + l[1] + ',0)'); g.fillStyle = r;
      g.beginPath(); g.moveTo(l[0] - 3, 26); g.lineTo(l[0] + 3, 26); g.lineTo(l[0] + 40, 200); g.lineTo(l[0] - 40, 200); g.closePath(); g.fill(); g.restore();
      pocaLuz(g, l[0], 190, 44, 8, l[1], 0.3);
    });
    texto(g, 'ANIME FEST', 192, 38, 11, '#fff4dc', '#1a0f14'); texto(g, 'BONECOS', 60, 92, 7, '#f2c230'); texto(g, 'PELÚCIAS', 324, 92, 7, '#4fd1e8');
    for (var cf = 0; cf < 40; cf++) { g.fillStyle = ['#ff6ad0', '#4fd1e8', '#ffd23f', '#7ae06a', '#ffffff'][cf % 5]; g.fillRect(Math.round(H2(cf, 31) * W), Math.round(H2(cf, 32) * 150), 2, 1); }
    silhueta(g, 'rgba(8,4,14,0.92)', function (c) { c.rect(0, 198, 40, 18); c.rect(6, 188, 10, 11); c.rect(20, 190, 12, 9); c.rect(346, 196, 38, 20); c.rect(352, 186, 10, 11); c.rect(368, 188, 12, 9); });
    vinheta(g, 'rgba(200,120,255,0.07)');
  });
}

function jardim() {
  var S = new Spr(W, H, 0, 0);
  var CEU = rampa(['#3a7ac0', '#4e8ed0', '#66a4dc', '#82bae6', '#a2d0ee', '#c4e4f6']);
  area(S, 0, 0, W, 150, CEU, function (x, y) { return 1 - y / 70; });
  var NB = rampa(['#c8dcec', '#e6f0f8', '#ffffff']);
  [[60, 26, 22], [150, 16, 16], [300, 30, 26]].forEach(function (n) { S.ell(n[0], n[1], n[2], n[2] * 0.4, NB, 0.3); S.ell(n[0] - n[2] * 0.4, n[1] - 3, n[2] * 0.5, n[2] * 0.4, NB, 0.4); });
  S.ell(352, 18, 10, 10, rampa(['#f2c230', '#ffe080', '#fff8d0']), 0.5);
  // árvore com frutas
  S.cap(40, 150, 44, 60, 7, 5, rampa(['#2a1a10', '#4a2e1a', '#6a4428']), 0); var FO = rampa(['#123a1a', '#1e5a2a', '#2e7a3a', '#4a9e4e', '#6ac06a']);
  [[44, 52, 28], [22, 66, 20], [68, 64, 22], [44, 76, 22]].forEach(function (c) { S.ell(c[0], c[1], c[2], c[2] * 0.8, FO, 0.2); });
  for (var i = 0; i < 6; i++) S.ell(30 + H2(i, 1) * 30, 50 + H2(i, 2) * 30, 2, 2, rampa(['#a02a2a', '#e04a3a']), 0.4);
  // cerca de madeira
  for (var x = 80; x < W; x += 12) { S.caixa(x, 86, 10, 64, rampa(['#6a4a2a', '#8a6438', '#a88048', '#c49a5c']), 0.1); S.poly([[x, 86], [x + 5, 80], [x + 10, 86]], rampa(['#8a6438', '#a88048', '#c49a5c']), 0.2); }
  S.caixa(80, 98, W - 80, 4, rampa(['#5a3e22', '#7a5430']), 0.2); S.caixa(80, 130, W - 80, 4, rampa(['#5a3e22', '#7a5430']), 0.2);
  // varal com roupa
  for (var v = 0; v < 200; v++) S.set(150 + v, 70 + Math.sin(v / 200 * 3.14) * 8, '#e6e0d4');
  [[170, '#d23b2f', 14, 18], [200, '#3d7bd8', 18, 22], [236, '#f2c230', 12, 14], [266, '#e0457b', 16, 24], [300, '#f4efe6', 14, 16]].forEach(function (r) { var yy = Math.round(70 + Math.sin((r[0] - 150) / 200 * 3.14) * 8); S.caixa(r[0], yy, r[2], r[3], rampa([r[1], r[1], '#ffffff']), 0.1); S.set(r[0] + 2, yy, '#c9a24a'); S.set(r[0] + r[2] - 3, yy, '#c9a24a'); });
  // casinha de cachorro, canteiro, vasilha e mangueira
  S.caixa(300, 112, 44, 38, rampa(['#8a2a1e', '#a83a28', '#c4503a']), 0.1); S.poly([[296, 114], [322, 92], [348, 114]], rampa(['#3a2418', '#5a3a28', '#7a5038']), 0.2); S.ell(322, 136, 9, 12, rampa(['#120a06', '#1e120a']), 0); S.rect(312, 104, 20, 6, '#f4efe6');
  for (var f = 0; f < 28; f++) { var fx = 90 + f * 7 + H2(f, 3) * 4, fy = 146 - H2(f, 4) * 10; S.line(fx, fy, fx, 152, '#2e7a3a'); S.ell(fx, fy, 2.4, 2.4, rampa([['#e0457b', '#f2c230', '#ffffff', '#8c4ead', '#ff7a2f'][f % 5], '#ffffff']), 0.3); S.set(fx, fy, '#f2c230'); }
  var GR = rampa(['#1e4a1e', '#2a6226', '#387c30', '#4a963c', '#62ae4a', '#80c45c']);
  for (var y = 152; y < H; y++) for (var x2 = 0; x2 < W; x2++) S.pinta(x2, y, GR, 0.5 - (y - 152) / 90 + (H2(x2, y) - 0.5) * 0.6 + (H2(x2 >> 2, y >> 1) - 0.5) * 0.3);
  S.rect(0, 152, W, 1, '#1e4a1e'); for (var tt = 0; tt < 80; tt++) { var gx = H2(tt, 9) * W; S.line(gx, 154, gx + 1, 149, '#4a963c'); }
  S.ell(352, 166, 8, 3, rampa(['#2b5bb0', '#3d7bd8', '#6ea0ec']), 0.3); for (var m = 0; m < 60; m++) S.set(240 + m, 176 + Math.sin(m / 6) * 3, '#2e8a3e');
  // sombra da árvore, caminho de pedras, arbustos, regador e anão de jardim
  S.ell(54, 160, 40, 6, rampa(['#163a16', '#1e4a1e']), 0);
  [[150, 172, 10], [178, 184, 12], [210, 198, 13], [246, 210, 14]].forEach(function (p) { S.ell(p[0], p[1], p[2], p[2] * 0.35, rampa(['#6a6a62', '#8a8a80', '#aaa89c', '#c8c6b8']), 0.2); });
  var AB = rampa(['#123a1a', '#1e5a2a', '#2e7a3a', '#4a9e4e', '#6ac06a']);
  [[96, 148, 14], [112, 150, 10], [286, 150, 12]].forEach(function (a) { S.ell(a[0], a[1], a[2], a[2] * 0.7, AB, 0.2); S.set(a[0] - 3, a[1] - 4, '#e0457b'); S.set(a[0] + 4, a[1] - 2, '#ffffff'); });
  var RG = rampa(['#1e5a3a', '#2e7a52', '#4a9e6e', '#6ac08a']); S.caixa(62, 158, 16, 12, RG, 0.2); S.cap(78, 160, 88, 152, 1.4, 1, RG); S.cap(66, 158, 74, 152, 1, 1, RG);
  S.ell(358, 160, 6, 3, rampa(['#2a6226', '#387c30']), 0); S.caixa(353, 146, 10, 12, rampa(['#1e3a7a', '#2b5bb0', '#3d7bd8']), 0.2); S.ell(358, 144, 5, 4, rampa(['#c8c6b8', '#f4efe6', '#ffffff']), 0.3);
  S.ell(358, 140, 3.4, 3, RP, 0.2); S.poly([[352, 139], [364, 139], [358, 124]], rampa(['#8a1a1a', '#c02a2a', '#e04a3a']), 0.2); S.set(359, 139, '#1a0f14');
  return fim(S, function (g) {
    var sol = g.createRadialGradient(352, 18, 4, 352, 18, 120); sol.addColorStop(0, 'rgba(255,240,180,0.35)'); sol.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = sol; g.fillRect(0, 0, W, H);
    [[130, 120, '#ffd23f'], [262, 104, '#ff8fb8']].forEach(function (b) { g.fillStyle = b[2]; g.fillRect(b[0] - 3, b[1] - 2, 3, 3); g.fillRect(b[0] + 1, b[1] - 2, 3, 3); g.fillStyle = '#1a0f14'; g.fillRect(b[0], b[1] - 2, 1, 4); });
    poeira(g, 20, 'rgba(255,255,220,0.6)', 17, 90, 160);
    silhueta(g, 'rgba(14,40,14,0.9)', function (c) { for (var i = 0; i < 26; i++) { var x = i * 15 + H2(i, 8) * 6, h = 8 + H2(i, 9) * 10; c.moveTo(x - 6, 216); c.lineTo(x - 2, 216 - h); c.lineTo(x + 1, 214 - h * 0.4); c.lineTo(x + 4, 216 - h * 0.8); c.lineTo(x + 7, 216); } });
    [[22, 204, '#e0457b'], [366, 206, '#f2c230'], [346, 210, '#ffffff']].forEach(function (fl) { g.fillStyle = fl[2]; g.fillRect(fl[0] - 2, fl[1] - 2, 5, 5); g.fillStyle = '#f2c230'; g.fillRect(fl[0], fl[1], 1, 1); });
 var r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, 'rgba(255,240,200,0.12)'); r.addColorStop(1, 'rgba(10,20,10,0.3)'); g.fillStyle = r; g.fillRect(0, 0, W, H); });
}

function showRock() {
  var S = new Spr(W, H, 0, 0);
  var PR = rampa(['#050407', '#0a080e', '#120e18', '#1a1424', '#241c32']);
  area(S, 0, 0, W, 166, PR, function (x, y) { return 0.4 - y / 300 + (H2(x >> 1, y >> 1) - 0.5) * 0.2; });
  // treliça de luzes
  for (var x = 0; x < W; x += 2) { S.set(x, 8, '#3a3a44'); S.set(x, 14, '#3a3a44'); } for (var t = 0; t < W; t += 8) S.line(t, 8, t + 6, 14, '#2a2a32');
  for (var l = 0; l < 8; l++) { S.caixa(20 + l * 48, 15, 10, 8, rampa(['#1a1a20', '#2a2a32', '#3a3a44']), 0); S.ell(25 + l * 48, 24, 3, 2, rampa([['#ff4fa0', '#4fd1e8', '#ffd23f', '#d23b2f'][l % 4], '#ffffff']), 0.5); }
  // telão com caveira e raios
  S.caixa(120, 30, 144, 70, rampa(['#120e18', '#1e1828', '#2a2238']), 0); area(S, 124, 34, 136, 62, rampa(['#3a0c14', '#5a1420', '#7a1c2a', '#a02a34']), function (x, y) { return 0.4 - Math.hypot(x - 192, y - 64) / 80; });
  var OS = rampa(['#b8b2a6', '#e6e0d4', '#fbf8f0']);
  S.ell(192, 60, 16, 15, OS, 0.2); S.caixa(184, 70, 16, 10, OS, 0.2); S.ell(186, 60, 4, 4, PR, -1); S.ell(198, 60, 4, 4, PR, -1); S.poly([[192, 64], [190, 69], [194, 69]], PR, -1); for (var d = 0; d < 4; d++) S.rect(186 + d * 4, 74, 1, 6, '#2a2238');
  var RA = rampa(['#c89a20', '#f2c230', '#ffe080']);
  S.poly([[150, 40], [160, 40], [154, 58], [162, 58], [146, 88], [150, 64], [142, 64]], RA, 0.3); S.poly([[232, 40], [242, 40], [236, 58], [244, 58], [228, 88], [232, 64], [224, 64]], RA, 0.3);
  // pilhas de caixas de som
  var CX = rampa(['#08080a', '#121216', '#1c1c22', '#28282f']);
  [[4, 60], [320, 60]].forEach(function (p) { for (var j = 0; j < 3; j++) for (var i = 0; i < 2; i++) { var bx = p[0] + i * 30, by = p[1] + j * 34; S.caixa(bx, by, 28, 32, CX, 0); area(S, bx + 3, by + 3, 22, 26, rampa(['#1a1a20', '#26262e']), function (x, y) { return (x + y) % 3 === 0 ? 1 : 0; }); S.ell(bx + 14, by + 16, 7, 7, rampa(['#050507', '#2a2a32', '#4a4a56']), 0.3); S.rect(bx + 3, by + 29, 22, 1, '#c9a24a'); } });
  // bateria
  S.ell(192, 140, 16, 16, rampa(['#4a0c14', '#7a1420', '#a02a34', '#c84a50']), 0.2); S.ell(192, 140, 11, 11, rampa(['#e6e0d4', '#fbf8f0']), 0.3); S.ell(192, 140, 4, 4, rampa(['#a02a34', '#d23b2f']), 0);
  S.caixa(164, 128, 14, 18, rampa(['#7a1420', '#a02a34', '#c84a50']), 0.1); S.caixa(206, 128, 14, 18, rampa(['#7a1420', '#a02a34', '#c84a50']), 0.1);
  S.ell(160, 112, 12, 2, rampa(['#a8802a', '#e0b23a', '#ffe080']), 0.4); S.ell(226, 108, 12, 2, rampa(['#a8802a', '#e0b23a', '#ffe080']), 0.4); S.rect(160, 112, 1, 34, '#8a8a92'); S.rect(226, 108, 1, 38, '#8a8a92');
  // passarinhos no céu
  [[110, 30], [122, 26], [250, 44]].forEach(function (b) { S.line(b[0] - 3, b[1] - 2, b[0], b[1], '#2a3a4a'); S.line(b[0], b[1], b[0] + 3, b[1] - 2, '#2a3a4a'); });
  // pedestal de microfone e retornos na beira do palco
  S.line(104, 160, 104, 116, '#8a8a92'); S.line(100, 160, 108, 160, '#8a8a92'); S.cap(104, 116, 116, 110, 1, 1, rampa(['#5a5a62', '#8a8a92'])); S.ell(118, 109, 3, 2, rampa(['#1a1a20', '#5a5a62', '#c8c8d0']), 0.4);
  var RT = rampa(['#08080a', '#121216', '#1c1c22', '#28282f']);
  [[120, 150], [242, 150]].forEach(function (m) { S.poly([[m[0], m[1] + 10], [m[0] + 24, m[1] + 10], [m[0] + 20, m[1]], [m[0] + 4, m[1] + 4]], RT, 0.2); S.rect(m[0] + 6, m[1] + 5, 12, 3, '#1a1a20'); });
  pisoPersp(S, 166, rampa(['#0a080c', '#141018', '#1e1824', '#2a2232']), null, 34, false);
  S.caixa(0, 160, W, 6, rampa(['#1a1a20', '#2a2a32', '#3a3a44']), 0.3);
  // fita no chão com a lista de músicas e cabos
  S.caixa(64, 174, 12, 16, rampa(['#c8c6b8', '#f4efe6']), 0); for (var sl = 0; sl < 4; sl++) S.rect(66, 177 + sl * 3, 6 + (sl % 2) * 2, 1, '#2a2232');
  for (var cz = 0; cz < 160; cz++) S.set(100 + cz, 180 + Math.round(Math.sin(cz / 11) * 3), '#0a080c');
  return fim(S, function (g) {
    var fum = g.createLinearGradient(0, 150, 0, 216); fum.addColorStop(0, 'rgba(200,170,220,0)'); fum.addColorStop(1, 'rgba(200,170,220,0.22)'); g.fillStyle = fum; g.fillRect(0, 150, W, 66);
    for (var fz = 0; fz < 6; fz++) pocaLuz(g, 30 + fz * 66, 190, 50, 12, '230,200,255', 0.08);
    [[60, '255,79,160'], [192, '255,210,63'], [324, '79,209,232']].forEach(function (f) { pocaLuz(g, f[0], 196, 60, 12, f[1], 0.3); });
    silhueta(g, 'rgba(8,4,12,0.95)', function (c) {
      [[12, 210], [34, 206], [56, 212], [330, 210], [352, 205], [374, 211], [150, 216], [236, 216]].forEach(function (h) { c.moveTo(h[0] + 8, h[1]); c.ellipse(h[0], h[1], 8, 9, 0, 0, 6.29); c.rect(h[0] - 12, h[1] + 6, 24, 12); });
      [[24, 196], [344, 192]].forEach(function (b) { c.rect(b[0], b[1], 4, 18); c.rect(b[0] - 1, b[1] - 4, 2, 5); c.rect(b[0] + 3, b[1] - 4, 2, 5); });
    });
    g.fillStyle = 'rgba(255,79,160,0.5)'; [[12, 210], [34, 206], [56, 212]].forEach(function (h) { g.fillRect(h[0] - 6, h[1] - 8, 6, 1); });
    g.fillStyle = 'rgba(79,209,232,0.5)'; [[330, 210], [352, 205], [374, 211]].forEach(function (h) { g.fillRect(h[0] + 1, h[1] - 8, 6, 1); });

    [[60, '#ff4fa0'], [192, '#ffd23f'], [324, '#4fd1e8']].forEach(function (f) { var gr = g.createLinearGradient(0, 22, 0, 210); gr.addColorStop(0, f[1] + '66'); gr.addColorStop(1, f[1] + '00'); g.fillStyle = gr; g.beginPath(); g.moveTo(f[0] - 4, 24); g.lineTo(f[0] + 4, 24); g.lineTo(f[0] + 44, 210); g.lineTo(f[0] - 44, 210); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,0.06)'; for (var i = 0; i < 40; i++) g.fillRect(H2(i, 1) * W, H2(i, 2) * 160, 1, 1);
    vinheta(g, 'rgba(255,80,160,0.06)');
  });
}

// --- acabamento dos cenários: textura, sombra no rodapé, objetos e luzes a mais por cima de cada um
var CEN = '';
function cen(nome, f) { return function () { CEN = nome; try { return f(); } finally { CEN = ''; } }; }
Spr.prototype.get = function (x, y) { x = Math.round(x) + this.ox; y = Math.round(y) + this.oy; return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.c[y * this.w + x] : 0; };
/** escurece (k < 1) ou clareia (k > 1) um pixel já pintado */
Spr.prototype.mul = function (x, y, k) {
  x = Math.round(x) + this.ox; y = Math.round(y) + this.oy; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
  var i = y * this.w + x, c = this.c[i]; if (!c) return;
  var r = Math.min(255, (c & 255) * k) | 0, g = Math.min(255, (c >> 8 & 255) * k) | 0, b = Math.min(255, (c >> 16 & 255) * k) | 0;
  this.c[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
};
function conj() { var s = new Set(); for (var i = 0; i < arguments.length; i++) arguments[i].forEach(function (c) { s.add(c); }); return s; }
/** roda f só nos pixels cuja cor está no conjunto (parede, piso, grama...) */
function soEm(S, x0, y0, w, h, set, f) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) if (set.has(S.get(x, y))) f(x, y); }
/** desenha numa camada à parte e só deixa aparecer onde o fundo está no conjunto: coisas que ficam atrás */
function atras(S, set, desenha) { var T = new Spr(W, H, 0, 0); desenha(T); for (var i = 0; i < T.c.length; i++) if (T.c[i] && set.has(S.c[i])) S.c[i] = T.c[i]; }
function rodape(S, y0) { for (var x = 0; x < W; x++) { for (var j = 1; j <= 10; j++) S.mul(x, y0 - j, 1 - 0.26 * Math.pow(1 - j / 10, 1.6)); for (var j2 = 0; j2 < 7; j2++) S.mul(x, y0 + j2, 1 - 0.3 * (1 - j2 / 7)); } }
/** tábuas em perspectiva sobre o piso já pintado */
function tabuas(S, y0, set, passo, forca) {
  soEm(S, 0, y0, W, H - y0, set, function (x, y) {
    var k = 1 + (y - y0) / 40, u = (x - 192) / k + 192, col = Math.floor(u / passo), fila = Math.floor(Math.pow(y - y0, 0.8) / 5);
    var ponta = Math.abs(((u + H2(fila, 7) * passo * 3) % (passo * 4))) < 0.8 / k + 0.3 && (y - y0) % 1 === 0;
    var junta = Math.abs(u - col * passo) < 0.5 / k + 0.35;
    S.mul(x, y, junta || ponta ? 1 - 0.32 * forca : 1 + (H2(col, fila) - 0.5) * 0.22 * forca + Math.sin(u * 0.9 + col * 4 + y * 0.15) * 0.03);
  });
}
function pingo(S, x, y0, comp, cor) { S.rect(x, y0, 1, comp, cor); S.rect(x, y0, 2, Math.max(1, comp / 3 | 0), cor); S.rect(x - 0 , y0 + comp, 2, 2, cor); }
function brilho(g, pts, cor, a, r) { pts.forEach(function (p) { pocaLuz(g, p[0], p[1], r || 6, r || 6, cor, a); }); }
function guirlanda(S, x0, x1, y, sag, nVaos, passo, cores) {
  var luzes = [], larg = (x1 - x0) / nVaos;
  for (var x = x0; x <= x1; x++) { var k = ((x - x0) % larg) / larg, yy = y + Math.sin(k * Math.PI) * sag; S.set(x, yy, '#1a1214'); if ((x - x0) % passo === passo >> 1) luzes.push([x, yy + 2]); }
  luzes.forEach(function (l, i) { var c = cores[i % cores.length]; S.rect(l[0], l[1] - 1, 1, 1, '#2a2226'); S.ell(l[0], l[1] + 1, 1.6, 1.8, rampa([c[0], c[1], '#ffffff']), 0.4); });
  return luzes;
}
var LUZES = {};
var DET = {
  veio: { piso: 160, s: function (S) {
    // rachaduras no reboco
    [[138, 92, [[0, 0], [4, 3], [3, 7], [7, 11], [6, 16], [9, 20]]], [266, 4, [[0, 0], [-3, 4], [-2, 9], [-6, 13], [-5, 18]]]].forEach(function (r) {
      for (var i = 1; i < r[2].length; i++) { var a = r[2][i - 1], b = r[2][i]; S.line(r[0] + a[0], r[1] + a[1], r[0] + b[0], r[1] + b[1], '#140a0a'); S.line(r[0] + a[0] + 1, r[1] + a[1] + 1, r[0] + b[0] + 1, r[1] + b[1] + 1, '#7a5040'); }
    });
    // pingos de tinta escorrendo no lambri
    var LB = conj(rampa(['#1f120c', '#2e1b12', '#40271a', '#553524', '#6b452f']));
    for (var i = 0; i < 12; i++) { var px = 60 + H2(i, 31) * 300 | 0, c = ['#d6453a', '#3d7bd8', '#f2c230', '#5d9a5a', '#e0457b'][i % 5]; if (!LB.has(S.get(px, 126))) continue; pingo(S, px, 123, 4 + H2(i, 32) * 12 | 0, c); }
    // rascunhos presos na parede com fita
    S.poly([[244, 95], [260, 93], [262, 115], [246, 117]], rampa(['#a89c84', '#d8ceb6', '#eee6d2']), 0.2);
    S.line(248, 110, 252, 102, '#5a4a3a'); S.line(252, 102, 255, 106, '#5a4a3a'); S.line(255, 106, 257, 103, '#5a4a3a'); S.line(257, 103, 260, 110, '#5a4a3a'); S.line(247, 111, 260, 111, '#8a7a66'); S.ell(256, 98, 1.6, 1.6, rampa(['#8a7a66', '#8a7a66']));
    S.poly([[266, 97], [283, 98], [282, 117], [265, 116]], rampa(['#a89c84', '#d8ceb6', '#eee6d2']), 0.1);
    S.ell(271, 104, 3, 3, rampa(['#a02a2a', '#d6453a'])); S.ell(277, 108, 3, 3, rampa(['#2b5bb0', '#3d7bd8'])); S.ell(272, 111, 2.4, 2.4, rampa(['#c89a20', '#f2c230']));
    [[246, 93], [258, 92], [267, 96], [280, 97]].forEach(function (f) { S.rect(f[0], f[1], 4, 2, '#d8c890'); });
    // rádio velho na prateleira
    S.caixa(363, 80, 17, 12, rampa(['#4a1a14', '#7a2a20', '#9a3a2a', '#b85038']), 0.2); S.ell(368, 86, 3.4, 3.4, rampa(['#1a1010', '#3a2a24', '#5a4a40']), 0); S.rect(373, 83, 5, 2, '#e6c87a'); S.set(375, 87, '#d8d0c0'); S.set(377, 87, '#d8d0c0'); S.line(378, 80, 384, 66, '#a8a8b0');
    // luminária de quadro em cima do quadro grande
    S.caixa(184, 15, 32, 3, OURO, 0.4); S.rect(199, 18, 2, 4, OURO[1]);
    // lona: dobras e pegadas amarelas de quem pisou na tinta
    var LO = conj(rampa(['#5e5444', '#7d725e', '#9c907a', '#b7ab92', '#cdc2a8']));
    [[120, 176, 108, 213], [200, 173, 214, 213], [276, 172, 300, 212]].forEach(function (d) { var n = 40; for (var i = 0; i <= n; i++) { var x = d[0] + (d[2] - d[0]) * i / n + Math.sin(i * 0.4) * 2, y = d[1] + (d[3] - d[1]) * i / n; if (LO.has(S.get(x, y))) { S.mul(x, y, 1.18); S.mul(x + 1, y, 0.82); } } });
    for (var p = 0; p < 6; p++) { var fx = 176 + p * 15, fy = 207 - p * 5 + (p % 2) * 4; S.ell(fx, fy, 2.6, 1.2, rampa(['#c89a20', '#f2c230'])); S.ell(fx + 3, fy - 0.5, 1, 0.8, rampa(['#c89a20', '#f2c230'])); }
    // bisnagas de tinta e paleta perto do cavalete
    [[54, 204, '#d6453a', 0.3], [61, 209, '#3d7bd8', -0.2], [52, 212, '#f2c230', 0.1]].forEach(function (b) { S.cap(b[0], b[1], b[0] + 7, b[1] + b[3] * 4, 1.8, 1.4, rampa([b[2], b[2], '#ffffff']), 0.1); S.rect(b[0] + 7, b[1] + b[3] * 4 - 1, 2, 2, '#c9ccd1'); });
    S.ell(92, 209, 11, 4, rampa(['#6a4428', '#8a5a34', '#a87848', '#c49a5c']), 0.2); S.ell(88, 210, 2, 1.2, rampa(['#20140c', '#20140c']));
    [[95, 207, '#d6453a'], [99, 209, '#3d7bd8'], [91, 207, '#f2c230'], [96, 211, '#5d9a5a'], [86, 207, '#f4efe6']].forEach(function (b) { S.ell(b[0], b[1], 1.6, 1, rampa([b[2], b[2]])); });
  }, g: function (g) {
    g.save(); g.globalCompositeOperation = 'lighter';
    var lua = g.createLinearGradient(80, 100, 200, 214); lua.addColorStop(0, 'rgba(110,140,220,0.10)'); lua.addColorStop(1, 'rgba(110,140,220,0)');
    g.fillStyle = lua; g.beginPath(); g.moveTo(40, 104); g.lineTo(122, 104); g.lineTo(250, 214); g.lineTo(120, 214); g.fill();
    var q = g.createLinearGradient(0, 18, 0, 70); q.addColorStop(0, 'rgba(255,220,150,0.22)'); q.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = q; g.fillRect(164, 18, 72, 52);
    g.restore();
  } },

  ricari: { piso: 160, s: function (S) {
    var RO = conj(rampa(['#5a2a3a', '#7a3a50', '#a05068', '#c26a84', '#dc8aa2', '#eeaec0', '#f8d0dc']));
    // papel de parede com flor-de-lis miúda e lambri com painéis embaixo
    soEm(S, 0, 0, W, 118, RO, function (x, y) { var cx = (x + (((y / 18) | 0) % 2) * 10) % 20, cy = y % 18; if ((cx === 10 && cy >= 7 && cy <= 11) || (cy === 9 && cx >= 8 && cx <= 12)) S.mul(x, y, cy === 9 && cx === 10 ? 1.16 : 1.08); });
    soEm(S, 0, 118, W, 32, RO, function (x, y) { var pn = (x + 6) % 48; S.mul(x, y, y < 121 ? (y === 118 ? 1.25 : 0.85) : (pn < 2 || y === 125 || y === 146) ? 0.86 : (pn === 2 || y === 126) ? 1.12 : 0.95); });
    // varal de luzinhas no teto
    LUZES.ricari = guirlanda(S, 0, 384, 4, 7, 4, 12, [['#ff4fa0', '#ffb0d4'], ['#fff0c0', '#ffffff'], ['#ffd23f', '#fff0a0']]);
    // relógio de parede
    S.ell(232, 52, 9, 9, rampa(['#a04a6a', '#d06a92', '#f08aae']), 0.3); S.ell(232, 52, 7, 7, rampa(['#e6dadc', '#fbf6f6', '#ffffff']), 0.3);
    for (var h = 0; h < 12; h++) S.set(232 + Math.cos(h / 12 * 6.283) * 6, 52 + Math.sin(h / 12 * 6.283) * 6, '#a05068'); S.line(232, 52, 232, 47, '#3a1a24'); S.line(232, 52, 236, 53, '#3a1a24'); S.set(232, 52, '#e0457b');
    // toalhinhas enroladas na mesa
    [[127, 109], [135, 109], [131, 105]].forEach(function (t, i) { S.ell(t[0], t[1], 4, 2.6, i === 2 ? rampa(['#c06a8a', '#e888aa', '#ffd0e0']) : rampa(['#c8b8bc', '#efe5e7', '#ffffff']), 0.3); S.ell(t[0] + 3, t[1], 1.2, 1.6, rampa(['#a8989c', '#c8b8bc']), 0); });
    // carrinho auxiliar com gavetas, algodão e borrifador
    S.caixa(258, 120, 32, 36, rampa(['#c06a8a', '#dc8aa2', '#eeaec0', '#f8d0dc']), 0.2);
    for (var gv = 0; gv < 3; gv++) { S.rect(260, 124 + gv * 11, 28, 1, '#a04a6a'); S.rect(270, 128 + gv * 11, 8, 2, '#fbf6f6'); }
    S.ell(262, 158, 2, 2, rampa(['#3a2a30', '#6a5a60'])); S.ell(286, 158, 2, 2, rampa(['#3a2a30', '#6a5a60']));
    S.caixa(262, 110, 10, 10, rampa(['#b8c4cc', '#e6eef2', '#ffffff']), 0.4); S.ell(267, 110, 4, 2.4, rampa(['#e6e0e0', '#ffffff']), 0.4);
    S.caixa(278, 108, 6, 12, rampa(['#4fd1e8', '#a8ecf4', '#ffffff']), 0.3); S.rect(279, 104, 4, 4, '#e6e0e0'); S.rect(283, 105, 3, 1, '#e6e0e0');
    // purpurina no piso e bolinhas de algodão perto do carrinho
    var PS = conj(rampa(['#c8b8bc', '#e0d4d6', '#f2eaec', '#fbf6f6']), rampa(['#a07080', '#c48ea0', '#dcaabb', '#f0c8d4']));
    for (var b = 0; b < 70; b++) { var bx = H2(b, 61) * W, by = 162 + H2(b, 62) * 54; if (PS.has(S.get(bx, by))) S.set(bx, by, ['#ffffff', '#ff8fb8', '#ffd23f'][b % 3]); }
    [[252, 168], [258, 170], [246, 171]].forEach(function (a) { S.ell(a[0], a[1], 2.4, 1.8, rampa(['#d8d0d4', '#ffffff']), 0.4); });
  }, g: function (g) { brilho(g, LUZES.ricari || [], '255,190,220', 0.5, 7); } },

  yuri: { piso: 160, s: function (S) {
    var AZ = conj(rampa(['#0a0e16', '#101624', '#182034', '#222c46', '#2e3a5a', '#3e4c72']));
    // rebites nas placas da parede
    soEm(S, 0, 0, W, 160, AZ, function (x, y) { var a = x % 48, b = y % 40; if ((a === 4 || a === 44) && (b === 4 || b === 36)) { S.set(x, y, '#5a6a94'); S.set(x + 1, y + 1, '#080a10'); } });
    // teclado com luz colorida e headset pendurado no monitor
    for (var k = 0; k < 42; k++) S.set(188 + k, 114, ['#ff4f6a', '#ffb03f', '#f2e64a', '#3ddc84', '#4fd1e8', '#6a7aff', '#c86aff'][(k / 6 | 0) % 7]);
    S.line(188, 116, 229, 116, '#2a2e38');
    for (var a = 0; a <= 12; a++) { var ang = Math.PI + a / 12 * Math.PI; S.set(306 + Math.cos(ang) * 7, 78 + Math.sin(ang) * 8, '#1c1f26'); S.set(306 + Math.cos(ang) * 7, 79 + Math.sin(ang) * 8, '#3a3f4c'); }
    S.ell(299, 82, 2.6, 4, rampa(['#08090c', '#1c1f26', '#3a3f4c']), 0.2); S.ell(313, 82, 2.6, 4, rampa(['#08090c', '#1c1f26', '#3a3f4c']), 0.2); S.set(313, 81, '#4fd1e8');
    // pirâmide de latas de energético na mesa
    [[256, 108], [262, 108], [268, 108], [259, 98], [265, 98]].forEach(function (l) { S.caixa(l[0], l[1], 5, 10, rampa(['#7a2e08', '#b44d0f', '#e06e17', '#ff8f2e', '#ffb766']), 0.2); S.rect(l[0], l[1] + 3, 5, 2, '#fff1d6'); S.rect(l[0], l[1], 5, 1, '#c9ccd1'); });
    // cadeira gamer no lugar da cadeira simples
    var CD = rampa(['#08090c', '#121419', '#1c1f26', '#282c36', '#363b48']);
    S.caixa(200, 98, 28, 44, CD, 0.25); S.ell(214, 98, 14, 5, CD, 0.3); S.rect(203, 102, 4, 38, '#4fd1e8'); S.rect(221, 102, 4, 38, '#4fd1e8'); S.rect(204, 102, 2, 38, '#a8f0fa');
    S.caixa(207, 104, 14, 7, rampa(['#121419', '#282c36', '#363b48']), 0.3);
    S.caixa(192, 128, 8, 4, CD, 0.4); S.caixa(228, 128, 8, 4, CD, 0.4); S.rect(195, 132, 2, 8, CD[2]); S.rect(231, 132, 2, 8, CD[2]);
    S.caixa(196, 140, 36, 6, CD, 0.3); S.rect(212, 146, 4, 7, CD[2]);
    // filtro de linha com luz e caixa de pizza no chão
    S.caixa(144, 173, 22, 5, rampa(['#c8ccd2', '#e6eaee', '#ffffff']), 0.2); for (var t = 0; t < 4; t++) S.rect(147 + t * 5, 174, 2, 2, '#2a2e38'); S.set(163, 174, '#ff4f4f');
    S.poly([[58, 200], [96, 198], [102, 208], [62, 211]], rampa(['#8a6a3a', '#b08a50', '#d0aa6a', '#e6c88a']), 0.2); S.line(62, 206, 98, 203, '#8a6a3a');
    S.poly([[70, 202], [84, 201], [78, 206]], rampa(['#c8902a', '#f2c230', '#ffe070']), 0.3); S.set(76, 203, '#c02a2a'); S.set(80, 202, '#c02a2a');
  }, g: function (g) {
    neon(g, [[220, 30], [212, 38], [220, 46]], '#4fd1e8'); neon(g, [[232, 28], [226, 48]], '#4fd1e8'); neon(g, [[238, 30], [246, 38], [238, 46]], '#4fd1e8');
    pocaLuz(g, 229, 38, 30, 20, '79,209,232', 0.22); pocaLuz(g, 209, 114, 26, 5, '200,120,255', 0.3);
  } },

  kaue: { piso: 160, s: function (S) {
    // bandeirinhas de promoção no teto
    for (var x = 0; x < W; x++) { var yy = 13 + Math.sin((x % 96) / 96 * Math.PI) * 5; S.set(x, yy, '#1a201c'); if (x % 12 === 2) { var c = ['#d23b2f', '#f2c230', '#2f6ad8', '#e06e17'][(x / 12 | 0) % 4]; S.poly([[x, yy + 1], [x + 8, yy + 1], [x + 4, yy + 9]], rampa([c, c, c]), 0); S.line(x, yy + 1, x + 7, yy + 1, '#ffffff'); } }
    // câmera de segurança no canto
    S.caixa(362, 16, 16, 8, rampa(['#8a9098', '#b8bec6', '#dce2e8']), 0.3); S.rect(378, 14, 6, 3, '#5a6068'); S.ell(363, 20, 3, 3, rampa(['#0e1210', '#2a332c']), 0); S.set(374, 18, '#ff3a3a');
    // gotinhas na porta de vidro das geladeiras
    var VD = conj(rampa(['#a8d8e8', '#c8f0ff', '#e8fbff']));
    for (var d = 0; d < 140; d++) { var dx = H2(d, 71) * 190, dy = 26 + H2(d, 72) * 124; if (VD.has(S.get(dx, dy))) { S.set(dx, dy, '#ffffff'); S.set(dx, dy + 1, '#7aa8b8'); } }
    // expositor de balas no balcão
    S.rect(244, 92, 1, 20, '#5a6068'); S.rect(270, 92, 1, 20, '#5a6068');
    for (var r = 0; r < 3; r++) { S.rect(244, 98 + r * 6, 27, 1, '#8a9098'); for (var b = 0; b < 5; b++) { var cb = ['#e0457b', '#3ddc84', '#ffd23f', '#4fd1e8', '#ff7a2f'][(b + r) % 5]; S.caixa(246 + b * 5, 93 + r * 6, 4, 5, rampa([cb, cb, '#ffffff']), 0.2); } }
    S.caixa(243, 90, 29, 3, rampa(['#c0306a', '#e0457b', '#ff8fb8']), 0.3);
    // placa de piso molhado e um halter perdido perto do balcão
    S.poly([[78, 190], [84, 164], [90, 164], [96, 190]], rampa(['#a88010', '#d8a820', '#f2c230', '#ffe070']), 0.3); S.rect(80, 176, 14, 3, '#1a1a1a'); S.ell(87, 170, 2, 2, rampa(['#1a1a1a', '#1a1a1a']));
    S.cap(254, 167, 270, 167, 1.2, 1.2, rampa(['#5a5a62', '#8a8a92', '#c8c8d0'])); S.ell(254, 167, 2.6, 4, rampa(['#121216', '#28282f', '#40404a']), 0.2); S.ell(270, 167, 2.6, 4, rampa(['#121216', '#28282f', '#40404a']), 0.2);
    // marcas de sola no piso
    var PS = conj(rampa(['#8a8c84', '#a8aaa0', '#c8cabe', '#e0e2d6']));
    for (var m = 0; m < 14; m++) { var mx = H2(m, 81) * W, my = 168 + H2(m, 82) * 44; for (var i = 0; i < 6; i++) if (PS.has(S.get(mx + i, my + (i >> 2)))) S.mul(mx + i, my + (i >> 2), 0.84); }
  } },

  mona: { piso: 160, s: function (S) {
    // assoalho de tábuas (o piso era liso) e franja e desenho no tapete
    tabuas(S, 161, conj(rampa(['#3a0812', '#520c1a', '#6a1424', '#821c30'])), 18, 1.7);
    for (var f = 0; f < 60; f++) { var a = f / 60 * Math.PI, fx = 192 + Math.cos(a) * 128, fy = 190 + Math.sin(a) * 18; S.line(fx, fy, fx + Math.cos(a) * 1, fy + 2, '#e0b080'); }
    for (var d = 0; d < 20; d++) { var b = d / 20 * 6.283, dx = 192 + Math.cos(b) * 84, dy = 190 + Math.sin(b) * 10.5; S.set(dx, dy - 1, '#f2c0c8'); S.set(dx - 1, dy, '#f2c0c8'); S.set(dx + 1, dy, '#f2c0c8'); S.set(dx, dy + 1, '#f2c0c8'); S.set(dx, dy, '#ffd23f'); }
    // varal de luzinhas quentes
    LUZES.mona = guirlanda(S, 6, 378, 3, 8, 4, 13, [['#ffb040', '#ffe9b0'], ['#ff8fb8', '#ffd0e0']]);
    // pôster de dorama entre a estante e a poltrona
    S.caixa(124, 70, 26, 34, rampa(['#1a0810', '#2a0c18', '#3e1424']), 0.2);
    for (var y = 72; y < 102; y++) for (var x = 126; x < 148; x++) S.pinta(x, y, rampa(['#4a2463', '#8c4ead', '#c06a9a', '#f08aae', '#ffd0e0']), 0.6 - (y - 72) / 22);
    S.ell(132, 86, 3, 3.4, rampa(['#1a0a14', '#2a1020'])); S.cap(132, 89, 132, 102, 3.6, 4.6, rampa(['#1a0a14', '#2a1020']));
    S.ell(142, 87, 3, 3.4, rampa(['#1a0a14', '#2a1020'])); S.cap(142, 90, 142, 102, 3.4, 4.4, rampa(['#1a0a14', '#2a1020']));
    S.ell(136, 79, 1.6, 1.6, rampa(['#e0457b', '#ff8fb8'])); S.ell(138.5, 79, 1.6, 1.6, rampa(['#e0457b', '#ff8fb8'])); S.set(137, 81, '#ff8fb8');
    for (var l = 0; l < 4; l++) S.rect(128 + l * 5, 74, 3, 1, '#fff4fa');
    // gata dormindo em cima da estante
    var GT = rampa(['#08060a', '#140e16', '#221a26', '#342a3a']);
    S.ell(40, 6, 9, 4, GT, 0.3); S.ell(32, 6, 4, 3.4, GT, 0.3); S.poly([[29, 4], [30, 0], [32, 3]], GT, 0.4); S.poly([[33, 3], [35, 0], [36, 4]], GT, 0.4); S.line(30, 7, 32, 7, '#5a4a5a');
    for (var c = 0; c < 14; c++) S.set(49 + Math.sin(c * 0.3) * 1.5, 8 + c, GT[2]); S.set(49, 22, GT[3]);
    // livro aberto no chão
    S.poly([[286, 166], [296, 165], [296, 170], [286, 171]], rampa(['#c8bca8', '#efe6d4', '#fbf6ec']), 0.3); S.poly([[296, 165], [306, 166], [306, 171], [296, 170]], rampa(['#c8bca8', '#efe6d4', '#fbf6ec']), 0.1); S.line(296, 165, 296, 171, '#8a1e34');
    for (var ln = 0; ln < 2; ln++) { S.line(288, 167 + ln * 2, 294, 167 + ln * 2, '#a89c88'); S.line(298, 167 + ln * 2, 304, 167 + ln * 2, '#a89c88'); }
  }, g: function (g) { brilho(g, LUZES.mona || [], '255,190,120', 0.45, 7); } },

  sirlei: { piso: 152, s: function (S) {
    var CEU = conj(rampa(['#3a7ac0', '#4e8ed0', '#66a4dc', '#82bae6', '#a2d0ee', '#c4e4f6']));
    // casa do vizinho e árvores ao longe, atrás da cerca
    atras(S, CEU, function (T) {
      var LON = rampa(['#4a7a8a', '#5e8e9a', '#76a2aa', '#90b6ba']);
      [[104, 82, 14], [124, 78, 16], [146, 84, 12], [330, 80, 16], [356, 76, 18], [380, 82, 14]].forEach(function (a) { T.ell(a[0], a[1], a[2], a[2] * 0.7, LON, 0.1); });
      // chão do vizinho: cerca-viva e gramado ao longe, até a base da cerca (aparece entre as tábuas)
      for (var gy = 96; gy < 152; gy++) for (var gx = 0; gx < W; gx++) T.pinta(gx, gy, gy < 112 ? rampa(['#2a5a3a', '#3a6e48', '#4e8456']) : rampa(['#4e7a4a', '#5e8a54', '#729a60']), gy < 112 ? Math.sin(gx * 0.5) * 0.4 + (H2(gx, gy) - 0.5) * 0.8 : 0.2 - (gy - 112) / 60 + (H2(gx >> 1, gy) - 0.5) * 0.4);
      T.caixa(186, 62, 96, 90, rampa(['#a8907a', '#c4ac92', '#dcc8ae', '#ece0c8']), 0.1);
      T.caixa(226, 100, 16, 52, rampa(['#4a2a1a', '#6a3e26', '#8a5434']), 0.1); T.set(238, 126, '#e0b23a');
      [[198, 104], [262, 104]].forEach(function (j) { T.caixa(j[0], j[1], 14, 12, rampa(['#3a5a7a', '#5a7a9a', '#8aaac4']), 0.3); T.rect(j[0] + 6, j[1], 2, 12, '#ece0c8'); T.rect(j[0], j[1] + 5, 14, 2, '#ece0c8'); });
      T.rect(186, 148, 96, 4, '#7a6a58');
      T.poly([[178, 64], [204, 44], [266, 44], [290, 64]], rampa(['#6a2a20', '#8a3a2a', '#a84a34', '#c05e42']), 0.2);
      for (var r = 0; r < 4; r++) T.line(186 + r * 4, 60 - r * 4, 282 - r * 4, 60 - r * 4, '#5a2218');
      T.caixa(252, 36, 8, 12, rampa(['#6a3a2a', '#8a4a34', '#a85e42']), 0.2);
      [[198, 70], [262, 70]].forEach(function (j) { T.caixa(j[0], j[1], 14, 12, rampa(['#3a5a7a', '#5a7a9a', '#8aaac4']), 0.3); T.rect(j[0] + 6, j[1], 2, 12, '#ece0c8'); T.rect(j[0], j[1] + 5, 14, 2, '#ece0c8'); });
    });
    // veio da madeira, nós e pregos na cerca
    var CE = conj(rampa(['#6a4a2a', '#8a6438', '#a88048', '#c49a5c']), rampa(['#8a6438', '#a88048', '#c49a5c']));
    soEm(S, 80, 78, W - 80, 74, CE, function (x, y) { var px = (x - 80) % 12; S.mul(x, y, 1 + Math.sin(y * 0.55 + H2((x - 80) / 12 | 0, 3) * 9 + px * 0.6) * 0.07 + (px === 9 ? -0.12 : 0)); });
    for (var n = 0; n < 9; n++) { var kx = 84 + (H2(n, 41) * 25 | 0) * 12 + 4, ky = 104 + H2(n, 42) * 22; if (CE.has(S.get(kx, ky))) S.ell(kx, ky, 1.6, 2, rampa(['#4a301a', '#6a4a2a'])); }
    for (var x = 80; x < W; x += 12) { [100, 132].forEach(function (y) { S.set(x + 3, y, '#2a2a2e'); S.set(x + 7, y, '#2a2a2e'); }); }
    // passarinho em cima da cerca
    S.ell(140, 78, 3, 2.2, rampa(['#4a3a2a', '#6a5038', '#8a6a4a']), 0.3); S.ell(143, 76, 1.8, 1.8, rampa(['#4a3a2a', '#6a5038']), 0.4); S.set(145, 76, '#f2a020'); S.set(143, 75, '#1a0f14'); S.line(136, 78, 134, 76, '#4a3a2a'); S.ell(140, 79, 1.6, 1, rampa(['#c86a3a', '#e08a4a']));
    // pneu de balanço na árvore
    S.line(70, 70, 72, 116, '#c8b48a'); S.line(80, 70, 80, 116, '#c8b48a');
    for (var ty = -8; ty <= 8; ty++) for (var tx = -9; tx <= 9; tx++) { var q = (tx / 9) * (tx / 9) + (ty / 7.5) * (ty / 7.5), qi = (tx / 4.6) * (tx / 4.6) + (ty / 3.4) * (ty / 3.4); if (q <= 1 && qi > 1) S.pinta(76 + tx, 124 + ty, rampa(['#08080a', '#141418', '#222228', '#34343c']), -tx / 12 - ty / 10 + 0.2); }
    // casca do tronco e brilho nas folhas
    var TR = conj(rampa(['#2a1a10', '#4a2e1a', '#6a4428']));
    soEm(S, 30, 60, 20, 92, TR, function (x, y) { if (Math.sin(y * 0.35 + x * 1.7) > 0.75) S.mul(x, y, 0.7); });
    [[34, 40], [52, 38], [16, 56], [60, 54], [38, 64]].forEach(function (h) { S.ell(h[0], h[1], 5, 3.4, rampa(['#4a9e4e', '#6ac06a', '#8ad47a']), 0.5); });
    // grama: faixas de cortador e folhinhas
    var GR = conj(rampa(['#1e4a1e', '#2a6226', '#387c30', '#4a963c', '#62ae4a', '#80c45c']));
    soEm(S, 0, 153, W, H - 153, GR, function (x, y) { var k = 1 + (y - 152) / 40, u = (x - 192) / k + 192; S.mul(x, y, (Math.floor(u / 34) % 2 ? 1.07 : 0.95)); });
    for (var b = 0; b < 700; b++) { var bx = H2(b, 91) * W, by = 154 + H2(b, 92) * 62, cl = H2(b, 93) > 0.5; if (GR.has(S.get(bx, by))) { S.mul(bx, by, cl ? 1.3 : 0.72); S.mul(bx, by - 1, cl ? 1.18 : 0.82); } }
    // tijolinhos na beira do canteiro
    for (var t = 88; t < 292; t += 7) S.caixa(t, 150, 6, 4, rampa(['#6a2a1e', '#8a3a28', '#a84e34', '#c06a48']), 0.2);
    // brinquedos dos cachorros: osso, bolinha e chinelo mordido, e o buraco que o pinscher cavou
    S.cap(280, 166, 290, 164, 1.4, 1.4, rampa(['#c8c0a8', '#efe8d4', '#ffffff']), 0.3); [[279, 165], [281, 167], [289, 163], [291, 165]].forEach(function (o) { S.ell(o[0], o[1], 1.6, 1.6, rampa(['#c8c0a8', '#efe8d4', '#ffffff']), 0.3); });
    S.ell(270, 170, 3, 3, rampa(['#8aa020', '#c8e040', '#e8f880']), 0.4); S.line(268, 169, 272, 171, '#f4f4e0');
    S.ell(334, 172, 6, 2.4, rampa(['#2b5bb0', '#3d7bd8', '#6ea0ec']), 0.2); S.set(331, 171, '#1e4a1e'); S.set(337, 173, '#1e4a1e'); S.line(332, 170, 336, 170, '#f4efe6');
    S.ell(28, 184, 13, 4, rampa(['#2a1a0c', '#3e2814', '#54381e']), -0.3); S.ell(40, 182, 7, 3.4, rampa(['#4a3018', '#6a4828', '#8a6038']), 0.3);
    [[18, 182], [44, 186], [36, 179]].forEach(function (c) { S.ell(c[0], c[1], 1.4, 1, rampa(['#4a3018', '#6a4828'])); });
  } },

  fran: { piso: 166, s: function (S) {
    // tijolos na parede do fundo
    var PR = conj(rampa(['#050407', '#0a080e', '#120e18', '#1a1424', '#241c32']));
    soEm(S, 0, 26, W, 134, PR, function (x, y) { var fila = (y - 26) / 7 | 0, xx = x + (fila % 2) * 8; S.mul(x, y, (y - 26) % 7 === 0 || xx % 16 === 0 ? 0.55 : 1 + (H2(xx >> 4, fila) - 0.5) * 0.5); });
    // cabeçotes em cima das caixas de som
    [[6, 48], [322, 48]].forEach(function (c) { S.caixa(c[0], c[1], 56, 12, rampa(['#08080a', '#16161a', '#24242a', '#34343c']), 0.2); S.rect(c[0] + 2, c[1] + 2, 52, 3, '#c8a050'); for (var k = 0; k < 6; k++) S.ell(c[0] + 8 + k * 7, c[1] + 8, 1.4, 1.4, rampa(['#8a8a92', '#e6e6ee'])); S.set(c[0] + 50, c[1] + 8, '#ff3a3a'); });
    // bateria mais completa: tons, contratempo, desenho no bumbo e banco
    [[180, 122], [204, 122]].forEach(function (t) { S.ell(t[0], t[1], 7, 6, rampa(['#4a0c14', '#7a1420', '#a02a34', '#c84a50']), 0.2); S.ell(t[0], t[1] - 4, 7, 2, rampa(['#c8c2b4', '#efe9dc', '#fbf8f0']), 0.4); });
    S.line(148, 118, 148, 156, '#8a8a92'); S.line(144, 156, 152, 156, '#8a8a92'); S.ell(148, 117, 9, 1.6, rampa(['#a8802a', '#e0b23a', '#ffe080']), 0.4); S.ell(148, 120, 9, 1.6, rampa(['#8a6a1a', '#c09a2a', '#e0b23a']), 0.2);
    S.poly([[190, 134], [195, 134], [192, 139], [196, 139], [188, 148], [191, 141], [187, 141]], rampa(['#a02a34', '#d23b2f']), 0.3);
    S.caixa(186, 100, 12, 4, rampa(['#121216', '#28282f', '#3a3a44']), 0.3); S.rect(191, 104, 2, 6, '#5a5a62');
    // guitarra no suporte e cabo até o pedestal
    S.line(292, 162, 296, 146, '#5a5a62'); S.line(304, 162, 298, 146, '#5a5a62');
    S.ell(296, 146, 8, 9, rampa(['#5a0a10', '#8a1418', '#c02a2a', '#e04a3a', '#f08a5a']), 0.2); S.ell(297, 135, 6, 6, rampa(['#5a0a10', '#8a1418', '#c02a2a', '#e04a3a']), 0.3);
    S.rect(293, 140, 8, 2, '#1a1a1a'); S.rect(293, 145, 8, 1, '#c8c8d0'); S.cap(297, 130, 299, 104, 1.2, 1, rampa(['#3a2414', '#5a3a20', '#7a5030']), 0); S.caixa(297, 98, 4, 7, rampa(['#1a1a1a', '#3a3a44']), 0.2);
    for (var c = 0; c < 90; c++) S.set(104 + c * 2, 162 + Math.sin(c / 9) * 1.2 + c * 0.02, '#120e18');
    // tábuas do palco e marcações de fita
    tabuas(S, 167, conj(rampa(['#0a080c', '#141018', '#1e1824', '#2a2232'])), 22, 2);
    [[152, 190], [236, 192]].forEach(function (m) { S.line(m[0] - 3, m[1] - 2, m[0] + 3, m[1] + 2, '#e6e0d4'); S.line(m[0] - 3, m[1] + 2, m[0] + 3, m[1] - 2, '#e6e0d4'); });
    S.rect(0, 167, W, 1, '#c8a020');
  }, g: function (g) {
    g.save(); g.globalCompositeOperation = 'lighter';
    [[90, 140, 70], [200, 120, 90], [320, 150, 70]].forEach(function (f, i) { var r = g.createRadialGradient(f[0], f[1], 4, f[0], f[1], f[2]); r.addColorStop(0, 'rgba(190,160,220,' + (0.07 + i * 0.01) + ')'); r.addColorStop(1, 'rgba(190,160,220,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); });
    g.restore();
    [[40, 196], [360, 193], [20, 200]].forEach(function (p) { g.fillStyle = '#0a0a10'; g.fillRect(p[0], p[1], 5, 8); g.fillStyle = '#bfe8ff'; g.fillRect(p[0] + 1, p[1] + 1, 3, 6); pocaLuz(g, p[0] + 2, p[1] + 4, 10, 10, '180,220,255', 0.25); });
  } }
};

// --- personagens de apoio dos golpes finais
var HI = rampa(['#120a06', '#21140c', '#352014', '#4c301e', '#664229']);
var VI2 = rampa(['#8a6410', '#b88a1a', '#e0b23a', '#f2cc5a', '#fbe49a']);
var VC = rampa(['#0e2a2a', '#16403e', '#1f5a56', '#2a7670', '#3a948a', '#5ab2a6']);
var LS = rampa(['#2a2a2e', '#4a4a50', '#6e6e76', '#9a9aa2', '#c4c4cc']);
var CMB = rampa(['#08070a', '#121016', '#1c1922', '#28242f', '#38333f', '#4c4656']);
var CMS = rampa(['#050406', '#0e0c10', '#18151b', '#241f28', '#332c38']);
var CMH = rampa(['#0b080c', '#161118', '#231b26', '#342838', '#4a3a50', '#64526c']);
function isa(S, p) {
  var t = p.t || 0, ch = p.chora, y = p.parado || ch ? Math.round(Math.sin(t * (ch ? 18 : 6)) * 0.7 + 0.2) : 0, pa = p.anda ? Math.sin(t * 18) * 3 : 0;
  S.cap(-3, -16, -4 - pa, -4, 2.6, 2.1, RP, -0.3); S.cap(3, -16, 4 + pa, -4, 2.6, 2.1, RP);
  S.ell(-4 - pa, -2, 3.2, 2, rampa(['#a0204a', '#e0457b', '#ff8fb8']), 0.2); S.ell(5 + pa, -2, 3.2, 2, rampa(['#a0204a', '#e0457b', '#ff8fb8']), 0.2);
  S.poly([[-6, -31 + y], [7, -31 + y], [11, -13 + y], [-10, -13 + y]], VI2, 0); S.rect(-10, -14 + y, 21, 1, VI2[1]);
  [[-4, -22], [4, -18], [0, -26], [6, -24], [-6, -16]].forEach(function (q) { S.set(q[0], q[1] + y, '#ffffff'); S.set(q[0] + 1, q[1] + y, '#ff8fb8'); });
  if (ch) { S.cap(-5, -29 + y, 0, -38 + y, 2.2, 1.9, RP); S.cap(8, -29 + y, 4, -38 + y, 2.2, 1.9, RP); }
  else { S.cap(-5, -29 + y, -7, -19 + y, 2.2, 1.9, RP, -0.3); S.cap(8, -29 + y, 10, -19 + y, 2.2, 1.9, RP); }
  var hx = 1, hy = -41 + y;
  S.ell(hx, hy, 8, 8.4, RP); S.ell(hx - 1, hy - 6, 8.6, 4.4, HI); S.line(hx - 6, hy - 3, hx + 6, hy - 3, HI[1]); S.ell(hx - 9, hy - 1, 3.2, 4.4, HI, -0.2); S.ell(hx + 9, hy - 2, 2.8, 4, HI, 0.2);
  S.set(hx - 8, hy - 5, '#ff8fb8'); S.set(hx - 9, hy - 5, '#ff8fb8'); S.set(hx + 8, hy - 6, '#ff8fb8'); S.set(hx + 9, hy - 6, '#ff8fb8');
  S.set(hx - 2, hy + 3, '#f08aa0'); S.set(hx + 6, hy + 3, '#f08aa0');
  if (ch) {
    S.line(hx - 1, hy, hx + 2, hy - 1, '#2a1a12'); S.line(hx + 4, hy - 1, hx + 7, hy, '#2a1a12');
    S.ell(hx + 3, hy + 5, 2.6, 2.2, rampa(['#3a0a10', '#6a1420', '#a02a34'])); S.set(hx + 3, hy + 6, '#ff8fb8');
    for (var k = 0; k < 3; k++) { S.set(hx - 1 - k, hy + 1 + k * 2, '#6ea0ec'); S.set(hx + 7 + k, hy + 1 + k * 2, '#6ea0ec'); }
  } else { S.set(hx + 1, hy - 1, '#2a1a12'); S.set(hx + 1, hy, '#2a1a12'); S.set(hx + 5, hy - 1, '#2a1a12'); S.set(hx + 5, hy, '#2a1a12'); S.line(hx + 2, hy + 4, hx + 4, hy + 5, '#a8323a'); }
}
function conceicao(S, p) { var q = {}; for (var k in p) q[k] = p[k]; q.liso = true; q.vest = VC; sirlei(S, q); }
function camila(S, p) { var q = {}; for (var k in p) q[k] = p[k]; q.camila = true; q.saia = true; ricari(S, q); }

function fundoDe(q) { FD[q] = FD[q] || (q === 'veio' ? palco() : { ricari: salaoUnhas, yuri: laboratorio, kaue: lojaBebidas, mona: biblioteca, sirlei: jardim, fran: showRock, enf: enfermaria, ota: convencao }[q]()); return FD[q]; }
var FD = {};
function rodado(g, quem, X, Y, a, flip, p, flash) { g.save(); g.translate(Math.round(X), Math.round(Y)); g.rotate(a); lutador(g, quem, 0, 0, flip, p, flash); g.restore(); }
function balaoFala(g, x, y, txt) { g.font = 'bold 9px Barlow, sans-serif'; var w = Math.ceil(g.measureText(txt).width) + 10; g.fillStyle = '#1a0f14'; g.fillRect(x - 1, y - 1, w + 2, 16); g.fillStyle = '#fff4dc'; g.fillRect(x, y, w, 14); g.fillStyle = '#1a0f14'; g.fillRect(x + 6, y + 14, 4, 3); g.fillStyle = '#1a0f14'; g.textBaseline = 'top'; g.fillText(txt, x + 5, y + 2); g.textBaseline = 'alphabetic'; }

// --- Sirlei: tricô. Tricota rapidinho e embrulha o adversário num agasalho
var FIM_S = 6.2;
function finalSirlei(g, fundo, t) {
  var sx = 120, kx = 250, hits = 0, txt = '', linhas = t < 1.4 ? 0 : Math.min(14, Math.floor((t - 1.4) / 0.2) + 1);
  g.drawImage(fundoDe('sirlei'), 0, 0);
  var cores = ['#d23b2f', '#f2c230', '#3d7bd8', '#e0457b', '#5aa06a', '#f4efe6'];
  var la = function (c) { for (var j = 0; j < linhas; j++) { var yy = -6 - j * 9; c.fillStyle = cores[j % cores.length]; c.fillRect(-40, yy - 9, 80, 10); c.fillStyle = 'rgba(0,0,0,0.25)'; for (var x = -40; x < 40; x += 4) { c.fillRect(x, yy - 9 + ((x / 4) % 2 ? 2 : 5), 2, 2); } c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-40, yy - 9, 80, 1); } };
  sombra(g, kx, CHAO + 1, 20);
  var VS = SPRV(); VS.s.limpa(); VS.f(VS.s, { t: t, hit: linhas > 0 && linhas < 14 ? 1 : 0, parado: linhas === 0 }); VS.s.poe(g, kx + (linhas && linhas < 14 ? Math.round(Math.sin(t * 50)) : 0), CHAO, true, 0, false, linhas ? la : null);
  if (linhas >= 14) { g.fillStyle = '#1a0f14'; g.fillRect(kx - 5, CHAO - 140, 11, 10); g.fillStyle = '#d23b2f'; g.beginPath(); g.arc(kx, CHAO - 136, 5, 0, 6.29); g.fill(); g.fillStyle = '#ff8a7a'; g.fillRect(kx - 3, CHAO - 139, 2, 2); }
  hits = linhas;
  sombra(g, sx, CHAO + 1, 18); lutador(g, 'sirlei', sx, CHAO, false, { t: t, parado: true, manda: t > 1.2 && t < 4.4 ? 0.3 + Math.abs(Math.sin(t * 16)) * 0.3 : 0 });
  if (t > 0.3) { var ax = sx + 30, ay = CHAO - 60; g.strokeStyle = '#c8b8a0'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax - 4, ay - 8); g.lineTo(ax + 10, ay + 6); g.moveTo(ax + 8, ay - 8); g.lineTo(ax - 4, ay + 6); g.stroke(); }
  if (t > 1.2 && t < 4.4) { g.strokeStyle = cores[Math.floor(t * 5) % cores.length]; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + 32, CHAO - 58); g.quadraticCurveTo((sx + kx) / 2, CHAO - 110 + Math.sin(t * 9) * 10, kx - 10, CHAO - 20 - linhas * 9); g.stroke(); }
  g.fillStyle = '#1a0f14'; g.beginPath(); g.arc(sx + 20, CHAO - 6, 7, 0, 6.29); g.fill(); g.fillStyle = '#d23b2f'; g.beginPath(); g.arc(sx + 20, CHAO - 6, 6, 0, 6.29); g.fill(); g.fillStyle = '#ff8a7a'; g.fillRect(sx + 17, CHAO - 10, 3, 2);
  if (t < 1.2) texto(g, 'TRIC TRIC TRIC', sx + 4, CHAO - 116, 10, '#fff4dc', '#1a0f14');
  var c = Math.abs(Math.sin(t * 10)) * 4; if (t > 4.4) { cachorro(g, 'pinscher', kx - 40 + Math.sin(t * 3) * 30, CHAO - c, Math.cos(t * 3) < 0, t, true, false); }
  if (t > 4.8) txt = 'AGASALHADO!';
  vinheta(g, 'rgba(255,240,200,0.06)');
  return { hits: hits, txt: txt };
}

// --- Mona: três poses do livro no adversário e uma chave de coxa no fim
var FIM_M = 7.0;
function finalMona(g, fundo, t) {
  var yx = 236, mx = 140, hits = 0, txt = '', fase = t < 0.9 ? 0 : t < 4.2 ? 1 : 2;
  g.drawImage(fundoDe('mona'), 0, 0);
  var pm = { t: t, parado: true }, flipM = false, ym = CHAO, pose = 0;
  if (fase === 0) { pm.le = true; }
  else if (fase === 1) {
    pose = Math.floor((t - 0.9) / 1.1); var u = ((t - 0.9) % 1.1) / 1.1; hits = pose + (u > 0.3 ? 1 : 0);
    if (pose === 0) { mx = yx - 34; pm.pose = Math.min(1, u * 3); }
    else if (pose === 1) { mx = yx + 34; flipM = true; pm.pose = Math.min(1, u * 3); ym = CHAO - Math.round(Math.sin(Math.min(1, u * 2) * Math.PI) * 18); }
    else { mx = yx - 30; pm.le = u < 0.4; pm.pose = u > 0.4 ? 1 : 0; }
    txt = 'POSE ' + (pose + 1);
  }
  var tombo = fase === 2 ? Math.min(1, (t - 5.4) / 0.5) : 0;
  if (fase === 2) hits = 3 + (t > 4.6 ? 1 : 0) + (t > 5.4 ? 1 : 0);
  sombra(g, yx, CHAO + 1, 20);
  if (fase === 2 && t > 5.4) rodado(g, VIT || 'yuri', yx + 10 + tombo * 30, CHAO - 4, -1.45 * tombo, true, { t: t, hit: 1 });
  else lutador(g, VIT || 'yuri', yx + (fase ? Math.round(Math.sin(t * 40)) : 0), CHAO, true, { t: t, hit: fase && (fase === 2 || hits > 0) ? 1 : 0, parado: fase === 0 });
  if (fase < 2) { sombra(g, mx, CHAO + 1, 18); lutador(g, 'mona', Math.round(mx), ym, flipM, pm, fase === 1 && ((t - 0.9) % 1.1) < 0.12 ? 0.6 : 0); }
  else if (t < 5.4) { var giro = Math.min(1, (t - 4.2) / 0.6); rodado(g, 'mona', yx - 2, CHAO - 112 + giro * 4, Math.PI * (giro < 1 ? giro * 2 : 1) + Math.sin(t * 30) * 0.05, false, { t: t, pose: 1 }); txt = 'CHAVE DE COXA!'; }
  else { sombra(g, yx - 30, CHAO + 1, 18); lutador(g, 'mona', yx - 34, CHAO, false, { t: t, le: true }); if (t > 5.9) txt = 'PERDEU A POSE'; }
  if (fase >= 1) for (var h = 0; h < 6; h++) { var hy = (t * 40 + h * 17) % 70; coracao(g, yx - 40 + h * 16, CHAO - 120 - hy, h % 2 ? '#e0457b' : '#ff8fb8'); }
  if (fase === 0) texto(g, 'CAPÍTULO 7...', mx, CHAO - 130, 9, '#ff8fb8', '#1a0f14');
  vinheta(g, 'rgba(255,130,180,0.08)');
  return { hits: hits, txt: txt };
}

// --- Ricari: manda a Isa; a Isa chora e chama as duas avós
var FIM_R = 7.2;
function finalRicari(g, fundo, t) {
  var rx = 110, kx = 262, hits = 0, txt = '';
  g.drawImage(fundoDe('ricari'), 0, 0);
  var ix = t < 1.6 ? lerp(rx + 10, kx - 40, Math.min(1, (t - 0.6) / 1.0)) : kx - 40, chora = t > 1.8;
  var av = t < 3.0 ? 0 : Math.min(1, (t - 3.0) / 0.7), batendo = t > 3.7 && t < 6.0;
  if (batendo) hits = Math.floor((t - 3.7) / 0.18) + 1; if (t >= 6.0) hits = 13;
  sombra(g, kx, CHAO + 1, 20);
  var encolhe = t > 6.0 ? Math.min(1, (t - 6.0) / 0.4) : 0;
  if (encolhe) rodado(g, VIT || 'kaue', kx + 4, CHAO, 0, true, { t: t, hit: 1 }, 0);
  else lutador(g, VIT || 'kaue', kx + (batendo ? Math.round(Math.sin(t * 50)) : 0), CHAO, true, { t: t, hit: batendo ? 1 : 0, parado: !batendo });
  sombra(g, rx, CHAO + 1, 16); lutador(g, 'ricari', rx, CHAO, false, { t: t, parado: true, critica: t < 1.2 });
  if (t > 0.6) { sombra(g, ix, CHAO + 1, 9); lutador(g, 'isa', Math.round(ix), CHAO, false, { t: t, anda: t < 1.6, chora: chora, parado: !chora }); }
  if (t < 0.9) balaoFala(g, rx - 6, CHAO - 134, 'ISAAA, vem cá!');
  if (chora && t < 3.6) { texto(g, 'BUÁÁÁÁ!', ix + 4, CHAO - 74 - Math.sin(t * 20) * 2, 12, '#6ea0ec', '#1a0f14'); for (var l = 0; l < 6; l++) { var lq = (t * 2 + l / 6) % 1; g.fillStyle = '#6ea0ec'; g.fillRect(Math.round(ix + (l % 2 ? 10 : -8) + (l % 2 ? 1 : -1) * lq * 16), Math.round(CHAO - 44 + lq * lq * 40), 2, 2); } }
  if (av > 0) {
    var s1 = lerp(-30, kx - 44, av), s2 = lerp(414, kx + 40, av), bate = batendo ? Math.abs(Math.sin(t * 16)) : 0;
    sombra(g, s1, CHAO + 1, 18); lutador(g, 'sirlei', Math.round(s1), CHAO, false, { t: t, anda: av < 1, manda: bate });
    sombra(g, s2, CHAO + 1, 18); lutador(g, 'conceicao', Math.round(s2), CHAO, true, { t: t + 0.5, anda: av < 1, manda: batendo ? Math.abs(Math.cos(t * 16)) : 0 });
    if (av < 1) texto(g, 'QUEM FEZ A ISA CHORAR?!', 192, 30, 11, '#ffd23f', '#1a0f14');
    if (batendo && Math.floor(t * 8) % 2) { faisca(g, kx - 12, CHAO - 80 + (hits % 3) * 14, (t * 8) % 1); chinelo(g, kx + 20, CHAO - 100, t * 12); }
  }
  if (t > 6.3) txt = 'AS VOVÓS CHEGARAM';
  vinheta(g, 'rgba(255,200,230,0.10)');
  return { hits: hits, txt: txt };
}

// --- Fran: chama a Camila, que obriga o adversário a posar para fotos; na terceira, socão
var FIM_F = 7.0;
function finalFran(g, fundo, t) {
  var fx = 96, kx = 250, hits = 0, txt = '';
  g.drawImage(fundoDe('fran'), 0, 0);
  var cx = t < 1.4 ? lerp(-30, 176, Math.max(0, (t - 0.5) / 0.9)) : 176;
  var pose = t < 1.8 ? -1 : t < 4.2 ? Math.floor((t - 1.8) / 0.8) : 3, soco = t > 4.2 && t < 4.6 ? pulso(t, 4.2, 0.45) * 2 : t >= 4.6 ? 0 : 0;
  var voa = t > 4.45 ? Math.min(1, (t - 4.45) / 0.8) : 0;
  if (pose >= 0) hits = Math.min(3, pose + 1) + (t > 4.45 ? 1 : 0);
  var pk = { t: t, parado: pose < 0 };
  if (pose === 0) pk.soco = 0.6; if (pose === 1) pk.gancho = 0.5; if (pose === 2) pk.chute = 0.5;
  if (voa) { sombra(g, kx + voa * 60, CHAO + 1, 20 - voa * 10); rodado(g, VIT || 'kaue', kx + voa * 90, CHAO - Math.sin(voa * Math.PI) * 60, voa * 4, true, { t: t, hit: 1 }); }
  else { sombra(g, kx, CHAO + 1, 20); lutador(g, VIT || 'kaue', kx, CHAO, true, pk); }
  var fxx = t > 4.0 && t < 4.6 ? lerp(fx, kx - 54, Math.min(1, (t - 4.0) / 0.2)) : t >= 4.6 ? kx - 54 : fx;
  sombra(g, fxx, CHAO + 1, 18); lutador(g, 'fran', Math.round(fxx), CHAO, false, { t: t, parado: !(t > 4.0 && t < 4.8), soco: t > 4.1 && t < 4.8 ? Math.min(1, (t - 4.1) / 0.15) : 0 });
  if (t > 0.5) { sombra(g, cx, CHAO + 1, 15); lutador(g, 'camila', Math.round(cx), CHAO, false, { t: t, anda: t < 1.4, parado: t >= 1.4, critica: pose >= 0 && pose < 3 && ((t - 1.8) % 0.8) > 0.45 }); }
  if (t < 0.6) balaoFala(g, fx - 10, CHAO - 136, 'CAMILAAA!');
  if (pose >= 0 && pose < 3) { var u = (t - 1.8) % 0.8; if (u < 0.45) balaoFala(g, cx - 10, CHAO - 130, ['Faz pose!', 'Agora de lado!', 'Sorri, amor!'][pose]); if (u > 0.45 && u < 0.56) { g.fillStyle = 'rgba(255,255,255,' + (0.8 - (u - 0.45) * 7) + ')'; g.fillRect(0, 0, W, H); } if (u > 0.45) texto(g, 'CLICK!', kx, CHAO - 136, 12, '#fff4dc', '#1a0f14'); }
  for (var f = 0; f < Math.min(3, pose + (pose >= 0 && ((t - 1.8) % 0.8) > 0.5 ? 1 : 0)); f++) { var px = 20 + f * 40, py = 20; g.fillStyle = '#1a0f14'; g.fillRect(px - 1, py - 1, 34, 38); g.fillStyle = '#fbf8f0'; g.fillRect(px, py, 32, 36); g.fillStyle = '#4a3a5a'; g.fillRect(px + 3, py + 3, 26, 24); g.fillStyle = '#cc9a6e'; g.beginPath(); g.arc(px + 16, py + 13, 5, 0, 6.29); g.fill(); g.fillStyle = '#232a3c'; g.fillRect(px + 10, py + 18, 12, 9); }
  if (t > 4.3 && t < 4.5) faisca(g, kx - 10, CHAO - 104, (t - 4.3) / 0.2);
  if (t > 4.4 && t < 5.4) pow(g, kx + 20, CHAO - 120, 'SOCÃO!', '#ff4fa0', 1);
  if (t > 5.4) txt = 'FOTO ESTRAGADA';
  vinheta(g, 'rgba(255,80,160,0.06)');
  return { hits: hits, txt: txt };
}

// --- bebê: o adversário formatado pelo Yuri
var FR = rampa(['#a8a49c', '#d8d4cc', '#f2efe8', '#ffffff']);
function bebe(S, p) {
  var t = p.t || 0, y = Math.round(Math.sin(t * 9) * 0.6), ch = p.chora;
  S.cap(-4, -12, -6, -3, 3.2, 2.8, KP, -0.3); S.cap(4, -12, 6, -3, 3.2, 2.8, KP); S.ell(-6, -2, 3.4, 2, KP, -0.2); S.ell(7, -2, 3.4, 2, KP);
  S.ell(0, -15 + y, 9, 6.6, FR, 0); S.rect(-7, -18 + y, 3, 2, '#6ea0ec'); S.rect(5, -18 + y, 3, 2, '#6ea0ec');
  S.ell(0, -24 + y, 8, 7.4, KP); S.set(2, -22 + y, KP[1]);
  if (ch) { S.cap(-6, -27 + y, -9, -36 + y, 2.6, 2.2, KP); S.cap(6, -27 + y, 10, -36 + y, 2.6, 2.2, KP); }
  else { S.cap(-6, -27 + y, -10, -19 + y, 2.6, 2.2, KP, -0.3); S.cap(6, -27 + y, 11, -20 + y, 2.6, 2.2, KP); }
  var hx = 1, hy = -38 + y;
  S.ell(hx, hy, 9.4, 9.2, KP); S.ell(hx - 7, hy + 1, 2, 2.8, KP, -0.3); S.cap(hx - 1, hy - 9, hx + 2, hy - 14, 1.6, 1, KH); S.set(hx + 3, hy - 15, KH[2]);
  S.set(hx + 5, hy + 3, '#f08aa0'); S.set(hx - 2, hy + 3, '#f08aa0');
  if (ch) {
    S.line(hx + 1, hy - 1, hx + 4, hy, '#2a1a12'); S.line(hx + 6, hy, hx + 8, hy - 1, '#2a1a12'); S.ell(hx + 5, hy + 5, 2.6, 2.4, rampa(['#3a0a10', '#6a1420', '#a02a34']));
    for (var k = 0; k < 3; k++) { S.set(hx + 1 - k, hy + 2 + k * 2, '#6ea0ec'); S.set(hx + 9 + k, hy + 1 + k * 2, '#6ea0ec'); }
  } else {
    S.set(hx + 3, hy - 1, '#2a1a12'); S.set(hx + 3, hy, '#2a1a12'); S.set(hx + 7, hy - 1, '#2a1a12'); S.set(hx + 7, hy, '#2a1a12');
    S.ell(hx + 8, hy + 5, 2.6, 2.4, rampa(['#2a8aa0', '#4fd1e8', '#a8f0ff']), 0.3); S.set(hx + 10, hy + 5, '#f2c230');
  }
}
function terminal(g, x, y, linhas) {
  g.fillStyle = '#1a0f14'; g.fillRect(x - 1, y - 1, 112, 14 + linhas.length * 9); g.fillStyle = '#0b1410'; g.fillRect(x, y, 110, 12 + linhas.length * 9);
  g.fillStyle = '#2a3a30'; g.fillRect(x, y, 110, 6); g.fillStyle = '#d23b2f'; g.fillRect(x + 3, y + 2, 2, 2); g.fillStyle = '#f2c230'; g.fillRect(x + 7, y + 2, 2, 2); g.fillStyle = '#3ddc84'; g.fillRect(x + 11, y + 2, 2, 2);
  g.font = '7px monospace'; g.fillStyle = '#3ddc84'; g.textBaseline = 'top'; linhas.forEach(function (l, i) { g.fillText(l, x + 4, y + 9 + i * 9); }); g.textBaseline = 'alphabetic';
}
var FIM_Y = 6.8;
function finalYuri(g, fundo, t) {
  var yx = 120, kx = 252, hits = 0, txt = '';
  g.drawImage(fundoDe('yuri'), 0, 0);
  var prog = t < 0.9 ? 0 : Math.min(1, (t - 0.9) / 1.4), bebeVivo = t > 2.4 && t < 5.4, volta = t >= 5.4;
  if (t > 0.9 && t < 2.4) hits = Math.floor(prog * 5);
  if (bebeVivo) hits = 5 + Math.floor((t - 2.6) / 0.25);
  if (volta) hits = 16;
  var cmd = '> formatar adversario.exe'; var dig = Math.min(cmd.length, Math.floor(t * 34));
  sombra(g, yx, CHAO + 1, 18); lutador(g, 'yuri', yx, CHAO, false, { t: t, digita: t < 2.4 || (bebeVivo && Math.floor(t * 4) % 2), parado: true });
  terminal(g, yx - 50, CHAO - 168, [cmd.slice(0, dig), t > 0.9 ? 'formatando... ' + Math.round(prog * 100) + '%' : '', t > 2.4 ? 'ok: versão bebê instalada' : '']);
  if (t < 2.4) {
    var gl = t > 0.9 ? Math.floor(t * 20) % 3 : 0;
    sombra(g, kx, CHAO + 1, 20); lutador(g, VIT || 'kaue', kx + (gl === 1 ? 3 : gl === 2 ? -3 : 0), CHAO, true, { t: t, hit: t > 0.9 ? 1 : 0, parado: t < 0.9 }, gl === 1 ? 0.6 : 0);
    if (t > 0.9) { g.fillStyle = '#1a0f14'; g.fillRect(kx - 31, CHAO - 152, 62, 10); g.fillStyle = '#16301e'; g.fillRect(kx - 30, CHAO - 151, 60, 8); g.fillStyle = '#3ddc84'; g.fillRect(kx - 30, CHAO - 151, Math.round(60 * prog), 8); for (var r = 0; r < 12; r++) { var ry = (t * 160 + r * 23) % 130; g.fillStyle = r % 2 ? '#3ddc84' : '#a8f5c8'; g.fillRect(kx - 26 + r * 5, CHAO - 130 + ry, 2, 3); } }
  } else if (bebeVivo) {
    var bx = kx + Math.sin(t * 2) * 6; sombra(g, bx, CHAO + 1, 12); lutador(g, 'bebe', Math.round(bx), CHAO, true, { t: t, chora: Math.floor((t - 2.6) / 0.25) % 2 === 0 }, Math.floor((t - 2.6) / 0.25) % 2 === 0 && t > 2.6 ? 0.4 : 0);
    if (t < 2.55) { g.fillStyle = 'rgba(255,255,255,' + (1 - (t - 2.4) / 0.15) + ')'; g.fillRect(0, 0, W, H); }
    if (t > 2.6) { var q = ((t - 2.6) % 0.25) / 0.25; binario(g, yx + 40, CHAO - 80, q * 0.7, Math.floor(t * 4)); if (q > 0.7) faisca(g, bx - 4, CHAO - 34, (q - 0.7) / 0.3); }
    if (t < 3.6) texto(g, 'FORMATADO!', kx, CHAO - 90, 13, '#3ddc84', '#06140c');
    if (t > 4.6) texto(g, 'reiniciando...', kx, CHAO - 74, 9, '#a8f5c8', '#06140c');
  } else {
    if (t < 5.55) { g.fillStyle = 'rgba(255,255,255,' + (1 - (t - 5.4) / 0.15) + ')'; g.fillRect(0, 0, W, H); }
    sombra(g, kx, CHAO + 1, 20); lutador(g, VIT || 'kaue', kx, CHAO, true, { t: t, hit: 1 }); estrelas(g, kx, CHAO - 126, t);
    if (t > 5.8) txt = 'SISTEMA REINSTALADO';
  }
  vinheta(g, 'rgba(120,180,255,0.06)');
  return { hits: hits, txt: txt };
}
function escudo(g, x, y, k) {
  g.save(); g.globalAlpha = 0.5 * k; g.strokeStyle = '#a8e4ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 14, 34, 0, -1.3, 1.3); g.stroke(); g.globalAlpha = 0.18 * k; g.fillStyle = '#a8e4ff'; g.beginPath(); g.ellipse(x - 4, y, 14, 34, 0, -1.3, 1.3); g.fill(); g.restore();
}

var SCAPA = new Spr(384, 216, 0, 0);
var NV = rampa(['#3e302a', '#5a4a40', '#7a685a', '#9a8672', '#b8a48c', '#d2c0a6']);
function chinelo(g, x, y, a) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = '#1a0f14'; g.fillRect(-9, -4, 19, 9); g.fillStyle = '#2f7fd8'; g.fillRect(-8, -3, 17, 7); g.fillStyle = '#7ab8f4'; g.fillRect(-8, -3, 17, 2); g.fillStyle = '#f2c230'; g.fillRect(-2, -3, 2, 6); g.fillRect(0, -1, 5, 2); g.restore(); }
function coxa(g, x, y, a) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = '#1a0f14'; g.fillRect(-8, -5, 12, 11); g.fillRect(3, -2, 7, 5); g.fillStyle = '#a8582a'; g.fillRect(-7, -4, 10, 9); g.fillStyle = '#d88a44'; g.fillRect(-6, -4, 6, 3); g.fillStyle = '#f4efe6'; g.fillRect(4, -1, 5, 3); g.fillRect(8, -2, 2, 2); g.fillRect(8, 1, 2, 2); g.restore(); }
function prato(g, x, y, a) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.fillStyle = '#1a0f14'; g.beginPath(); g.ellipse(0, 0, 12, 5, 0, 0, 6.29); g.fill(); g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(0, 0, 11, 4, 0, 0, 6.29); g.fill(); g.fillStyle = '#c9c2b4'; g.beginPath(); g.ellipse(0, 0, 6, 2, 0, 0, 6.29); g.fill(); g.fillStyle = '#3d7bd8'; g.fillRect(-10, -1, 2, 1); g.fillRect(8, 0, 2, 1); g.restore(); }
function pow(g, x, y, txt, cor, k) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(k, k);
  g.fillStyle = '#1a0f14'; g.beginPath(); for (var i = 0; i < 18; i++) { var r = i % 2 ? 11 : 20, a = i * Math.PI / 9; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.5, Math.sin(a) * r); } g.closePath(); g.fill();
  g.fillStyle = cor; g.beginPath(); for (var j = 0; j < 18; j++) { var r2 = j % 2 ? 9 : 17, a2 = j * Math.PI / 9; g[j ? 'lineTo' : 'moveTo'](Math.cos(a2) * r2 * 1.5, Math.sin(a2) * r2); } g.closePath(); g.fill();
  g.font = 'bold 13px "Pixelify Sans", Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a0f14'; g.fillText(txt, 1, 2); g.fillStyle = '#fff4dc'; g.fillText(txt, 0, 1);
  g.restore(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
function mesa(g) {
  // mesa de jantar com toalha xadrez, em primeiro plano
  g.fillStyle = '#1a0f14'; g.fillRect(96, 170, 288, 46);
  for (var j = 0; j < 5; j++) for (var i = 0; i < 25; i++) { g.fillStyle = (i + j) % 2 ? '#f3e6d4' : '#c4302b'; if ((i + j) % 2 === 0 && j % 2) g.fillStyle = '#e07a6e'; g.fillRect(98 + i * 12, 172 + j * 9, 12, 9); }
  g.fillStyle = 'rgba(26,15,20,0.25)'; g.fillRect(98, 172, 286, 3); g.fillStyle = 'rgba(255,240,210,0.25)'; g.fillRect(98, 171, 286, 1);
  for (var k = 0; k < 12; k++) { g.fillStyle = 'rgba(26,15,20,0.18)'; g.fillRect(104 + k * 24, 181, 2, 35); }
  // na mesa: travessa virada, copo caído, vela, garrafa
  g.fillStyle = '#1a0f14'; g.fillRect(128, 160, 34, 12); g.fillStyle = '#d8d2c6'; g.fillRect(129, 161, 32, 10); g.fillStyle = '#a8582a'; g.fillRect(134, 158, 22, 8); g.fillStyle = '#d88a44'; g.fillRect(136, 158, 12, 3);
  g.fillStyle = '#1a0f14'; g.fillRect(350, 150, 10, 22); g.fillStyle = '#2f6a3a'; g.fillRect(351, 151, 8, 20); g.fillStyle = '#5aa06a'; g.fillRect(352, 152, 2, 18); g.fillStyle = '#f3e6d4'; g.fillRect(351, 158, 8, 5); g.fillStyle = '#1a0f14'; g.fillRect(353, 144, 4, 7);
  g.fillStyle = '#1a0f14'; g.fillRect(176, 164, 18, 6); g.fillStyle = '#b8e0ec'; g.fillRect(177, 165, 16, 4); g.fillStyle = 'rgba(214,69,58,0.8)'; g.fillRect(193, 168, 14, 3);
}
function nuvemBriga(S, t) {
  var cx = 252, cy = 124;
  var pu = [[0, 0, 44, 34], [-34, 6, 28, 24], [34, 8, 30, 24], [-18, -26, 26, 20], [18, -28, 28, 21], [-44, -12, 18, 16], [48, -14, 20, 16], [-8, 28, 30, 16], [26, 26, 22, 14], [-32, 24, 18, 13], [0, -40, 18, 13]];
  pu.forEach(function (q, i) { var w = Math.sin(t * 7 + i * 1.7) * 2.2; S.ell(cx + q[0] * 0.85 + w * 0.5, cy + q[1] * 0.85 + Math.cos(t * 6 + i) * 1.4, q[2] * 0.82 + w, q[3] * 0.82 + w * 0.7, NV, 0); });
  for (var i = 0; i < 9; i++) { var a = i * 0.7 + t * 2; S.set(cx + Math.cos(a) * 30, cy + Math.sin(a) * 18, NV[1]); S.set(cx + Math.cos(a) * 30 + 1, cy + Math.sin(a) * 18, NV[1]); }
}
var FJ;
function capa(g, fundo, t) {
  // fundo: sala de jantar escurecida, com um estouro de luz atrás do choque do meio
  FJ = FJ || salaJantar(); g.drawImage(FJ, 0, 0); g.fillStyle = 'rgba(20,8,14,0.62)'; g.fillRect(0, 0, 384, 216);
  g.save(); g.translate(192, 132);
  for (var i = 0; i < 18; i++) { var a = i / 18 * 6.283 + t * 0.15; g.fillStyle = i % 2 ? 'rgba(255,150,60,0.16)' : 'rgba(255,210,120,0.10)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 320, Math.sin(a) * 320); g.lineTo(Math.cos(a + 0.17) * 320, Math.sin(a + 0.17) * 320); g.fill(); }
  var rg = g.createRadialGradient(0, 0, 4, 0, 0, 120); rg.addColorStop(0, 'rgba(255,230,170,0.55)'); rg.addColorStop(0.35, 'rgba(255,140,60,0.22)'); rg.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = rg; g.fillRect(-192, -132, 384, 216);
  g.restore();
  // piso: faixa escura com brilho no centro
  var pg = g.createLinearGradient(0, 176, 0, 216); pg.addColorStop(0, 'rgba(10,4,8,0)'); pg.addColorStop(1, 'rgba(10,4,8,0.7)'); g.fillStyle = pg; g.fillRect(0, 176, 384, 40);
  var P = function (q, x, y, flip, k) { sombra(g, x, y + 1, 17); lutador(g, q, x, y, flip, { t: t + k, parado: true }); };
  var veu = function (a) { g.fillStyle = 'rgba(20,8,14,' + a + ')'; g.fillRect(0, 0, 384, 216); };
  // três fileiras: as de trás ficam mais escuras, dando profundidade
  P('veio', 192, 178, true, 0.3); P('ricari', 34, 186, false, 1.1); P('fran', 352, 186, true, 2.3);
  veu(0.3);
  P('sirlei', 82, 198, false, 0.7); P('mona', 304, 198, true, 1.7);
  veu(0.18);
  P('kaue', 136, 216, false, 0); P('yuri', 252, 216, true, 0.9);
  // choque no meio: onomatopeia, e o Véio tonto atrás
  var q1 = 1 + Math.sin(t * 9) * 0.06;
  estrelas(g, 190, 76, t);
  pow(g, 196, 166, 'POW!', '#ff7a2f', q1 * 0.85);
  cachorro(g, 'pinscher', 182, 214 - Math.abs(Math.sin(t * 12)) * 2, false, t, true, false);
  // coisas voando
  var v = function (k) { return (t * 0.45 + k) % 1; };
  chinelo(g, 40 + v(0) * 90, 96 - Math.sin(v(0) * 3.14) * 30, t * 8);
  prato(g, 250 + v(0.5) * 90, 92 - Math.sin(v(0.5) * 3.14) * 26, t * 5);
  lata(g, 330 - v(0.25) * 60, 120 - Math.sin(v(0.25) * 3.14) * 30, t * 9);
  vinheta(g, 'rgba(255,200,140,0.04)');
  // título
  g.save(); g.translate(192, 30); g.rotate(-0.035); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = 'bold 44px "Pixelify Sans", Barlow, sans-serif';
  g.lineWidth = 9; g.strokeStyle = '#1a0a10'; g.strokeText('BRIGA', 0, 2);
  g.lineWidth = 5; g.strokeStyle = '#a0204a'; g.strokeText('BRIGA', 0, 0);
  var tg = g.createLinearGradient(0, -18, 0, 18); tg.addColorStop(0, '#fff4c0'); tg.addColorStop(0.45, '#ffd23f'); tg.addColorStop(0.55, '#ff9a2f'); tg.addColorStop(1, '#e8501f'); g.fillStyle = tg; g.fillText('BRIGA', 0, 0);
  // faixa vermelha com "de família"
  g.fillStyle = '#1a0a10'; g.fillRect(-64, 20, 128, 17); g.fillStyle = '#c0306a'; g.fillRect(-62, 21, 124, 14); g.fillStyle = '#e0457b'; g.fillRect(-62, 21, 124, 2);
  g.beginPath(); g.moveTo(-64, 20); g.lineTo(-74, 28); g.lineTo(-64, 37); g.fill(); g.beginPath(); g.moveTo(64, 20); g.lineTo(74, 28); g.lineTo(64, 37); g.fill();
  g.font = 'bold 13px "Pixelify Sans", Barlow, sans-serif'; g.fillStyle = '#1a0a10'; g.fillText('DE FAMÍLIA', 1, 29); g.fillStyle = '#fff4dc'; g.fillText('DE FAMÍLIA', 0, 28);
  g.restore();
}

// --- Mona de Plantão: maca expressa. Deita o adversário na maca, sai empurrando até bater na parede e ele volta engessado
var FIM_E = 6.8, DEITA = CHAO - 34;
function macaDesenho(g, x, t, anda) {
  var y = CHAO, r = anda ? t * 30 : 0;
  g.fillStyle = '#1a0f14'; g.fillRect(Math.round(x - 40), y - 27, 80, 8);
  g.fillStyle = '#eef4f6'; g.fillRect(Math.round(x - 39), y - 26, 78, 6); g.fillStyle = '#c8d4d8'; g.fillRect(Math.round(x - 39), y - 21, 78, 1);
  g.fillStyle = '#58bdb2'; g.fillRect(Math.round(x - 10), y - 26, 48, 5);
  g.fillStyle = '#8a9aa4'; g.fillRect(Math.round(x - 40), y - 19, 80, 2); g.fillRect(Math.round(x - 34), y - 17, 2, 12); g.fillRect(Math.round(x + 32), y - 17, 2, 12);
  g.fillRect(Math.round(x - 46), y - 34, 2, 16); g.fillRect(Math.round(x - 50), y - 34, 6, 2);
  [x - 33, x + 33].forEach(function (rx) { g.fillStyle = '#1a0f14'; g.beginPath(); g.arc(Math.round(rx), y - 3, 3.5, 0, 6.29); g.fill(); g.fillStyle = '#6a767a'; g.fillRect(Math.round(rx + Math.cos(r) * 2) - 1, y - 4 + Math.round(Math.sin(r) * 2), 2, 2); });
}
var GES = null;
// adversário engessado: o desenho dele coberto de gesso, com faixas
function engessado(g, quem, X, Y, flip, p) {
  if (!GES) { GES = document.createElement('canvas'); GES.width = W; GES.height = H; }
  var c = GES.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  lutador(c, quem, X, Y, flip, p);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(242,238,228,0.93)'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(190,180,160,0.7)'; for (var yy = 0; yy < H; yy += 5) c.fillRect(0, yy + ((X >> 1) % 2), W, 1);
  c.globalCompositeOperation = 'source-over';
  var top = Y - 100; c.fillStyle = '#1a0f14'; c.fillRect(X + (flip ? -6 : 3), top, 2, 2); c.fillRect(X + (flip ? -2 : -1), top, 2, 2);
  g.drawImage(GES, 0, 0);
}
function finalEnf(g, fundo, t) {
  var ox = 236, hits = 0, txt = '', vit = VIT || 'kaue';
  g.drawImage(fundoDe('enf'), 0, 0);
  var tre = 0, mX = 0, macaX = 0;
  if (t < 0.9) {
    // chega empurrando a maca
    macaX = lerp(-60, ox - 52, sm(0, 0.9, t)); mX = macaX - 74;
    sombra(g, ox, CHAO + 1, 20); lutador(g, vit, ox, CHAO, true, { t: t, parado: true });
    macaDesenho(g, macaX, t, true); lutador(g, 'enf', Math.round(mX), CHAO, false, { t: t, anda: true, soco: 0.6 });
    txt = 'MACA EXPRESSA!';
  } else if (t < 1.5) {
    // o adversário tomba deitado na maca
    macaX = ox - 52; mX = macaX - 74; var q = sm(0.9, 1.35, t); hits = 1;
    macaDesenho(g, macaX, t, false);
    rodado(g, vit, lerp(ox, macaX - 36, q), lerp(CHAO, DEITA, q), 1.52 * q, true, { t: t, hit: 1 });
    lutador(g, 'enf', Math.round(mX), CHAO, false, { t: t, parado: true });
    txt = 'DEITA AÍ';
  } else if (t < 2.7) {
    // sai empurrando a toda
    var u = (t - 1.5) / 1.2; macaX = ox - 52 + u * u * 420; mX = macaX - 74; hits = 1;
    g.fillStyle = 'rgba(255,255,255,0.5)'; for (var s = 0; s < 8; s++) g.fillRect(Math.round(mX - 70 - H2(s, 3) * 60), CHAO - 20 - s * 12, 30 + s * 4, 1);
    macaDesenho(g, macaX, t, true);
    rodado(g, vit, macaX - 36, DEITA, 1.52, true, { t: t, hit: 1 });
    lutador(g, 'enf', Math.round(mX), CHAO, false, { t: t, anda: true, soco: 0.6 });
    txt = 'ABRE ALAS!'; tre = u * 1.5;
  } else if (t < 3.6) {
    // bate na parede fora da tela
    hits = 4; tre = t < 3.0 ? 3 : 1;
    if (t < 2.85) { g.fillStyle = 'rgba(255,255,255,' + (1 - (t - 2.7) / 0.15) + ')'; g.fillRect(0, 0, W, H); }
    pow(g, 300, 100, 'CRASH!', '#ffd23f', 1.6 * Math.min(1, (t - 2.7) * 6));
    g.fillStyle = 'rgba(220,230,228,0.6)'; for (var p = 0; p < 14; p++) { var a = H2(p, 7) * 3 + 1.6, d = (t - 2.7) * 120 * (0.5 + H2(p, 8)); g.fillRect(Math.round(384 + Math.cos(a) * d), Math.round(150 + Math.sin(a) * d * 0.6), 3, 3); }
  } else {
    // volta: o Mona com a prancheta, e o adversário engessado vem pulando
    hits = 4; mX = 128;
    var v = Math.min(1, (t - 3.6) / 1.6), ex = lerp(420, ox, v), ey = v < 1 ? -Math.abs(Math.sin(v * 14)) * 8 : 0;
    sombra(g, mX, CHAO + 1, 18); lutador(g, 'enf', mX, CHAO, false, t < 5.4 ? { t: t, parado: true } : { t: t, escreve: 0.3 });
    sombra(g, ex, CHAO + 1, 20); engessado(g, vit, Math.round(ex), CHAO + Math.round(ey), true, { t: 0, parado: true });
    txt = t > 5.2 ? 'ALTA HOSPITALAR' : 'ENGESSADO!';
  }
  vinheta(g, 'rgba(200,255,240,0.06)');
  return { hits: hits, txt: txt, treme: tre };
}

// --- Kaue Otaku: episódio final. A tela vira abertura de anime, sequência com o mangual e "continua no próximo episódio"
var FIM_O = 6.8;
function linhasVel(g, t, radial) {
  var r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, '#ff9a3a'); r.addColorStop(0.6, '#e0402f'); r.addColorStop(1, '#5a0c1c'); g.fillStyle = r; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,244,220,0.55)';
  for (var i = 0; i < 40; i++) {
    if (radial) { var a = i / 40 * 6.283 + t * 0.6, r0 = 60 + H2(i, 3) * 40; g.save(); g.translate(192, 110); g.rotate(a); g.fillRect(r0, -1, 240, 1 + (i % 3)); g.restore(); }
    else { var yy = Math.round(H2(i, 5) * H), xx = Math.round(((H2(i, 6) * W) - t * 900) % (W + 120)); g.fillRect(xx < -120 ? xx + W + 120 : xx, yy, 60 + (i % 4) * 20, 1); }
  }
}
function finalOta(g, fundo, t) {
  var kx = 140, vx = 252, hits = 0, txt = '', tre = 0, vit = VIT || 'yuri', mx = kx + 56, my = CHAO - 95;
  if (t < 1.3) {
    linhasVel(g, t, true);
    sombra(g, vx, CHAO + 1, 20); lutador(g, vit, vx, CHAO, true, { t: t, parado: true });
    lutador(g, 'ota', kx, CHAO, false, { t: t, grita: t > 0.3 });
    var sx = lerp(-120, 192, sm(0, 0.6, t)); texto(g, 'EPISÓDIO FINAL', sx, 34, 18, '#fff4dc', '#1a0f14');
  } else if (t < 4.0) {
    // sequência de pancadas com a bola de pedra
    linhasVel(g, t, false);
    var n = Math.floor((t - 1.3) / 0.45), u = ((t - 1.3) % 0.45) / 0.45, chega = Math.sin(u * Math.PI);
    hits = n + (u > 0.5 ? 1 : 0); tre = 1.2;
    var bate = u > 0.42 && u < 0.62;
    sombra(g, vx, CHAO + 1, 20); lutador(g, vit, vx + (bate ? 3 : 0), CHAO, true, { t: t, hit: hits ? 1 : 0 }, bate ? 0.5 : 0);
    lutador(g, 'ota', kx, CHAO, false, { t: t, lanca: 1, semBola: true });
    var bx = mx + chega * (vx - mx - 6), by = my + Math.sin(u * Math.PI * 2) * (n % 2 ? 22 : -22) * (1 - chega * 0.6);
    bolaVoa(g, mx, my, bx, by); if (bate) faisca(g, vx - 8, my, (u - 0.42) / 0.2);
    txt = 'GOLPE ' + (n + 1) + '!';
  } else if (t < 4.9) {
    // bola erguida bem alto e a pancada final
    linhasVel(g, t, true);
    var q = sm(4.0, 4.5, t), bx2 = lerp(mx - 10, vx, q), by2 = t < 4.5 ? lerp(my, -30, Math.sin(q * Math.PI * 0.5)) + q * q * (CHAO - 70) : CHAO - 80;
    hits = 7 + (t > 4.5 ? 3 : 0); tre = t > 4.5 ? 3 : 0.5;
    sombra(g, vx, CHAO + 1, 20); lutador(g, vit, vx, CHAO, true, { t: t, hit: t > 4.5 ? 1 : 0 }, t > 4.5 && (t * 20 | 0) % 2 ? 0.5 : 0);
    lutador(g, 'ota', kx, CHAO, false, { t: t, lanca: 1, semBola: true });
    bolaVoa(g, mx, my, bx2, by2);
    if (t > 4.5 && t < 4.62) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(0, 0, W, H); }
    if (t > 4.5) impacto(g, vx - 4, CHAO - 80, (t - 4.5) / 0.3, '#ffd23f');
    txt = 'TÉCNICA SECRETA!';
  } else {
    // imagem congelada em sépia, com a seta de "continua"
    g.drawImage(fundoDe('ota'), 0, 0);
    hits = 10; var tomb = Math.min(1, (t - 4.9) / 0.4);
    sombra(g, vx + 20, CHAO + 1, 22); rodado(g, vit, vx + tomb * 26, CHAO - 4, -1.45 * tomb, true, { t: 0, hit: 1 });
    sombra(g, kx, CHAO + 1, 20); lutador(g, 'ota', kx, CHAO, false, { t: 0, parado: true });
    if (t > 5.4) {
      g.fillStyle = 'rgba(170,120,60,0.45)'; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(40,20,8,0.25)'; for (var yl = 0; yl < H; yl += 3) g.fillRect(0, yl, W, 1);
      var ax = lerp(-200, 12, sm(5.4, 5.8, t));
      g.fillStyle = '#1a0f14'; g.beginPath(); g.moveTo(ax, 176); g.lineTo(ax + 178, 176); g.lineTo(ax + 196, 189); g.lineTo(ax + 178, 202); g.lineTo(ax, 202); g.closePath(); g.fill();
      g.fillStyle = '#e8d4a8'; g.beginPath(); g.moveTo(ax + 2, 178); g.lineTo(ax + 177, 178); g.lineTo(ax + 192, 189); g.lineTo(ax + 177, 200); g.lineTo(ax + 2, 200); g.closePath(); g.fill();
      texto(g, 'CONTINUA NO PRÓXIMO EPISÓDIO', ax + 94, 189, 8, '#3a2010');
    }
  }
  vinheta(g, 'rgba(255,180,120,0.06)');
  return { hits: hits, txt: txt, treme: tre };
}

return { golpe: golpe, IMP: IMP, desloc: desloc, texto: texto, impacto: impacto, faisca: faisca, escudo: escudo, estrelas: estrelas, pow: pow, coracao: coracao, vit: function (q) { VIT = q; }, alvo: function (d) { ALVO = d; }, esp: function (b) { ESP = b; }, MOV: MOV, FIM_K: FIM_K, FIM_V: FIM_V, vitrine: vitrine, finalKaue: finalKaue, finalVeio: finalVeio, FIM_S: FIM_S, FIM_M: FIM_M, FIM_R: FIM_R, FIM_F: FIM_F, finalSirlei: finalSirlei, finalMona: finalMona, finalRicari: finalRicari, finalFran: finalFran, FIM_Y: FIM_Y, finalYuri: finalYuri, FIM_E: FIM_E, finalEnf: finalEnf, FIM_O: FIM_O, finalOta: finalOta, capa: capa, CENARIOS: { veio: cen('veio', palco), ricari: cen('ricari', salaoUnhas), yuri: cen('yuri', laboratorio), kaue: cen('kaue', lojaBebidas), mona: cen('mona', biblioteca), sirlei: cen('sirlei', jardim), fran: cen('fran', showRock), enf: cen('enf', enfermaria), ota: cen('ota', convencao) }, vinheta: vinheta, W: W, H: H, Spr: Spr, kaue: kaue, veio: veio, lutador: lutador, palco: palco, luz: luz, sombra: sombra, cena: cena, painel: painel };
})();
