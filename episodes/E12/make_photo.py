import json, os
D=os.path.dirname(os.path.abspath(__file__))
ES=["¡Así se quita el estaño como un *profesional*!",
"Esto es *malla para desoldar*: hilos de cobre trenzados.",
"Ponle un poquito de *flux* a la punta.",
"Apóyala sobre el estaño, y *calienta encima* con el cautín.",
"El estaño se derrite… y la malla lo *chupa como una esponja*.",
"Corta la *punta usada*, y repite si hace falta.",
"Pads *limpios*, listos para soldar otra vez."]
EN=["This is how *pros* remove solder!",
"This is *desoldering braid*: woven copper strands.",
"Add a little *flux* to the tip.",
"Lay it on the solder, and *heat it from above* with your iron.",
"The solder melts… and the braid *soaks it up like a sponge*.",
"Snip off the *used tip*, and repeat if needed.",
"*Clean pads*, ready to solder again."]
L=lambda es,en:{"es":es,"en":en}
c=lambda n,**k: dict(img=f"{n}.png",clip=n,fps=24,cam={"from":[.5,.5,1],"to":[.5,.5,1.02]},**k)
S=[dict(img="04.png",clip="Hs",fps=24,cam={"from":[.5,.55,1.18],"to":[.5,.55,1.0]},screen=[{"t":"flash","at":0},{"t":"chip","text":L("MALLA PARA DESOLDAR","DESOLDERING BRAID"),"at":.2}]),
   c("02"), c("03"), c("04"),
   dict(img="04.png",clip="H5",fps=24,cam={"from":[.5,.55,1.0],"to":[.5,.55,1.1]}),
   dict(img="05.png",clip="C",fps=24,cam={"from":[.5,.5,1],"to":[.5,.5,1.02]}), c("06",screen=[{"t":"chip","text":L("✓ SIN PUENTES","✓ NO BRIDGES"),"at":.4}])]
out=[]
for i,s in enumerate(S,1):
  s.setdefault("fx",[]); s.setdefault("screen",[])
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":ES[i-1]}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":EN[i-1]}
  out.append(s)
sfx=[{"file":"sfx/sizzle.mp3","scene":0,"at":0,"vol":.55},{"file":"sfx/spool.mp3","scene":1,"at":.1,"vol":.45},
     {"file":"sfx/flux.mp3","scene":2,"at":.3,"vol":.5},{"file":"sfx/sizzle.mp3","scene":3,"at":.3,"vol":.45},
     {"file":"sfx/sizzle.mp3","scene":4,"at":0,"vol":.5},{"file":"sfx/snip.mp3","scene":5,"at":1.2,"vol":.75},
     {"file":"sfx/chime.mp3","scene":6,"at":.3,"vol":.45}]
json.dump({"scenes":out,"sfx":sfx,"outro":{"es":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"],"en":["WAS THIS HELPFUL?","Follow for more bench tips"]}},open(os.path.join(D,"photo.json"),"w"),ensure_ascii=False,indent=1)
