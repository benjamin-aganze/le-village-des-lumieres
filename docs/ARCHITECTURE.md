# Architecture du Village

## Parcours V5

Le paquet complet conserve le noyau historique et superpose les modules V5 depuis la racine du site. Le Passage sélectionne une scène et la route. L’évaluation des flux repose sur les huit modules déterministes de `v5/light-network/engine/`. À plan, graine et gestes égaux, le réseau produit le même résultat. L’interface module l’affichage et les commandes sans redéfinir la victoire.

| Couche | Sources |
|---|---|
| Passage, partie et quatre jeux | `v5/reseau/route.mjs`, `jeu.mjs`, `instruments.mjs`, `etablis.mjs`, `correspondances.mjs` |
| Reprise et empreintes du Réseau | `session.mjs`, `storage.mjs`, `empreinte.mjs`. Le reçu et les motifs transmis au Studio restent distincts du plan et de sa sauvegarde. |
| Creative Document Model | `document.mjs` décrit les paramètres éditables versionnés, les mots, les formats, la palette, le cadrage et le motif. |
| Creative Rendering Engine | `tirage.mjs` dessine l’aperçu Canvas et le PNG. `studio-final.mjs` gère les commandes, l’historique d’édition et les exports. |
| Portefeuille IndexedDB | `portefeuille.mjs` conserve jusqu’à vingt projets, avec contrôle de révision. Les photos restent en mémoire pendant l’édition. Le stockage du Grand Atelier et la progression historique restent distincts. |
| Living Chromatic Technology | `v5/design-system/chromatic.mjs` et les CSS V5 composent les champs animés derrière les textes et contrôles. Les photographies ont leur propre zone. Les replis JPEG proviennent des mêmes images. |

### Encre des commandes animées

Les reflets, ombres et animations décoratives ne doivent jamais interrompre la visibilité du texte ou des icônes d’un composant interactif. La surface, le décor lumineux, l’encre opaque et le focus restent des couches distinctes. Qualifier les boutons pendant plusieurs cycles complets, au repos puis au survol, au focus, à la pression et à la reprise. Vérifier aussi le rendu statique en mouvement réduit. Effectuer toute manipulation de diagnostic ou de contraste sur un passage séparé de la captation de réception.

Le tableau qui suit documente le noyau historique conservé. [Fabrication du paquet statique](INSTALLATION.md) · [Manuel](manuals/village/README.md)

`site/index.html` est le point d’entrée. Le serveur de développement expose le contenu de `site/`. Les chemins relatifs, l’affichage mobile et l’ordre de chargement des bundles reprennent l’édition du 20 novembre 2026.

| Sources | Responsabilité |
|---|---|
| `src/v2-integrated/activities.js`, `state.js`, `narrative.js` | Registre des activités, progression, migrations et choix narratifs |
| `src/v2-integrated/experience.js`, `streets.js`, `bridge.js`, `adventure.js` | Déplacements, maisons, pont, jeux, Carnet et Galerie |
| `src/v2-integrated/grand-atelier.js`, `gift-model.js`, `gift-renderer.js`, `gift-art.js` | Confection en cinq étapes, paramètres et dessin des sept familles |
| `src/v2-integrated/studio.js`, `printed-cards.js`, `src/studio-model.js` | Brouillon de carte, cadrage et export |
| `src/creative-brief.js`, `creative-engine.js`, `creative-studio.js`, `src/v2-integrated/creative-writing.js` | Catégories de création, propositions locales et contrat du transport optionnel |
| `src/v2-integrated/audio.js`, `music-bed.js`, `memory-music.js`, `calendar.js` | Ambiances, activation par geste, WAV et calendrier |
| `site/v2-integrated/reveil.js`, `atelier-objects.js`, CSS et médias du site | Introduction de session, objets en perspective, rendu final et crédits |

Le script `src/v2-integrated/build-editorial.cjs` fixe l’ordre d’assemblage. Les fichiers autonomes servis directement se modifient dans `site/`. Les sources des bundles se modifient dans `src/`. Les dimensions des cadeaux et les réglages des cartes nourrissent les aperçus et les exports. Les médias du pont sont quatre films, aller et retour dans deux cadrages, issus d’une trajectoire de 16,83 m et 112 poses de caméra.

La copie de présentation utilise le moteur local. La configuration privée du serveur de génération et les directives propres à l’hébergement restent dans l’exploitation du site officiel. Aucun flux GitHub Actions ni déploiement automatique n’accompagne cette distribution.
