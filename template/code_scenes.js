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
