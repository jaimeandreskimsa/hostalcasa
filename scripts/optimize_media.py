#!/usr/bin/env python3
"""Comprime todas las fotos a WebP y los videos a MP4 (H.264) livianos.
Genera un manifest JSON con la estructura de medios lista para la web."""
import json, os, re, subprocess, sys, unicodedata
from pathlib import Path

SRC  = Path("/Users/jaimegomez/Desktop/Kimsa/webs/Hostal Casa Arrayan/HOSTAL CASA ARRAYÁN")
DEST = Path("/Users/jaimegomez/Desktop/Kimsa/webs/Hostal Casa Arrayan/web/public/media")

IMG_EXT = {".jpg", ".jpeg", ".png", ".heic", ".webp"}
VID_EXT = {".mp4", ".mov", ".m4v"}

FULL_MAX, FULL_Q = 1800, 78
THUMB_MAX, THUMB_Q = 900, 70
VID_MAX, VID_CRF = 1280, 30

def slug(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return re.sub(r"-+", "-", s)

def run(cmd, cwd=None):
    return subprocess.run(cmd, capture_output=True, text=True, cwd=cwd)

def dims(p: Path):
    r = run(["ffprobe", "-v", "error", "-select_streams", "v:0",
             "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", str(p)])
    try:
        w, h = r.stdout.strip().split("\n")[0].split("x")[:2]
        return int(w), int(h)
    except Exception:
        return 0, 0

CONVERSOR = Path(__file__).parent / "convertir_imagen.mjs"
WEB = Path(__file__).parent.parent / "web"

def do_image(src: Path, out_base: Path):
    """Convierte a WebP con sharp, que respeta la orientación EXIF de las fotos de celular."""
    out_base.parent.mkdir(parents=True, exist_ok=True)
    full = out_base.with_suffix(".webp")
    thumb = out_base.parent / (out_base.name + "-sm.webp")
    tmp = src
    # sharp puede no leer HEIC segun la compilacion: lo pasamos antes por sips
    if src.suffix.lower() == ".heic":
        tmp = Path("/tmp") / (slug(src.stem) + ".png")
        run(["sips", "-s", "format", "png", str(src), "--out", str(tmp)])
    if not full.exists():
        run(["node", str(CONVERSOR), str(tmp), str(full), str(FULL_MAX), str(FULL_Q)], cwd=WEB)
    if not thumb.exists():
        run(["node", str(CONVERSOR), str(tmp), str(thumb), str(THUMB_MAX), str(THUMB_Q)], cwd=WEB)
    fw, fh = dims(full)
    return {"src": full.name, "thumb": thumb.name, "w": fw, "h": fh,
            "bytes": full.stat().st_size if full.exists() else 0}

def do_video(src: Path, out_base: Path):
    out_base.parent.mkdir(parents=True, exist_ok=True)
    mp4 = out_base.with_suffix(".mp4")
    poster = out_base.parent / (out_base.name + "-poster.webp")
    w, h = dims(src)
    vf = ("scale='if(gt(iw,ih),min(%d,iw),-2)':'if(gt(iw,ih),-2,min(%d,ih))'" % (VID_MAX, VID_MAX))
    if not mp4.exists():
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
             "-vf", vf + ",format=yuv420p", "-c:v", "libx264", "-preset", "slow",
             "-crf", str(VID_CRF), "-profile:v", "high", "-level", "4.0",
             "-c:a", "aac", "-b:a", "96k", "-ac", "2",
             "-movflags", "+faststart", str(mp4)])
    if not poster.exists():
        png = Path("/tmp") / (out_base.name + "-poster.png")
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1", "-i", str(mp4),
             "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", str(png)])
        if png.exists():
            run(["cwebp", "-quiet", "-q", "72", "-m", "6", str(png), "-o", str(poster)])
            png.unlink(missing_ok=True)
    vw, vh = dims(mp4)
    dur = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "csv=p=0", str(mp4)]).stdout.strip()
    return {"src": mp4.name, "poster": poster.name, "w": vw, "h": vh,
            "dur": round(float(dur), 1) if dur else 0,
            "bytes": mp4.stat().st_size if mp4.exists() else 0}

