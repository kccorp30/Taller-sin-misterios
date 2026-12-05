import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("¿Te has fijado que una pata del enchufe es *más ancha*? *No es un error*.","Ever notice one prong on your plug is *wider*? That's *not a mistake*."),
("Mucha gente la *lima* para que entre en la extensión vieja… y eso es *peligroso*.","Lots of people *file it down* to fit an old extension cord… and that's *dangerous*."),
("La angosta va al *vivo*, que trae la corriente. La ancha al *neutro*, que la regresa.","The narrow prong goes to *hot*, bringing power in. The wide one to *neutral*, carrying it back."),
("Así el enchufe solo entra de *una forma*, y la corriente llega por el *lado correcto*.","So the plug only fits *one way*, and power arrives on the *right side*."),
("En una lámpara, el *vivo* llega al *botón del fondo*, y el *neutro* a la *rosca*.","In a lamp, *hot* goes to the *button at the bottom*, and *neutral* to the *threads*."),
("Si lo inviertes, la *rosca de metal* queda *con corriente*… justo donde pones los *dedos*.","Flip it, and the *metal threads* become *live*… right where your *fingers* go."),
("Y el *interruptor* corta el vivo: apagado, el aparato queda *sin corriente* por dentro.","And the *switch* cuts the hot side: when it's off, there's *no power* inside."),
("¿Y la *tercera pata*? Es la *tierra*: te protege si un cable toca la *carcasa*.","And the round *third prong*? That's *ground*: it protects you if a wire touches the *case*."),
("Así que *nunca limes* la pata ancha, ni le *quites la tercera*.","So *never file down* the wide prong, and *never cut off* the third one."),
("Ese diseño no es un capricho: *te protege*.","That design isn't random: *it's protecting you*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"), dict(img="02.png"),
 dict(code="hotNeutral",hot=L("VIVO","HOT"),neu=L("NEUTRO","NEUTRAL"),hot2=L("angosta · trae la corriente","narrow · brings power in"),neu2=L("ancha · la regresa","wide · carries it back")),
 dict(code="plugFit",lab=L("SOLO ENTRA DE UNA FORMA","ONLY FITS ONE WAY")),
 dict(code="lampSocket",btn=L("BOTÓN = VIVO","BUTTON = HOT"),shell=L("ROSCA = NEUTRO","THREADS = NEUTRAL")),
 dict(img="03.png"), dict(img="04.png"), dict(img="05.png"),
 dict(code="nevers",n1=L("NO LIMES LA ANCHA","DON'T FILE THE WIDE ONE"),n2=L("NO QUITES LA TIERRA","DON'T REMOVE GROUND")),
 dict(img="06.png"),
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
