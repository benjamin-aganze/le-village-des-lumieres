"""Build the origin-bound visitor analytics package from the checked festive release."""
from pathlib import Path
import argparse
import subprocess
import sys
from shutil import copyfile

parser = argparse.ArgumentParser()
parser.add_argument("archive", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--channel", choices=["preview", "production"], default="preview")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
subprocess.run([sys.executable, str(root/"scripts/package-celebrations.py"), str(args.archive), str(args.output), "--channel", args.channel], check=True)
out = args.output
host = ("https://bureau-village-staging" if args.channel == "production" else "https://bureau-fetes-preview") + ".benjaminmasirika67.workers.dev"
def insert(name, anchor, replacement):
    path = out/name
    data = path.read_text(encoding="utf-8")
    if data.count(anchor) != 1:
        raise ValueError(f"Ancre du Carnet absente dans {name}")
    path.write_text(data.replace(anchor, replacement), encoding="utf-8")

insert("index.html", "</footer>", '<details><summary>Confidentialité des visites</summary><p>Avec votre accord, le Village compte les pages, visites et formats d’écran pendant 30 jours. Le navigateur conserve localement la date de sa dernière vue, sans identifiant envoyé. Benjamin Aganze M. utilise ces agrégats pour connaître la fréquentation du Village. Cloudflare héberge la mesure et peut traiter les connexions hors du Québec. Aucun contenu de création, nom, identifiant de visiteur ou IP brute n’est enregistré dans le Carnet. La mesure est facultative. Vous pouvez retirer votre accord ici et continuer à jouer.</p><button id="visit-choice" class="reset-button" hidden></button></details></footer>')
# The existing deferred publication reader can schedule measurement after the rendering path.
reader = out/"v2-integrated/publication.js"
with reader.open("a", encoding="utf-8") as stream:
    stream.write('''
;(() => {
  if (!document.getElementById("visit-choice")) return;
  const ready = () => {
    const load = () => {
      const script = document.createElement("script");
      script.src = "/visites.js";
      document.head.append(script);
    };
    if ("requestIdleCallback" in window) requestIdleCallback(load, {timeout: 1500});
    else setTimeout(load, 0);
  };
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready, {once: true});
})();
''')
insert("_headers", "connect-src 'self'", "connect-src 'self' "+host+"/visites/v1/")
for name in ("visites.js", "visites-appareil.html"):
    copyfile(root/"site"/name, out/name)
