// Primitivas de dibujo del EP01 reutilizadas en las lupas
function cylGrad(y0,y1,stops){const g=ctx.createLinearGradient(0,y0,0,y1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g;}
function pad(cx,ty,pw,o={}){
  const ox=o.ox||0, shine=o.shine||0;
  const ph=16;
  ctx.fillStyle=cylGrad(ty-ph,ty,[[0,'#ffcf9a'],[.3,'#e8955a'],[.7,'#b8642e'],[1,'#6b3315']]);
  roundRect(cx-pw/2,ty-ph,pw,ph+2,5);ctx.fill();
  if(ox>0){for(let i=0;i<22;i++){const x=cx-pw/2+12+rnd(i+200)*(pw-24),y=ty-ph+3+rnd(i+300)*9;
    ctx.fillStyle=`rgba(40,28,20,${.75*ox})`;ctx.beginPath();ctx.ellipse(x,y,3+rnd(i)*6,2.5,0,0,7);ctx.fill();}}
  if(shine>0){ctx.fillStyle=`rgba(255,240,220,${.6*shine})`;ctx.fillRect(cx-pw/2+8,ty-ph+3,pw-16,3);}
}
function pin(cx,top,bottom){
  ctx.fillStyle=cylGrad(0,0,[[0,'#000']]);
  const g=ctx.createLinearGradient(cx-13,0,cx+13,0);
  g.addColorStop(0,'#4a5058');g.addColorStop(.3,'#dfe5ec');g.addColorStop(.45,'#ffffff');g.addColorStop(.7,'#8a919a');g.addColorStop(1,'#2e3238');
  ctx.fillStyle=g;roundRect(cx-13,top,26,bottom-top,6);ctx.fill();
}
function fillet(cx,py,grow,hot=0,pw=200){
  if(grow<=0)return;
  const hw=pw/2*lerp(.25,1,eOut(grow)), hh=lerp(10,120,eOut(grow));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx-hw,py+1);
  ctx.bezierCurveTo(cx-hw*.35,py-4,cx-16,py-hh*.35,cx-14,py-hh);
  ctx.lineTo(cx+14,py-hh);
  ctx.bezierCurveTo(cx+16,py-hh*.35,cx+hw*.35,py-4,cx+hw,py+1);
  ctx.closePath();
  const g=ctx.createLinearGradient(cx-hw,0,cx+hw,0);
  const a=mixc([80,86,94],[140,60,20],hot), b=mixc([235,240,245],[255,225,170],hot), c=mixc([150,156,164],[230,140,70],hot);
  g.addColorStop(0,rgb(a));g.addColorStop(.32,rgb(b));g.addColorStop(.45,rgb([255,255,255]));g.addColorStop(.6,rgb(c));g.addColorStop(1,rgb(a));
  ctx.fillStyle=g;ctx.fill();
  ctx.clip();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(cx-hw*.7,py-3);ctx.quadraticCurveTo(cx-24,py-hh*.2,cx-20,py-hh*.8);ctx.stroke();
  ctx.restore();
  if(hot>0)glow(cx,py-hh*.4,hw*1.2,[255,140,60],.35*hot);
}
function solderBall(x,y,r,hot=0){
  ctx.save();
  softShadow(x+4,y+r*0.95,r*1.1,r*0.35,0.45);
  const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);
  const c1=mixc([255,255,255],[255,230,180],hot),c2=mixc([175,182,190],[230,150,80],hot),c3=mixc([55,60,66],[110,50,20],hot);
  g.addColorStop(0,rgb(c1));g.addColorStop(.35,rgb(c2));g.addColorStop(1,rgb(c3));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r*.8,Math.PI*.15,Math.PI*.6);ctx.stroke();
  ctx.restore();
}
function softShadow(x,y,w,h,a=0.5){const g=ctx.createRadialGradient(x,y,0,x,y,w);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.translate(x,y);ctx.scale(1,h/w);ctx.translate(-x,-y);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,w,0,7);ctx.fill();ctx.restore();}
