"""Assemble the official Pages release on top of the verified public rollback ZIP."""
import argparse
import hashlib
from pathlib import Path
import subprocess
import zipfile

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("archive", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--channel", choices=["preview", "production"], required=True)
args = parser.parse_args()
if hashlib.sha256(args.archive.read_bytes()).hexdigest() != "1c4dd20133a96c224364b1e2e1b321caaa957dbcc4f218f2a3416cf3895d8e0f":
    raise ValueError("Archive de référence inattendue")
with zipfile.ZipFile(args.archive) as archive:
    files = {name: archive.read(name) for name in archive.namelist()}

def replace_once(name, old, new):
    if files[name].count(old) != 1:
        raise ValueError(f"Ancre de distribution absente ou ambiguë dans {name}")
    files[name] = files[name].replace(old, new, 1)

# Carry the editable footer into the verified archive before the visits notice is inserted.
index = (root/"site/index.html").read_bytes().replace(b"\r\n", b"\n")
def header(data):
    start = data.index(b'<header class="site-header')
    return data[start:data.index(b"</header>", start) + len(b"</header>")]

replace_once("index.html", header(files["index.html"]), header(index))

def footer(data):
    start = data.index(b'<footer class="story-footer')
    return data[start:data.index(b"</footer>", start) + len(b"</footer>")]
replace_once("index.html", footer(files["index.html"]), footer(index))
replace_once("index.html", b"</head>", b'<link rel="stylesheet" href="v2-integrated/footer.css">\n</head>')
files["v2-integrated/footer.css"] = (root/"site/v2-integrated/footer.css").read_bytes()

replace_once("index.html", b"</head>", b'<script defer src="v2-integrated/perles.js"></script></head>')
files["v2-integrated/perles.js"] = (root/"site/v2-integrated/perles.js").read_bytes()

# The two display faces used in the first viewport should start with its CSS.
font_start = index.index(b'  <link rel="preload" href="v2-integrated/assets/fonts/instrument-serif-italic')
style_start = index.index(b'  <link rel="stylesheet" href="v2-integrated/edition.css">',font_start)
style_link = b'  <link rel="stylesheet" href="v2-integrated/edition.css">'
replace_once("index.html", style_link, index[font_start:style_start] + style_link)
source = "src/script.js"
original = subprocess.check_output(["git", "-C", str(root), "show", "6b6906a:" + source])
replace_once("v2-integrated/village-core.js", original.replace(b"\r\n", b"\n").rstrip(),
             (root/source).read_bytes().replace(b"\r\n", b"\n").rstrip())

for module in ["music-bed.js", "audio.js", "effects.js", "calendar.js", "experience.js"]:
    source = "src/v2-integrated/" + module
    original = subprocess.check_output(["git", "-C", str(root), "show", "6b6906a:" + source])
    replace_once("v2-integrated/village-core.js", original.replace(b"\r\n", b"\n").rstrip(),
                 (root/source).read_bytes().replace(b"\r\n", b"\n").rstrip())

source = "src/v2-integrated/adventure.js"
original = subprocess.check_output(["git", "-C", str(root), "show", "cc4081c:" + source])
replace_once("v2-integrated/village-ateliers.js", original.replace(b"\r\n", b"\n").rstrip(),
             (root/source).read_bytes().replace(b"\r\n", b"\n").rstrip())
# Keep the first rendered layout identical to the editable interactive document.
def main_before_footer(data):
    return data[data.index(b"<main "):data.index(b'<footer class="story-footer')]
replace_once("index.html", main_before_footer(files["index.html"]), main_before_footer(index))
channel = args.channel
host = ("bureau-village-staging" if channel == "production" else "bureau-fetes-preview") + ".benjaminmasirika67.workers.dev"
signal = f"https://{host}/publications/v1/celebrations/{channel}"
replace_once("index.html", b'publication.js" data-channel="production"></script>',
             (f'publication.js" data-channel="{channel}"></script>\n  '
              f'<script defer src="v2-integrated/celebration-signal.js" data-channel="{channel}" data-signal="{signal}"></script>').encode())
replace_once("_headers", b"connect-src 'self'", f"connect-src 'self' {signal} wss://{host}".encode())
if channel == "preview":
    replace_once("_headers", b"  Content-Security-Policy:", b"  X-Robots-Tag: noindex, nofollow\n  Content-Security-Policy:")
for name in ["v2-integrated/celebration-signal.js", "v2-integrated/assets/music/03_reveillon_45s.mp3",
             "v2-integrated/assets/music/04_veillee_35s.mp3"]:
    files[name] = (root/"site"/name).read_bytes()
replace_once("index.html", b"</head>", b'<link rel="stylesheet" href="v2-integrated/guirlande.css">\n<script defer src="v2-integrated/guirlande.js"></script>\n' + b"</head>")
for name in ['v2-integrated/guirlande.js', 'v2-integrated/guirlande.css', 'v2-integrated/assets/sapin-mobile.webp', 'v2-integrated/assets/sapin-large.webp']:
    files[name] = (root/'site'/name).read_bytes()
if args.output.exists() and any(args.output.iterdir()):
    raise ValueError("Le répertoire de destination doit être vide")
for name, content in files.items():
    dest = args.output/name
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(content)
print(f"{channel} · {len(files)} fichiers · {host}")
