"""Ricostruisce il mockup completo a partire da src/dev.html.

src/dev.html ha il carattere tolto (segnaposto base64,XXX), per restare leggibile.
I due blocchi del carattere si prendono dal file già pubblicato
(Un-solo-viaggio_mockup.html), che li contiene.

Uso:  python3 mockup/tools/build.py [percorso_di_uscita]
Senza argomento riscrive Un-solo-viaggio_mockup.html.
"""
import pathlib
import re
import sys

mock = pathlib.Path(__file__).resolve().parent.parent
release = mock / "Un-solo-viaggio_mockup.html"
dev_path = mock / "src" / "dev.html"

fonts = re.findall(r"base64,([A-Za-z0-9+/=]{200,})", release.read_text(encoding="utf-8"))
assert len(fonts) == 2, f"attesi 2 blocchi del carattere, trovati {len(fonts)}"
dev = dev_path.read_text(encoding="utf-8")
assert dev.count("base64,XXX") == 2, "src/dev.html deve avere 2 segnaposto base64,XXX"
for f in fonts:
    dev = dev.replace("base64,XXX", "base64," + f, 1)
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else release
out.write_text(dev, encoding="utf-8")
print("scritto", out, len(dev.encode("utf-8")), "byte")
