// Escenas 100 % código (estilo EP01) dentro del motor híbrido.
// En photo.json: una escena SIN "img" y con "code": "<nombre>" se dibuja sobre el plano técnico.
// Firma: CODE.nombre = (t, d, sc) => { ... }   t = segundos dentro de la escena, d = duración.
// Coordenadas de pantalla 1080×1920. Deja libre la franja de subtítulos (y < 520) y el pie (y > 1800).
// "fx" en estas escenas usa coordenadas 0–1 de la pantalla.
window.CODE = window.CODE || {};

// Utilidades de dibujo técnico
function bpText(txt, x, y, size = 40, col = '#cfe6ff', align = 'center', a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.font = `700 ${size}px Inter, Arial, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y); ctx.restore();
}
function bpLine(pts, col = 'rgba(160,215,255,.9)', w = 4, k = 1) { // trazo que se dibuja de 0 a k
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let left = L * clamp(k); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= seg[i - 1]; }
  ctx.stroke(); ctx.restore();
}
function recess(x, y, r, kind, rot, a = 1) { // cabeza de tornillo vista desde arriba: 'phillips' o 'pozi'
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  const g = ctx.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#e9eef3'); g.addColorStop(1, '#8a949e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#2a3038'; const w = r * .26, L = r * .72;
  for (let k = 0; k < 2; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2); ctx.beginPath(); ctx.moveTo(-L, -w / 2); ctx.lineTo(L, -w / 2); ctx.lineTo(L, w / 2); ctx.lineTo(-L, w / 2); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (kind === 'pozi') { ctx.strokeStyle = '#2a3038'; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(Math.PI / 4 + k * Math.PI / 2); ctx.beginPath(); ctx.moveTo(r * .18, 0); ctx.lineTo(r * .5, 0); ctx.stroke(); ctx.restore(); } }
  ctx.restore();
}

// Ejemplo listo para el ciclo del tornillo (Phillips vs. Pozidriv)
CODE.phillipsVsPozi = (t, d, sc) => {
  const a1 = clamp(t / .5), a2 = clamp((t - .9) / .5);
  recess(300, 1000, 190, 'phillips', t * .6, a1); recess(780, 1000, 190, 'pozi', -t * .6, a2);
  bpText('PHILLIPS', 300, 1260, 54, '#F5B342', 'center', a1); bpText('POZIDRIV', 780, 1260, 54, '#F5B342', 'center', a2);
  bpText(sc.labelA || 'paredes inclinadas', 300, 1330, 34, '#cfe6ff', 'center', a1);
  bpText(sc.labelB || 'paredes casi rectas', 780, 1330, 34, '#cfe6ff', 'center', a2);
  bpLine([[540, 760], [540, 1420]], 'rgba(160,215,255,.5)', 3, clamp(t / 1.2));
  if (t > 2) checkFx(780, 760, clamp((t - 2) / .3));
};
function checkFx(x, y, a) {
  if (a <= 0) return; const s = eBack(a); ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(60,180,110,.95)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-5, 16); ctx.lineTo(20, -14); ctx.stroke(); ctx.restore();
}

// ===================== EP04 · celular mojado =====================
function phoneShape(x, y, w, h, a = 1, screen = '#0d1720') { // teléfono de frente, centro (x,y)
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
  roundRect(-w / 2, -h / 2, w, h, w * .14); ctx.fillStyle = '#2b3440'; ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 4; ctx.stroke();
  roundRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, w * .1); ctx.fillStyle = screen; ctx.fill();
  roundRect(-w * .12, -h / 2 + 18, w * .24, 12, 6); ctx.fillStyle = '#05080c'; ctx.fill();
  ctx.restore();
}
function drop(x, y, r, a = 1, col = '120,190,255') {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = `rgba(${col},.9)`; ctx.beginPath();
  ctx.moveTo(x, y - r * 1.6); ctx.bezierCurveTo(x + r, y - r * .4, x + r, y + r, x, y + r); ctx.bezierCurveTo(x - r, y + r, x - r, y - r * .4, x, y - r * 1.6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - r * .35, y, r * .22, 0, 7); ctx.fill(); ctx.restore();
}
function xStamp(x, y, s, a) { if (a <= 0) return; const k = eBack(a); ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s);
  ctx.fillStyle = 'rgba(220,60,50,.95)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(16, 16); ctx.moveTo(16, -16); ctx.lineTo(-16, 16); ctx.stroke(); ctx.restore(); }

// 1) Prueba de 24 h: tres frascos, cuánta agua sacó cada uno (relativo, prueba de Gazelle 2014)
CODE.dryTest = (t, d, sc) => {
  const L = sc.labels || ['AL AIRE LIBRE', 'GEL DE SÍLICE', 'ARROZ CRUDO'];
  const vals = [7.6, 6.1, 4.0], cols = ['#5be37a', '#9fd3ff', '#ff6a5a'];
  const hrs = Math.round(24 * clamp((t - .3) / (d * .55)));
  // reloj 24 h
  const cx = 540, cy = 700; ctx.save(); ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, 90, 0, 7); ctx.stroke();
  for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * 78, cy + Math.sin(an) * 78); ctx.lineTo(cx + Math.cos(an) * 88, cy + Math.sin(an) * 88); ctx.stroke(); }
  const an = -Math.PI / 2 + hrs / 24 * Math.PI * 2; ctx.strokeStyle = '#F5B342'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * 66, cy + Math.sin(an) * 66); ctx.stroke(); ctx.restore();
  bpText(hrs + ' h', cx, cy + 135, 52, '#F5B342');
  // barras horizontales
  vals.forEach((v, i) => {
    const y = 1000 + i * 210, k = ease(clamp((t - .3 - i * .15) / (d * .55))), w = 620 * v / 7.6 * k;
    bpText(L[i], 160, y - 52, 40, i === 2 ? '#ff8a7a' : '#cfe6ff', 'left', clamp(t * 3 - i * .4));
    roundRect(160, y - 20, 760, 56, 14); ctx.fillStyle = 'rgba(160,215,255,.10)'; ctx.fill();
    if (w > 4) { roundRect(160, y - 20, w, 56, 14); ctx.fillStyle = cols[i]; ctx.fill(); }
    for (let j = 0; j < 3 && k > .2; j++) drop(160 + w + 30 + j * 34, y + 8, 10, k * (1 - j * .3), i === 2 ? '255,140,120' : '120,190,255');
  });
  const ka = clamp((t - .3 - d * .6) / .35); if (ka > 0) { xStamp(880, 1420 - 60, 1, ka); bpText(sc.worst || 'EL PEOR', 880, 1420 + 10, 34, '#ff8a7a', 'center', ka); }
  bpText(sc.src || 'Prueba de Gazelle, 2014', 540, 1640, 28, 'rgba(160,215,255,.6)');
};

// 2) Corriente + agua = corrosión en los contactos
CODE.corrosion = (t, d, sc) => {
  const y = 1150; // placa
  ctx.save(); roundRect(120, y, 840, 90, 12); ctx.fillStyle = '#1d6b45'; ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  const P = [[330, '+'], [750, '−']];
  P.forEach(([x, s], i) => { ctx.save(); roundRect(x - 110, y - 26, 220, 30, 6); const g = ctx.createLinearGradient(0, y - 26, 0, y + 4); g.addColorStop(0, '#f3b07a'); g.addColorStop(1, '#b8743f'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    bpText(s, x, y + 130, 80, i ? '#9fd3ff' : '#ff8a7a'); });
  // gota de agua que cae y forma un puente
  const fall = ease(clamp(t / .9)); const wy = lerp(640, y - 60, fall);
  if (t < .9) drop(540, wy, 40);
  const br = ease(clamp((t - .8) / .6));
  if (br > 0) { ctx.save(); ctx.fillStyle = 'rgba(110,180,255,.55)'; ctx.beginPath(); ctx.moveTo(330 - 120 * br, y - 24); ctx.bezierCurveTo(330, y - 24 - 120 * br, 750, y - 24 - 120 * br, 750 + 120 * br, y - 24); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // corriente: partículas de + a −
  if (t > 1.3) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 18; j++) { const k = ((t - 1.3) * .6 + j / 18) % 1, x = lerp(330, 750, k), yy = y - 40 - Math.sin(k * Math.PI) * 70; glow(x, yy, 26, [245, 179, 66], .8); }
    ctx.restore(); bpText(sc.current || 'CORRIENTE', 540, y - 190, 40, '#F5B342', 'center', clamp((t - 1.3) / .4)); }
  // corrosión que crece en los contactos
  const c = clamp((t - 2) / (d - 2.4));
  if (c > 0) { for (let i = 0; i < 40; i++) { if (rnd(i) > c) continue; const side = i % 2 ? 330 : 750, x = side + (rnd(i + 9) - .5) * 200, r = 8 + rnd(i + 3) * 16;
      ctx.fillStyle = i % 3 ? 'rgba(80,190,150,.9)' : 'rgba(230,230,210,.85)'; ctx.beginPath(); ctx.arc(x, y - 22 - rnd(i + 5) * 14, r * c, 0, 7); ctx.fill(); }
    bpText(sc.corr || 'CORROSIÓN', 540, 1450, 54, '#5be3b0', 'center', c > .1 ? 1 : c * 10); }
};

// 3) Lo que NO hay que hacer
function iconDryer(x, y) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#c9d4de'; roundRect(-70, -45, 120, 90, 40); ctx.fill(); ctx.fillRect(30, -25, 60, 50); roundRect(-40, 30, 40, 90, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,140,80,.8)'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(105, -20 + i * 20); ctx.quadraticCurveTo(130, -30 + i * 20, 155, -20 + i * 20); ctx.stroke(); } ctx.restore(); }
function iconCan(x, y) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#c9d4de'; roundRect(-40, -60, 80, 150, 16); ctx.fill(); ctx.fillRect(-12, -85, 24, 25); ctx.fillStyle = '#F5B342'; ctx.fillRect(-40, -10, 80, 30);
  ctx.strokeStyle = '#c9d4de'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(10, -80); ctx.lineTo(90, -110); ctx.stroke(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(100, -115 + i * 12); ctx.lineTo(150, -135 + i * 22); ctx.stroke(); } ctx.restore(); }
function iconSwab(x, y) { ctx.save(); ctx.translate(x, y); ctx.rotate(-.5); ctx.fillStyle = '#e8eef3'; ctx.fillRect(-110, -6, 220, 12); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-115, 0, 30, 18, 0, 0, 7); ctx.ellipse(115, 0, 30, 18, 0, 0, 7); ctx.fill(); ctx.restore(); }
CODE.donts = (t, d, sc) => {
  const L = sc.labels || ['SECADOR', 'AIRE COMPRIMIDO', 'HISOPOS'];
  const at = [.2, d * .3, d * .55];
  [iconDryer, iconCan, iconSwab].forEach((fn, i) => {
    const y = 760 + i * 330, a = clamp((t - at[i] + .4) / .3); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; fn(330, y); ctx.restore();
    bpText(L[i], 540, y, 44, '#cfe6ff', 'left', a);
    xStamp(330 + 95, y - 75, 1.1, clamp((t - at[i]) / .3) * (t > at[i] ? 1 : 0));
  });
};

// 4) Reloj: 30 minutos → hasta 24 horas, luego carga OK
CODE.waitTimer = (t, d, sc) => {
  const cx = 540, cy = 930, R = 230, k1 = ease(clamp(t / (d * .35))), k2 = ease(clamp((t - d * .45) / (d * .35)));
  ctx.save(); ctx.strokeStyle = 'rgba(160,215,255,.25)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#F5B342'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (k2 > 0 ? k2 : k1 * .5)); ctx.stroke(); ctx.restore();
  phoneShape(cx, cy, 170, 300, 1);
  // gotas que se evaporan
  for (let i = 0; i < 5; i++) { const ev = clamp((t - i * .3) / (d * .8)); drop(cx - 50 + i * 25, cy - 60 + (i % 2) * 70 - ev * 60, 12, 1 - ev); }
  const label = k2 > 0 ? (sc.long || 'HASTA 24 H') : (sc.short || '30 MIN');
  bpText(label, cx, cy + R + 110, 72, '#F5B342');
  if (k2 > 0) bpText(sc.note || 'si sigue el aviso de líquido', cx, cy + R + 180, 34, '#cfe6ff', 'center', k2);
  const ok = clamp((t - d * .85) / .3); if (ok > 0) { checkFx(cx + 150, cy - 230, ok); }
  // rayo de carga
  ctx.save(); ctx.globalAlpha = .4 + .6 * ok; ctx.fillStyle = ok > 0 ? '#5be37a' : 'rgba(160,215,255,.6)'; ctx.translate(cx, cy);
  ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(-30, 10); ctx.lineTo(0, 10); ctx.lineTo(-10, 60); ctx.lineTo(30, -10); ctx.lineTo(0, -10); ctx.closePath(); ctx.fill(); ctx.restore();
};

// 5) Remate: el arroz, para la cena
CODE.riceDinner = (t, d, sc) => {
  const cx = 540, cy = 1080, a = ease(clamp(t / .5));
  ctx.save(); ctx.globalAlpha = a;
  // arroz (montaña de granos)
  ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.ellipse(cx, cy, 270, 130, 0, Math.PI, 0); ctx.fill();
  for (let i = 0; i < 220; i++) { const r = Math.sqrt(rnd(i)) * 250, an = rnd(i + 7) * Math.PI; const x = cx + Math.cos(an) * r * 1.1, y = cy - Math.sin(an) * r * .55;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i + 2) * 3); ctx.fillStyle = i % 4 ? '#ffffff' : '#ddd8cc'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, 7); ctx.fill(); ctx.restore(); }
  // tazón
  ctx.fillStyle = '#2f6f8f'; ctx.beginPath(); ctx.moveTo(cx - 290, cy); ctx.quadraticCurveTo(cx - 270, cy + 260, cx, cy + 270); ctx.quadraticCurveTo(cx + 270, cy + 260, cx + 290, cy); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(cx - 290, cy + 40, 580, 14);
  // palillos
  ctx.strokeStyle = '#d9a35b'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + 120, cy - 120); ctx.lineTo(cx + 360, cy - 420); ctx.moveTo(cx + 170, cy - 100); ctx.lineTo(cx + 400, cy - 380); ctx.stroke();
  ctx.restore();
  // vapor
  for (let i = 0; i < 4; i++) { const k = ((t * .5 + i / 4) % 1); ctx.save(); ctx.globalAlpha = a * .5 * Math.sin(k * Math.PI); ctx.strokeStyle = '#e8f2fb'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    const x = cx - 120 + i * 80, y0 = cy - 150 - k * 220; ctx.beginPath(); ctx.moveTo(x, y0 + 80); ctx.bezierCurveTo(x - 30, y0 + 40, x + 30, y0 + 20, x, y0 - 20); ctx.stroke(); ctx.restore(); }
  const k2 = clamp((t - .8) / .4); if (k2 > 0) { ctx.save(); ctx.translate(cx, 1500); ctx.scale(eBack(k2), eBack(k2)); roundRect(-260, -55, 520, 110, 55); ctx.fillStyle = '#F5B342'; ctx.fill(); ctx.restore();
    bpText(sc.chip || 'PARA LA CENA', cx, 1500, 50, '#1a1206'); }
};

// ===================== EP05 · control remoto e infrarrojo =====================
function remoteShape(x, y, s = 1, rot = 0, led = 0) { // control visto de frente, LED arriba
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  roundRect(-60, -200, 120, 400, 50); ctx.fillStyle = '#23272e'; ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, -130, 18, 0, 7); ctx.fill();
  for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { ctx.fillStyle = '#4a5260'; ctx.beginPath(); ctx.arc(c * 32, -60 + r * 45, 11, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#111'; roundRect(-22, -206, 44, 16, 8); ctx.fill();
  if (led > 0) glow(0, -200, 90 * led, [200, 120, 255], .9 * led);
  ctx.restore();
}
function eyeIcon(x, y, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(0, -50, 60, 0); ctx.quadraticCurveTo(0, 50, -60, 0); ctx.stroke(); ctx.fillStyle = '#cfe6ff'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.restore(); }
function camIcon(x, y, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.fillStyle = '#cfe6ff'; roundRect(-60, -38, 120, 80, 14); ctx.fill(); ctx.fillRect(-25, -52, 50, 16);
  ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(0, 2, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#cfe6ff'; ctx.beginPath(); ctx.arc(0, 2, 12, 0, 7); ctx.fill(); ctx.restore(); }

// 1) Espectro: visible 400–700 nm y, justo después del rojo, el infrarrojo del control (~940 nm)
CODE.spectrum = (t, d, sc) => {
  const x0 = 110, x1 = 970, y = 930, h = 110, k = ease(clamp(t / .9));
  const xv = lerp(x0, x1, .62); // fin del visible
  const g = ctx.createLinearGradient(x0, 0, xv, 0);
  ['#7b2ff7', '#2f5bff', '#22c4ff', '#2fe07a', '#f5e63b', '#ff9a2f', '#ff2f2f'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y - h / 2, (x1 - x0) * k, h); ctx.clip();
  roundRect(x0, y - h / 2, xv - x0, h, 10); ctx.fillStyle = g; ctx.fill();
  const g2 = ctx.createLinearGradient(xv, 0, x1, 0); g2.addColorStop(0, 'rgba(120,20,20,.9)'); g2.addColorStop(1, 'rgba(40,10,20,.6)');
  roundRect(xv, y - h / 2, x1 - xv, h, 10); ctx.fillStyle = g2; ctx.fill();
  ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(255,140,140,.8)'; ctx.lineWidth = 3; roundRect(xv, y - h / 2, x1 - xv, h, 10); ctx.stroke(); ctx.restore();
  bpText('400 nm', x0, y + 100, 30, '#9fb6c9', 'left', k); bpText('700 nm', xv, y + 100, 30, '#9fb6c9', 'center', k); bpText('~940 nm', lerp(xv, x1, .62), y + 100, 30, '#ff9a9a', 'center', k);
  bpText(sc.vis || 'LUZ VISIBLE', (x0 + xv) / 2, y - 110, 40, '#cfe6ff', 'center', k);
  // ojo: ve solo lo visible
  const a2 = clamp((t - d * .35) / .4); eyeIcon(330, 1230, a2); bpLine([[330, 1180], [330, y + 60]], 'rgba(160,215,255,.7)', 4, a2);
  // IR: el control, con destello invisible para el ojo
  const a3 = clamp((t - d * .55) / .4); const ir = lerp(xv, x1, .62);
  if (a3 > 0) { bpText(sc.ir || 'INFRARROJO', ir, y - 110, 40, '#ff8a8a', 'center', a3); glow(ir, y, 120, [255, 90, 90], .5 * a3 * (0.7 + .3 * Math.sin(t * 10)));
    eyeIcon(ir, 1230, a3); xStamp(ir + 60, 1190, .9, clamp((t - d * .7) / .3)); }
};

// 2) Cada botón = un código de parpadeos que viaja al televisor
CODE.irCode = (t, d, sc) => {
  const bits = sc.bits || [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1];
  remoteShape(220, 1180, 1, -Math.PI / 2 * .0, 0);
  // televisor
  ctx.save(); roundRect(640, 760, 330, 230, 16); ctx.fillStyle = '#1a2129'; ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillRect(790, 990, 30, 50); ctx.fillRect(740, 1040, 130, 10); ctx.restore();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(655, 975, 9, 0, 7); ctx.fill(); // receptor
  // tren de pulsos que viaja del LED del control (220,980) al receptor del TV (940,975)
  const xa = 250, xb = 640, yl = 975, w = 26, off = (t * 300) % (w * bits.length);
  ctx.save(); ctx.beginPath(); ctx.rect(xa, yl - 60, xb - xa, 120); ctx.clip();
  for (let r = -1; r < Math.ceil((xb - xa) / (w * bits.length)) + 1; r++) bits.forEach((b, i) => { const x = xa + off + (r * bits.length + i) * w;
    if (b) { ctx.fillStyle = '#c58bff'; ctx.fillRect(x, yl - 28, w * .7, 40); glow(x + w * .35, yl - 8, 30, [200, 120, 255], .3); } else { ctx.fillStyle = 'rgba(160,215,255,.35)'; ctx.fillRect(x, yl + 8, w * .7, 4); } });
  ctx.restore();
  // LED del control parpadea siguiendo el código
  const on = bits[Math.floor(t * 8) % bits.length]; ctx.save(); ctx.translate(220, 1180); if (on) glow(0, -200, 70, [200, 120, 255], .9); ctx.restore();
  bpText(sc.label || 'POWER = 1011 0010 …', 540, 1460, 40, '#c58bff');
  const tvOn = clamp((t - d * .7) / .3); if (tvOn > 0) { ctx.save(); ctx.globalAlpha = tvOn; const g = ctx.createLinearGradient(650, 770, 960, 980); g.addColorStop(0, '#2f5bff'); g.addColorStop(1, '#2fe07a'); ctx.fillStyle = g; roundRect(652, 772, 306, 206, 10); ctx.fill(); ctx.restore(); }
};

// 3) Ojo vs. sensor: el ojo no ve nada, la cámara ve el destello
CODE.sensor = (t, d, sc) => {
  const blink = (Math.floor(t * 6) % 3) !== 2 ? 1 : 0;
  // izquierda: ojo
  remoteShape(270, 1150, .8, 0, 0); eyeIcon(270, 760, 1); bpText(sc.eye || 'TU OJO', 270, 1440, 44, '#cfe6ff');
  bpText(sc.nothing || 'nada', 270, 1500, 34, '#9fb6c9');
  // derecha: pantalla de cámara
  const a = clamp((t - .5) / .4);
  ctx.save(); ctx.globalAlpha = a; phoneShape(810, 1080, 260, 470, 1, '#0b0f14'); ctx.restore();
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); roundRect(690, 855, 240, 450, 26); ctx.clip(); remoteShape(810, 1150, .62, 0, blink); ctx.restore();
    camIcon(810, 760, a); bpText(sc.cam || 'LA CÁMARA', 810, 1440, 44, '#F5B342', 'center', a); bpText(sc.flash || '¡destello!', 810, 1500, 34, '#c58bff', 'center', a); }
  bpLine([[540, 700], [540, 1520]], 'rgba(160,215,255,.4)', 3, clamp(t / .6));
};

// 4) Diagrama de decisión
CODE.decision = (t, d, sc) => {
  const T = sc.t || {};
  const a0 = clamp(t / .4), a1 = clamp((t - d * .2) / .4), a2 = clamp((t - d * .55) / .4);
  ctx.save(); ctx.globalAlpha = a0; roundRect(290, 680, 500, 130, 24); ctx.fillStyle = 'rgba(160,215,255,.12)'; ctx.fill(); ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  bpText(T.q || '¿SE VE EL DESTELLO?', 540, 745, 44, '#ffffff', 'center', a0);
  bpLine([[440, 810], [270, 990]], '#5be37a', 6, a1); bpLine([[640, 810], [810, 990]], '#ff6a5a', 6, a2);
  bpText(T.yes || 'SÍ', 330, 880, 40, '#5be37a', 'center', a1); bpText(T.no || 'NO', 750, 880, 40, '#ff6a5a', 'center', a2);
  if (a1 > 0) { ctx.save(); ctx.globalAlpha = a1; roundRect(90, 1000, 360, 330, 24); ctx.fillStyle = 'rgba(91,227,122,.12)'; ctx.fill(); ctx.strokeStyle = '#5be37a'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    remoteShape(170, 1180, .45, 0, (Math.floor(t * 6) % 2) * a1); checkFx(170, 1060, a1);
    bpText(T.ok1 || 'Control OK', 330, 1110, 36, '#5be37a', 'center', a1); bpText(T.ok2 || 'revisa el TV', 330, 1170, 32, '#cfe6ff', 'center', a1); }
  if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2; roundRect(630, 1000, 360, 330, 24); ctx.fillStyle = 'rgba(255,106,90,.12)'; ctx.fill(); ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 4; ctx.stroke();
    // pilas
    for (let i = 0; i < 2; i++) { const bx = 745 + i * 70, by = 1050; roundRect(bx, by, 50, 150, 10); ctx.fillStyle = i ? '#3c3c3c' : '#F5B342'; ctx.fill(); ctx.fillStyle = '#ddd'; ctx.fillRect(bx + 15, by - 10, 20, 10); }
    ctx.restore(); bpText(T.bat1 || 'Cambia', 810, 1250, 36, '#ff8a7a', 'center', a2); bpText(T.bat2 || 'las pilas', 810, 1295, 32, '#cfe6ff', 'center', a2); }
};

// ===================== EP05 · la pila que rebota =====================
function aaBattery(x, y, s = 1, rot = 0, a = 1) { // pila AA de pie, centro (x,y), alto 300*s
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-45, 0, 45, 0); g.addColorStop(0, '#1b1b1b'); g.addColorStop(.45, '#4a4a4a'); g.addColorStop(1, '#141414');
  roundRect(-45, -150, 90, 300, 12); ctx.fillStyle = g; ctx.fill();
  const g2 = ctx.createLinearGradient(-45, 0, 45, 0); g2.addColorStop(0, '#9a6a12'); g2.addColorStop(.45, '#F5B342'); g2.addColorStop(1, '#8a5a08');
  ctx.fillStyle = g2; ctx.fillRect(-45, -150, 90, 95);
  ctx.fillStyle = '#c9ced4'; roundRect(-16, -166, 32, 18, 5); ctx.fill(); roundRect(-40, 146, 80, 8, 3); ctx.fill();
  ctx.fillStyle = '#1b1b1b'; ctx.font = '700 34px Inter, Arial'; ctx.textAlign = 'center'; ctx.fillText('+', 0, -92);
  ctx.restore();
}
function floorLine(y) { ctx.save(); ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(120, y); ctx.lineTo(960, y); ctx.stroke();
  for (let x = 140; x < 960; x += 40) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 20, y + 22); ctx.stroke(); } ctx.restore(); }

// 1) Dos pilas caen: la nueva cae seca, la usada rebota
CODE.dropTest = (t, d, sc) => {
  const fy = 1350, top = 760, T0 = .4, tf = .45; // tiempo de caída
  floorLine(fy);
  const fall = k => lerp(top, fy - 150, k * k);
  // nueva (izquierda)
  let k1 = clamp((t - T0) / tf); let y1 = fall(k1); aaBattery(330, y1, 1, 0);
  // usada (derecha): rebotes que se amortiguan
  const t2 = t - T0; let y2 = fall(clamp(t2 / tf)), rot = 0;
  if (t2 > tf) { const tb = t2 - tf; const bounces = [[.42, 150], [.26, 55], [.14, 15]]; let acc = 0, h = 0;
    for (const [dur, H] of bounces) { if (tb < acc + dur) { const u = (tb - acc) / dur; h = 4 * H * u * (1 - u); rot = Math.sin(u * Math.PI) * .12 * (H / 150); break; } acc += dur; }
    y2 = fy - 150 - h; }
  aaBattery(750, y2, 1, rot);
  // impactos
  if (k1 >= 1) { const a = clamp(1 - (t - T0 - tf) / .5); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 4; for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(330 + i * 60, fy - 10); ctx.lineTo(330 + i * 110, fy - 40); ctx.stroke(); } ctx.restore(); }
  const ka = clamp((t - T0 - tf - .5) / .4);
  bpText(sc.newL || 'NUEVA', 330, fy + 90, 50, '#5be37a', 'center', ka); bpText(sc.usedL || 'USADA', 750, fy + 90, 50, '#ff8a7a', 'center', ka);
  bpText(sc.thud || '¡toc!', 330, fy + 150, 34, '#9fb6c9', 'center', ka); bpText(sc.boing || '¡boing!', 750, fy + 150, 34, '#9fb6c9', 'center', ka);
};

// 2) Corte de la pila: el anillo de zinc se vuelve óxido de fuera hacia dentro
CODE.zincCut = (t, d, sc) => {
  const cx = 540, cy = 1060, k = ease(clamp((t - .6) / (d * .7)));
  // carcasa vista desde arriba (corte transversal)
  ctx.save(); ctx.fillStyle = '#2b2f36'; ctx.beginPath(); ctx.arc(cx, cy, 330, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 5; ctx.stroke();
  // cátodo (MnO2) anillo externo + separador
  ctx.fillStyle = '#3a3f47'; ctx.beginPath(); ctx.arc(cx, cy, 310, 0, 7); ctx.fill();
  ctx.fillStyle = '#d9d2b8'; ctx.beginPath(); ctx.arc(cx, cy, 226, 0, 7); ctx.fill();
  // ánodo: óxido de zinc (blanco) que avanza desde fuera; zinc (gris) adentro
  const rOut = 218, rIn = 40, rOx = lerp(rOut, rIn, k);
  ctx.fillStyle = '#f2f0e8'; ctx.beginPath(); ctx.arc(cx, cy, rOut, 0, 7); ctx.fill();
  for (let i = 0; i < 70 && k > 0; i++) { const an = rnd(i) * 7, r = lerp(rOx, rOut, rnd(i + 5)); ctx.fillStyle = 'rgba(190,188,175,.8)'; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * r, cy + Math.sin(an) * r, 3 + rnd(i + 2) * 4, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#6e7884'; ctx.beginPath(); ctx.arc(cx, cy, rOx, 0, 7); ctx.fill();
  // núcleo de latón
  const gb = ctx.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, 40); gb.addColorStop(0, '#ffe08a'); gb.addColorStop(1, '#b8860b'); ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(cx, cy, 38, 0, 7); ctx.fill(); ctx.restore();
  // etiquetas
  const la = clamp((t - .2) / .4);
  bpText(sc.zinc || 'ZINC', cx, cy - 80, 40, '#ffffff', 'center', la * clamp((1 - k) * 2));
  bpText(sc.brass || 'LATÓN', cx, cy + 90, 30, '#ffe08a', 'center', la);
  bpText(sc.oxide || 'ÓXIDO DE ZINC', cx, cy - 400, 46, '#f2f0e8', 'center', clamp(k * 3));
  // barra de "rebote"
  const bw = 600 * k; roundRect(240, 1500, 600, 40, 20); ctx.fillStyle = 'rgba(160,215,255,.15)'; ctx.fill();
  if (bw > 10) { roundRect(240, 1500, bw, 40, 20); ctx.fillStyle = '#F5B342'; ctx.fill(); }
  bpText(sc.bounce || 'REBOTE', 540, 1470, 34, '#F5B342', 'center', la);
};

// 3) Gráfica: el rebote sube rápido y luego se estanca
CODE.bounceCurve = (t, d, sc) => {
  const x0 = 170, x1 = 930, y0 = 1400, y1 = 780, k = ease(clamp((t - .3) / (d * .6)));
  ctx.save(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y1 - 40); ctx.lineTo(x0, y0); ctx.lineTo(x1 + 30, y0); ctx.stroke(); ctx.restore();
  bpText(sc.y || 'REBOTE', x0, y1 - 80, 34, '#cfe6ff', 'left');
  bpText(sc.x || 'CARGA', (x0 + x1) / 2, y0 + 60, 32, '#cfe6ff', 'center');
  bpText(sc.full || '100 %', x0, y0 + 60, 28, '#9fb6c9', 'center'); bpText(sc.empty || '0 %', x1, y0 + 60, 28, '#9fb6c9', 'center');
  const f = u => 1 - Math.exp(-u * 6); // sube rápido y se aplana
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([lerp(x0, x1, u), lerp(y0, y1, f(u))]); }
  bpLine(pts, '#F5B342', 10, k);
  // zona plana: "ya rebota igual… pero todavía tiene carga"
  const a = clamp((t - d * .6) / .4);
  if (a > 0) { ctx.save(); ctx.globalAlpha = a * .25; ctx.fillStyle = '#5be37a'; ctx.fillRect(lerp(x0, x1, .45), y1 - 20, lerp(x0, x1, .75) - lerp(x0, x1, .45), y0 - y1 + 20); ctx.restore();
    bpText(sc.still || 'aún tiene carga', lerp(x0, x1, .6), y1 + 120, 36, '#5be37a', 'center', a);
    bpText(sc.same || 'rebota igual', lerp(x0, x1, .6), y1 + 170, 32, '#cfe6ff', 'center', a); }
};

// 4) Voltímetro de aguja: nueva ≈ 1,5 V vs. gastada
CODE.voltmeter = (t, d, sc) => {
  const cx = 540, cy = 1180, R = 330, vmax = 2;
  ctx.save(); ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, 0); ctx.stroke();
  // zonas de color
  const arc = (v0, v1, col) => { ctx.strokeStyle = col; ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(cx, cy, R - 40, Math.PI + v0 / vmax * Math.PI, Math.PI + v1 / vmax * Math.PI); ctx.stroke(); };
  arc(0, 1.1, 'rgba(255,106,90,.8)'); arc(1.1, 1.35, 'rgba(245,179,66,.8)'); arc(1.35, 1.7, 'rgba(91,227,122,.85)');
  for (let v = 0; v <= vmax + 1e-6; v += .25) { const an = Math.PI + v / vmax * Math.PI, big = Math.abs(v * 2 - Math.round(v * 2)) < .01;
    ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = big ? 5 : 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * (R - 70), cy + Math.sin(an) * (R - 70)); ctx.lineTo(cx + Math.cos(an) * (R - (big ? 110 : 90)), cy + Math.sin(an) * (R - (big ? 110 : 90))); ctx.stroke();
    if (big) bpText(v.toFixed(1).replace('.', sc.dec || ','), cx + Math.cos(an) * (R - 150), cy + Math.sin(an) * (R - 150), 30, '#cfe6ff'); }
  ctx.restore();
  // la aguja: primero pila nueva (1,55 V), luego gastada (~1,0 V)
  const phase2 = t > d * .55; const target = phase2 ? 1.0 : 1.55;
  const k = phase2 ? ease(clamp((t - d * .55) / .6)) : ease(clamp(t / .8));
  const v = phase2 ? lerp(1.55, target, k) : lerp(0, target, k) + Math.sin(t * 20) * .01 * (1 - k);
  const an = Math.PI + v / vmax * Math.PI;
  ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * (R - 60), cy + Math.sin(an) * (R - 60)); ctx.stroke();
  ctx.fillStyle = '#F5B342'; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill(); ctx.restore();
  bpText(v.toFixed(2).replace('.', sc.dec || ',') + ' V', cx, cy + 110, 80, phase2 ? '#ff8a7a' : '#5be37a');
  bpText(phase2 ? (sc.weak || 'GASTADA') : (sc.fresh || 'NUEVA'), cx, cy + 200, 46, phase2 ? '#ff8a7a' : '#5be37a');
  aaBattery(cx, cy + 420, .7, Math.PI / 2, 1);
};

// ===================== EP06 · el enchufe polarizado =====================
function plugFace(x, y, s = 1, rot = 0, ground = false, a = 1) { // enchufe visto desde las patas
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  roundRect(-130, -150, 260, 300, 40); ctx.fillStyle = '#1f2329'; ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke();
  const blade = (bx, w, col) => { const g = ctx.createLinearGradient(bx - w / 2, 0, bx + w / 2, 0); g.addColorStop(0, '#9aa3ad'); g.addColorStop(.5, '#eef2f5'); g.addColorStop(1, '#8a939d'); ctx.fillStyle = g; roundRect(bx - w / 2, -70, w, 110, 6); ctx.fill(); if (col) { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke(); } };
  blade(-55, 30, null); blade(55, 46, null);
  if (ground) { ctx.fillStyle = '#c9ced4'; ctx.beginPath(); ctx.arc(0, 95, 22, 0, 7); ctx.fill(); }
  ctx.restore();
}
function outletFace(x, y, s = 1, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  roundRect(-150, -190, 300, 380, 30); ctx.fillStyle = '#e9e6dd'; ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#2a2a2a'; roundRect(-70, -70, 26, 90, 5); ctx.fill(); roundRect(36, -70, 40, 90, 5); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 90, 24, Math.PI, 0); ctx.lineTo(24, 110); ctx.lineTo(-24, 110); ctx.fill();
  ctx.restore();
}

// 1) Vivo y neutro: la corriente entra por la pata angosta y vuelve por la ancha
CODE.hotNeutral = (t, d, sc) => {
  plugFace(540, 1060, 1.5, 0, false);
  const a = clamp((t - .4) / .4);
  bpText(sc.hot || 'VIVO', 300, 760, 54, '#ff6a5a', 'center', a); bpText(sc.neu || 'NEUTRO', 790, 760, 54, '#9fd3ff', 'center', a);
  bpText(sc.hot2 || 'angosta · trae la corriente', 300, 820, 30, '#cfe6ff', 'center', a); bpText(sc.neu2 || 'ancha · la regresa', 790, 820, 30, '#cfe6ff', 'center', a);
  bpLine([[300, 850], [458, 980]], '#ff6a5a', 4, a); bpLine([[790, 850], [622, 980]], '#9fd3ff', 4, a);
  // corriente: entra por la izquierda (vivo), sale por la derecha (neutro)
  if (t > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 10; j++) { const k = ((t - 1) * .7 + j / 10) % 1;
      const p = k < .45 ? [458, lerp(1500, 1000, k / .45)] : k < .55 ? [lerp(458, 622, (k - .45) / .1), 990] : [622, lerp(1000, 1500, (k - .55) / .45)];
      glow(p[0], p[1], 30, k < .5 ? [255, 120, 90] : [140, 200, 255], .8); }
    ctx.restore(); }
  ctx.strokeStyle = 'rgba(255,106,90,.6)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(458, 1500); ctx.lineTo(458, 1220); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.beginPath(); ctx.moveTo(622, 1220); ctx.lineTo(622, 1500); ctx.stroke();
};

// 2) Solo entra de una forma: al revés choca (X), al derecho entra (check)
CODE.plugFit = (t, d, sc) => {
  outletFace(540, 1150, 1.3);
  const p1 = clamp(t / (d * .45)), p2 = clamp((t - d * .5) / (d * .4));
  if (t < d * .5) { // al revés: la pata ancha a la izquierda, no entra
    const y = lerp(700, 1000, ease(Math.min(p1 * 1.3, 1))) + (p1 > .78 ? Math.sin(t * 40) * 6 : 0);
    ctx.save(); ctx.translate(540, y); ctx.scale(-1, 1); plugFace(0, 0, 1.3 * .82, 0, false, .95); ctx.restore();
    if (p1 > .78) xStamp(800, 900, 1.2, clamp((p1 - .78) / .15));
  } else { const y = lerp(700, 1090, ease(p2)); plugFace(540, y, 1.3 * .82, 0, false, .95); if (p2 > .95) { checkFx(800, 900, clamp((p2 - .95) / .05 + (t - d * .9) * 3)); } }
  bpText(sc.lab || 'SOLO ENTRA DE UNA FORMA', 540, 1500, 40, '#F5B342');
};

// 3) Corte del socket de la lámpara: vivo al botón del fondo, neutro a la rosca
CODE.lampSocket = (t, d, sc) => {
  const cx = 540, top = 700, k = clamp((t - .3) / .6);
  // bombillo
  ctx.save(); ctx.globalAlpha = .9; const gb = ctx.createRadialGradient(cx, top + 120, 20, cx, top + 120, 200); gb.addColorStop(0, '#fff6d8'); gb.addColorStop(1, 'rgba(255,230,160,.15)');
  ctx.fillStyle = gb; ctx.beginPath(); ctx.ellipse(cx, top + 140, 170, 190, 0, 0, 7); ctx.fill(); ctx.restore();
  // rosca (shell) en corte
  for (let i = 0; i < 6; i++) { const y = top + 330 + i * 34; ctx.fillStyle = i % 2 ? '#b9c0c8' : '#e4e8ec'; roundRect(cx - 120, y, 240, 30, 10); ctx.fill(); }
  // botón central del fondo
  ctx.fillStyle = '#F5B342'; ctx.beginPath(); ctx.arc(cx, top + 560, 26, 0, 7); ctx.fill();
  // cables
  bpLine([[cx, top + 586], [cx, 1500]], '#ff6a5a', 10, k);
  bpLine([[cx + 120, top + 420], [cx + 260, top + 420], [cx + 260, 1500]], '#9fd3ff', 10, k);
  const a = clamp((t - 1) / .4);
  bpText(sc.btn || 'BOTÓN = VIVO', cx - 40, top + 640, 38, '#ff8a7a', 'right', a);
  bpText(sc.shell || 'ROSCA = NEUTRO', cx + 230, top + 300, 38, '#9fd3ff', 'center', a);
  // dedo cerca de la rosca: seguro (verde)
  const a2 = clamp((t - d * .55) / .4);
  if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2; ctx.fillStyle = '#e0a985'; roundRect(cx - 330, top + 380, 170, 60, 30); ctx.fill(); ctx.restore(); checkFx(cx - 250, top + 320, a2); }
};

// 4) Lo que nunca hay que hacer: limar la pata ancha / quitar la tercera
CODE.nevers = (t, d, sc) => {
  const a1 = clamp(t / .4), a2 = clamp((t - d * .45) / .4);
  // 1: lima sobre la pata ancha
  ctx.save(); ctx.globalAlpha = a1; plugFace(330, 900, .9, 0, false);
  const fx = 330 + 50 + Math.sin(t * 14) * 30; ctx.translate(fx, 870); ctx.rotate(-.5); ctx.fillStyle = '#7d858f'; ctx.fillRect(-10, -150, 20, 200); ctx.fillStyle = '#5a3d22'; ctx.fillRect(-14, 50, 28, 90); ctx.restore();
  xStamp(560, 780, 1.4, clamp((t - .6) / .3)); bpText(sc.n1 || 'NO LIMES LA ANCHA', 330, 1140, 36, '#ff8a7a', 'center', a1);
  // 2: tercera pata cortada
  if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2; plugFace(750, 1300, .9, 0, false); ctx.fillStyle = '#c9ced4'; ctx.fillRect(732, 1360, 36, 14); ctx.restore();
    ctx.save(); ctx.globalAlpha = a2; ctx.strokeStyle = '#ff6a5a'; ctx.setLineDash([10, 8]); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(750, 1385, 24, 0, 7); ctx.stroke(); ctx.restore();
    xStamp(960, 1180, 1.4, clamp((t - d * .45 - .3) / .3)); bpText(sc.n2 || 'NO QUITES LA TIERRA', 750, 1540, 36, '#ff8a7a', 'center', a2); }
};

// ===================== EP07 · pelusa en el puerto USB-C =====================
// Corte lateral del puerto: boca a la izquierda (x0), fondo a la derecha (x1)
function portCut(x0, x1, y, h) {
  ctx.save(); ctx.fillStyle = '#2b3038'; roundRect(x0 - 40, y - h / 2 - 40, x1 - x0 + 80, h + 80, 18); ctx.fill();
  ctx.fillStyle = '#0d1116'; ctx.fillRect(x0 - 40, y - h / 2, x1 - x0 + 40, h);
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(x0 + 20, y - 12, x1 - x0 - 30, 24); // lengüeta con contactos
  for (let i = 0; i < 8; i++) { ctx.fillStyle = '#F5B342'; ctx.fillRect(x0 + 40 + i * (x1 - x0 - 70) / 8, y - 16, 14, 32); }
  ctx.strokeStyle = 'rgba(160,215,255,.7)'; ctx.lineWidth = 4; roundRect(x0 - 40, y - h / 2 - 40, x1 - x0 + 80, h + 80, 18); ctx.stroke(); ctx.restore();
}
function lintBlob(x1, y, h, w, a = 1) { // pelusa compacta pegada al fondo, ancho w hacia la boca
  if (w <= 2) return; ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 160; i++) { const px = x1 - rnd(i) * w, py = y + (rnd(i + 3) - .5) * h * .95, r = 4 + rnd(i + 7) * 9;
    ctx.fillStyle = i % 3 ? 'rgba(170,170,175,.9)' : 'rgba(120,120,130,.9)'; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(200,200,205,.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 25; i++) { const px = x1 - rnd(i + 40) * w, py = y + (rnd(i + 50) - .5) * h; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 20, py - 15, px + 40 * rnd(i + 60), py + 10); ctx.stroke(); }
  ctx.restore();
}
function usbPlug(xTip, y, h, col = '#c9ced4') { // conector entrando desde la izquierda; xTip = punta
  ctx.save(); ctx.globalAlpha *= .92; ctx.fillStyle = '#23272e'; roundRect(xTip - 520, y - h / 2 - 25, 330, h + 50, 16); ctx.fill();
  ctx.fillStyle = col; roundRect(xTip - 200, y - h / 2 + 8, 200, h - 16, 10); ctx.fill();
  ctx.fillStyle = '#1a1d22'; ctx.fillRect(xTip - 190, y - 10, 180, 20); ctx.restore();
}

// 1) Cada conexión aplasta la pelusa más al fondo
CODE.lintCompress = (t, d, sc) => {
  const x0 = 200, x1 = 960, y = 1050, h = 210;
  portCut(x0, x1, y, h);
  const cyc = 1.2, n = Math.floor(t / cyc), u = (t % cyc) / cyc;
  const w = Math.min(70 + n * 45, 260); // la capa crece con cada conexión
  // pelusa nueva entrando por la boca
  const inK = ease(clamp(u / .4));
  if (u < .5) lintBlob(lerp(x0 - 60, x1 - w, inK), y, h * .7, 50, 1 - u);
  lintBlob(x1, y, h * .9, w);
  // el conector empuja
  const push = u < .5 ? 0 : Math.sin((u - .5) / .5 * Math.PI);
  usbPlug(lerp(x0 - 120, x1 - w - 10, push), y, h * .9);
  bpText((sc.count || 'conexión #') + (n + 1), 580, 800, 44, '#F5B342');
  bpText(sc.lab || 'PELUSA APLASTADA', x1 - 120, 1250, 36, '#cfe6ff', 'center');
};

// 2) La capa dura impide que entre completo: contactos sin tocarse
CODE.plugGap = (t, d, sc) => {
  const x0 = 200, x1 = 960, y = 1050, h = 210, w = 280;
  portCut(x0, x1, y, h); lintBlob(x1, y, h * .95, w);
  const k = ease(clamp(t / 1.2)), tip = lerp(x0 - 120, x1 - w - 8, k) + (t > 1.2 ? Math.sin(t * 30) * 3 : 0);
  usbPlug(tip, y, h * .9);
  if (t > 1.3) { const gx0 = tip, gx1 = x1 - 10; ctx.save(); ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(gx0, y + 120); ctx.lineTo(gx1, y + 120); ctx.stroke(); ctx.restore();
    bpText(sc.gap || 'NO ENTRA COMPLETO', (gx0 + gx1) / 2, y + 170, 38, '#ff8a7a', 'center', clamp((t - 1.3) / .3));
    xStamp(540, 780, 1.1, clamp((t - 1.6) / .3));
    bpText(sc.bad || 'contactos sin tocarse', 540, 1380, 34, '#cfe6ff', 'center', clamp((t - 1.8) / .3)); }
  // batería parpadeando
  const on = Math.floor(t * 3) % 2; ctx.save(); ctx.globalAlpha = .5 + .5 * on; roundRect(470, 1460, 140, 60, 10); ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#ff6a5a'; ctx.fillRect(610, 1478, 10, 24); ctx.fillRect(480, 1470, 25, 40); ctx.restore();
};

// 3) Palillo de madera ✅ vs. alfiler de metal ❌ (y apagar primero)
CODE.woodVsMetal = (t, d, sc) => {
  const a0 = clamp(t / .4);
  // power off
  ctx.save(); ctx.globalAlpha = a0; ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 760, 60, -Math.PI / 2 + .6, Math.PI * 1.5 - .6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(540, 680); ctx.lineTo(540, 760); ctx.stroke(); ctx.restore();
  bpText(sc.off || 'APÁGALO', 540, 870, 40, '#cfe6ff', 'center', a0);
  const a1 = clamp((t - d * .2) / .4), a2 = clamp((t - d * .45) / .4);
  // palillo
  if (a1 > 0) { ctx.save(); ctx.globalAlpha = a1; ctx.translate(300, 1180); ctx.rotate(-.9); const g = ctx.createLinearGradient(-200, 0, 200, 0); g.addColorStop(0, '#c89b5c'); g.addColorStop(1, '#e8c58a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-220, -9); ctx.lineTo(200, -6); ctx.lineTo(240, 0); ctx.lineTo(200, 6); ctx.lineTo(-220, 9); ctx.closePath(); ctx.fill(); ctx.restore();
    checkFx(300, 950, a1); bpText(sc.wood || 'MADERA', 300, 1440, 44, '#5be37a', 'center', a1); }
  // alfiler + chispa
  if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2; ctx.translate(780, 1180); ctx.rotate(-.9); ctx.fillStyle = '#d7dde3'; ctx.fillRect(-200, -4, 420, 8); ctx.fillStyle = '#ff6a5a'; ctx.beginPath(); ctx.arc(-210, 0, 22, 0, 7); ctx.fill(); ctx.restore();
    if (Math.floor(t * 10) % 3 === 0) glow(930, 1000, 60, [255, 220, 120], .9 * a2);
    xStamp(780, 950, 1, a2); bpText(sc.metal || 'METAL', 780, 1440, 44, '#ff8a7a', 'center', a2);
    bpText(sc.why || 'raya · hace corto', 780, 1500, 32, '#cfe6ff', 'center', a2); }
};

// 4) Limpio: el conector entra hasta el fondo y la batería se llena
CODE.plugSeated = (t, d, sc) => {
  const x0 = 200, x1 = 960, y = 1000, h = 210;
  portCut(x0, x1, y, h);
  const k = ease(clamp(t / 1)), tip = lerp(x0 - 120, x1 - 12, k); usbPlug(tip, y, h * .9);
  if (k >= 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < 8; j++) { const u = ((t - 1) * .8 + j / 8) % 1; glow(lerp(x1 - 180, x1 - 20, u), y, 28, [91, 227, 122], .7); } ctx.restore();
    checkFx(800, 780, clamp((t - 1) / .3)); bpText(sc.full || 'HASTA EL FONDO', 540, 780, 40, '#5be37a', 'center', clamp((t - 1) / .3)); }
  // batería que se llena
  const fill = clamp((t - 1.1) / (d - 1.3)); ctx.save(); roundRect(400, 1350, 260, 110, 16); ctx.strokeStyle = '#5be37a'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#5be37a'; ctx.fillRect(660, 1385, 16, 40);
  if (fill > 0) { roundRect(412, 1362, 236 * fill, 86, 10); ctx.fill(); } ctx.restore();
  bpText(Math.round(fill * 100) + ' %', 540, 1530, 46, '#5be37a');
};

// ===================== EP08 · nevera y empaque (prueba del billete) =====================
// Vista desde arriba: puerta arriba, gabinete abajo, empaque entre los dos, billete atrapado.
function fridgeTop(doorY, gasketOK, billX, billA = 1, cold = 1) {
  const L = 260, R = 920, face = 1060;
  // gabinete (interior frío)
  ctx.save(); const g = ctx.createLinearGradient(0, face, 0, 1500); g.addColorStop(0, `rgba(120,190,255,${.35 * cold})`); g.addColorStop(1, 'rgba(120,190,255,.05)');
  ctx.fillStyle = '#e9edf1'; ctx.fillRect(L, face, R - L, 440); ctx.fillStyle = '#16202b'; ctx.fillRect(L + 40, face + 40, R - L - 80, 400); ctx.fillStyle = g; ctx.fillRect(L + 40, face + 40, R - L - 80, 400);
  ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.strokeRect(L, face, R - L, 440); ctx.restore();
  // billete
  if (billA > 0) { ctx.save(); ctx.globalAlpha = billA; ctx.fillStyle = '#5bbf72'; roundRect(billX, face - 7, 420, 14, 4); ctx.fill(); ctx.fillStyle = '#2f7d45'; ctx.fillRect(billX + 30, face - 3, 60, 6); ctx.restore(); }
  // puerta + empaque
  ctx.save(); ctx.fillStyle = '#e9edf1'; roundRect(L, doorY, R - L, 110, 12); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke();
  const gh = gasketOK ? 42 : 24; ctx.fillStyle = gasketOK ? '#8a929b' : '#6b6f75';
  for (let x = L + 30; x <= R - 30; x += 60) { ctx.beginPath(); ctx.ellipse(x, doorY + 110 + gh / 2, 34, gh / 2, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
CODE.fridgeBill = (t, d, sc) => {
  const k = ease(clamp((t - .6) / 1)), doorY = lerp(700, 908, k);
  fridgeTop(doorY, true, lerp(-500, 60, ease(clamp(t / .6))));
  bpText(sc.door || 'PUERTA', 590, doorY - 50, 36, '#cfe6ff', 'center', clamp(t / .4));
  bpText(sc.fridge || 'NEVERA', 590, 1290, 40, '#cfe6ff');
  if (t > 1.7) { const a = clamp((t - 1.7) / .3); bpLine([[160, 1100], [160, 1180]], '#F5B342', 4, a); bpText(sc.bill || 'BILLETE', 160, 1215, 34, '#F5B342', 'center', a);
    bpText(sc.half || 'MITAD AFUERA', 540, 1620, 40, '#F5B342', 'center', clamp((t - 2.1) / .3)); }
};
CODE.fridgePull = (t, d, sc) => {
  const half = d * .45, bad = t > half, u = bad ? t - half : t;
  let bx = 60;
  if (!bad) bx = 60 - Math.max(0, Math.sin(u * 6)) * 10 * clamp((u - .5) / .3);
  else bx = 60 - ease(clamp((u - .5) / .9)) * 700;
  fridgeTop(908 - (bad ? 0 : 0), !bad, bx);
  if (bad) { ctx.save(); ctx.strokeStyle = '#ff6a5a'; ctx.setLineDash([10, 8]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(260, 1050); ctx.lineTo(920, 1050); ctx.stroke(); ctx.restore(); }
  // flecha de jalón
  const ax = 130 + (bad ? -40 * clamp((u - .5) / .9) : 0); ctx.save(); ctx.strokeStyle = '#F5B342'; ctx.fillStyle = '#F5B342'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ax + 120, 960); ctx.lineTo(ax, 960); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - 25, 960); ctx.lineTo(ax + 5, 940); ctx.lineTo(ax + 5, 980); ctx.fill(); ctx.restore();
  if (!bad) { checkFx(800, 760, clamp((u - .8) / .3)); bpText(sc.ok || 'SELLA BIEN', 540, 760, 46, '#5be37a', 'center', clamp((u - .8) / .3)); }
  else { xStamp(800, 760, 1, clamp((u - 1.1) / .3)); bpText(sc.bad || 'NO SELLA', 540, 760, 46, '#ff8a7a', 'center', clamp((u - 1.1) / .3)); }
};
CODE.warmAir = (t, d, sc) => {
  // nevera de frente con rendija arriba a la derecha
  ctx.save(); ctx.fillStyle = '#e9edf1'; roundRect(300, 640, 480, 900, 24); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#b8c0c8'; ctx.fillRect(330, 900, 420, 6); ctx.fillRect(720, 700, 14, 150); ctx.restore();
  // aire caliente entrando (rojo) y frío saliendo (azul)
  for (let j = 0; j < 6; j++) { const u = (t * .6 + j / 6) % 1;
    glow(lerp(1000, 790, u), 700 + Math.sin(u * 9 + j) * 25 + j * 18, 22, [255, 110, 80], .75 * Math.sin(u * Math.PI));
    glow(lerp(790, 1010, u), 820 + Math.sin(u * 7 + j) * 25 + j * 12, 20, [140, 200, 255], .7 * Math.sin(u * Math.PI)); }
  bpText(sc.warm || 'AIRE CALIENTE', 930, 610, 32, '#ff8a7a', 'center', clamp(t / .4));
  bpText(sc.cold || 'FRÍO', 930, 960, 32, '#a0d7ff', 'center', clamp(t / .4));
  // motor con ventilador girando
  const mA = clamp((t - .8) / .4); ctx.save(); ctx.globalAlpha = mA; ctx.translate(540, 1420); ctx.fillStyle = '#3a4350'; roundRect(-140, -70, 280, 140, 18); ctx.fill();
  ctx.rotate(t * 14); ctx.fillStyle = '#cfe6ff'; for (let b = 0; b < 4; b++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -28, 12, 28, 0, 0, 7); ctx.fill(); } ctx.restore();
  bpText(sc.motor || 'MOTOR SIN DESCANSO', 540, 1600, 36, '#F5B342', 'center', mA);
  // factura que sube
  const fA = clamp((t - d * .55) / .4); if (fA > 0) { ctx.save(); ctx.globalAlpha = fA; ctx.fillStyle = '#f4f1e8'; roundRect(130, 1150, 130, 170, 10); ctx.fill();
    const h = 20 + 100 * ease(clamp((t - d * .55) / 1.2)); ctx.fillStyle = '#ff6a5a'; ctx.fillRect(160, 1300 - h, 70, h); ctx.restore();
    bpText(sc.bill || 'FACTURA', 195, 1360, 30, '#ff8a7a', 'center', fA); }
};
CODE.testPoints = (t, d, sc) => {
  ctx.save(); ctx.fillStyle = '#e9edf1'; roundRect(330, 640, 420, 940, 24); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#b8c0c8'; ctx.fillRect(700, 760, 14, 160); ctx.restore();
  const P = [[540, 640, 0, sc.top || 'ARRIBA'], [540, 1580, 0, sc.bottom || 'ABAJO'], [330, 1110, 1, sc.left || 'IZQ.'], [750, 1110, 1, sc.right || 'DER.']];
  P.forEach(([x, y, vert, lab], i) => { const a = clamp((t - .3 - i * (d - 1) / 4) / .3); if (a <= 0) return; const fail = i === 3;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); if (vert) ctx.rotate(Math.PI / 2); ctx.fillStyle = '#5bbf72'; roundRect(-70, -60, 140, 60, 6); ctx.fill(); ctx.restore();
    const ox = vert ? (x < 540 ? -150 : 150) : 0, oy = vert ? 0 : (y < 1000 ? -110 : 110);
    (fail ? xStamp : (xx, yy, s, aa) => checkFx(xx, yy, aa))(x + ox, y + oy, .8, a);
    bpText(lab, x + ox, y + oy + (vert ? 80 : (y < 1000 ? -70 : 70)), 32, fail ? '#ff8a7a' : '#cfe6ff', 'center', a); });
};

// ===================== EP09 · cremallera que se abre sola =====================
// Cremallera vertical vista de frente; el cursor está en sy. sep(y) = separación de los dientes.
function bpTag(txt, x, y, size, col, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 ${size}px Inter, Arial, sans-serif`;
  const w = ctx.measureText(txt).width + size; ctx.fillStyle = 'rgba(8,16,28,.88)'; roundRect(x - w / 2, y - size * .85, w, size * 1.7, size * .5); ctx.fill(); ctx.restore(); bpText(txt, x, y, size, col, 'center', a); }
