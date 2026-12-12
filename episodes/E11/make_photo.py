import json, os
D=os.path.dirname(os.path.abspath(__file__))
ES=["¡Aprende a reparar *pistas rotas* como un *profesional*!",
"Una *pista* es el cable de cobre que lleva la *corriente* en la placa.",
"Con una lupa la ves: el cobre está *cortado*, y la corriente *ya no pasa*.",
"Primero, raspa con una cuchilla el *barniz verde* en los dos extremos, hasta ver el *cobre brillante*.",
"Ponle un poquito de *estaño* a cada extremo.",
"Ahora, un *hilo de cobre* finito: puede ser un *pelito de un cable viejo*.",
"Lo apoyas sobre los dos extremos y lo *sueldas*: primero un lado, y luego el otro.",
"Con el multímetro en *continuidad*: si *pita*, la corriente vuelve a pasar.",
"Cúbrelo con *esmalte de uñas transparente*… y listo: la placa *revive*."]
EN=["Learn to repair *broken traces* like a *pro*!",
"A *trace* is the copper wire that carries the *current* across the board.",
"Under a magnifier you can see it: the copper is *cut*, and the current *can't get through*.",
"First, scrape the *green coating* off both ends with a blade, until you see *shiny copper*.",
"Add a tiny bit of *solder* to each end.",
"Now grab a *thin copper wire*: a single strand from an *old cable* works.",
"Lay it across both ends and *solder it*: one side first, then the other.",
"Set your multimeter to *continuity*: if it *beeps*, the current flows again.",
"Cover it with *clear nail polish*… and that's it: the board is *back to life*."]
L=lambda es,en:{"es":es,"en":en}
cam=lambda a,b:{"from":a,"to":b}
S=[dict(img="01.png",clip="01",fps=24,cam=cam([.5,.5,1],[.5,.5,1.02]),screen=[{"t":"flash","at":0}]),
   dict(code="traceRepair",mode="flow",a=L("PISTA DE COBRE","COPPER TRACE"),b=L("LLEVA LA CORRIENTE","CARRIES THE CURRENT")),
   dict(code="traceRepair",mode="broken",a=L("PISTA CORTADA","BROKEN TRACE"),b=L("LA CORRIENTE NO PASA","NO CURRENT")),
   dict(img="02.png",cam=cam([.5,.55,1],[.5,.56,1.2]),fx=[{"t":"label","x":.5,"y":.56,"lx":.3,"ly":.76,"text":L("COBRE BRILLANTE","SHINY COPPER"),"at":1.2,"col":"#F5B342"}]),
   dict(img="03.png",cam=cam([.5,.5,1],[.45,.48,1.2])),
   dict(img="04.png",cam=cam([.5,.55,1],[.5,.56,1.2]),fx=[{"t":"label","x":.5,"y":.55,"lx":.3,"ly":.72,"text":L("HILO DE COBRE","COPPER STRAND"),"at":1,"col":"#F5B342"}]),
   dict(img="05.png",clip="05",fps=24,cam=cam([.5,.5,1],[.5,.5,1.02])),
   dict(img="06.png",clip="06",fps=24,cam=cam([.5,.5,1],[.5,.5,1.02]),screen=[{"t":"chip","text":L("¡PIIIP! = HAY CONTINUIDAD","BEEP! = CONTINUITY"),"at":.8}]),
   dict(code="traceRepair",mode="fixed",a=L("PUENTE + ESMALTE","BRIDGE + NAIL POLISH"),b=L("LA PLACA REVIVE","BOARD IS BACK"))]
out=[]
for i,s in enumerate(S,1):
  s.setdefault("fx",[]); s.setdefault("screen",[])
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":ES[i-1]}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":EN[i-1]}
  out.append(s)
json.dump({"scenes":out,"outro":{"es":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"],"en":["WAS THIS HELPFUL?","Follow for more bench tips"]}},open(os.path.join(D,"photo.json"),"w"),ensure_ascii=False,indent=1)
