#!/usr/bin/env python3
"""Renderiza un episodio vertical 1080x1920 a partir de episodes/<EP>/episode.json.

Uso:  python3 scripts/render.py E02 es      (o en)
      python3 scripts/render.py E02 es --stills 2,10,30   (solo fotogramas de prueba)

episode.json:
{
  "es": {"scenes":[{"kicker":"","title":"","body":"","labels":[""],"audio":"audio/ES_01.mp3"}, ...],
         "outro":["¿TE SIRVIÓ?","Síguenos para más trucos de taller"]},
  "en": {...}
}
Cada escena dura lo que dura su audio + PAD segundos. El audio final se arma uniendo
los MP3 de las escenas con el mismo espaciado, así voz y animación quedan sincronizadas.
"""
import sys, os, json, base64, subprocess
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAD = 0.35      # silencio entre frases
OUTRO = 3.8     # duración del cierre con logo
BRAND = {"es": ("TALLER SIN MISTERIOS", "Taller sin Misterios"),
         "en": ("BENCH EXPLAINED", "Bench Explained")}

def dur(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", path]).decode().strip())

def main():
    ep, lang = sys.argv[1], sys.argv[2]
    stills = sys.argv[4].split(",") if len(sys.argv) > 3 and sys.argv[3] == "--stills" else None
    epdir = os.path.join(ROOT, "episodes", ep)
    spec = json.load(open(os.path.join(epdir, "episode.json")))[lang]
    out = os.path.join(epdir, "out", lang); os.makedirs(out, exist_ok=True)

    # tiempos por audio
    t = 0.0; scenes = []; audio_parts = []
    for sc in spec["scenes"]:
        a = os.path.join(epdir, sc["audio"]) if sc.get("audio") else None
        d = (dur(a) if a and os.path.exists(a) else sc.get("seconds", 4.0)) + PAD
        scenes.append(dict(s=t, e=t + d, kicker=sc["kicker"], title=sc["title"], body=sc["body"],
                           labels=sc.get("labels", [])))
        audio_parts.append((a, d)); t += d
    cfg = dict(brand=BRAND[lang][0], brand2=BRAND[lang][1], ep=spec.get("ep", ep.replace("E", "EP. ")),
               outro=spec["outro"], scenes=scenes, dur=t + OUTRO, theme="plano")

    with sync_playwright() as p:
        b = p.chromium.launch(args=["--disable-gpu"])
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto("file://" + os.path.join(ROOT, "template", "anim.html"))
        pg.evaluate("document.fonts.ready")
        for n in ["full", "q", "iron"]:
            b64 = base64.b64encode(open(os.path.join(ROOT, "template", n + ".png"), "rb").read()).decode()
            pg.evaluate(f"IMG['{n}'].src='data:image/png;base64,{b64}'")
        pg.evaluate("imgsReady()")
        pg.add_script_tag(path=os.path.join(epdir, "scenes.js"))
        pg.evaluate(f"setup({json.dumps(cfg)})")
        if stills:
            for s in stills:
                d = pg.evaluate(f"frame({float(s)})")
                open(os.path.join(out, f"still_{float(s):05.2f}.jpg"), "wb").write(base64.b64decode(d.split(",")[1]))
            b.close(); return
        segs = [(s["s"], s["e"]) for s in scenes] + [(scenes[-1]["e"], cfg["dur"])]
        files = []
        for i, (a0, a1) in enumerate(segs):
            fn = os.path.join(out, f"scene{i:02d}.mp4"); tmp = fn + ".tmp.mp4"
            ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg",
                                   "-i", "-", "-c:v", "libx264", "-crf", "23", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                                   "-r", "30", tmp], stdin=subprocess.PIPE)
            for f in range(round(a0 * 30), round(a1 * 30)):
                d = pg.evaluate(f"frame({f / 30})"); ff.stdin.write(base64.b64decode(d.split(",")[1]))
            ff.stdin.close(); assert ff.wait() == 0; os.rename(tmp, fn); files.append(fn)
            print("escena", i, "lista", flush=True)
        b.close()

    lst = os.path.join(out, "list.txt"); open(lst, "w").write("".join(f"file '{x}'\n" for x in files))
    # audio: cada MP3 seguido de silencio hasta completar su escena, más el cierre
    inputs, filt = [], []
    for k, (a, d) in enumerate(audio_parts):
        if a and os.path.exists(a):
            inputs += ["-i", a]
        else:
            inputs += ["-f", "lavfi", "-t", "0.1", "-i", "anullsrc=r=44100:cl=stereo"]
        filt.append(f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:{d:.3f}[a{k}]")
    n = len(audio_parts)
    filt.append("".join(f"[a{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1,apad,atrim=0:{cfg['dur']:.3f}[aout]")
    wav = os.path.join(out, "voz.wav")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filt), "-map", "[aout]", wav])
    name = f"{ep}_{lang.upper()}.mp4"
    final = os.path.join(epdir, "out", name)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", wav,
                           "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                           "-movflags", "+faststart", final])
    print("LISTO:", final)

if __name__ == "__main__":
    main()
