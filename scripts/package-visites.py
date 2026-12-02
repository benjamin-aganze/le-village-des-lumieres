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
parser.add_argument("--recette-v11", action="store_true", help="Instrumenter uniquement l’URL de recette V1.1 en Preview")
parser.add_argument("--recette-v12-locale", action="store_true", help="Ajouter la recette V1.2 sur localhost")
parser.add_argument("--release-v12", action="store_true", help="Publier le compteur agrégé avec choix mémorisé")
args = parser.parse_args()
if args.release_v12 and (args.recette_v11 or args.recette_v12_locale):
    parser.error("Les modes de recette et de livraison sont exclusifs")
if args.recette_v12_locale:
    args.recette_v11 = True
if args.recette_v11 and args.channel != "preview":
    parser.error("V1.1 réservée à la Preview")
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

if args.recette_v11:
    insert("visites.js", "if (permission()) {localStorage.removeItem(keys.consent);", "if (permission()) {localStorage.setItem('vdl-visites-refus','1');localStorage.removeItem('vdl-visites-accord-v11');localStorage.removeItem(keys.consent);")
    insert("visites.js", "const allowed = () => !denied()", "const allowed = () => !read('vdl-visites-refus') && !denied()")
    insert("visites.js", "localStorage.setItem(keys.consent,'oui');", "{localStorage.removeItem('vdl-visites-refus');localStorage.setItem(keys.consent,'oui');}")
    copyfile(root/"site/visites-v11.css", out/"visites-v11.css")
    copyfile(root/"site/visites-v11.js", out/"visites-v11.js")
    insert("v2-integrated/publication.js", 'script.src = "/visites.js";', '''
      const trial = new URLSearchParams(location.search).get("recette") === "vues-v11";
      if (trial) {
        const choice = document.getElementById("visit-choice");
        const notice = choice.closest("details");
        notice.id = "visit-notice";
        const style = document.createElement("link");
        style.rel = "stylesheet";
        style.href = "/visites-v11.css";
        document.head.append(style);
        notice.open = true;
        const settings = document.createElement("button");
        settings.id = "visit-settings";
        settings.type = "button";
        settings.className = choice.className;
        settings.textContent = "Confidentialité des visites";
        settings.onclick = () => {
          notice.open = true;
          notice.querySelector("summary").focus();
          notice.scrollIntoView({block:"center"});
        };
        document.querySelector("main > .village-section")?.before(settings);
        const decline = document.createElement("button");
        decline.id = "visit-decline";
        decline.className = choice.className;
        decline.textContent = "Refuser les statistiques de visite";
        decline.hidden = true;
        choice.after(decline);
        notice.querySelector("p").textContent = "Avec votre accord, Benjamin Aganze M. compte les pages vues par catégorie pour connaître la fréquentation du Village. Le comptage reprend aux prochaines ouvertures. Aucun identifiant de visiteur ni contenu de création n’est envoyé. Les totaux sont conservés 30 jours. Cloudflare héberge la mesure et peut traiter les connexions hors Québec. Vous pouvez refuser, continuer à jouer ou retirer votre accord ici.";
      }
      script.src = trial ? "/visites-v11.js" : "/visites.js";''')
    insert("_headers", host+"/visites/v1/", host+"/visites/v1/ "+host+"/visites/v11/")

if args.recette_v12_locale:
    insert("v2-integrated/publication.js",
           'const trial = new URLSearchParams(location.search).get("recette") === "vues-v11";',
           '''const model = new URLSearchParams(location.search).get("recette");
      const minimal = location.origin === "http://localhost:5862" && model === "vues-v12";
      const trial = minimal || model === "vues-v11";''')
    insert("v2-integrated/publication.js", 'script.src = trial ?',
           '''if (minimal) {
        document.querySelector("#visit-notice p").textContent = "Recette locale du Carnet. Si vous participez, les ouvertures de catégories seront comptées jusqu’à la fermeture ou au rechargement de cette page. Les totaux par jour UTC sont gardés 30 jours. Aucun identifiant ni contenu de création n’est envoyé. Votre choix de refus ou d’exclusion est lu sur ce navigateur. Un refus est mémorisé et reste prioritaire. Pour le modifier, utilisez le réglage de participation du Carnet V1.1 sur cette même origine. Vous pouvez continuer à jouer sans participer.";
      }
      script.src = trial ?''')

if args.release_v12:
    # Keep the signed device transfer page and its established origin unchanged.
    copyfile(root/"site/visites-v11.js", out/"visites-v12.js")
    copyfile(root/"site/visites-v11.css", out/"visites-v12.css")
    page = (out/"index.html").read_text(encoding="utf-8")
    start = page.index('<details><summary>Confidentialité des visites')
    end = page.index('</details>', start) + len('</details>')
    notice = 'Avec votre accord, l’équipe du Village des Lumières compte les pages vues par section et par jour. Pendant 30 jours, le compteur conserve uniquement ces totaux, sans adresse IP, identifiant personnel ni contenu de création. Si vous êtes adulte, vous pouvez participer, refuser ou changer d’avis ici à tout moment.'
    controls = ('<details id="visit-notice"><summary>Confidentialité des visites</summary><p>'+notice+
                '</p><details><summary>Comment fonctionne le compteur ?</summary><p>Ces totaux aident l’équipe à comprendre quelles sections sont consultées. Le choix est proposé aux adultes. Vous pouvez jouer sans participer et retirer votre accord à tout moment ici. </p><p>Cloudflare peut traiter les données techniques de connexion et de sécurité hors du Québec. Votre choix reste mémorisé dans ce navigateur. <a href="v2-integrated/credits.html">Crédits et responsable du Village</a>.</p></details><button type="button" id="visit-choice" class="reset-button" hidden></button> '
                '<button type="button" id="visit-decline" class="reset-button" hidden>Refuser les statistiques de visite</button></details>')
    insert("index.html", page[start:end], controls)
    insert("index.html", "</head>", '<link rel="stylesheet" href="/visites-v12.css"></head>')
    insert("index.html", "<!-- Choix des visites -->", '<a id="visit-settings" href="#visit-notice">Confidentialité</a><a href="visites-appareil.html">Préférences</a>')
    insert("v2-integrated/publication.js", 'script.src = "/visites.js";', 'script.dataset.model = "v12"; script.src = "/visites-v12.js";')
    insert("_headers", host+"/visites/v1/", host+"/visites/v1/ "+host+"/visites/v12/")
