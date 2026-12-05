// Capa "híbrida": animaciones hechas con código encima de las imágenes.
// FX.* se dibujan en coordenadas de la imagen (se mueven con la cámara).
// SCREEN.* se dibujan en pantalla; reciben (f, t, sc) y sc._map(x,y) pasa de imagen a pantalla.

Object.assign(FX, {
  sparks(f, t, d, iw, ih, s) { // chispas con gravedad
    const tt = t - f.at; if (tt < 0 || tt > 1.4) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < (f.n || 40); i++) {
      const life = .4 + rnd(i) * .8; if (tt > life) continue;
      const ang = -Math.PI / 2 + (rnd(i + 1) - .5) * Math.PI * 1.7, v = (300 + rnd(i + 2) * 700) / s;
      const x = f.x * iw + Math.cos(ang) * v * tt, y = f.y * ih + Math.sin(ang) * v * tt + 900 / s * tt * tt;
      const vx = Math.cos(ang) * v, vy = Math.sin(ang) * v + 1800 / s * tt, n = Math.hypot(vx, vy), L = (10 + rnd(i + 3) * 18) / s;
      ctx.strokeStyle = `rgba(255,${200 + rnd(i + 4) * 55 | 0},${140 + rnd(i + 5) * 80 | 0},${1 - tt / life})`; ctx.lineWidth = (2 + rnd(i + 6) * 2.5) / s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / n * L, y - vy / n * L); ctx.stroke();
    }
    ctx.restore();
  },
  sweep(f, t, d, iw, ih, s) { // reflejo de luz que recorre el metal
    const tt = t - (f.at || 0); if (tt < 0) return; const per = f.period || 2.2, k = (tt % per) / per;
    ctx.save(); ctx.beginPath(); ctx.rect(f.rx * iw, f.ry * ih, f.rw * iw, f.rh * ih); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const x = lerp(f.rx - .25, f.rx + f.rw + .25, k) * iw, w = .12 * iw;
    const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,245,225,${f.a || .35})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.translate(x, (f.ry + f.rh / 2) * ih); ctx.rotate(.35); ctx.translate(-x, -(f.ry + f.rh / 2) * ih);
    ctx.fillStyle = g; ctx.fillRect(x - w, (f.ry - .3) * ih, 2 * w, (f.rh + .6) * ih); ctx.restore();
  },
  hud(f, t, d, iw, ih, s) { // anillos de medición que giran alrededor de un objeto
    const a = clamp((t - (f.at || 0)) / .6); if (a <= 0) return;
    const x = f.x * iw, y = f.y * ih, r = f.r * iw; ctx.save(); ctx.globalAlpha = a;
    ctx.translate(x, y); ctx.scale(1, f.sy || 1);
    ctx.strokeStyle = 'rgba(160,215,255,.85)'; ctx.lineWidth = 3 / s; ctx.setLineDash([14 / s, 10 / s]);
    ctx.beginPath(); ctx.arc(0, 0, r * 1.08, t * .5, t * .5 + Math.PI * 2 * eOut(a)); ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = 'rgba(245,179,66,.9)'; ctx.lineWidth = 5 / s;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.16, -t * .7, -t * .7 + Math.PI * .5); ctx.stroke();
    for (let i = 0; i < 48; i++) { const an = i / 48 * Math.PI * 2 + t * .2, l = (i % 6 ? 10 : 22) / s; ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.lineWidth = 2 / s;
      ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 1.22, Math.sin(an) * r * 1.22); ctx.lineTo(Math.cos(an) * (r * 1.22 + l), Math.sin(an) * (r * 1.22 + l)); ctx.stroke(); }
    ctx.restore();
  },
  chevrons(f, t, d, iw, ih, s) { // flechas que empujan
    const a = clamp((t - (f.at || 0)) / .4); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 9 / s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const k = ((t * 1.1 + i / 4) % 1), x = lerp(f.x0, f.x1, k) * iw, y = f.y * ih, h = 34 / s;
      ctx.strokeStyle = `rgba(245,179,66,${Math.sin(Math.PI * k)})`;
      const dr = f.x1 < f.x0 ? -1 : 1; if (f.col) ctx.strokeStyle = f.col.replace('A', Math.sin(Math.PI * k).toFixed(2)); ctx.beginPath(); ctx.moveTo(x - dr * h * .6, y - h); ctx.lineTo(x + dr * h * .3, y); ctx.lineTo(x - dr * h * .6, y + h); ctx.stroke();
    }
    ctx.restore();
  },
  bubbles(f, t, d, iw, ih, s) { // burbujas ámbar que suben
    if (t < (f.at || 0)) return; ctx.save();
    for (let i = 0; i < 18; i++) {
      const per = 1.2 + rnd(i) * 1.3, k = ((t + rnd(i + 9) * per) % per) / per;
      const x = (f.x + (rnd(i + 2) - .5) * f.w) * iw, y = f.y * ih - k * (f.h || .05) * ih, r = (3 + rnd(i + 4) * 6) / s * (1 - k * .4);
      ctx.globalAlpha = Math.sin(Math.PI * k) * .9; ctx.fillStyle = f.col || 'rgba(255,190,80,.9)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .3, 0, 7); ctx.fill();
    }
    ctx.restore();
  },
  lcd(f, t, d, iw, ih, s) { // pantalla de la báscula contando
    const a = clamp((t - f.at) / .3); if (a <= 0) return; const k = ease(clamp((t - f.at) / (f.dur || 2.5)));
    const x = f.x * iw, y = f.y * ih, w = f.w * iw, h = f.h * ih; ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20,40,30,.95)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#7dff9a'; ctx.shadowColor = '#5aff80'; ctx.shadowBlur = 12 / s;
    ctx.font = `700 ${h * .5}px "JetBrains Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const v = lerp(f.from, f.to, k); ctx.fillText((f.pre || '') + v.toFixed(f.dec ?? 2) + (f.post || ''), x + w / 2, y + h / 2 + h * .04);
    ctx.restore();
  },
  sparkle(f, t, d, iw, ih, s) { // destellos pequeños sobre una zona
    if (t < (f.at || 0)) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (f.n || 10); i++) {
      const per = 1.4 + rnd(i) * 1.6, k = ((t + rnd(i + 3) * per) % per) / per, al = Math.sin(Math.PI * k);
      const x = (f.x + (rnd(i + 5) - .5) * f.w) * iw, y = (f.y + (rnd(i + 7) - .5) * f.h) * ih, r = (10 + rnd(i + 8) * 16) / s * al;
      ctx.strokeStyle = `rgba(255,230,170,${al})`; ctx.lineWidth = 2.5 / s;
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
    }
    ctx.restore();
  },
});

// ---------- lupas: círculo con una animación hecha con código ----------
const LUPA = {
  flux(t, R) { // pad con óxido → el flux se esparce → el estaño fluye y forma el filete
    const sc = R / 190; ctx.save(); ctx.scale(sc, sc); ctx.translate(0, 30);
    const ty = 80, cx = 0;
    // placa
    ctx.fillStyle = cylGrad(ty, ty + 60, [[0, '#2f7a5c'], [.2, '#1d5a43'], [1, '#0a241b']]); ctx.fillRect(-300, ty, 600, 60);
    const clean = ease(clamp((t - 1.0) / 1.6));
    pad(cx, ty, 300, { ox: 1 - clean, shine: clean });
    pin(cx, ty - 300, ty + 60);
    // ola de flux
    const sp = eOut(clamp((t - .4) / 1.2));
    if (sp > 0) { ctx.fillStyle = `rgba(255,180,70,${.55 - .3 * clean})`; ctx.beginPath(); ctx.ellipse(cx, ty - 14, 160 * sp, 10, 0, 0, 7); ctx.fill(); }
    // estaño
    const g = eOut(clamp((t - 2.0) / 2.0)); fillet(cx, ty - 14, g, 1 - clamp((t - 4.2) / 1.5), 300);
    // humo
    for (let i = 0; i < 8; i++) { const k = ((t * .8 + i / 8) % 1); const al = .25 * Math.sin(Math.PI * k) * clamp(t - .6);
      const gg = ctx.createRadialGradient(cx + Math.sin(i + t) * 30, ty - 40 - k * 220, 0, cx, ty - 40 - k * 220, 30 + k * 60); gg.addColorStop(0, `rgba(235,230,220,${al})`); gg.addColorStop(1, 'rgba(235,230,220,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx + Math.sin(i + t) * 30, ty - 40 - k * 220, 30 + k * 60, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  bubble(t, R) { // corte del hilo: el núcleo pasa y aparece un tramo vacío
    const sc = R / 210; ctx.save(); ctx.scale(sc, sc);
    const h = 170, y = -10;
    ctx.fillStyle = cylGrad(y - h / 2, y + h / 2, [[0, '#3c4148'], [.3, '#d0d6dd'], [.45, '#ffffff'], [.7, '#8e959e'], [1, '#25282c']]);
    ctx.fillRect(-320, y - h / 2, 640, h);
    const off = (t * 200) % 620;
    // núcleo con un hueco que viaja
    for (let x = -320; x < 320; x += 4) {
      const u = x + off; const gap = Math.abs(((u % 620) + 620) % 620 - 310) < 90;
      if (!gap) { ctx.fillStyle = '#ffae3a'; ctx.fillRect(x, y - 18, 4, 36); }
    }
    const gx = 310 - off; // posición del hueco en pantalla local
    if (gx > -320 && gx < 320) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.strokeRect(gx - 95, y - 40, 190, 80); ctx.setLineDash([]); }
    ctx.restore();
  },
};
Object.assign(SCREEN, {
  lupa(f, t, sc) {
    const a = clamp((t - f.at) / .45); if (a <= 0) return; const out = f.until ? clamp((f.until - t) / .35) : 1; const al = Math.min(a, out);
    const [ax, ay] = sc._map(f.ax, f.ay), R = f.r * (0.6 + 0.4 * eBack(a)), cx = f.cx, cy = f.cy;
    ctx.save(); ctx.globalAlpha = al;
    // línea al punto
    ctx.strokeStyle = 'rgba(245,179,66,.95)'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
    const ang = Math.atan2(ay - cy, ax - cx); ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.lineTo(ax, ay); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(ax, ay, 26, 0, 7); ctx.stroke();
    // círculo
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, '#16314a'); g.addColorStop(1, '#0a1626'); ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.strokeStyle = 'rgba(150,200,240,.12)'; ctx.lineWidth = 2; for (let x = cx - R; x < cx + R; x += 30) { ctx.beginPath(); ctx.moveTo(x, cy - R); ctx.lineTo(x, cy + R); ctx.stroke(); }
    for (let y = cy - R; y < cy + R; y += 30) { ctx.beginPath(); ctx.moveTo(cx - R, y); ctx.lineTo(cx + R, y); ctx.stroke(); }
    ctx.translate(cx, cy); LUPA[f.draw](t - f.at, R); ctx.restore();
    ctx.strokeStyle = '#F5B342'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R - 10, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
    if (f.text) { ctx.font = '800 32px "Inter Display"'; const tw = ctx.measureText(f.text).width; ctx.fillStyle = '#F5B342'; roundRect(cx - tw / 2 - 22, cy + R - 26, tw + 44, 52, 26); ctx.fill();
      ctx.fillStyle = '#141008'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.text, cx, cy + R + 1); }
    ctx.restore();
  },
  drawing(f, t, sc) { // diagrama completo del trefilado sobre plano técnico
    const a = clamp((t - f.at) / .5); if (a <= 0) return; const lt = t - f.at;
    ctx.save(); ctx.globalAlpha = a * .93; bgPlano(t); ctx.restore();
    ctx.save(); ctx.globalAlpha = a;
    const dies = [230, 450, 650, 830], th = [150, 104, 70, 46, 26], y = 1000, core = .22;
    const rev = ease(clamp(lt / 3.2)) * 1100 - 40;
    // hilo por tramos
    for (let i = 0; i < 5; i++) {
      const x0 = i === 0 ? 0 : dies[i - 1], x1 = i === 4 ? 1080 : dies[i], w = Math.min(x1, rev) - x0; if (w <= 0) continue; const h = th[i];
      ctx.fillStyle = cylGrad(y - h / 2, y + h / 2, [[0, '#3c4148'], [.3, '#d0d6dd'], [.45, '#fff'], [.7, '#8e959e'], [1, '#25282c']]); ctx.fillRect(x0, y - h / 2, w, h);
      ctx.fillStyle = 'rgba(255,174,58,.9)'; ctx.fillRect(x0, y - h * core / 2, w, h * core);
    }
    // dados
    dies.forEach((x, i) => {
      const hh = th[i] * 1.0 + 140; ctx.fillStyle = cylGrad(y - hh / 2, y + hh / 2, [[0, '#1d2f45'], [.5, '#3e5d82'], [1, '#14202f']]);
      roundRect(x - 34, y - hh / 2, 68, hh, 10); ctx.fill(); ctx.fillStyle = '#0b1624';
      ctx.beginPath(); ctx.moveTo(x - 34, y - th[i] / 2); ctx.lineTo(x + 34, y - th[i + 1] / 2); ctx.lineTo(x + 34, y + th[i + 1] / 2); ctx.lineTo(x - 34, y + th[i] / 2); ctx.fill();
      const flash = Math.exp(-Math.max(0, lt - (x + 40) / 1100 * 3.2) * 4) * (rev > x ? 1 : 0); if (flash > .02) glow(x, y, 120, [255, 200, 120], .7 * flash);
    });
    // cortes transversales debajo
    const ys = 1330; [[115, 0], [340, 1], [550, 2], [740, 3], [960, 4]].forEach(([x, i]) => {
      const vis = clamp((rev - x) / 80); if (vis <= 0) return; const r = th[i] * .55;
      ctx.globalAlpha = a * vis; ctx.fillStyle = '#c9d0d8'; ctx.beginPath(); ctx.arc(x, ys, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffae3a'; ctx.beginPath(); ctx.arc(x, ys, r * core * 1.3, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(x, y + th[i] / 2 + 8); ctx.lineTo(x, ys - r - 8); ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.globalAlpha = a; ctx.font = '800 40px "Inter Display"'; ctx.textAlign = 'center'; ctx.fillStyle = '#F5B342';
    ctx.fillText('≈ 15 mm', 115, ys + 130); if (rev > 960) ctx.fillText('< 1 mm', 960, ys + 130);
    ctx.font = '700 30px "Inter Display"'; ctx.fillStyle = 'rgba(220,235,250,.85)'; ctx.fillText(f.note || '', 540, 1560);
    ctx.restore();
  },
});

// ---------- tornillo (E03) ----------
function screwSection(worn, R) { // corte del tornillo con el hueco en V (worn 0–1 = qué tan redondeado)
  ctx.fillStyle = cylGrad(-40, 200, [[0, '#9aa3ad'], [.5, '#c8cfd6'], [1, '#5d646c']]);
  ctx.beginPath(); ctx.moveTo(-220, -10); ctx.lineTo(220, -10); ctx.lineTo(220, 200); ctx.lineTo(-220, 200); ctx.closePath(); ctx.fill();
  // hueco en V con paredes inclinadas; con desgaste el borde se redondea
  ctx.fillStyle = '#0d1a2a'; ctx.beginPath();
  const w = 110 + worn * 40, r = worn * 50;
  ctx.moveTo(-w - r, -10); ctx.quadraticCurveTo(-w, -10, -w + r * .6, 20 + r * .2); ctx.lineTo(0, 150); ctx.lineTo(w - r * .6, 20 + r * .2); ctx.quadraticCurveTo(w, -10, w + r, -10); ctx.closePath(); ctx.fill();
  // madera
  ctx.fillStyle = 'rgba(150,100,55,.9)'; ctx.fillRect(-300, 200, 600, 120);
}
function bitShape(y, col) { // punta del destornillador en V
  ctx.fillStyle = cylGrad(y - 260, y, [[0, '#4a5058'], [.5, '#e6ebf0'], [1, '#6d747c']]);
  ctx.beginPath(); ctx.moveTo(-60, y - 260); ctx.lineTo(60, y - 260); ctx.lineTo(60, y - 120); ctx.lineTo(0, y + 20); ctx.lineTo(-60, y - 120); ctx.closePath(); ctx.fill();
  if (col) { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke(); }
}
function arrow(x0, y0, x1, y1, col, w = 10) {
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18); ctx.lineTo(x1 + Math.cos(a + 2.4) * 30, y1 + Math.sin(a + 2.4) * 30); ctx.lineTo(x1 + Math.cos(a - 2.4) * 30, y1 + Math.sin(a - 2.4) * 30); ctx.fill();
}
LUPA.camout = (t, R) => { // la pared inclinada empuja la punta hacia arriba
  const sc = R / 240; ctx.save(); ctx.scale(sc, sc); ctx.translate(0, -40);
  const lift = t < 1.2 ? 0 : Math.min(1, (t - 1.2) / .8) * (0.5 + 0.5 * Math.sin((t - 1.2) * 6)) * 60;
  const worn = clamp((t - 3) / 2.5);
  screwSection(worn, R); bitShape(150 - 20 - lift + 20, null);
  if (t > .5) { const k = clamp((t - .5) / .5); ctx.globalAlpha = k; arrow(-170, 60, -90, 60, '#F5B342'); arrow(170, 100, 90, 100, '#F5B342'); ctx.globalAlpha = 1; }
  if (t > 1.2) { const k = clamp((t - 1.2) / .4); ctx.globalAlpha = k; arrow(150, 40, 150, -90, '#ff6b5a', 14); arrow(-150, 40, -150, -90, '#ff6b5a', 14); ctx.globalAlpha = 1; }
  ctx.restore();
};
LUPA.rubber = (t, R) => { // la goma rellena el hueco redondeado y la punta agarra
  const sc = R / 240; ctx.save(); ctx.scale(sc, sc); ctx.translate(0, -40);
  screwSection(1, R);
  const press = ease(clamp(t / 1.4));
  // goma: banda roja que se hunde y llena los huecos
  ctx.fillStyle = '#d93a32'; ctx.beginPath();
  const d = press * 1;
  ctx.moveTo(-260, -30); ctx.lineTo(-190, -30); ctx.quadraticCurveTo(-150 + d * 20, -30 + d * 30, -110 + d * 30, 20 + d * 30);
  ctx.lineTo(0, -10 + d * 150); ctx.lineTo(110 - d * 30, 20 + d * 30); ctx.quadraticCurveTo(150 - d * 20, -30 + d * 30, 190, -30); ctx.lineTo(260, -30);
  ctx.lineTo(260, -10); ctx.lineTo(190, -10); ctx.quadraticCurveTo(150 - d * 20, -10 + d * 30, 110 - d * 30, 40 + d * 30); ctx.lineTo(0, 10 + d * 150);
  ctx.lineTo(-110 + d * 30, 40 + d * 30); ctx.quadraticCurveTo(-150 + d * 20, -10 + d * 30, -190, -10); ctx.lineTo(-260, -10); ctx.closePath(); ctx.fill();
  bitShape(lerp(-40, 150, press), null);
  if (t > 1.6) { const k = clamp((t - 1.6) / .4); ctx.globalAlpha = k; ctx.strokeStyle = '#5be37a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 40, 200, -Math.PI * .85, -Math.PI * .15); ctx.stroke();
    arrow(Math.cos(-Math.PI * .85) * 200, 40 + Math.sin(-Math.PI * .85) * 200, Math.cos(-Math.PI * .9) * 200, 40 + Math.sin(-Math.PI * .9) * 200, '#5be37a', 12); ctx.globalAlpha = 1; }
  ctx.restore();
};
Object.assign(FX, {
  spin(f, t, d, iw, ih, s) { // flechas girando alrededor de un punto (en vacío)
    const a = clamp((t - (f.at || 0)) / .3); if (a <= 0) return; const r = f.r * iw;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(f.x * iw, f.y * ih); ctx.scale(1, f.sy || .45); ctx.rotate((f.dir || 1) * t * (f.speed || 6));
    ctx.strokeStyle = f.col || '#F5B342'; ctx.lineWidth = 8 / s; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) { ctx.rotate(Math.PI); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * .7); ctx.stroke();
      const ex = Math.cos(Math.PI * .7) * r, ey = Math.sin(Math.PI * .7) * r; ctx.beginPath(); ctx.arc(ex, ey, 10 / s, 0, 7); ctx.fillStyle = f.col || '#F5B342'; ctx.fill(); }
    ctx.restore();
  },
  push(f, t, d, iw, ih, s) { // flecha que empuja hacia abajo, latiendo
    const a = clamp((t - (f.at || 0)) / .3); if (a <= 0) return; const b = Math.sin(t * 6) * 12 / s;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, b); ctx.lineWidth = 1;
    const x = f.x * iw, y0 = f.y0 * ih, y1 = f.y1 * ih; ctx.scale(1, 1);
    ctx.strokeStyle = f.col || '#F5B342'; ctx.fillStyle = f.col || '#F5B342'; ctx.lineWidth = 12 / s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y1 + 26 / s); ctx.lineTo(x - 22 / s, y1 - 6 / s); ctx.lineTo(x + 22 / s, y1 - 6 / s); ctx.fill(); ctx.restore();
  },
  check(f, t, d, iw, ih, s) {
    const a = clamp((t - f.at) / .3); if (a <= 0) return; const sc = eBack(a) / s;
    ctx.save(); ctx.translate(f.x * iw, f.y * ih); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(60,180,110,.95)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(-5, 16); ctx.lineTo(20, -14); ctx.stroke(); ctx.restore();
  },
});
