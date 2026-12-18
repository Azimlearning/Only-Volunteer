"""Build the OnlyVolunteer hosted demo into demo-site/public (the Vercel project's output folder).

    python demo/build_demo.py            # flutter build + onboarding injection
    python demo/build_demo.py --skip-flutter   # only re-copy and re-inject the onboarding layer

The demo build differs from a normal build only by two dart-defines (DEMO=1, API_BASE=/demo-api) and by the onboarding
files injected into index.html here. web/index.html itself is never changed, so `flutter run` stays as it was.
"""
import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "demo-site" / "public"
ONBOARDING = ROOT / "demo" / "onboarding"
FLUTTER = os.environ.get("FLUTTER", r"C:\flutter\bin\flutter.bat" if os.name == "nt" else "flutter")
MARK = "<!-- hosted-demo onboarding -->"


def build_flutter() -> None:
    cmd = [FLUTTER, "build", "web", "--release", "--dart-define=DEMO=1", "--dart-define=API_BASE=/demo-api",
           "-o", str(OUT)]
    print(">", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=ROOT, check=True)


def inject_onboarding() -> None:
    target = OUT / "demo" / "onboarding"
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(ONBOARDING, target)
    tags = []
    for css in sorted(target.glob("*.css")):
        tags.append(f'<link rel="stylesheet" href="demo/onboarding/{css.name}">')
    for js in sorted(target.glob("*.js")):
        tags.append(f'<script src="demo/onboarding/{js.name}" defer></script>')
    index = OUT / "index.html"
    html = index.read_text(encoding="utf-8")
    if MARK in html:
        html = html.split(MARK)[0] + html.split(MARK)[2]
    block = f"{MARK}\n  " + "\n  ".join(tags) + f"\n  {MARK}\n"
    if "<meta charset" not in html.lower():
        html = html.replace("<head>", '<head>\n  <meta charset="UTF-8">', 1)
    html = html.replace("</head>", block + "</head>", 1)
    index.write_text(html, encoding="utf-8")
    print("injected:", ", ".join(tags))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--skip-flutter", action="store_true")
    a = ap.parse_args()
    if not a.skip_flutter:
        build_flutter()
    inject_onboarding()
    print("demo build ready:", OUT)
    return 0


if __name__ == "__main__":
    sys.exit(main())
