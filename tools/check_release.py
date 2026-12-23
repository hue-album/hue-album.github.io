"""Validate the deployed HTML -> UI -> FX dependency chain before rebuilding."""
from pathlib import Path
import argparse
import hashlib
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def verify(staged=False):
    def content(name):
        if staged:
            result = subprocess.run(["git", "show", ":" + name], cwd=ROOT, capture_output=True)
            if result.returncode:
                raise SystemExit("Missing in Git index: " + name)
            return result.stdout.replace(b"\r\n", b"\n")
        return (ROOT / name).read_bytes().replace(b"\r\n", b"\n")

    data = content("index.html")
    required = ["index.html"]
    for kind in ("ui", "fx"):
        matches = set(re.findall(rb'assets/play-' + kind.encode() + rb'-[a-f0-9]{12}\.js', data))
        if len(matches) != 1:
            raise SystemExit("Expected a single " + kind + " dependency")
        name = matches.pop().decode()
        data = content(name)
        if not name.endswith(hashlib.sha256(data).hexdigest()[:12] + ".js"):
            raise SystemExit("Bundle hash mismatch: " + name)
        required.append(name)
    for name in ("tank04/sources.txt", "conquest-model-credits.txt", "conquest-skeleton-license.txt",
                 "conquest-heart-credits.txt", "hero-dog/CREDITS.txt", "hero-dog/three-LICENSE.txt",
                 "hero-dog/webxr-license.txt"):
        if not content("assets/" + name).strip():
            raise SystemExit("Empty credits: " + name)
    # Check binary dependencies without decoding them or reading large files.
    files = {f"audio/{n:02}.mp3" for n in range(1, 10)}
    files.update(f"assets/LYRIC_{n}_{side}.webp" for n in range(1,6) for side in ("FRONT","BACK"))
    files.update(f"assets/conquest-{model}.glb" for model in (
        "david", "thinker", "venus", "heart", "david-skeleton", "thinker-skeleton", "venus-skeleton"))
    files.update(["vendor/three-r128-batch.min.js", "assets/tank04/reef.bin", "assets/tank04/white.bin",
                  "assets/tank04/reef.webp", "assets/tank04/white.webp",
                  "assets/hero-dog/dalmatian-run.glb", "assets/hero-dog/left.glb",
                  "assets/weight-end/coast.js", "assets/weight-end/journey.js"])
    files.update("assets/weight-end/"+name+".webp" for name in
                 "bay-tall bay cabin grass harbor radiance release river sea station storm tree valley vert".split())
    if staged:
        tracked=set(subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split(chr(0)))
        if files-tracked:
            raise SystemExit("Missing in Git index: "+", ".join(sorted(files-tracked)))
    for name in sorted(files):
        if not (ROOT/name).is_file() or not (ROOT/name).stat().st_size:
            raise SystemExit("Missing or empty: "+name)
    if staged:
        for name in required + ["vendor/three-r128-batch.min.js"]:
            if content(name) != (ROOT / name).read_bytes().replace(b"\r\n", b"\n"):
                raise SystemExit("Stage the current build before release: " + name)
    print("Release references OK", *required)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--staged", action="store_true")
    verify(parser.parse_args().staged)
