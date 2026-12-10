// Motor para Shorts hechos con imágenes: cámara sobre la foto, efectos encima,
// subtítulos grandes arriba con palabra clave en color, encabezado, barra y cierre con logo.
const W = 1080, H = 1920;
const cv = document.getElementById('c'); const ctx = cv.getContext('2d');
let CFG = null; const IMGS = {};
const IMG = {}; ['full', 'q', 'iron'].forEach(n => { IMG[n] = new Image(); });
const AMBER = '#F5B342';

// ----- imagen y cámara -----
function camAt(sc, p) {
  const a = sc.cam.from, b = sc.cam.to, k = ease(p);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}
function withCam(img, cam, fn) {
  const s0 = Math.max(W / img.width, H / img.height) * cam[2];
  let cx = cam[0] * img.width, cy = cam[1] * img.height;
  // no dejar ver bordes
  const hw = W / 2 / s0, hh = H / 2 / s0;
  cx = clamp(cx, hw, img.width - hw); cy = clamp(cy, hh, img.height - hh);
  withCam.last = (x, y) => [W / 2 + (x * img.width - cx) * s0, H / 2 + (y * img.height - cy) * s0];
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s0, s0); ctx.translate(-cx, -cy);
  fn(img.width, img.height, s0); ctx.restore();
}
function drawScene(i, lt, alpha, shake) {
  const sc = CFG.scenes[i], d = sc.e - sc.s, p = clamp(lt / d);
  const img = sc.frames ? IMGS[sc.frames[Math.min(sc.frames.length - 1, Math.floor(lt * (sc.fps || 24)))]] : IMGS[sc.img];
  ctx.save(); ctx.globalAlpha = alpha;
  if (shake) ctx.translate((rnd(Math.floor(lt * 60)) - .5) * shake, (rnd(Math.floor(lt * 60) + 7) - .5) * shake);
  if (!sc.img && !sc.frames) { // escena 100 % código sobre plano técnico (estilo EP01)
    bgPlano(lt);
    if (sc.code && window.CODE && CODE[sc.code]) { ctx.save(); CODE[sc.code](lt, d, sc); ctx.restore(); }
    (sc.fx || []).forEach(f => FX[f.t] && FX[f.t](f, lt, d, W, H, 1));
    sc._map = (x, y) => [x * W, y * H]; ctx.restore(); return;
  }
  const cam = camAt(sc, p);
  withCam(img, cam, (iw, ih, s) => {
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0);
    (sc.fx || []).forEach(f => FX[f.t] && FX[f.t](f, lt, d, iw, ih, s));
  });
  sc._map = withCam.last;
  if (sc.overlay && window.CODE && CODE[sc.overlay]) { ctx.save(); CODE[sc.overlay](lt, d, sc); ctx.restore(); }
  ctx.restore();
}

