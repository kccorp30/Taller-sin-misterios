import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("¿Una pila te dice si está *gastada*… con solo *dejarla caer*?","Can a battery tell you it's *used*… just by *dropping it*?"),
("Suéltala *de pie*, desde unos *centímetros*.","Drop it *upright*, from just a *couple of inches*."),
("Si cae *seca*, está nueva. Si *rebota*… ya la usaron.","If it lands with a *thud*, it's new. If it *bounces*… it's been used."),
("Por dentro hay *zinc*. Al gastarse se vuelve *óxido de zinc*, y la pila *rebota más*.","Inside there's *zinc*. As it drains it turns into *zinc oxide*, and it gets *bouncier*."),
("El mismo material que hace *rebotar* algunas *pelotas de golf*.","The same stuff added to some *golf balls* to make them *bounce*."),
("Pero *ojo*: el rebote sube rápido… y luego *se estanca*.","But here's the *catch*: the bounce rises fast… then *levels off*."),
("Una pila que rebota *no está muerta*: solo *ya no es nueva*.","A bouncing battery *isn't dead*: it's just *not new*."),
("Para saberlo *de verdad*, mídela con un *multímetro*.","To *really* know, check it with a *multimeter*."),
("Una nueva marca cerca de *1,5 voltios*. Si marca mucho menos, ya está *débil*.","A fresh one reads about *1.5 volts*. Much lower, and it's getting *weak*."),
("Y cuando ya no sirva: al *reciclaje*, no a la basura.","And when it's done: *recycle it*, don't trash it.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"), dict(img="02.png"),
 dict(code="dropTest",newL=L("NUEVA","NEW"),usedL=L("USADA","USED"),thud=L("¡toc!","thud!"),boing=L("¡boing!","boing!")),
 dict(code="zincCut",zinc=L("ZINC","ZINC"),brass=L("LATÓN","BRASS"),oxide=L("ÓXIDO DE ZINC","ZINC OXIDE"),bounce=L("REBOTE","BOUNCE")),
 dict(img="03.png"),
 dict(code="bounceCurve",y=L("REBOTE","BOUNCE"),x=L("CARGA","CHARGE"),still=L("aún tiene carga","still has charge"),same=L("rebota igual","bounces the same")),
 dict(img="04.png"), dict(img="05.png"),
 dict(code="voltmeter",dec=L(",","."),fresh=L("NUEVA","FRESH"),weak=L("GASTADA","WEAK")),
 dict(img="06.png"),
]
FX = json.load(open(os.path.join(D,"fx_img.json"))) if os.path.exists(os.path.join(D,"fx_img.json")) else {}
out=[]
for i,(s,(es,en)) in enumerate(zip(S,cap),1):
  if not IMG and "img" in s: continue
  s=dict(s); s.update(FX.get(s.get("img"),{})); s.setdefault("fx",[]); s.setdefault("screen",[])
  if "img" in s or "clip" in s: s.setdefault("cam",{"from":[.5,.58,1],"to":[.5,.64,1.25]})
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":es}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":en}
  out.append(s)
json.dump({"scenes":out,"outro":{"es":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"],"en":["WAS THIS HELPFUL?","Follow for more bench tips"]}},open(os.path.join(D,"photo.json"),"w"),ensure_ascii=False,indent=1)
print(len(out),"escenas")
