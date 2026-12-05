import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
def L(es,en): return {"es":es,"en":en}
cap=[("Tu ojo *no lo ve*… pero la *cámara* de tu celular, sí.","Your eyes *can't see it*… but your *phone camera* can."),
("¿El control *no funciona*? Antes de comprar pilas, haz *esta prueba*.","Remote *not working*? Before you buy batteries, *try this*."),
("El control habla con *luz infrarroja*: justo después del *rojo*, y el ojo *no la ve*.","Remotes talk with *infrared light*: just past *red*, where eyes *can't see*."),
("Cada botón manda su propio *código de parpadeos*.","Every button sends its own *code of flashes*."),
("Abre la *cámara*, apunta el control y *presiona* un botón.","Open your *camera*, aim the remote, and *press* a button."),
("El *sensor* de la cámara sí capta esa luz, y la muestra como un *destello*.","The camera *sensor* picks up that light, and shows it as a *flash*."),
("¿Nada? Usa la *cámara frontal*: muchas traseras traen *filtro infrarrojo*.","See nothing? Try the *front camera*: many rear ones have an *infrared filter*."),
("Si parpadea, el control está *bien*: revisa el TV. Si no, *cambia las pilas*.","If it flashes, the remote is *fine*: check the TV. If not, *swap the batteries*."),
("*Pilas nuevas*… y a probar otra vez.","*Fresh batteries*… and test it again."),
("Listo: ahora ya sabes *ver lo invisible*.","Done: now you can *see the invisible*.")]
IMG = "--code-only" not in sys.argv
S=[
 dict(img="01.png"),
 dict(img="02.png"),
 dict(code="spectrum",vis=L("LUZ VISIBLE","VISIBLE LIGHT"),ir=L("INFRARROJO","INFRARED")),
 dict(code="irCode",label=L("POWER = 1011 0010 …","POWER = 1011 0010 …")),
 dict(img="03.png"),
 dict(code="sensor",eye=L("TU OJO","YOUR EYE"),nothing=L("nada","nothing"),cam=L("LA CÁMARA","THE CAMERA"),flash=L("¡destello!","flash!")),
 dict(img="04.png"),
 dict(code="decision",t=L({"q":"¿SE VE EL DESTELLO?","yes":"SÍ","no":"NO","ok1":"Control OK","ok2":"revisa el TV","bat1":"Cambia","bat2":"las pilas"},
                          {"q":"DO YOU SEE A FLASH?","yes":"YES","no":"NO","ok1":"Remote OK","ok2":"check the TV","bat1":"Swap","bat2":"the batteries"})),
 dict(img="05.png"),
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
