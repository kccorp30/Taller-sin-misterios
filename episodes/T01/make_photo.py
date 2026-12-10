import json, os
D=os.path.dirname(os.path.abspath(__file__))
ES=["¿Tu celular *no carga* en el cargador inalámbrico… o se *calienta muchísimo*?",
"La respuesta la encontró un hombre hace *más de cien años*… fabricando *rayos*.",
"*Nikola Tesla* encendía bombillos *sin ningún cable*, usando campos magnéticos.",
"Tu cargador hace lo mismo: una *bobina* crea un campo… y *otra bobina* dentro de tu celular lo recibe.",
"Pero ese campo solo alcanza *unos milímetros*… y las bobinas tienen que quedar *centradas*.",
"Si tu forro tiene una *placa de metal*, el campo *calienta el metal*… en vez de cargar.",
"La solución: *centra el celular*, quita *forros gruesos o con metal*… y no lo cargues *debajo de la almohada*.",
"Tesla soñaba con *energía sin cables* para todo el mundo… y estuvo *muy cerca*.",
"Próximo episodio: ¿por qué tu enchufe y tu celular usan *corrientes distintas*?"]
EN=["Your phone *won't charge* on the wireless pad… or it gets *really hot*?",
"The answer was found by a man *over a hundred years ago*… while making *lightning*.",
"*Nikola Tesla* lit up lamps *without a single wire*, using magnetic fields.",
"Your charger does the same: one *coil* creates a field… and *another coil* inside your phone picks it up.",
"But that field only reaches *a few millimeters*… and the coils have to *line up*.",
"If your case has a *metal plate*, the field *heats the metal*… instead of charging.",
"The fix: *center your phone*, remove *thick or metal cases*… and never charge it *under your pillow*.",
"Tesla dreamed of *wireless power* for the whole world… and he came *very close*.",
"Next episode: why do your outlet and your phone use *different kinds of current*?"]
def L(es,en): return {"es":es,"en":en}
cam=lambda a,b:{"from":a,"to":b}
S=[dict(img="01.png",cam=cam([.5,.55,1],[.5,.5,1.2]),screen=[{"t":"flash","at":0}],
        fx=[{"t":"label","x":.5,"y":.5,"lx":.3,"ly":.72,"text":L("¡CALIENTE!","TOO HOT!"),"at":.8,"col":"#ff8a7a"}]),
   dict(img="02.png",clip="02",fps=24,cam=cam([.5,.5,1],[.5,.5,1.02]),overlay="teslaTitle"),
   dict(img="03.png",clip="03",fps=24,cam=cam([.5,.5,1],[.5,.5,1.02]),
        screen=[{"t":"chip","text":L("SIN CABLES · 1891","NO WIRES · 1891"),"at":.6}]),
   dict(code="coilField",tx=L("BOBINA DEL CARGADOR","CHARGER COIL"),rx=L("BOBINA DEL CELULAR","PHONE COIL")),
   dict(code="coilAlign",mm=L("ALCANCE: POCOS MILÍMETROS","RANGE: A FEW MILLIMETERS"),bad=L("DESCENTRADO","OFF-CENTER"),ok=L("CENTRADO = CARGA","CENTERED = CHARGING")),
   dict(img="04.png",cam=cam([.5,.5,1],[.54,.47,1.25]),
        fx=[{"t":"ring","x":.54,"y":.47,"r":.12,"at":.5,"col":"#ff8a7a"},
            {"t":"label","x":.54,"y":.52,"lx":.32,"ly":.74,"text":L("PLACA DE METAL","METAL PLATE"),"at":.9,"col":"#ff8a7a"}]),
   dict(img="05.png",cam=cam([.5,.6,1],[.5,.6,1.15]),
        screen=[{"t":"chip","text":L("CENTRADO · SIN FORRO GRUESO","CENTERED · NO THICK CASE"),"at":.5}]),
   dict(img="06.png",cam=cam([.5,.6,1],[.5,.45,1.15])),
   dict(code="nextEp",next=L("PRÓXIMO EPISODIO","NEXT EPISODE"),ac=L("ALTERNA","AC"),dc=L("CONTINUA","DC"))]
out=[]
for i,s in enumerate(S,1):
  s.setdefault("fx",[]); s.setdefault("screen",[])
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":ES[i-1]}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":EN[i-1]}
  out.append(s)
json.dump({"scenes":out,"tTitle":{"es":["TESLA","EN TU CASA","EPISODIO 1 · EL CARGADOR SIN CABLES"],"en":["TESLA","IN YOUR HOME","EPISODE 1 · THE WIRELESS CHARGER"]},
  "outro":{"es":["¿QUÉ INVENTO EXPLICAMOS?","Déjalo en comentarios"],"en":["WHICH INVENTION NEXT?","Tell us in the comments"]}},
  open(os.path.join(D,"photo.json"),"w"),ensure_ascii=False,indent=1)
