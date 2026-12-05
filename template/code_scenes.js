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
