"""Saca los cuadros del viraje de fondo de /instructor (spec 2026-11-29-instructor-video-fondo).

Uso: python scripts/cuadros_viraje.py <toma.mp4> <public/instructor/viraje> [ffmpeg.exe] [calidad]
Segundos 1 a 86 a 4 por segundo = 341 cuadros, en d/ (1280x720, escritorio) y m/ (608x1080, recorte vertical del centro para celular).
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
                    str(Path(tmp) / "%03d.png")], check=True)
    pngs = sorted(Path(tmp).glob("*.png"))[:TOTAL]
    for nombre in ("d", "m"):
        carpeta = salida / nombre
        carpeta.mkdir(parents=True, exist_ok=True)
        for viejo in carpeta.glob("*.webp"):
            viejo.unlink()
        for i, png in enumerate(pngs):
            im = Image.open(png).convert("RGB")  # 1920x1080
            if nombre == "d":
                im = im.resize((1280, 720), Image.LANCZOS)
            else:
                x = (im.width - 608) // 2
                im = im.crop((x, 0, x + 608, im.height))
            im.save(carpeta / f"{i:03d}.webp", quality=calidad if nombre == "d" else calidad - 12, method=6)

for nombre in ("d", "m"):
    fs = list((salida / nombre).glob("*.webp"))
    print(f"{nombre}: {len(fs)} cuadros, {sum(f.stat().st_size for f in fs) / 1e6:.1f} MB")
    if len(fs) != TOTAL:
        sys.exit(f"se esperaban {TOTAL} cuadros en {nombre}/")
