// Escenas del EP01 (cautín y flux). Usan las primitivas de template/anim.html
window.SC=[
// 1 bolita
(p,t,d)=>{
  const ent=eOut(seg(p,0,.25));
  ctx.save();ctx.translate(lerp(1300,820,ent),820);ctx.rotate(-.05);
  iron({ox:1,heat:.6,t,scale:.95});ctx.restore();
  // ball jiggling at tip
  const bx=820+30+Math.sin(t*9)*3, by=820-26+Math.cos(t*11)*2;
  if(ent>.9) solderBall(bx,by-4,30*eBack(seg(p,.2,.4)),.3);
  ctx.save();ctx.translate(lerp(-300,820,eOut(seg(p,.15,.4))),1120);ctx.rotate(-.05);
  iron({coat:eOut(seg(p,.35,.75)),heat:.6,t,scale:.95});ctx.restore();
  label(L(0),560,690,700,800,seg(p,.3,.45));
  label(L(1),560,1240,700,1105,seg(p,.55,.7),'#8fd0ff');
  checkMark(940,1040,seg(p,.7,.82),true);checkMark(940,730,seg(p,.45,.57),false);
},
// 2 calor + aire
(p,t,d)=>{
  const heat=eOut(seg(p,0,.3));
  ctx.save();ctx.translate(850,960);ctx.rotate(-.08);
  iron({ox:eOut(seg(p,.3,.85)),coat:1-eOut(seg(p,.3,.8)),heat,t,scale:1.15});ctx.restore();
  shimmer(820,900,t,heat);
  oxyParticles(860,950,t,seg(p,.2,.35));
  label(L(0),520,1200,720,980,seg(p,.5,.65));
},
// 3 limpia y estaña
(p,t,d)=>{
  const sx=600, sy=1120;
  brassSponge(sx,sy,t,seg(p,.1,.45)*(1-seg(p,.45,.5)));
  const ph1=seg(p,0,.15), wipe=seg(p,.15,.45), lift=seg(p,.45,.55);
  let x=lerp(1150,sx+120,eOut(ph1))+Math.sin(wipe*Math.PI*6)*90*(wipe>0&&wipe<1?1:0);
  let y=lerp(1060,sy-40,eOut(ph1))-lerp(0,240,eOut(lift));
  const ox=1-eOut(wipe)*.85;
  const coat=eOut(seg(p,.6,.8));
  ctx.save();ctx.translate(x,y);ctx.rotate(-.35+lift*.3);
  iron({ox:ox*(1-coat),coat,heat:.8,t,scale:1});ctx.restore();
  // solder wire touches tip
  const wf=seg(p,.55,.65)*(1-seg(p,.82,.9));
  if(wf>0){solderWire(x+260,y-260,lerp(x+260,x+14,eOut(wf)),lerp(y-260,y-14,eOut(wf)),18);}
  smoke(x,y-20,t,d*.58,d*.25,1.2);
  // sweep highlight once tinned
  const sw=seg(p,.78,.9);if(sw>0&&sw<1)glow(x-100+sw*120,y-sw*40,70,[255,255,255],.5*Math.sin(Math.PI*sw));
  // no sandpaper
  const np=seg(p,.85,.95);
  if(np>0){ctx.save();ctx.globalAlpha=np;ctx.translate(300,760);ctx.rotate(-.15);
    ctx.fillStyle='#b89a6a';roundRect(-70,-50,140,100,10);ctx.fill();
    for(let i=0;i<120;i++){ctx.fillStyle=`rgba(60,40,20,${.4+rnd(i)*.4})`;ctx.fillRect(-64+rnd(i+1)*128,-44+rnd(i+2)*88,3,3);}
    ctx.restore();checkMark(370,710,np,false);}
  label(L(0),760,780,sx+40,sy-40,seg(p,.15,.3));
},
// 4 que es el flux
(p,t,d)=>{
  const ty=1080,cx=540;
  const b=pcb(cx,ty);
  const clean=eOut(seg(p,.5,.85));
  pad(cx,ty,300,{ox:1-clean,shine:clean});
  pin(cx,ty-330,ty+100);
  // flux drop
  const drop=seg(p,.12,.3), spread=eOut(seg(p,.3,.5));
  if(drop>0&&drop<1){ctx.fillStyle='rgba(255,180,70,.9)';ctx.beginPath();ctx.ellipse(cx-90,lerp(ty-420,ty-26,eOut(drop)),14,20,0,0,7);ctx.fill();}
  if(spread>0){ctx.fillStyle=`rgba(255,180,70,${.45-.2*clean})`;ctx.beginPath();ctx.ellipse(cx,ty-16,150*spread,10+6*(1-spread),0,0,7);ctx.fill();
    ctx.fillStyle='rgba(255,240,200,.5)';ctx.beginPath();ctx.ellipse(cx-40,ty-21,70*spread,3,0,0,7);ctx.fill();}
  // heat + bubbles
  const ht=seg(p,.45,.9);
  if(ht>0){glow(cx,ty-10,260,[255,130,50],.35*Math.sin(Math.PI*ht));
    for(let i=0;i<16;i++){const ph=((t*1.5+rnd(i))%1);const x=cx-130+rnd(i+7)*260;ctx.strokeStyle=`rgba(255,230,190,${.6*(1-ph)*ht})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,ty-20-ph*30,3+ph*6,0,7);ctx.stroke();}
    smoke(cx,ty-40,t,d*.5,d*.4,.9,1.3);}
  label(L(0),300,1260,cx-100,ty-12,seg(p,.05,.2)*(1-seg(p,.75,.85)));
  label(L(1),790,1260,cx+90,ty-14,seg(p,.32,.45));
},
// 5 pelicula fina
(p,t,d)=>{
  const ty=1080,cx=540;
  pcb(cx,ty);pad(cx,ty,300,{shine:.3});pin(cx,ty-330,ty+100);
  const film=eOut(seg(p,.25,.65));
  if(film>0){const x0=cx-150,w=300*film;ctx.fillStyle='rgba(255,190,90,.38)';roundRect(x0,ty-22,w,8,4);ctx.fill();ctx.fillStyle='rgba(255,250,220,.6)';ctx.fillRect(x0+4,ty-21,Math.max(0,w-8),2);}
  const pinf=eOut(seg(p,.7,.9));
  if(pinf>0){ctx.fillStyle='rgba(255,190,90,.35)';roundRect(cx-15,ty-16-120*pinf,30,120*pinf,8);ctx.fill();}
  // pen path
  const ent=eOut(seg(p,0,.22));
  let px=lerp(1150,cx-150,ent),py=lerp(500,ty-26,ent);
  if(p>.25){px=lerp(cx-150,cx+150,film);}
  if(p>.66){const k=eOut(seg(p,.66,.72));px=lerp(cx+150,cx+30,k);py=lerp(ty-26,ty-110,k);}
  if(p>.7){py=lerp(ty-110,ty-80,Math.sin(seg(p,.7,.9)*Math.PI*3)*.5+.5);}
  if(p>.92){const k=eOut(seg(p,.92,1));px+=k*300;py-=k*300;}
  fluxPen(px,py,2.3,0);
  label(L(0),300,1270,cx-110,ty-10,seg(p,.3,.45));
  label(L(1),820,640,cx+16,ty-200,seg(p,.75,.88),'#8fd0ff');
},
// 6 calienta la union
(p,t,d)=>{
  const ty=1080,cx=540;
  pcb(cx,ty);pad(cx,ty,300,{shine:.4});pin(cx,ty-330,ty+100);
  const ent=eOut(seg(p,0,.3));
  const ix=lerp(1200,cx+18,ent), iy=lerp(700,ty-22,ent);
  const heat=seg(p,.3,.6);
  // heat rings
  if(heat>0){for(let k=0;k<3;k++){const ph=((t*.9+k/3)%1);ctx.strokeStyle=`rgba(255,150,70,${.5*(1-ph)*heat})`;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,ty-12,40+ph*200,10+ph*50,0,0,7);ctx.stroke();}
    glow(cx,ty-20,200,[255,120,40],.45*heat);}
  ctx.save();ctx.translate(ix,iy);ctx.rotate(2.45);iron({coat:1,heat:1,t,scale:.95});ctx.restore();
  const wire=eOut(seg(p,.55,.85));
  solderWire(lerp(-100,180,wire),lerp(620,860,wire),lerp(150,cx-26,wire),lerp(780,ty-28,wire),20);
  label(L(0),300,1270,cx-60,ty-10,seg(p,.2,.35));
  shimmer(cx,ty-60,t,heat);
},
// 7 mira como fluye
(p,t,d)=>{
  const ty=1080,cx=540;
  pcb(cx,ty);pad(cx,ty,300,{shine:.4});pin(cx,ty-330,ty+100);
  const grow=eOut(seg(p,.05,.5));
  const cool=seg(p,.55,.95);
  fillet(cx,ty-14,grow,1-cool,300);
  const lift=eOut(seg(p,.45,.6));
  ctx.save();ctx.translate(cx+18+lift*260,ty-22-lift*320);ctx.rotate(2.45);iron({coat:1,heat:1,t,scale:.95});ctx.restore();
  const wr=eOut(seg(p,.3,.5));
  solderWire(lerp(180,-120,wr),lerp(860,640,wr),lerp(cx-26,150,wr),lerp(ty-28,780,wr),20);
  smoke(cx,ty-80,t,d*.05,d*.5,1);
  // cooling timer ring
  if(cool>0){ctx.save();ctx.globalAlpha=Math.min(1,cool*4);ctx.strokeStyle='rgba(143,208,255,.25)';ctx.lineWidth=10;ctx.beginPath();ctx.arc(220,760,56,0,7);ctx.stroke();
    ctx.strokeStyle='#8fd0ff';ctx.beginPath();ctx.arc(220,760,56,-Math.PI/2,-Math.PI/2+Math.PI*2*cool);ctx.stroke();
    ctx.fillStyle='#8fd0ff';ctx.font='800 34px "Inter Display"';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('❄',220,762);ctx.restore();}
  label(L(0),320,1270,cx-120,ty-14,seg(p,.4,.55));
},
// 8 flux por dentro
(p,t,d)=>{
  const cy=960;
  const ent=eOut(seg(p,0,.3));
  const x1=lerp(1300,760,ent);
  const z=1+eOut(seg(p,.45,.8))*.5;
  ctx.save();ctx.translate(x1,cy);ctx.scale(z,z);
  // cylinder body
  const R=90;
  ctx.fillStyle=cylGrad(-R,R,[[0,'#3c4148'],[.25,'#c7ced6'],[.36,'#ffffff'],[.6,'#8e959e'],[1,'#25282c']]);
  ctx.fillRect(-900,-R,900,R*2);
  // end cap ellipse (cross-section)
  ctx.fillStyle='#b8c0c9';ctx.beginPath();ctx.ellipse(0,0,R*.42,R,0,0,7);ctx.fill();
  const g=ctx.createRadialGradient(-8,-10,2,0,0,R);g.addColorStop(0,'#eef2f6');g.addColorStop(1,'#8b939c');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,R*.4,R*.96,0,0,7);ctx.fill();
  const core=seg(p,.3,.5);
  ctx.fillStyle=`rgba(255,170,60,${core})`;ctx.beginPath();ctx.ellipse(0,0,R*.16*eBack(core),R*.36*eBack(core),0,0,7);ctx.fill();
  ctx.restore();
  if(core>0) glow(x1,cy,120*z,[255,160,60],.5*core*(0.85+.15*Math.sin(t*5)));
  label(L(0),620,1260,x1,cy+20,seg(p,.4,.55));
  // "+ more only if needed" : small flux drop appearing
  const more=seg(p,.75,.9);if(more>0){ctx.save();ctx.globalAlpha=more;ctx.fillStyle='rgba(255,180,70,.9)';ctx.beginPath();ctx.arc(280,760,26,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 40px "Inter Display"';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+',280,762);ctx.restore();}
},
// 9 revisa el calor
(p,t,d)=>{
  const ty=1080,cx=540;
  pcb(cx,ty);pad(cx,ty,300,{shine:.4});pin(cx,ty-330,ty+100);
  const wrong=p<.45;
  const k=eOut(seg(p,.4,.55));
  const ix=lerp(cx+40,cx+18,k), iy=lerp(ty-200,ty-22,k);
  // heat spread
  const pinHeat=eOut(seg(p,.05,.25)), padHeat=eOut(seg(p,.55,.8));
  ctx.save();ctx.globalCompositeOperation='lighter';
  const hg=ctx.createLinearGradient(0,ty-330,0,ty);hg.addColorStop(0,'rgba(255,90,30,0)');hg.addColorStop(1,`rgba(255,110,40,${.45*pinHeat})`);
  ctx.fillStyle=hg;ctx.fillRect(cx-13,ty-330,26,330);
  if(padHeat>0){const pg=ctx.createRadialGradient(cx,ty-8,0,cx,ty-8,170*padHeat);pg.addColorStop(0,'rgba(255,120,40,.6)');pg.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=pg;ctx.fillRect(cx-180,ty-40,360,60);}
  ctx.restore();
  if(wrong){solderBall(cx-34,ty-150+Math.sin(t*9)*2,22*eBack(seg(p,.15,.3)),.2);}
  else{fillet(cx,ty-14,eOut(seg(p,.7,.95)),.3,300);}
  ctx.save();ctx.translate(ix,iy);ctx.rotate(2.45);iron({coat:1,heat:1,t,scale:.95});ctx.restore();
  label(L(0),280,1270,cx-110,ty-10,seg(p,.05,.18));
  label(L(1),800,1270,cx+8,ty+60,seg(p,.1,.23),'#8fd0ff');
  checkMark(880,700,seg(p,.25,.35)*(1-seg(p,.42,.48)),false);
  checkMark(880,700,seg(p,.82,.92),true);
},
// 10 protege la punta
(p,t,d)=>{
  const coat=eOut(seg(p,.1,.5));
  ctx.save();ctx.translate(850,960);ctx.rotate(-.06);
  iron({coat,heat:lerp(.8,.2,seg(p,.6,1)),t,scale:1.15});
  // extra thick blob coat
  if(coat>0){ctx.fillStyle=`rgba(235,240,245,${.9*coat})`;ctx.beginPath();ctx.ellipse(-60,0,90*coat,30*coat,0,0,7);ctx.fill();
    ctx.fillStyle=`rgba(255,255,255,${.8*coat})`;ctx.beginPath();ctx.ellipse(-70,-14,60*coat,6,0,0,7);ctx.fill();}
  ctx.restore();
  const wf=seg(p,.05,.2)*(1-seg(p,.45,.55));
  if(wf>0)solderWire(1000,600,lerp(1000,830,eOut(wf)),lerp(600,930,eOut(wf)),18);
  smoke(820,930,t,d*.1,d*.35,1);
  oxyParticles(860,950,t,seg(p,.5,.62),1);
  label(L(0),520,1210,760,990,seg(p,.4,.55));
  // shield arc
  const sh=seg(p,.6,.75);if(sh>0){ctx.save();ctx.strokeStyle=`rgba(143,208,255,${.6*sh*(0.7+.3*Math.sin(t*4))})`;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(770,950,150,90,0,0,7);ctx.stroke();ctx.restore();}
},
];
