import json, sys, os
D=os.path.dirname(os.path.abspath(__file__))
cap=["¿Tu lancha *no arranca*… y solo hace *clic*?",
"Antes de llamar al mecánico, revisa los *bornes de la batería*.",
"El aire salino forma *sulfato*: ese polvo *blanco o verde* que bloquea la corriente.",
"El motor de arranque pide *cientos de amperios*… y el sulfato *no los deja pasar*.",
"Primero *apaga todo*, y suelta *el negativo primero*.",
"Una cucharada de *bicarbonato* en agua tibia… y un *cepillo de alambre*.",
"Enjuaga, *seca bien*, y conecta *el positivo primero*.",
"Termina con *grasa dieléctrica*: sella el borne contra la *humedad*.",
"Con todo apagado, la batería debe marcar unos *12,6 voltios*. Si da *menos de 12,4*, cárgala.",
"¿Sigue sin arrancar? Ahí sí, *escríbenos*: *KCC Marine Solutions*."]
IMG = "--code-only" not in sys.argv
S=[dict(img="01.png"), dict(img="02.png"), dict(code="saltSulfate"), dict(code="ampBlocked"),
   dict(img="03.png"), dict(img="04.png"), dict(img="05.png"), dict(code="greaseSeal"), dict(code="battVolt"), dict(img="06.png")]
FX = json.load(open(os.path.join(D,"fx_img.json"))) if os.path.exists(os.path.join(D,"fx_img.json")) else {}
out=[]
for i,(s,c) in enumerate(zip(S,cap),1):
  if not IMG and "img" in s: continue
  s=dict(s); s.update(FX.get(s.get("img"),{})); s.setdefault("fx",[]); s.setdefault("screen",[])
  if "img" in s: s.setdefault("cam",{"from":[.5,.58,1],"to":[.5,.62,1.2]})
  a={"audio":f"audio/ES_{i:02d}.mp3","caption":c}; s["es"]=a; s["en"]=a
  out.append(s)
json.dump({"scenes":out,"brand":["KCC MARINE SOLUTIONS","KCC Marine Solutions"],"outro_style":"kcc","contact":"",
  "outro":{"es":["¿TU BOTE TIENE UN PROBLEMA?","Escríbenos por mensaje"],"en":["",""]}},open(os.path.join(D,"photo.json"),"w"),ensure_ascii=False,indent=1)
print(len(out),"escenas")