function zipperTeeth(sy, sep, y0 = 600, y1 = 1700) {
  ctx.save();
  for (let i = 0, y = y0; y < y1; i++, y += 26) { const s = sep(y), left = i % 2 === 0, cx = 540 + (left ? -s : s);
    ctx.fillStyle = '#2c4a73'; ctx.fillRect(left ? cx - 120 : cx + 10, y - 13, 110, 26); // tela
    const gr = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0); gr.addColorStop(0, '#8d949c'); gr.addColorStop(.5, '#e6eaee'); gr.addColorStop(1, '#8d949c');
    ctx.fillStyle = gr; roundRect(left ? cx - 22 : cx - 30, y - 10, 52, 20, 6); ctx.fill(); }
  ctx.restore();
}
function sliderShape(sy, spread = 0, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(540, sy); const w1 = 120 + spread, w2 = 80 + spread;
  const g = ctx.createLinearGradient(-w1, 0, w1, 0); g.addColorStop(0, '#9aa2aa'); g.addColorStop(.5, '#f1f4f7'); g.addColorStop(1, '#9aa2aa');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w1, -90); ctx.lineTo(w1, -90); ctx.lineTo(w2, 90); ctx.lineTo(-w2, 90); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,255,.9)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#c3c9cf'; roundRect(-26, 60, 52, 170, 14); ctx.fill(); ctx.strokeStyle = '#6e767e'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#16202b'; roundRect(-12, 170, 24, 40, 8); ctx.fill();
  ctx.restore();
}
CODE.sliderWedge = (t, d, sc) => {
  const sy = lerp(1500, 900, ease(clamp(t / (d - .4))));
  zipperTeeth(sy, y => y < sy - 60 ? Math.min(110, 18 + (sy - 60 - y) * .35) : 18);
  sliderShape(sy);
  // cuña: flechas que empujan los dientes al centro
  const a = clamp((t - .6) / .3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#F5B342'; ctx.lineWidth = 6;
  [[-1], [1]].forEach(([s]) => { ctx.beginPath(); ctx.moveTo(540 + s * 230, sy - 40); ctx.lineTo(540 + s * 150, sy + 20); ctx.stroke(); }); ctx.restore();
  bpTag(sc.wedge || 'CUÑA', 540 + 300, sy, 40, '#F5B342', a);
  bpTag(sc.closed || 'DIENTES TRABADOS', 540, 1650, 36, '#5be37a', clamp((t - 1) / .3));
};
CODE.sliderGap = (t, d, sc) => {
  const sy = lerp(1450, 950, ease(clamp(t / (d - .4)))), spread = 28 * clamp((t - .3) / .6);
  zipperTeeth(sy, y => y < sy - 60 ? Math.min(110, 18 + (sy - 60 - y) * .35) : 18 + (spread > 20 ? Math.min(90, (y - sy - 60) * .22) : 0));
  sliderShape(sy, spread);
  const a = clamp((t - .6) / .3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ff6a5a'; ctx.lineWidth = 6;
  [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(540 + s * 150, sy - 120); ctx.lineTo(540 + s * 220, sy - 120); ctx.stroke(); ctx.beginPath(); ctx.moveTo(540 + s * 220, sy - 135); ctx.lineTo(540 + s * 240, sy - 120); ctx.lineTo(540 + s * 220, sy - 105); ctx.stroke(); }); ctx.restore();
  bpTag(sc.plates || 'PLACAS ABIERTAS', 540, sy - 180, 38, '#ff8a7a', a);
  xStamp(860, 1500, 1, clamp((t - 1.4) / .3));
  bpTag(sc.split || 'SE ABRE DETRÁS', 540, 1720, 36, '#ff8a7a', clamp((t - 1.4) / .3));
};
CODE.squeezeSides = (t, d, sc) => {
  // cursor visto de lado (dos placas unidas al frente) + mordazas del alicate
  const step = t < d / 2 ? 0 : 1, u = (t % (d / 2)) / (d / 2), press = Math.sin(clamp((u - .15) / .6) * Math.PI);
  [[330, 0], [750, 1]].forEach(([cx, i]) => {
    const active = i === step, done = i < step, gap = done ? 50 : (active ? 70 - 20 * clamp((u - .15) / .35) : 70);
    ctx.save(); ctx.translate(cx, 1050); ctx.fillStyle = '#d9dee3';
    roundRect(-130, -gap / 2 - 36, 260, 36, 10); ctx.fill(); roundRect(-130, gap / 2, 260, 36, 10); ctx.fill(); ctx.fillRect(100, -gap / 2 - 36, 30, gap + 72);
    ctx.fillStyle = '#16202b'; ctx.fillRect(-130, -gap / 2, 230, gap); ctx.restore();
    if (active) { const off = 60 - 30 * press; ctx.save(); ctx.fillStyle = '#c0392b';
      roundRect(cx - 90, 1050 - 50 - off - 120, 180, 120, 14); ctx.fill(); roundRect(cx - 90, 1050 + 50 + off, 180, 120, 14); ctx.fill(); ctx.restore(); }
    bpText((i + 1) + '', cx, 800, 70, active || done ? '#F5B342' : 'rgba(207,230,255,.4)');
    bpText(i ? (sc.side2 || 'LADO 2') : (sc.side1 || 'LADO 1'), cx, 1330, 38, '#cfe6ff');
    if (done) checkFx(cx + 150, 800, 1);
  });
  bpText(sc.soft || 'SUAVE · PAREJO', 540, 1520, 44, '#F5B342', 'center', clamp(t / .4));
};
CODE.zipperLocked = (t, d, sc) => {
  const sy = lerp(1550, 760, ease(clamp(t / (d * .7))));
  zipperTeeth(sy, y => y < sy - 60 ? Math.min(110, 18 + (sy - 60 - y) * .35) : 18);
  sliderShape(sy);
  const a = clamp((t - d * .7) / .3); checkFx(860, 1300, a);
  bpTag(sc.ok || 'YA NO SE ABRE', 540, 1720, 44, '#5be37a', a);
};

// ===================== EP10 · soldar SMD (QFP) con flux y arrastre =====================
// Chip QFP visto desde arriba: centro (cx,cy), lado S, n pines por lado. soldered(i) → 0..1 por pin de la fila inferior.
function qfpTop(cx, cy, S, n, opt = {}) {
  const pitch = S / (n + 1), pl = 60, pw = pitch * .45;
  ctx.save();
  // pads de cobre
  for (let side = 0; side < 4; side++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(side * Math.PI / 2);
    for (let i = 0; i < n; i++) { const x = -S / 2 + pitch * (i + 1); ctx.fillStyle = '#c98a4b'; ctx.fillRect(x - pw * .7, S / 2 + 4, pw * 1.4, pl + 16);
      const k = side === 0 && opt.sold ? opt.sold(i) : (opt.corner && side === 0 && i === 0 ? opt.corner : 0);
      ctx.fillStyle = '#c9ced4'; ctx.fillRect(x - pw / 2, S / 2, pw, pl); // pin
      if (k > 0) { ctx.globalAlpha = k; const g = ctx.createLinearGradient(x - pw, 0, x + pw, 0); g.addColorStop(0, '#9aa3ab'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#9aa3ab');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, S / 2 + pl * .7, pw * .8, pl * .45, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
    ctx.restore(); }
  // cuerpo
  ctx.fillStyle = '#1b1f25'; roundRect(cx - S / 2, cy - S / 2, S, S, 12); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3a414b'; ctx.beginPath(); ctx.arc(cx - S / 2 + 40, cy - S / 2 + 40, 14, 0, 7); ctx.fill();
  ctx.restore();
}
function ironTip(x, y, ang = -.7, bead = 1, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#8d949c'); g.addColorStop(.5, '#e6eaee'); g.addColorStop(1, '#6d747c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(300, -26); ctx.lineTo(300, 26); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a2f36'; ctx.fillRect(300, -34, 260, 68);
  if (bead > 0) { const rg = ctx.createRadialGradient(-6, -6, 2, 0, 0, 26 * bead); rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, '#9aa3ab'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 24 * bead, 0, 7); ctx.fill(); }
  ctx.restore();
}
CODE.tackCorner = (t, d, sc) => {
  const cx = 540, cy = 1060, S = 420, n = 10, drop = ease(clamp(t / .8));
  ctx.save(); ctx.globalAlpha = 1; ctx.translate(0, (1 - drop) * -260); qfpTop(cx, cy, S, n, { corner: clamp((t - 1.6) / .5) }); ctx.restore();
  // esquina inferior izquierda = pin 0 del lado 0 (rotado) → aprox
  const px = cx - S / 2 + S / (n + 1), py = cy + S / 2 + 40;
  if (t > 1) ironTip(px - 8, py + 4, -.7, 1, clamp((t - 1) / .3) * (t < 2.4 ? 1 : 1 - clamp((t - 2.4) / .3)));
  if (t > 2.2) { const a = clamp((t - 2.2) / .3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#5be37a'; ctx.setLineDash([10, 8]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - S / 2 - 90, cy + S / 2 + 4); ctx.lineTo(cx + S / 2 + 90, cy + S / 2 + 4); ctx.moveTo(cx - S / 2 - 4, cy - S / 2 - 90); ctx.lineTo(cx - S / 2 - 4, cy + S / 2 + 90); ctx.stroke(); ctx.restore();
    checkFx(cx + S / 2 + 40, cy - S / 2 - 60, a); bpTag(sc.aligned || 'PINES ALINEADOS', cx, 640, 38, '#5be37a', a); }
  bpTag(sc.corner || '1 ESQUINA', px, py + 150, 36, '#F5B342', clamp((t - 1.6) / .3));
};
CODE.fluxCoat = (t, d, sc) => {
  const cx = 540, cy = 1000, S = 420, n = 10; qfpTop(cx, cy, S, n);
  const y = cy + S / 2 + 30, x0 = cx - S / 2 - 20, x1 = cx + S / 2 + 20, k = ease(clamp(t / (d * .7))), xe = lerp(x0, x1, k);
  ctx.save(); ctx.fillStyle = 'rgba(245,179,66,.38)'; roundRect(x0, y - 50, xe - x0, 110, 30); ctx.fill(); ctx.restore();
  // jeringa
  ctx.save(); ctx.translate(xe, y - 20); ctx.rotate(-.5); ctx.fillStyle = 'rgba(230,240,250,.85)'; roundRect(-22, -330, 44, 260, 10); ctx.fill();
  ctx.fillStyle = 'rgba(245,179,66,.8)'; ctx.fillRect(-16, -200, 32, 130); ctx.fillStyle = '#c9ced4'; ctx.fillRect(-5, -70, 10, 70); ctx.restore();
  bpTag(sc.flux || 'FLUX', cx, y + 150, 44, '#F5B342', clamp(t / .4));
};
CODE.surfaceTension = (t, d, sc) => {
  // corte lateral de 3 pines; izquierda SIN flux (puente), derecha CON flux (filetes)
  [[300, false], [780, true]].forEach(([cx, ok]) => {
    const base = 1180; ctx.save(); ctx.fillStyle = '#1e5a3a'; ctx.fillRect(cx - 200, base, 400, 60); // pcb
    for (let i = -1; i <= 1; i++) { const x = cx + i * 120; ctx.fillStyle = '#c98a4b'; ctx.fillRect(x - 40, base - 10, 80, 12); ctx.fillStyle = '#c9ced4'; ctx.fillRect(x - 14, base - 120, 28, 110); }
    ctx.fillStyle = '#1b1f25'; ctx.fillRect(cx - 200, base - 200, 400, 80); ctx.restore();
    const k = ease(clamp((t - .5) / 1.2));
    ctx.save(); const g = ctx.createLinearGradient(0, base - 100, 0, base); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#9aa3ab'); ctx.fillStyle = g;
    if (!ok) { ctx.beginPath(); ctx.ellipse(cx, base - 50, 60 + 140 * k, 55, 0, 0, 7); ctx.fill(); }
    else for (let i = -1; i <= 1; i++) { const x = cx + i * 120; ctx.beginPath(); ctx.moveTo(x - 40, base - 8); ctx.quadraticCurveTo(x - 16, base - 20, x - 14, base - 20 - 70 * k); ctx.lineTo(x + 14, base - 20 - 70 * k); ctx.quadraticCurveTo(x + 16, base - 20, x + 40, base - 8); ctx.closePath(); ctx.fill(); }
    if (ok) { ctx.fillStyle = 'rgba(245,179,66,.25)'; ctx.fillRect(cx - 200, base - 130, 400, 125); }
    ctx.restore();
    bpText(ok ? (sc.with || 'CON FLUX') : (sc.without || 'SIN FLUX'), cx, 860, 44, ok ? '#5be37a' : '#ff8a7a');
    (ok ? (x, y, s, a) => checkFx(x, y, a) : xStamp)(cx, 1400, 1, clamp((t - 1.8) / .3));
    bpText(ok ? (sc.okTxt || 'se pega al metal') : (sc.badTxt || 'puente entre pines'), cx, 1500, 32, '#cfe6ff', 'center', clamp((t - 1.8) / .3));
  });
};
CODE.dragFlow = (t, d, sc) => {
  const cx = 540, cy = 980, S = 420, n = 10, pitch = S / (n + 1), k = ease(clamp((t - .3) / (d - 1)));
  const x0 = cx - S / 2 + pitch * .5, x1 = cx + S / 2 - pitch * .5, xt = lerp(x0, x1, k);
  ctx.save(); ctx.fillStyle = 'rgba(245,179,66,.25)'; roundRect(cx - S / 2 - 20, cy + S / 2 - 20, S + 40, 110, 30); ctx.fill(); ctx.restore();
  qfpTop(cx, cy, S, n, { sold: i => clamp((xt - (cx - S / 2 + pitch * (i + 1))) / 30) });
  ironTip(xt, cy + S / 2 + 45, -.35, 1 - .35 * k);
  const done = Math.max(0, Math.min(n, Math.floor((xt - (cx - S / 2)) / pitch)));
  bpTag((sc.count || 'pines: ') + done + ' / ' + n, cx, 640, 42, '#5be37a', clamp(t / .4));
  if (k >= 1) checkFx(cx + 220, 640, clamp((t - d + .7) / .3));
};

// ===================== Botes B01 · bornes de batería sulfatados =====================
function battTop(cx, cy, w = 620, h = 340, a = 1) { // batería vista de 3/4 simplificada, bornes en (cx±w*.3, cy-h/2)
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#2a3440'; roundRect(cx - w / 2, cy - h / 2, w, h, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#1d252e'; ctx.fillRect(cx - w / 2 + 20, cy - h / 2 + 20, w - 40, 60);
  bpText('12V', cx, cy + 40, 70, 'rgba(207,230,255,.5)');
  [[-1, '#ff5a4a', '+'], [1, '#3a3f46', '−']].forEach(([s, col, sym]) => { const x = cx + s * w * .3, y = cy - h / 2;
    ctx.fillStyle = '#9aa3ab'; ctx.fillRect(x - 28, y - 50, 56, 52); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y + 60, 24, 0, 7); ctx.fill(); bpText(sym, x, y + 60, 34, '#fff'); });
  ctx.restore();
}
function crust(x, y, k, seed = 0) { if (k <= 0) return; ctx.save();
  for (let i = 0; i < 70; i++) { const ang = rnd(i + seed) * 7, rr = (20 + rnd(i + 5 + seed) * 70) * k, px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * .7, r = (6 + rnd(i + 9) * 14) * k;
    ctx.fillStyle = i % 3 ? 'rgba(235,240,235,.9)' : 'rgba(120,200,170,.9)'; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); } ctx.restore(); }
CODE.saltSulfate = (t, d, sc) => {
  const cx = 540, cy = 1150; battTop(cx, cy);
  // brisa salina
  for (let i = 0; i < 26; i++) { const u = (t * .35 + i / 26) % 1, x = lerp(60, 1020, u), y = 700 + (i % 7) * 40 + Math.sin(u * 9 + i) * 20;
    ctx.fillStyle = `rgba(200,235,255,${.6 * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
  bpTag(sc.salt || 'AIRE SALINO + HUMEDAD', cx, 640, 36, '#a0d7ff', clamp(t / .4));
  const k = ease(clamp((t - .8) / (d - 1.5)));
  crust(cx - 186, cy - 190, k, 1); crust(cx + 186, cy - 190, k, 40);
  bpTag(sc.sulf || 'SULFATO', cx, 1440, 44, '#F5B342', clamp((t - 1.5) / .3));
};
CODE.ampBlocked = (t, d, sc) => {
  // circuito: batería → borne → motor de arranque; la corriente choca con el sulfato
  battTop(300, 1250, 420, 260);
  const bx = 300 + 126, by = 1250 - 130 - 50;
  crust(bx, by + 20, .8, 3);
  // cable al motor de arranque
  bpLine([[bx, by - 10], [bx, 880], [820, 880], [820, 1060]], 'rgba(255,90,74,.9)', 12, 1);
  ctx.save(); ctx.fillStyle = '#3a4350'; roundRect(720, 1060, 200, 150, 24); ctx.fill(); ctx.strokeStyle = 'rgba(160,215,255,.8)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  bpText(sc.starter || 'ARRANQUE', 820, 1250, 32, '#cfe6ff');
  // pulsos de corriente que rebotan en el sulfato
  for (let j = 0; j < 6; j++) { const u = (t * 1.2 + j / 6) % 1; const yy = lerp(by + 200, by + 40, u);
    glow(bx - 60 + j * 4, yy, 22, [255, 200, 80], .8 * (1 - u)); }
  if (Math.floor(t * 4) % 2) glow(bx, by + 20, 60, [255, 90, 60], .6);
  const a = clamp((t - .8) / .3); xStamp(820, 960, 1, a);
  bpTag(sc.amps || 'CIENTOS DE AMPERIOS', 540, 700, 40, '#F5B342', clamp(t / .4));
  bpTag(sc.blocked || 'BLOQUEADOS POR EL SULFATO', 540, 1500, 34, '#ff8a7a', clamp((t - 1.2) / .3));
};
CODE.greaseSeal = (t, d, sc) => {
  const cx = 540, cy = 1180; battTop(cx, cy);
  const k = ease(clamp((t - .4) / 1.4));
  [-1, 1].forEach(s => { const x = cx + s * 186, y = cy - 170 - 50;
    ctx.save(); ctx.globalAlpha = .55 * k; ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.ellipse(x, y + 26, 60 * k + 1, 46 * k + 1, 0, 0, 7); ctx.fill(); ctx.restore();
    if (k > .9) checkFx(x, y - 90, clamp((t - 1.8) / .3)); });
  // gotas de humedad que rebotan
  for (let i = 0; i < 8; i++) { const u = (t * .7 + i / 8) % 1, x = cx - 300 + i * 85, y = lerp(620, 900, Math.min(1, u * 1.4));
    drop(x, y, 12, (1 - u) * .8); }
  bpTag(sc.grease || 'GRASA DIELÉCTRICA', cx, 1460, 42, '#5ac8ff', clamp(t / .4));
  bpTag(sc.seal || 'SELLA CONTRA LA HUMEDAD', cx, 1530, 32, '#cfe6ff', clamp((t - 1) / .3));
};
CODE.battVolt = (t, d, sc) => {
  battTop(540, 1300, 560, 300);
  // multímetro
  ctx.save(); ctx.fillStyle = '#F5B342'; roundRect(370, 620, 340, 420, 30); ctx.fill(); ctx.fillStyle = '#15202b'; roundRect(400, 650, 280, 130, 14); ctx.fill(); ctx.restore();
  const v = t < d * .5 ? lerp(0, 12.6, ease(clamp(t / 1.2))) : lerp(12.6, 12.2, ease(clamp((t - d * .5) / 1.2)));
  bpText(v.toFixed(1) + ' V', 540, 716, 70, v >= 12.4 ? '#5be37a' : '#ff8a7a');
  bpLine([[470, 1040], [470, 1100], [540 - 168, 1150 - 40]], '#ff5a4a', 6, 1); bpLine([[610, 1040], [610, 1100], [540 + 168, 1150 - 40]], '#cfd6de', 6, 1);
  const good = t < d * .5;
  if (good) { checkFx(800, 716, clamp((t - 1.2) / .3)); bpTag(sc.full || 'CARGADA', 540, 1560, 40, '#5be37a', clamp((t - 1.2) / .3)); }
  else { xStamp(800, 716, 1, clamp((t - d * .5 - 1.2) / .3)); bpTag(sc.low || 'MENOS DE 12,4 V → CÁRGALA', 540, 1560, 38, '#ff8a7a', clamp((t - d * .5 - 1) / .3)); }
};

// ===== TESLA EN TU CASA =====
function teslaGrain(t) { ctx.save(); for (let i = 0; i < 160; i++) { const r = rnd(Math.floor(t * 24) * 997 + i); ctx.fillStyle = `rgba(255,255,255,${.05 * rnd(i * 13 + Math.floor(t * 24))})`; ctx.fillRect(r * W, rnd(i * 7 + Math.floor(t * 24) * 3) * H, 2, 2); } ctx.restore(); }
function coil3D(cx, cy, R, turns, col, a = 1, tilt = .32) { // bobina plana vista en perspectiva
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = turns; i >= 1; i--) { const r = R * i / turns;
    ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * tilt, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy - 2, r, r * tilt, 0, Math.PI, 2 * Math.PI); ctx.stroke(); }
  ctx.restore();
}
function fieldLines(cx, y0, y1, R, t, k = 1, col = [90, 200, 255]) {
  for (let j = 0; j < 5; j++) { const r = R * (.3 + j * .17), ph = (t * 1.6 + j * .2) % 1;
    ctx.save(); ctx.globalAlpha = k * (.25 + .5 * Math.sin(ph * Math.PI)); ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 4;
    ctx.shadowColor = `rgb(${col})`; ctx.shadowBlur = 20;
    [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(cx + s * r * .2, y0); ctx.bezierCurveTo(cx + s * r * 1.4, y0, cx + s * r * 1.4, y1, cx + s * r * .2, y1); ctx.stroke(); });
    ctx.restore(); }
}
CODE.teslaTitle = (t, d) => { // título sobre el clip del laboratorio
  const a = clamp((t - .3) / .6) * (1 - clamp((t - d + .5) / .5));
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.45 * a})`; ctx.fillRect(0, 1180, W, 420);
  ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.shadowColor = '#9a7bff'; ctx.shadowBlur = 40;
  ctx.font = '900 104px Inter, Arial, sans-serif'; ctx.fillStyle = '#f4efff';
  const sc = 1 + .06 * (1 - ease(clamp(t / 1.5)));
  ctx.translate(540, 1360); ctx.scale(sc, sc); ctx.fillText(CFG.tTitle[0], 0, 0); ctx.fillText(CFG.tTitle[1], 0, 110);
  ctx.shadowBlur = 0; ctx.font = '600 38px Inter, Arial, sans-serif'; ctx.fillStyle = '#c9b8ff'; ctx.fillText(CFG.tTitle[2], 0, 190);
  ctx.restore(); teslaGrain(t);
};
CODE.coilField = (t, d, sc) => {
  const cx = 540, top = 900, bot = 1260, k = ease(clamp(t / .8));
  coil3D(cx, bot, 260, 7, '#c97a3a', k);
  ctx.save(); ctx.globalAlpha = .9 * clamp((t - 1) / .5); coil3D(cx, top, 200, 6, '#d9a05a', 1); ctx.restore();
  const on = clamp((t - .6) / .6); fieldLines(cx, bot - 30, top + 30, 300, t, on);
  glow(cx, bot, 120, [255, 150, 60], .35 * on);
  if (t > 2) glow(cx, top, 90, [90, 200, 255], .5 * clamp((t - 2) / .5) * (.7 + .3 * Math.sin(t * 8)));
  bpTag(sc.tx || 'BOBINA DEL CARGADOR', cx, 1440, 38, '#F5B342', clamp((t - .4) / .3));
  bpTag(sc.rx || 'BOBINA DEL CELULAR', cx, 720, 38, '#5ac8ff', clamp((t - 1.4) / .3));
  teslaGrain(t);
};
CODE.coilAlign = (t, d, sc) => {
  const cx = 540, bot = 1250, half = d / 2, good = t > half;
  const off = good ? lerp(230, 0, ease(clamp((t - half) / 1))) : 230;
  coil3D(cx, bot, 240, 6, '#c97a3a');
  coil3D(cx + off, 1000, 190, 5, '#d9a05a');
  const k = good ? clamp((t - half - .8) / .5) : .15 + .1 * Math.sin(t * 10);
  fieldLines(cx + off / 2, bot - 30, 1030, 260, t, k);
  bpTag(sc.mm || 'ALCANCE: POCOS MILÍMETROS', 540, 700, 36, '#cfe6ff', clamp(t / .4));
  if (!good) { xStamp(860, 880, 1, clamp((t - .8) / .3)); bpTag(sc.bad || 'DESCENTRADO', 540, 1450, 42, '#ff8a7a', clamp((t - .8) / .3)); }
  else { checkFx(860, 880, clamp((t - half - 1) / .3)); bpTag(sc.ok || 'CENTRADO = CARGA', 540, 1450, 42, '#5be37a', clamp((t - half - 1) / .3)); }
  teslaGrain(t);
};
CODE.metalHeat = (t, d, sc) => {
  const cx = 540, bot = 1250, h = ease(clamp((t - .8) / (d - 1.5)));
  coil3D(cx, bot, 240, 6, '#c97a3a'); fieldLines(cx, bot - 30, 1010, 260, t, .8);
  ctx.save(); ctx.fillStyle = `rgb(${lerp(150, 255, h)},${lerp(155, 90, h)},${lerp(165, 40, h)})`; ctx.shadowColor = '#ff5a2a'; ctx.shadowBlur = 60 * h;
  ctx.beginPath(); ctx.ellipse(cx, 1000, 170, 52, 0, 0, 7); ctx.fill(); ctx.restore();
  for (let i = 0; i < 7; i++) { const u = (t * .5 + i / 7) % 1; ctx.save(); ctx.globalAlpha = h * .5 * Math.sin(u * Math.PI); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 6;
    ctx.beginPath(); const x = cx - 120 + i * 40; ctx.moveTo(x, 960 - u * 260); ctx.quadraticCurveTo(x + 30 * Math.sin(u * 9), 930 - u * 300, x, 900 - u * 340); ctx.stroke(); ctx.restore(); }
  bpTag(sc.plate || 'PLACA DE METAL', cx, 1440, 40, '#cfd6de', clamp(t / .4));
  bpTag(sc.hot || 'SE CALIENTA · NO CARGA', cx, 700, 40, '#ff8a7a', clamp((t - 1.5) / .3));
  teslaGrain(t);
};
CODE.nextEp = (t, d, sc) => {
  ctx.save(); ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H);
  // corriente alterna vs continua
  const a = clamp((t - .3) / .5); ctx.globalAlpha = a; ctx.lineWidth = 8; ctx.shadowBlur = 25;
  ctx.strokeStyle = ctx.shadowColor = '#9a7bff'; ctx.beginPath();
  for (let x = 120; x <= 960; x += 6) { const y = 900 + 90 * Math.sin((x - 120) / 70 - t * 4); x == 120 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  ctx.strokeStyle = ctx.shadowColor = '#5ac8ff'; ctx.beginPath(); ctx.moveTo(120, 1120); ctx.lineTo(960, 1120); ctx.stroke();
  ctx.shadowBlur = 0; ctx.textAlign = 'center'; ctx.fillStyle = '#c9b8ff'; ctx.font = '700 40px Inter, Arial, sans-serif';
  ctx.fillText(sc.next || 'PRÓXIMO EPISODIO', 540, 640);
  ctx.fillStyle = '#fff'; ctx.font = '900 64px Inter, Arial, sans-serif'; ctx.fillText(sc.ac || 'ALTERNA', 540, 800); ctx.fillText(sc.dc || 'CONTINUA', 540, 1230);
  ctx.restore(); teslaGrain(t);
};

// ===== EP11 PISTA ROTA =====
CODE.traceRepair = (t, d, sc) => {
  const mode = sc.mode || 'flow', y = 1060, x0 = 140, x1 = 940, gx = 540;
  // placa
  ctx.save(); ctx.fillStyle = '#0f3d24'; roundRect(80, 760, 920, 600, 40); ctx.fill();
  ctx.strokeStyle = 'rgba(120,220,150,.35)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  // pads
  [[x0, y], [x1, y]].forEach(([x, yy]) => { ctx.save(); ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.arc(x, yy, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#0f3d24'; ctx.beginPath(); ctx.arc(x, yy, 12, 0, 7); ctx.fill(); ctx.restore(); });
  const gap = mode === 'broken' ? 18 : (mode === 'flow' ? 0 : 18);
  ctx.save(); ctx.strokeStyle = '#d98a3a'; ctx.lineWidth = 26; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(x0 + 30, y); ctx.lineTo(gx - gap, y); ctx.moveTo(gx + gap, y); ctx.lineTo(x1 - 30, y); ctx.stroke(); ctx.restore();
  if (mode === 'fixed') { // puente de hilo + estaño + esmalte
    const k = ease(clamp(t / .8));
    ctx.save(); ctx.fillStyle = '#d8dde3'; [gx - 70, gx + 70].forEach(x => { ctx.beginPath(); ctx.ellipse(x, y, 34 * k, 22 * k, 0, 0, 7); ctx.fill(); }); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#e07a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx - 70, y - 4); ctx.lineTo(gx - 70 + 140 * k, y - 4); ctx.stroke(); ctx.restore();
    const c = clamp((t - 1.6) / 1); if (c > 0) { ctx.save(); ctx.globalAlpha = .35 * c; ctx.fillStyle = '#bfefff'; ctx.beginPath(); ctx.ellipse(gx, y, 160, 60, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  // corriente
  const ok = mode !== 'broken';
  for (let i = 0; i < 9; i++) { let u = (t * .55 + i / 9) % 1; let x = lerp(x0, x1, u);
    if (!ok && x > gx - 30) { x = gx - 30; }
    const a = !ok && x >= gx - 30 ? .4 + .4 * Math.sin(t * 14 + i) : .9;
    glow(x, y, 34, [255, 220, 90], a); }
  if (!ok) { glow(gx, y, 90, [255, 80, 60], .35 + .25 * Math.sin(t * 10)); xStamp(gx, y - 170, 1, clamp((t - .8) / .3)); }
  else if (mode === 'fixed') checkFx(gx, y - 170, clamp((t - 1) / .3));
  const L = { flow: [sc.a || 'PISTA DE COBRE', '#F5B342', sc.b || 'LLEVA LA CORRIENTE', '#cfe6ff'],
              broken: [sc.a || 'PISTA CORTADA', '#ff8a7a', sc.b || 'LA CORRIENTE NO PASA', '#ff8a7a'],
              fixed: [sc.a || 'PUENTE + ESMALTE', '#5ac8ff', sc.b || 'LA PLACA REVIVE', '#5be37a'] }[mode];
  bpTag(L[0], 540, 680, 44, L[1], clamp(t / .4));
  bpTag(L[2], 540, 1480, 38, L[3], clamp((t - .9) / .3));
};
