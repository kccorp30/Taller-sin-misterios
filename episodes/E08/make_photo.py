import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("¿Tu nevera *no enfría bien*… y el motor *no para* de sonar?","Fridge *not cooling* well… and the motor *never stops* running?"),
("Haz la *prueba del billete*: cierra la puerta sobre él, con la mitad *afuera*.","Try the *dollar bill test*: close the door on it, with half *sticking out*."),
("Jálalo. Si sale *fácil*, el empaque *no está sellando*.","Pull it. If it slides out *easily*, the gasket *isn't sealing*."),
("Por esa rendija se escapa el *frío* todo el día.","That gap leaks *cold air* all day long."),
("Entra *aire caliente*, el motor *no descansa*… y lo pagas en la *factura de la luz*.","*Warm air* gets in, the motor *never rests*… and you pay for it on your *power bill*."),
("Pruébalo en *varios puntos*: arriba, abajo y a los *lados*.","Test *several spots*: top, bottom and both *sides*."),
("Muchas veces solo está *sucio*: límpialo con *agua tibia y jabón*.","A lot of times it's just *dirty*: clean it with *warm soapy water*."),
("Si está *aplastado*, un poco de *calor* con el secador le devuelve la forma.","If it's *flattened*, a little *heat* from a hair dryer brings its *shape* back."),
("Si está *roto o rajado*, toca *cambiarlo*: es un repuesto *barato*.","If it's *torn or cracked*, *replace it*: it's a *cheap* part."),
("Ahora el billete *no sale*… y tu nevera *vuelve a enfriar*.","Now the bill *won't budge*… and your fridge *cools again*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"),
 dict(code="fridgeBill",door=L("PUERTA","DOOR"),fridge=L("NEVERA","FRIDGE"),bill=L("BILLETE","BILL"),half=L("MITAD AFUERA","HALF STICKING OUT")),
 dict(code="fridgePull",ok=L("SELLA BIEN","SEALS TIGHT"),bad=L("NO SELLA","LEAKING")),
 dict(img="02.png"),
 dict(code="warmAir",warm=L("AIRE CALIENTE","WARM AIR"),cold=L("FRÍO","COLD"),motor=L("MOTOR SIN DESCANSO","MOTOR NEVER RESTS"),bill=L("FACTURA","BILL")),
 dict(code="testPoints",top=L("ARRIBA","TOP"),bottom=L("ABAJO","BOTTOM"),left=L("LADO","SIDE"),right=L("LADO","SIDE")),
 dict(img="03.png"), dict(img="04.png"), dict(img="05.png"), dict(img="06.png"),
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
