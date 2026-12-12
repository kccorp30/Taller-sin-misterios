#!/usr/bin/env python3
"""Short a partir de imágenes. Uso: python3 scripts/render_photo.py E02 es [--stills 1,5,9]
Lee episodes/<EP>/photo.json: {"scenes":[{img, cam:{from:[x,y,z],to:[x,y,z]}, fx:[...], screen:[...], shake?, es:{caption,audio}, en:{caption,audio}}], "outro":{"es":[..],"en":[..]}}
Cada escena dura lo que su audio + PAD. Subtítulos: *palabra* sale en color."""
import sys, os, json, base64, subprocess
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAD, OUTRO = 0.3, 3.8
BRAND = {"es": ("TALLER SIN MISTERIOS", "Taller sin Misterios"), "en": ("BENCH EXPLAINED", "Bench Explained")}
def dur(p): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).decode())
def b64(p, mime): return f"data:{mime};base64," + base64.b64encode(open(p,"rb").read()).decode()
ep, lang = sys.argv[1], sys.argv[2]
stills = sys.argv[4].split(",") if len(sys.argv) > 3 and sys.argv[3] == "--stills" else None
epdir = os.path.join(ROOT, "episodes", ep); spec = json.load(open(os.path.join(epdir, "photo.json")))
out = os.path.join(epdir, "out", lang); os.makedirs(out, exist_ok=True)
t = 0.0; scenes = []; parts = []; imgs = {}
for sc in spec["scenes"]:
    L = sc[lang]; a = os.path.join(epdir, L["audio"]); sp = dur(a); d = sp + PAD + sc.get("hold", 0)
    s = dict(sc); s.pop("es", None); s.pop("en", None); s.update(s=t, e=t + d, caption=L["caption"], speech=sp)
    for k, v in list(s.items()):   # cualquier campo {es,en} de la escena (p. ej. textos de escenas de código)
        if isinstance(v, dict) and set(v) == {"es", "en"}: s[k] = v[lang]
    for f in s.get("fx", []) + s.get("screen", []):   # textos por idioma
        for k in ("text", "label", "value", "note"):
            if isinstance(f.get(k), dict): f[k] = f[k][lang]
        for r in f.get("rows", []):
            for k in ("label", "value"):
                if isinstance(r.get(k), dict): r[k] = r[k][lang]
    scenes.append(s); parts.append((a, d)); t += d
    if sc.get("clip"):   # clip de video (p. ej. Kling): se pasan sus fotogramas JPG
        import glob as _g
        fr = sorted(_g.glob(os.path.join(epdir, "clip", sc["clip"], "*.jpg")))
        s["frames"] = [f"{sc['clip']}/{os.path.basename(f)}" for f in fr]; s["img"] = s["frames"][0]
        for f, n in zip(fr, s["frames"]): imgs[n] = b64(f, "image/jpeg")
    elif sc.get("img"): imgs[sc["img"]] = b64(os.path.join(epdir, "img", sc["img"]), "image/png")
cfg = dict(brand=BRAND[lang][0], brand2=BRAND[lang][1], outro=spec["outro"][lang], scenes=scenes, dur=t + OUTRO)
if spec.get("tTitle"): cfg["tTitle"] = spec["tTitle"][lang]
if spec.get("brand"): cfg.update(brand=spec["brand"][0], brand2=spec["brand"][1], noLogo=True, kcc=spec.get("outro_style")=="kcc", contact=spec.get("contact",""))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--disable-gpu"]); pg = b.new_page(viewport={"width":1080,"height":1920})
    pg.goto("file://" + os.path.join(ROOT, "template", "photo.html")); pg.evaluate("document.fonts.ready")
    for n in ["full","q","iron"]:
        pg.evaluate(f"IMG['{n}'].src='{b64(os.path.join(ROOT,'template',n+'.png'),'image/png')}'")
    pg.evaluate("Promise.all(Object.values(IMG).map(i=>i.decode()))")
    pg.evaluate("([c,i])=>setup(c,i)", [cfg, imgs])
    if stills:
        for s in stills:
            d = pg.evaluate(f"frame({float(s)})"); open(os.path.join(out, f"still_{float(s):05.2f}.jpg"),"wb").write(base64.b64decode(d.split(",")[1]))
        b.close(); sys.exit()
    segs = [(s["s"], s["e"]) for s in scenes] + [(scenes[-1]["e"], cfg["dur"])]; files = []
    for i,(a0,a1) in enumerate(segs):
        fn = os.path.join(out, f"scene{i:02d}.mp4"); tmp = fn + ".tmp.mp4"
        ff = subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-c:v","libx264","-crf","21","-preset","veryfast","-pix_fmt","yuv420p","-r","30",tmp], stdin=subprocess.PIPE)
        for f in range(round(a0*30), round(a1*30)):
            d = pg.evaluate(f"frame({f/30})"); ff.stdin.write(base64.b64decode(d.split(",")[1]))
        ff.stdin.close(); assert ff.wait()==0; os.rename(tmp, fn); files.append(fn); print("escena", i, flush=True)
    b.close()
lst = os.path.join(out,"list.txt"); open(lst,"w").write("".join(f"file '{x}'\n" for x in files))
inputs, filt = [], []
for k,(a,d) in enumerate(parts):
    inputs += ["-i", a]; filt.append(f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:{d:.3f}[a{k}]")
n = len(parts); filt.append("".join(f"[a{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1,apad,atrim=0:{cfg['dur']:.3f}[aout]")
wav = os.path.join(out,"voz.wav"); subprocess.check_call(["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(filt),"-map","[aout]",wav])
if spec.get("sfx"):   # efectos de sonido debajo de la voz: [{"file","scene","at","vol"}]
    ins, fl = ["-i", wav], []
    for k, fx in enumerate(spec["sfx"], 1):
        st = scenes[fx["scene"]]["s"] + fx.get("at", 0)
        ins += ["-i", os.path.join(epdir, fx["file"])]
        fl.append(f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,volume={fx.get('vol',0.5)},adelay={int(st*1000)}|{int(st*1000)}[s{k}]")
    n2 = len(spec["sfx"]) + 1
    fl.append("[0:a]" + "".join(f"[s{k}]" for k in range(1, n2)) + f"amix=inputs={n2}:duration=first:normalize=0[m]")
    wav2 = os.path.join(out, "mix.wav")
    subprocess.check_call(["ffmpeg","-v","error","-y",*ins,"-filter_complex",";".join(fl),"-map","[m]",wav2]); wav = wav2
final = os.path.join(epdir,"out",f"{ep}_{lang.upper()}.mp4")
subprocess.check_call(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",lst,"-i",wav,"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","192k","-movflags","+faststart",final])
print("LISTO:", final)
