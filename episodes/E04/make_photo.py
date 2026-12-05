import json, sys, os
def L(es,en): return {"es":es,"en":en}
cap=[("¿Se te *mojó* el celular… y lo primero que haces es meterlo en *arroz*?","Phone got *wet*… and your first move is a bag of *rice*?"),
("Mala noticia: el arroz *casi no hace nada*.","Bad news: rice *barely does anything*."),
("En una prueba de *24 horas*, el arroz crudo sacó *menos agua* que dejarlo al *aire libre*.","In a *24-hour* test, uncooked rice pulled out *less water* than just leaving it in *open air*."),
("Y Apple advierte que los *granos y el polvo* de arroz pueden *dañar el puerto*.","And Apple warns rice *grains and dust* can get into the port and *damage it*."),
("El verdadero peligro es la *corriente*: con agua adentro, los contactos se *corroen*.","The real danger is *current*: with water inside, the contacts *corrode*."),
("Así que lo primero: *desconéctalo* y *apágalo*.","So first things first: *unplug it* and *power it off*."),
("*Golpéalo suave* contra tu mano, con el *puerto hacia abajo*.","*Tap it gently* against your hand, *port facing down*."),
("Nada de *secador*, ni *aire comprimido*, ni *hisopos* en el puerto.","No *hair dryer*, no *compressed air*, no *cotton swabs* in the port."),
("Déjalo en un lugar *seco*, donde *circule el aire*.","Leave it somewhere *dry*, with *air moving* around it."),
("Espera al menos *30 minutos* antes de cargarlo. Si sigue el aviso, *hasta un día*.","Wait at least *30 minutes* before charging. If the warning stays, *up to a day*."),
("¿Y el arroz? Mejor *para la cena*.","And the rice? Save it *for dinner*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png",cam={"from":[.5,.55,1],"to":[.5,.72,1.35]},shake={"at":.4},fx=[],screen=[{"t":"flash","at":.3}]),
 dict(img="02.png",cam={"from":[.5,.6,1],"to":[.5,.7,1.3]},fx=[],screen=[]),
 dict(code="dryTest",labels=L(["AL AIRE LIBRE","GEL DE SÍLICE","ARROZ CRUDO"],["OPEN AIR","SILICA GEL","UNCOOKED RICE"]),worst=L("EL PEOR","THE WORST"),src=L("Prueba de Gazelle, 2014 · agua retirada en 24 h","Gazelle test, 2014 · water removed in 24 h")),
 dict(img="03.png",cam={"from":[.5,.6,1],"to":[.5,.7,1.4]},fx=[],screen=[]),
 dict(code="corrosion",current=L("CORRIENTE","CURRENT"),corr=L("CORROSIÓN","CORROSION")),
 dict(img="04.png",cam={"from":[.5,.58,1],"to":[.5,.66,1.3]},fx=[],screen=[]),
 dict(img="05.png",cam={"from":[.5,.58,1],"to":[.5,.66,1.3]},fx=[],screen=[]),
 dict(code="donts",labels=L(["SECADOR","AIRE COMPRIMIDO","HISOPOS"],["HAIR DRYER","COMPRESSED AIR","COTTON SWABS"])),
 dict(img="06.png",cam={"from":[.5,.58,1],"to":[.5,.66,1.25]},fx=[],screen=[]),
 dict(code="waitTimer",short=L("30 MIN","30 MIN"),long=L("HASTA 24 H","UP TO 24 H"),note=L("si sigue el aviso de líquido","if the liquid warning stays")),
 dict(code="riceDinner",chip=L("PARA LA CENA","FOR DINNER")),
]
# efectos sobre las imágenes (se completan cuando llegan las fotos)
FXIMG = json.load(open(os.path.join(os.path.dirname(__file__),"fx_img.json"))) if os.path.exists(os.path.join(os.path.dirname(__file__),"fx_img.json")) else {}
out=[]
for i,(s,(es,en)) in enumerate(zip(S,cap),1):
  if not IMG and "img" in s: continue
  s=dict(s); s.setdefault("fx",[]); s.setdefault("screen",[])
  if s.get("img") in FXIMG: s.update(FXIMG[s["img"]])
  s["es"]={"audio":f"audio/ES_{i:02d}.mp3","caption":es}; s["en"]={"audio":f"audio/EN_{i:02d}.mp3","caption":en}
  out.append(s)
json.dump({"scenes":out,"outro":{"es":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"],"en":["WAS THIS HELPFUL?","Follow for more bench tips"]}},open(os.path.join(os.path.dirname(__file__),"photo.json"),"w"),ensure_ascii=False,indent=1)
print(len(out),"escenas")
