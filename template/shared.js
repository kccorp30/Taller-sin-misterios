// ---------- utils ----------
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const eOut=t=>{t=clamp(t);return 1-Math.pow(1-t,3);};
const eBack=t=>{t=clamp(t);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
const seg=(p,a,b)=>clamp((p-a)/(b-a));
function rnd(i){const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function mixc(c1,c2,t){return c1.map((v,i)=>Math.round(lerp(v,c2[i],t)));}
const rgb=(c,a=1)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;


function glow(x,y,r,col,a){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb(col,a));g.addColorStop(.4,rgb(col,a*.35));g.addColorStop(1,rgb(col,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function bgPlano(t){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#10202e');g.addColorStop(1,'#08121b');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const r=ctx.createRadialGradient(540,900,50,540,900,800);r.addColorStop(0,'rgba(90,150,200,0.13)');r.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=r;ctx.fillRect(0,0,W,H);
  ctx.save();
  for(let x=60;x<=W-60;x+=30){ctx.fillStyle=(x-60)%150===0?'rgba(150,200,240,.10)':'rgba(150,200,240,.04)';ctx.fillRect(x,60,1.5,H-120);}
  for(let y=60;y<=H-60;y+=30){ctx.fillStyle=(y-60)%150===0?'rgba(150,200,240,.10)':'rgba(150,200,240,.04)';ctx.fillRect(60,y,W-120,1.5);}
  // frame + ruler ticks
  ctx.strokeStyle='rgba(170,210,240,.35)';ctx.lineWidth=2;ctx.strokeRect(40,40,W-80,H-80);
  ctx.fillStyle='rgba(170,210,240,.45)';ctx.font='500 14px "JetBrains Mono", monospace';
  for(let y=60,k=0;y<H-60;y+=30,k++){const big=k%5===0;ctx.fillRect(40,y,big?18:9,1.5);ctx.fillRect(W-40-(big?18:9),y,big?18:9,1.5);if(big&&k>0){ctx.save();ctx.globalAlpha=.6;ctx.fillText(String(k/5*5).padStart(2,'0'),46,y-4);ctx.restore();}}
  // corner crosshairs
  [[40,40],[W-40,40],[40,H-40],[W-40,H-40]].forEach(([x,y])=>{ctx.strokeStyle='rgba(233,183,112,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-16,y);ctx.lineTo(x+16,y);ctx.moveTo(x,y-16);ctx.lineTo(x,y+16);ctx.stroke();ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.stroke();});
  // faint schematic doodles
  ctx.strokeStyle='rgba(150,200,240,.10)';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(90,1330);ctx.lineTo(220,1330);for(let i=0;i<6;i++)ctx.lineTo(232+i*16,1330+(i%2?-14:14));ctx.lineTo(340,1330);ctx.lineTo(420,1330);ctx.lineTo(420,1290);ctx.stroke();
  ctx.beginPath();ctx.moveTo(990,620);ctx.lineTo(880,620);ctx.moveTo(880,596);ctx.lineTo(880,644);ctx.moveTo(864,604);ctx.lineTo(864,636);ctx.moveTo(864,620);ctx.lineTo(780,620);ctx.lineTo(780,560);ctx.stroke();
  ctx.beginPath();ctx.arc(780,555,6,0,7);ctx.stroke();
  // scanning line
  const sy=60+((t*80)%(H-120));const sg=ctx.createLinearGradient(0,sy-60,0,sy);sg.addColorStop(0,'rgba(150,210,255,0)');sg.addColorStop(1,'rgba(150,210,255,.05)');ctx.fillStyle=sg;ctx.fillRect(42,sy-60,W-84,60);
  ctx.restore();
}
function outro(lt){
  const cx=540,cy=840,R=330;
  const sc=500/820, lw=820*sc, lh=860*sc, x0=cx-lw/2, y0=cy-lh/2-20;
  const dot=[x0+503*sc,y0+777*sc];
  ctx.save();
  // construction lines
  const c1=eOut(lt/0.7);
  ctx.strokeStyle='rgba(150,210,255,.35)';ctx.lineWidth=2;ctx.setLineDash([10,10]);
  ctx.beginPath();ctx.moveTo(cx-500*c1,cy);ctx.lineTo(cx+500*c1,cy);ctx.moveTo(cx,cy-560*c1);ctx.lineTo(cx,cy+560*c1);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='rgba(150,210,255,.5)';ctx.beginPath();ctx.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*eOut(lt/0.9));ctx.stroke();
  ctx.strokeStyle='rgba(233,183,112,.35)';ctx.beginPath();ctx.arc(cx,cy,R+26,Math.PI/2,Math.PI/2+Math.PI*2*eOut((lt-.15)/0.9));ctx.stroke();
  // ticks around circle
  for(let i=0;i<72;i++){const a=i/72*Math.PI*2-Math.PI/2;if(i/72>eOut((lt-.1)/1))break;const l=i%6===0?18:8;ctx.strokeStyle='rgba(150,210,255,.45)';ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(R-l),cy+Math.sin(a)*(R-l));ctx.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);ctx.stroke();}
  // inner disc
  const dg=ctx.createRadialGradient(cx,cy,0,cx,cy,R);dg.addColorStop(0,`rgba(40,34,30,${.85*c1})`);dg.addColorStop(1,`rgba(20,26,34,${.6*c1})`);ctx.fillStyle=dg;ctx.beginPath();ctx.arc(cx,cy,R-4,0,7);ctx.fill();
  // question mark wipe reveal (top to bottom)
  const qr=eOut((lt-.35)/0.8);
  if(qr>0){ctx.save();ctx.beginPath();ctx.rect(0,y0,W,lh*.84*qr);ctx.clip();ctx.drawImage(IMG.q,x0,y0,lw,lh);ctx.restore();
    const ey=y0+lh*.84*qr;if(qr<1)glow(x0+lw*.6,ey,90,[255,170,80],.6);}
  // iron slides along its axis
  const ik=eOut((lt-.8)/0.6);
  if(ik>0){const dx=-0.665,dy=-0.747,d=(1-ik)*700;ctx.save();ctx.globalAlpha=clamp(ik*2);ctx.drawImage(IMG.iron,x0+dx*d,y0+dy*d,lw,lh);ctx.restore();
    glow(x0+445*sc+dx*d,y0+732*sc+dy*d,70,[255,130,50],.6*ik);}
  // impact at 1.4s
  const it=lt-1.4;
  if(it>0){
    // dot pops with flash
    ctx.save();ctx.beginPath();ctx.rect(0,y0+lh*.84,W,lh);ctx.clip();const s2=eBack(clamp(it/0.35));
    ctx.translate(dot[0],dot[1]);ctx.scale(s2,s2);ctx.translate(-dot[0],-dot[1]);ctx.drawImage(IMG.q,x0,y0,lw,lh);ctx.restore();
    const fl=Math.exp(-it*5);glow(dot[0],dot[1],420,[255,200,140],.9*fl);glow(dot[0],dot[1],160,[255,255,255],.9*fl);
    // shockwaves
    for(let k=0;k<2;k++){const tt=it-k*.12;if(tt<0)continue;const rr=40+tt*900;ctx.strokeStyle=`rgba(255,190,110,${Math.max(0,.7-tt*1.1)})`;ctx.lineWidth=6-k*2;ctx.beginPath();ctx.arc(dot[0],dot[1],rr,0,7);ctx.stroke();}
    // sparks
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=0;i<60;i++){const life=.6+rnd(i)*.9;if(it>life)continue;const a=-Math.PI*rnd(i+3)*1.0-Math.PI*0.0+ (rnd(i+9)-.5)*.6;const ang=-Math.PI/2+(rnd(i+1)-.5)*Math.PI*1.6;
      const v=500+rnd(i+2)*900;const tt=it;const x=dot[0]+Math.cos(ang)*v*tt, y=dot[1]+Math.sin(ang)*v*tt+900*tt*tt;
      const vx=Math.cos(ang)*v, vy=Math.sin(ang)*v+1800*tt;const n=Math.hypot(vx,vy);const L=18+rnd(i+4)*26;
      const al=1-tt/life;ctx.strokeStyle=`rgba(255,${190+rnd(i+6)*60|0},${120+rnd(i+7)*80|0},${al})`;ctx.lineWidth=2+rnd(i+8)*3;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-vx/n*L,y-vy/n*L);ctx.stroke();}
    ctx.restore();
    // grid flash pulse
    ctx.fillStyle=`rgba(150,210,255,${.08*fl})`;ctx.fillRect(0,0,W,H);
  }
  // logo breathing glow after
  if(lt>2)glow(cx,cy,R,[233,183,112],.08+.04*Math.sin(lt*3));
  // brand name typewriter
  const nm=CFG.brand2;const nc=Math.floor(clamp((lt-1.6)/0.7)*nm.length);
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.font='800 92px "Inter Display"';ctx.fillStyle='#fbf1e0';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=24;
  ctx.fillText(nm.slice(0,nc),cx,cy+R+150);ctx.shadowBlur=0;
  if(nc<nm.length&&lt>1.6){const w2=ctx.measureText(nm.slice(0,nc)).width;ctx.fillStyle='#e9b770';ctx.fillRect(cx+w2/2+6,cy+R+80,6,80);}
  // kicker above
  const ka=eOut((lt-1.9)/.5);ctx.globalAlpha=ka;ctx.font='800 36px "Inter Display"';ctx.fillStyle='#e9b770';ctx.fillText(CFG.outro[0],cx,cy-R-60+(1-ka)*20);
  // CTA pill
  const pa=eOut((lt-2.3)/.5);if(pa>0){ctx.globalAlpha=pa;ctx.font='700 40px "Inter Display"';const tx=CFG.outro[1];const tw=ctx.measureText(tx).width;const py=cy+R+240+(1-pa)*30;
    ctx.fillStyle='rgba(233,183,112,.16)';roundRect(cx-tw/2-44,py-48,tw+88,84,42);ctx.fill();ctx.strokeStyle='#e9b770';ctx.lineWidth=3;ctx.stroke();
    // shine sweep
    ctx.save();roundRect(cx-tw/2-44,py-48,tw+88,84,42);ctx.clip();const sx=cx-tw/2-200+((lt-2.6)%1.6)/1.6*(tw+500);const sg=ctx.createLinearGradient(sx-60,0,sx+60,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.25)');sg.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=sg;ctx.fillRect(sx-60,py-50,120,90);ctx.restore();
    ctx.fillStyle='#fbf1e0';ctx.fillText(tx,cx,py+8);}
  ctx.restore();
}