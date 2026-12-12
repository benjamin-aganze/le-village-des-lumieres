# Génère l’édition HTML hors ligne depuis le Markdown.
from pathlib import Path
import re
from markdown_it import MarkdownIt

here = Path(__file__).resolve().parent
source = (here / 'MANUEL_VILLAGE.md').read_text(encoding='utf8')
sections = re.split(r'\n<a id="([^"]+)"></a>\n', source)
renderer = MarkdownIt('commonmark', {'html': False}).enable('table')
cover, contents = sections[0].split('## Sommaire\n', 1)
assert cover.startswith('# Le Village des Lumières') and len(sections) == 27

def chapter(identifier, body):
    heading, copy = body.removeprefix('## ').split('\n', 1)
    number, title = heading.split(' · ', 1)
    html = renderer.render(copy)
    html = re.sub(r'<p>(<img [^\n]+>)</p>\s*<p><em>([^\n]+)</em></p>', r'<figure>\1<figcaption>\2</figcaption></figure>', html)
    return f'<section class="chapter" id="{identifier}"><p class="kicker">Chapitre {number}</p><h2>{title}</h2>{html}</section>'

document = f'''<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="author" content="Benjamin Aganze M.">
<title>Le Village des Lumières · Manuel officiel V5</title>
<link rel="stylesheet" href="lecture/v5.css">
</head>
<body>
<nav class="reader" aria-label="Formats et navigation">
<a href="#sommaire">Sommaire</a><a href="MANUEL_VILLAGE.pdf">PDF</a><a href="MANUEL_VILLAGE.md">Markdown</a><a href="https://le-village-des-lumieres.pages.dev/">Visiter le Village</a>
</nav>
<main class="book">
<section class="cover" aria-labelledby="titre">
<img src="../../images/v5/accueil-desktop.jpg" alt="">
<p class="edition">Manuel officiel · Village V5</p>
<h1 id="titre">Le Village<br><em>des Lumières</em></h1>
<p class="deck">Guide de visite, de jeu et de création</p>
<div class="credits"><strong>Benjamin Aganze M. · Conception</strong><span>Édition 2.0 · Décembre 2026</span></div>
</section>
<section class="contents" id="sommaire"><p class="kicker">Parcours de lecture</p><h2>Sommaire</h2>
{renderer.render(contents)}</section>
{chr(10).join(chapter(i, b) for i,b in zip(sections[1::2],sections[2::2],strict=True))}
</main>
</body>
</html>
'''
(here / 'MANUEL_VILLAGE.html').write_bytes(document.encode('utf8'))
