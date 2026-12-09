import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("¿Soldar un chip con *pines diminutos*… sin microscopio? Es más *fácil* de lo que crees.","Soldering a chip with *tiny pins*… without a microscope? It's *easier* than you think."),
("El secreto no es la *punta fina*. Es el *flux*.","The secret isn't a *fine tip*. It's *flux*."),
("Primero fija el chip soldando *una esquina*, y revisa que los pines queden *alineados*.","First, tack down *one corner*, and check that every pin is *lined up*."),
("Ahora cubre los pines con *bastante flux*.","Now cover the pins with *plenty of flux*."),
("Pon una gota de estaño en la punta y *arrástrala* despacio por la fila.","Put a bead of solder on the tip and *drag it* slowly along the row."),
("El flux baja la *tensión superficial*: el estaño se pega al *metal*, no al plástico.","Flux lowers *surface tension*: solder sticks to the *metal*, not the plastic."),
("Así cada pin se lleva *justo lo que necesita*, y el resto sigue con la punta.","So each pin takes *just what it needs*, and the rest rides along with the tip."),
("¿Quedó un *puente*? Más flux y vuelve a pasar… o usa *malla desoldadora*.","Got a *bridge*? More flux and pass again… or use *solder wick*."),
("Limpia el flux con *alcohol isopropílico*… y revisa con *lupa*.","Clean off the flux with *isopropyl alcohol*… and inspect with a *magnifier*."),
("Listo: *48 pines* en *un minuto*. Lo difícil, *fácil*.","Done: *48 pins* in *one minute*. Hard made *easy*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"), dict(img="02.png"),
 dict(code="tackCorner",corner=L("1 ESQUINA","1 CORNER"),aligned=L("PINES ALINEADOS","PINS ALIGNED")),
 dict(code="fluxCoat",flux=L("FLUX","FLUX")),
 dict(img="03.png"),
 dict(code="surfaceTension",without=L("SIN FLUX","NO FLUX"),**{"with":L("CON FLUX","WITH FLUX")},badTxt=L("puente entre pines","bridged pins"),okTxt=L("se pega al metal","sticks to metal")),
 dict(code="dragFlow",count=L("pines: ","pins: ")),
 dict(img="04.png"), dict(img="05.png"), dict(img="06.png"),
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
