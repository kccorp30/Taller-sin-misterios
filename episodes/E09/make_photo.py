import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("¿Tu cremallera se *abre sola*… justo *detrás del cierre*?","Does your zipper *split open*… right *behind the slider*?"),
("No la botes: casi nunca son los *dientes*, es el *cursor*.","Don't toss it: it's rarely the *teeth*, it's the *slider*."),
("Por dentro, el cursor es una *cuña* que va *juntando* los dientes.","Inside, the slider is a *wedge* that *presses* the teeth together."),
("Con el uso, sus placas se *abren* un poquito… y ya *no aprieta*.","With use, its plates *spread* a tiny bit… and it *stops gripping*."),
("Baja el cursor hasta el *inicio* y apriétalo *suave* con un *alicate*.","Slide it all the way *down* and squeeze it *gently* with *pliers*."),
("Primero un *lado*, luego el *otro*, *parejo*.","First one *side*, then the *other*, *evenly*."),
("¡Ojo! Si aprietas *mucho*, se *traba* o se *parte*.","Careful! Squeeze *too hard* and it *jams* or *cracks*."),
("Pruébala. Si todavía se abre, dale *otro apretón* mínimo.","Test it. If it still splits, give it *one more* tiny squeeze."),
("Y si además *se pega*, pásale *grafito de lápiz* a los dientes.","And if it also *sticks*, rub some *pencil graphite* on the teeth."),
("Listo: tu chaqueta *revivió*… por *cero pesos*.","Done: your jacket is *back to life*… for *zero dollars*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"), dict(img="02.png"),
 dict(code="sliderWedge",wedge=L("CUÑA","WEDGE"),closed=L("DIENTES TRABADOS","TEETH LOCKED")),
 dict(code="sliderGap",plates=L("PLACAS ABIERTAS","PLATES SPREAD"),split=L("SE ABRE DETRÁS","SPLITS BEHIND")),
 dict(img="03.png"),
 dict(code="squeezeSides",side1=L("LADO 1","SIDE 1"),side2=L("LADO 2","SIDE 2"),soft=L("SUAVE · PAREJO","GENTLE · EVEN")),
 dict(img="04.png"),
 dict(code="zipperLocked",ok=L("YA NO SE ABRE","NO MORE SPLITTING")),
 dict(img="05.png"), dict(img="06.png"),
]
FX = json.load(open(os.path.join(D,"fx_img.json"))) if os.path.exists(os.path.join(D,"fx_img.json")) else {}
out=[]
for i,(s,(es,en)) in enumerate(zip(S,cap),1):
  if not IMG and "img" in s: continue
  s=dict(s); s.update(FX.get(s.get("img"),{})); s.setdefault("fx",[]); s.setdefault("screen",[])
  if "img" in s: s.setdefault("cam",{"from":[.5,.58,1],"to":[.5,.64,1.25]})
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":es}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":en}
  out.append(s)
json.dump({"scenes":out,"outro":{"es":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"],"en":["WAS THIS HELPFUL?","Follow for more bench tips"]}},open(os.path.join(D,"photo.json"),"w"),ensure_ascii=False,indent=1)
print(len(out),"escenas")
