import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("¿Tu celular *ya no carga*… o solo carga si *mueves el cable*?","Phone *won't charge*… or only charges if you *wiggle the cable*?"),
("Antes de comprar otro cargador, *alumbra* adentro del *puerto*.","Before you buy a new charger, *shine a light* into the *port*."),
("En el bolsillo entra *pelusa*, y cada vez que conectas, la *aplastas* más al fondo.","Pocket *lint* gets in, and every time you plug in, you *pack it* deeper."),
("Con los meses se forma una *capa dura*, y el conector *ya no entra completo*.","Over the months it turns into a *hard layer*, and the plug *can't go all the way in*."),
("*Apágalo* y usa un *palillo de madera*. Nunca *metal*: raya o hace *corto*.","*Power it off* and use a *wooden toothpick*. Never *metal*: it scratches or *shorts*."),
("Raspa *suave* desde el fondo, y saca la pelusa *hacia afuera*.","Scrape *gently* from the bottom, and pull the lint *out*."),
("Mira *todo* lo que había *adentro*.","Look at *everything* that was *in there*."),
("Ahora el conector entra *hasta el fondo*… y *vuelve a cargar*.","Now the plug goes *all the way in*… and it *charges again*."),
("Si aun así no carga, ahí sí revisa el *cable* o el *cargador*.","Still not charging? Then check the *cable* or the *charger*."),
("Tu bolsillo es una *fábrica de pelusa*: revisa el puerto *de vez en cuando*.","Your pocket is a *lint factory*: check that port *once in a while*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"), dict(img="02.png"),
 dict(code="lintCompress",count=L("conexión #","plug-in #"),lab=L("PELUSA APLASTADA","PACKED LINT")),
 dict(code="plugGap",gap=L("NO ENTRA COMPLETO","CAN'T GO ALL THE WAY"),bad=L("contactos sin tocarse","contacts not touching")),
 dict(code="woodVsMetal",off=L("APÁGALO","POWER OFF"),wood=L("MADERA","WOOD"),metal=L("METAL","METAL"),why=L("raya · hace corto","scratches · shorts")),
 dict(img="03.png"), dict(img="04.png"),
 dict(code="plugSeated",full=L("HASTA EL FONDO","ALL THE WAY IN")),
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