# categoria destino -> lista de carpetas fuente
GROUPS = [
    ("exterior",   ["Imagenes Exteriores"]),
    ("comunes",    ["Espacios comunes", "Espacios comunes/HD"]),
    ("desayuno",   ["Desayuno Buffet"]),
    ("alrededores",["Alrededores"]),
    ("info",       ["Precios"]),
]

def collect(folder: Path):
    return sorted([p for p in folder.iterdir() if p.is_file() and not p.name.startswith(".")],
                  key=lambda p: p.name.lower())

def process_group(cat, folders):
    items = {"images": [], "videos": []}
    i_img = i_vid = 0
    for f in folders:
        d = SRC / f
        if not d.exists():
            continue
        for p in collect(d):
            ext = p.suffix.lower()
            if ext in IMG_EXT:
                i_img += 1
                meta = do_image(p, DEST / cat / f"{cat}-{i_img:02d}")
                meta["origen"] = str(p.relative_to(SRC))
                items["images"].append(meta)
                print(f"  img {cat}-{i_img:02d}  {meta['bytes']//1024}KB  <- {p.name}", flush=True)
            elif ext in VID_EXT:
                i_vid += 1
                meta = do_video(p, DEST / cat / f"{cat}-video-{i_vid:02d}")
                meta["origen"] = str(p.relative_to(SRC))
                items["videos"].append(meta)
                print(f"  vid {cat}-{i_vid:02d}  {meta['bytes']//1024}KB  <- {p.name}", flush=True)
    return items

def main():
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = {"categorias": {}, "habitaciones": {}, "destacados": {}}

    for cat, folders in GROUPS:
        print(f"== {cat} ==", flush=True)
        manifest["categorias"][cat] = process_group(cat, folders)

    # Habitaciones
    hab_root = SRC / "Habitaciones"
    print("== habitaciones ==", flush=True)
    for d in sorted([x for x in hab_root.iterdir() if x.is_dir()],
                    key=lambda x: int(re.search(r"n\.?\s*(\d+)", x.name, re.I).group(1))
                    if re.search(r"n\.?\s*(\d+)", x.name, re.I) else 99):
        m = re.search(r"n\.?\s*(\d+)", d.name, re.I)
        num = int(m.group(1)) if m else 0
        key = f"hab-{num:02d}"
        tipo = re.sub(r".*n\.?\s*\d+\s*", "", d.name).strip()
        entry = {"numero": num, "tipo_origen": tipo, "images": [], "videos": []}
        i_img = i_vid = 0
        for p in collect(d):
            ext = p.suffix.lower()
            if ext in IMG_EXT:
                i_img += 1
                meta = do_image(p, DEST / "habitaciones" / key / f"{key}-{i_img:02d}")
                meta["origen"] = str(p.relative_to(SRC))
                entry["images"].append(meta)
                print(f"  img {key}-{i_img:02d}  {meta['bytes']//1024}KB", flush=True)
            elif ext in VID_EXT:
                i_vid += 1
                meta = do_video(p, DEST / "habitaciones" / key / f"{key}-video-{i_vid:02d}")
                meta["origen"] = str(p.relative_to(SRC))
                entry["videos"].append(meta)
                print(f"  vid {key}-{i_vid:02d}  {meta['bytes']//1024}KB", flush=True)
        manifest["habitaciones"][key] = entry

    # Reel raiz
    reel = SRC / "PRIMER REEL.mp4"
    if reel.exists():
        print("== reel ==", flush=True)
        manifest["destacados"]["reel"] = do_video(reel, DEST / "destacados" / "reel")
        print(f"  reel {manifest['destacados']['reel']['bytes']//1024}KB", flush=True)

    out = DEST / "manifest.json"
    out.write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    print("MANIFEST OK ->", out, flush=True)

if __name__ == "__main__":
    main()