// ----- efectos (coordenadas 0–1 de la imagen) -----
const FX = {
  glow(f, t, d, iw, ih, s) {
    if (t < (f.at || 0)) return;
    const a = (f.a || .6) * (0.75 + .25 * Math.sin(t * 5)) * clamp((t - (f.at || 0)) / .4);
    glow(f.x * iw, f.y * ih, f.r * iw, f.col || [255, 160, 50], a);
  },
  smoke(f, t, d, iw, ih, s) {
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const life = 2 + rnd(i) * 1.2, b = (f.at || 0) + (i / 22) * d; const a = t - b; if (a < 0 || a > life) continue;
      const k = a / life, x = f.x * iw + Math.sin(a * 2 + i) * 18 * k, y = f.y * ih - a * 70;
      const r = 10 + k * 50, al = .22 * Math.sin(Math.PI * k);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(235,230,220,${al})`); g.addColorStop(1, 'rgba(235,230,220,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  },
  flow(f, t, d, iw, ih, s) { // gotas ámbar recorriendo un camino
    if (t < (f.at || 0)) return; const pts = f.path.map(q => [q[0] * iw, q[1] * ih]);
    const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 14; j++) {
      let u = ((t * (f.speed || .45) + j / 14) % 1) * tot, k = 0; while (k < L.length - 1 && u > L[k]) { u -= L[k]; k++; }
      const q = u / L[k], x = lerp(pts[k][0], pts[k + 1][0], q), y = lerp(pts[k][1], pts[k + 1][1], q);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9 / s * 1.4); g.addColorStop(0, 'rgba(255,200,90,.95)'); g.addColorStop(1, 'rgba(255,140,30,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9 / s * 1.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  },
  ring(f, t, d, iw, ih, s) { // anillo que pulsa
    if (t < (f.at || 0)) return; const tt = t - (f.at || 0);
    for (let k = 0; k < 2; k++) {
      const ph = ((tt * .9 + k / 2) % 1); ctx.strokeStyle = f.col || `rgba(255,80,70,${.9 * (1 - ph)})`;
      if (!f.col) ctx.strokeStyle = `rgba(255,80,70,${.9 * (1 - ph)})`; else ctx.globalAlpha = 1 - ph;
      ctx.lineWidth = 5 / s; ctx.beginPath(); ctx.arc(f.x * iw, f.y * ih, (f.r + ph * f.r * 1.2) * iw, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    }
  },
  label(f, t, d, iw, ih, s) { // etiqueta con línea, en tamaño de pantalla
    const a = clamp((t - (f.at || 0)) / .35); if (a <= 0) return;
    const ax = f.x * iw, ay = f.y * ih, lx = f.lx * iw, ly = f.ly * ih, k = eOut(a);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = f.col || AMBER; ctx.lineWidth = 3 / s;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, lx, k), lerp(ay, ly, k)); ctx.stroke();
    ctx.fillStyle = f.col || AMBER; ctx.beginPath(); ctx.arc(ax, ay, 7 / s, 0, 7); ctx.fill();
    ctx.translate(lx, ly); ctx.scale(1 / s, 1 / s);
    ctx.font = '800 34px "Inter Display"'; const tw = ctx.measureText(f.text).width;
    ctx.fillStyle = 'rgba(10,20,34,.88)'; roundRect(-tw / 2 - 22, -30, tw + 44, 60, 30); ctx.fill();
    ctx.strokeStyle = f.col || AMBER; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.text, 0, 2);
    ctx.restore();
  },
  dim(f, t, d, iw, ih, s) { // cota con flechas
    const a = clamp((t - (f.at || 0)) / .5); if (a <= 0) return;
    const x0 = f.x0 * iw, x1 = f.x1 * iw, y = f.y * ih, k = eOut(a), m = (x0 + x1) / 2;
    ctx.save(); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 4 / s; ctx.globalAlpha = a;
    const xa = lerp(m, x0, k), xb = lerp(m, x1, k);
    ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.moveTo(x0, y - 22 / s); ctx.lineTo(x0, y + 22 / s); ctx.moveTo(x1, y - 22 / s); ctx.lineTo(x1, y + 22 / s); ctx.stroke();
    [[xa, 1], [xb, -1]].forEach(([x, dir]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dir * 18 / s, y - 10 / s); ctx.lineTo(x + dir * 18 / s, y + 10 / s); ctx.fill(); });
    ctx.translate(m, y - 46 / s); ctx.scale(1 / s, 1 / s); ctx.font = '800 46px "Inter Display"'; ctx.textAlign = 'center';
    ctx.fillStyle = AMBER; ctx.fillText(f.text, 0, 16); ctx.restore();
  },
  ticks(f, t, d, iw, ih, s) { // destello en secuencia sobre varios puntos
    f.pts.forEach((q, i) => { const tt = t - (f.at || 0) - i * (f.gap || .5); if (tt < 0) return; const a = Math.exp(-tt * 2.5); glow(q[0] * iw, q[1] * ih, (f.r || .08) * iw, [255, 210, 140], .8 * a + .12); });
  },
  xmark(f, t, d, iw, ih, s) {
    const a = clamp((t - f.at) / .3); if (a <= 0) return; const sc = eBack(a) / s;
    ctx.save(); ctx.translate(f.x * iw, f.y * ih); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(220,60,50,.95)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(16, 16); ctx.moveTo(16, -16); ctx.lineTo(-16, 16); ctx.stroke(); ctx.restore();
  },
};

// ----- capa de pantalla (no se mueve con la cámara) -----
const SCREEN = {
  bars(f, t) { // peso vs volumen
    const a = clamp((t - f.at) / .4); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; const x = 90, w = 900;
    ctx.fillStyle = 'rgba(8,16,28,.82)'; roundRect(60, 1290, 960, 330, 34); ctx.fill();
    f.rows.forEach((r, i) => {
      const y = 1350 + i * 130, k = eOut(clamp((t - f.at - .3 - i * 1.6) / 1.2));
      ctx.font = '800 38px "Inter Display"'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic'; ctx.fillText(r.label, x, y + 18);
      ctx.textAlign = 'right'; ctx.fillStyle = AMBER; ctx.fillText(r.value, x + w, y + 18); ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,.14)'; roundRect(x, y + 38, w, 34, 17); ctx.fill();
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ffb54a'); g.addColorStop(1, '#ff8a2a');
      ctx.fillStyle = g; roundRect(x, y + 38, Math.max(34, w * r.frac * k), 34, 17); ctx.fill();
    });
    if (f.note) { ctx.font = '600 26px "Inter Display"'; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText(f.note, x, 1600); }
    ctx.restore();
  },
  chip(f, t) { // "1 · EXTRUSIÓN"
    const a = clamp((t - (f.at || 0)) / .35); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 36px "Inter Display"'; const tw = ctx.measureText(f.text).width;
    const x = 540 - tw / 2 - 30, y = (f.y || 1640) + (1 - eOut(a)) * 30;
    ctx.fillStyle = AMBER; roundRect(x, y, tw + 60, 70, 35); ctx.fill();
    ctx.fillStyle = '#141008'; ctx.textBaseline = 'middle'; ctx.fillText(f.text, x + 30, y + 37); ctx.restore();
  },
  flash(f, t) { const k = t - f.at; if (k < 0 || k > .5) return; ctx.fillStyle = `rgba(255,255,255,${.85 * (1 - k / .5)})`; ctx.fillRect(0, 0, W, H); },
};

// ----- subtítulos grandes -----
function chunks(text) {
  const words = text.split(/\s+/); const out = []; let cur = [];
  words.forEach(w => { cur.push(w); if (cur.length >= 3 || /[.,:;?!…]$/.test(w.replace(/\*/g, ''))) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur); return out;
}
function captions(sc, lt) {
  const ch = sc._ch || (sc._ch = chunks(sc.caption));
  const total = ch.reduce((a, c) => a + c.join(' ').length, 0), span = Math.max(.6, sc.speech);
  let acc = 0, idx = -1, st = 0;
  for (let i = 0; i < ch.length; i++) { const dur = span * ch[i].join(' ').length / total; if (lt >= acc) { idx = i; st = acc; } acc += dur; }
  if (idx < 0 || lt > span + .4) return;
  const words = ch[idx], k = clamp((lt - st) / .18), pop = 0.86 + 0.14 * eBack(k);
  ctx.save(); ctx.translate(540, 360); ctx.scale(pop, pop);
  ctx.font = '900 92px "Inter Display"'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  // dividir en líneas de 900 px
  const lines = [[]]; let lw = 0;
  words.forEach(w => { const ww = ctx.measureText(w.replace(/\*/g, '') + ' ').width; if (lw + ww > 920 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(w); lw += ww; });
  lines.forEach((ln, li) => {
    const txt = ln.map(w => w.replace(/\*/g, '')).join(' '); let x = -ctx.measureText(txt).width / 2; const y = (li - (lines.length - 1) / 2) * 104;
    let hot = false;
    ln.forEach(w => {
      if (w.startsWith('*')) hot = true; const clean = w.replace(/\*/g, '');
      ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(clean, x, y);
      ctx.fillStyle = hot ? AMBER : '#ffffff'; ctx.fillText(clean, x, y);
      if (w.endsWith('*') || /\*[.,:;?!…]*$/.test(w)) hot = false;
      x += ctx.measureText(clean + ' ').width;
    });
  });
  ctx.restore();
}

// ----- marco -----
function header(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, 'rgba(5,10,20,.75)'); g.addColorStop(1, 'rgba(5,10,20,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 620);
  ctx.save(); const lx = 96, ly = 138;
  ctx.fillStyle = 'rgba(32,28,25,.9)'; ctx.beginPath(); ctx.arc(lx, ly, 32, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(245,179,66,.7)'; ctx.lineWidth = 2; ctx.stroke();
  if (CFG.noLogo) { ctx.restore(); ctx.save(); ctx.fillStyle = 'rgba(8,20,36,.85)'; roundRect(64, 108, 64, 64, 14); ctx.fill(); ctx.strokeStyle = 'rgba(90,190,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); anchorIcon(96, 140, 22); }
  else ctx.drawImage(IMG.full, lx - 24, ly - 25, 46, 48);
  ctx.font = '800 30px "Inter Display"'; ctx.fillStyle = '#f3e6d0'; ctx.textBaseline = 'middle'; ctx.fillText(CFG.brand, 144, 140);
  ctx.restore();
}
function progress(t) {
  const y = 1846; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(72, y, 936, 6);
  ctx.fillStyle = AMBER; ctx.fillRect(72, y, 936 * clamp(t / CFG.dur), 6);
}
function vignette() {
  const v = ctx.createRadialGradient(540, 960, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  const b = ctx.createLinearGradient(0, 1500, 0, H); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = b; ctx.fillRect(0, 1500, W, 420);
}

function render(t) {
  const S = CFG.scenes, last = S[S.length - 1];
  if (t >= last.e) { // cierre
    const lt = t - last.e; bgPlano(t);
    // la última imagen se va desvaneciendo
    if (lt < .6) drawScene(S.length - 1, last.e - last.s + lt, 1 - lt / .6, 0);
    (CFG.kcc ? outroKCC : outro)(lt); progress(t); return;
  }
  let i = S.findIndex(s => t >= s.s && t < s.e); if (i < 0) i = 0;
  const sc = S[i], lt = t - sc.s, X = .35;
  const shake = (sc.shake && lt > sc.shake.at && lt < sc.shake.at + .35) ? 16 * (1 - (lt - sc.shake.at) / .35) : 0;
  if (i > 0 && lt < X) { const pv = S[i - 1]; drawScene(i - 1, pv.e - pv.s + lt, 1, 0); drawScene(i, lt, ease(lt / X), shake); }
  else drawScene(i, lt, 1, shake);
  vignette();
  (sc.screen || []).forEach(f => SCREEN[f.t] && SCREEN[f.t](f, lt, sc));
  header(t); captions(sc, lt); progress(t);
}
window.setup = async (cfg, imgs) => {
  CFG = cfg; await Promise.all(Object.entries(imgs).map(([k, src]) => new Promise(r => { const im = new Image(); im.onload = () => { IMGS[k] = im; r(); }; im.src = src; })));
};
window.frame = (t) => { render(t); return cv.toDataURL('image/jpeg', 0.9); };

function anchorIcon(x, y, r, col = '#5ac8ff') { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = r * .16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -r * .7, r * .22, 0, 7); ctx.moveTo(0, -r * .48); ctx.lineTo(0, r * .9); ctx.moveTo(-r * .45, -r * .2); ctx.lineTo(r * .45, -r * .2);
  ctx.moveTo(-r * .8, r * .25); ctx.quadraticCurveTo(-r * .6, r * .95, 0, r * .9); ctx.quadraticCurveTo(r * .6, r * .95, r * .8, r * .25); ctx.stroke(); ctx.restore(); }
function outroKCC(lt) {
  const cx = 540, cy = 860, a = clamp(lt / .5);
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 3; i++) { const k = ((lt * .5 + i / 3) % 1); ctx.strokeStyle = `rgba(90,200,255,${.5 * (1 - k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 170 + k * 260, 0, 7); ctx.stroke(); }
  const s = eBack(clamp(lt / .7)); ctx.translate(cx, cy); ctx.scale(s, s); ctx.fillStyle = 'rgba(8,20,36,.95)'; ctx.beginPath(); ctx.arc(0, 0, 160, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,200,255,.9)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; anchorIcon(cx, cy, 95 * eBack(clamp(lt / .7))); ctx.restore();
  const t1 = clamp((lt - .7) / .5); ctx.save(); ctx.globalAlpha = t1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 66px "Inter Display"'; ctx.fillStyle = '#ffffff'; ctx.fillText('KCC MARINE', cx, cy + 260 + (1 - t1) * 20);
  ctx.font = '700 40px "Inter Display"'; ctx.fillStyle = '#5ac8ff'; ctx.fillText('SOLUTIONS', cx, cy + 320 + (1 - t1) * 20); ctx.restore();
  const t2 = clamp((lt - 1.3) / .5); ctx.save(); ctx.globalAlpha = t2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 38px "Inter Display"'; ctx.fillStyle = AMBER; ctx.fillText(CFG.outro[0], cx, cy - 290);
  ctx.font = '700 36px "Inter Display"'; const tx = CFG.contact || CFG.outro[1], tw = ctx.measureText(tx).width + 70;
  ctx.fillStyle = 'rgba(90,200,255,.18)'; roundRect(cx - tw / 2, cy + 410, tw, 76, 38); ctx.fill(); ctx.strokeStyle = 'rgba(90,200,255,.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#eaf6ff'; ctx.fillText(tx, cx, cy + 448); ctx.restore();
}
