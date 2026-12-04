import json
def L(es,en): return {"es":es,"en":en}
cap=[("¿El destornillador *gira*… y el tornillo *no se mueve*?","Your screwdriver *spins*… but the screw *won't budge*?"),
("La cruz se *redondeó*. Se *barrió*.","The cross is *rounded out*. It's *stripped*."),
("Las paredes de la cruz son *inclinadas*. Cuando aprietas fuerte, *empujan la punta* hacia afuera.","The walls of the cross are *slanted*. When you crank hard, they *push the bit* right back out."),
("Y tiene nombre: se llama *cam-out*. En las fábricas de antes, eso *protegía* el tornillo de las máquinas.","It even has a name: *cam-out*. In old factories, it actually *protected* screws from the power tools."),
("La solución está en tu cajón: una *liga ancha*.","The fix is in your junk drawer: a *wide rubber band*."),
("Ponla *plana* sobre el tornillo, y mete la punta *a través* de ella.","Lay it *flat* over the screw, and push the bit *right through* it."),
("La goma *rellena los huecos*, y le devuelve el *agarre* a la punta.","The rubber *fills the gaps*, and gives the bit its *grip* back."),
("*Empuja fuerte* hacia abajo… y gira *despacio*, hacia la *izquierda*.","*Push down hard*… and turn *slowly*, *counterclockwise*."),
("Y *sale*. Funciona mejor cuando el tornillo está *medio barrido*.","And out it *comes*. It works best when the screw is only *partly stripped*."),
("Y la próxima vez: usa la punta del *tamaño correcto*… y *empuja más* de lo que giras.","And next time: use the *right-size bit*… and *push more* than you turn.")]
S=[
 dict(cam={"from":[.5,.55,1],"to":[.44,.74,1.5]},shake={"at":1.2},
  fx=[{"t":"spin","x":.42,"y":.80,"r":.11,"sy":.4,"speed":9,"at":.3},
      {"t":"sweep","rx":.4,"ry":.55,"rw":.6,"rh":.3,"at":0,"period":2.2,"a":.3},
      {"t":"xmark","x":.62,"y":.70,"at":2.2}]),
 dict(cam={"from":[.5,.6,1],"to":[.5,.69,1.4]},
  fx=[{"t":"hud","x":.5,"y":.69,"r":.3,"sy":.98,"at":.2},{"t":"ring","x":.5,"y":.69,"r":.12,"at":.6},
      {"t":"label","x":.6,"y":.64,"lx":.74,"ly":.47,"text":L("BARRIDO","STRIPPED"),"at":1.2,"col":"#ff6a5a"}]),
 dict(cam={"from":[.5,.5,1],"to":[.5,.56,1.2]},
  fx=[{"t":"glow","x":.5,"y":.56,"r":.08,"at":.4,"col":[255,90,70]}],
  screen=[{"t":"lupa","draw":"camout","ax":.42,"ay":.55,"cx":760,"cy":1300,"r":250,"at":.8,"text":L("PAREDES INCLINADAS","SLANTED WALLS")}]),
 dict(cam={"from":[.5,.6,1],"to":[.52,.72,1.35]},
  fx=[{"t":"spin","x":.51,"y":.76,"r":.05,"sy":.4,"speed":10,"at":.3},{"t":"glow","x":.51,"y":.79,"r":.06,"at":.3},
      {"t":"sweep","rx":.55,"ry":.6,"rw":.45,"rh":.35,"at":0,"period":2.8,"a":.25},
      {"t":"label","x":.51,"y":.80,"lx":.34,"ly":.62,"text":L("PROTECCIÓN","BUILT-IN SAFETY"),"at":3.8}],
  screen=[{"t":"chip","text":"CAM-OUT","at":.5,"y":520}]),
 dict(cam={"from":[.5,.6,1],"to":[.45,.68,1.3]},
  fx=[{"t":"ring","x":.2,"y":.66,"r":.08,"at":.2},{"t":"sparkle","x":.53,"y":.62,"r":.12,"at":1.0},
      {"t":"label","x":.6,"y":.58,"lx":.62,"ly":.45,"text":L("LIGA ANCHA","WIDE RUBBER BAND"),"at":1.0}]),
 dict(cam={"from":[.5,.55,1],"to":[.49,.72,1.35]},
  fx=[{"t":"push","x":.14,"y0":.55,"y1":.67,"at":2.2},{"t":"glow","x":.49,"y":.82,"r":.06,"at":2.6},
      {"t":"label","x":.7,"y":.78,"lx":.8,"ly":.9,"text":L("LIGA","BAND"),"at":1.0,"col":"#ff8a7a"}]),
 dict(cam={"from":[.5,.55,1],"to":[.5,.64,1.25]},
  fx=[{"t":"glow","x":.5,"y":.66,"r":.12,"at":.4,"col":[255,80,60]},{"t":"sparkle","x":.5,"y":.64,"r":.15,"at":.5}],
  screen=[{"t":"lupa","draw":"rubber","ax":.62,"ay":.62,"cx":760,"cy":1450,"r":230,"at":.9,"text":L("AGARRE","GRIP")}]),
 dict(cam={"from":[.5,.55,1],"to":[.42,.68,1.3]},
  fx=[{"t":"push","x":.14,"y0":.48,"y1":.6,"at":.2},
      {"t":"spin","x":.39,"y":.80,"r":.08,"sy":.4,"dir":-1,"speed":2.5,"at":2.2,"col":"#5be37a"}],
  screen=[{"t":"chip","text":L("↺  HACIA LA IZQUIERDA","↺  COUNTERCLOCKWISE"),"at":2.2}]),
 dict(cam={"from":[.5,.55,1],"to":[.3,.6,1.35]},
  fx=[{"t":"sparkle","x":.23,"y":.47,"r":.1,"at":.2},{"t":"glow","x":.23,"y":.48,"r":.08,"at":.2},
      {"t":"check","x":.45,"y":.40,"at":.6}],
  screen=[{"t":"chip","text":L("MEJOR SI ESTÁ MEDIO BARRIDO","BEST WHEN PARTLY STRIPPED"),"at":1.6}]),
 dict(cam={"from":[.5,.58,1],"to":[.45,.66,1.2]},
  fx=[{"t":"label","x":.12,"y":.62,"lx":.12,"ly":.47,"text":"PH1","at":.8},
      {"t":"label","x":.32,"y":.62,"lx":.32,"ly":.47,"text":"PH2","at":1.1},
      {"t":"label","x":.54,"y":.62,"lx":.54,"ly":.47,"text":"PH3","at":1.4},
      {"t":"ring","x":.79,"y":.64,"r":.07,"at":1.8,"col":"#5be37a"}],
  screen=[{"t":"chip","text":L("EMPUJA  >  GIRA","PUSH  >  TURN"),"at":3.2}]),
]
out=[]
for i,(s,(es,en)) in enumerate(zip(S,cap),1):
  s=dict(img=f"{i:02d}.png",**s); s.setdefault("fx",[]); s.setdefault("screen",[])
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":es}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":en}
  out.append(s)
json.dump({"scenes":out,"outro":{"es":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"],"en":["WAS THIS HELPFUL?","Follow for more bench tips"]}},open("episodes/E03/photo.json","w"),ensure_ascii=False,indent=1)
