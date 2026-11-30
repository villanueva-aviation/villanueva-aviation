"""Saca los cuadros del viraje de fondo de /instructor (spec 2026-11-29-instructor-video-fondo).

Uso: python scripts/cuadros_viraje.py <toma.mp4> <public/instructor/viraje> [ffmpeg.exe] [calidad]
Segundos 1 a 86 a 4 por segundo = 341 cuadros, en d/ (1280 px) y m/ (720 px).
"""
import subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

TOTAL = 341
toma, salida = Path(sys.argv[1]), Path(sys.argv[2])
ffmpeg = sys.argv[3] if len(sys.argv) > 3 else "ffmpeg"
calidad = int(sys.argv[4]) if len(sys.argv) > 4 else 80

with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([ffmpeg, "-v", "error", "-ss", "1", "-t", "85.01", "-i", str(toma), "-r", "4",
                    "-vf", "scale=1280:-2", str(Path(tmp) / "%03d.png")], check=True)
    pngs = sorted(Path(tmp).glob("*.png"))[:TOTAL]
    for nombre, ancho in (("d", 1280), ("m", 720)):
        carpeta = salida / nombre
        carpeta.mkdir(parents=True, exist_ok=True)
        for viejo in carpeta.glob("*.webp"):
            viejo.unlink()
        for i, png in enumerate(pngs):
            im = Image.open(png).convert("RGB")
            if im.width != ancho:
                im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
            im.save(carpeta / f"{i:03d}.webp", quality=calidad, method=6)

for nombre in ("d", "m"):
    fs = list((salida / nombre).glob("*.webp"))
    print(f"{nombre}: {len(fs)} cuadros, {sum(f.stat().st_size for f in fs) / 1e6:.1f} MB")
    if len(fs) != TOTAL:
        sys.exit(f"se esperaban {TOTAL} cuadros en {nombre}/")
