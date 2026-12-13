# Le Village des Lumières

Une nuit d’hiver à traverser. Un souhait à confier à Mira, un éclat à façonner chez Éloi, un cadeau à assembler chez Alba. Leurs lumières se retrouvent au Grand Sapin.

**Créé par Benjamin Aganze M.** · Festive.js 2026 · V5 publiée le 12 décembre 2026

[Entrer dans le Village](https://le-village-des-lumieres.pages.dev/) · [Manuel officiel PDF](docs/manuals/village/MANUEL_VILLAGE.pdf) · [Galerie V5](docs/images/GALERIE_V5.md)

![Village en hiver, guirlande, destinations et accès au Passage et au Studio](docs/images/v5/accueil-desktop.jpg)

## Seize expériences, trois maisons

| Lieu | Douze activités historiques |
|---|---|
| Poste de Mira | Le sceau des souhaits, le courrier égaré, l’encre invisible |
| Atelier d’Éloi | Les miroirs d’hiver, le flocon parfait, les cloches du Nord |
| Chalet d’Alba | La lanterne à assembler, l’art d’emballer, les objets disparus |
| Rues et Place | Le chemin des lanternes, la constellation d’hiver, l’illumination collective |

Le **Passage des Échoppes** ouvre quatre jeux supplémentaires dès l’accueil. Dans **Le Réseau des Lumières**, ouvrez des vannes pour alimenter des fenêtres sans surcharge. **Le Prisme des Lumières** demande de guider un rayon jusqu’au cristal. Dans **Le Secret des Correspondances**, confrontez les témoignages pour rétablir la tournée de Mira. Dans **L’Art des Présents**, tapissez un coffret de rubans de deux cases. Les réussites ouvrent des motifs ou des **Empreintes des Lumières** à reprendre dans une édition. [Voir les jeux](docs/images/GALERIE_V5.md#les-quatre-jeux)

## Écrire, façonner, offrir

Le **Studio des Lumières** est ouvert dès l’accueil. Composez une édition en portrait, paysage ou carré. Personnalisez les mots, le motif, le papier et une photo locale, puis exportez en PNG. Le **portefeuille** conserve vingt projets sur l’appareil et permet l’export JSON. Après réouverture, choisissez à nouveau la photo personnelle.

Après le Sapin, le **Studio des souhaits** propose la carte historique et le **Grand Atelier** ouvre sept familles de cadeaux. Carte, lettre, lanterne, boule à neige, coffret-surprise, constellation personnelle et souvenir musical. Le Carnet suit votre parcours. La Galerie retrouve les créations conservées. Le souvenir musical permet d’emporter un WAV. [Comprendre la visite et les exports](docs/manuals/village/MANUEL_VILLAGE.md)

![Une édition V5 en cours de composition dans le Studio des Lumières](docs/images/v5/studio-desktop.jpg)

## Visiter à son rythme

Les destinations et les actions principales restent accessibles au clavier et au toucher. Les indices et retours sonores ont aussi une forme visuelle. La musique s’active à la demande et le mouvement suit les préférences du visiteur. Le Village réunit des ambiances d’hiver et des veillées de Noël et du Nouvel An. Le stockage est local. Les visites agrégées demandent un accord et la création V5 fonctionne localement. [Accessibilité](docs/ACCESSIBILITE.md) · [Célébrations](docs/CELEBRATIONS.md) · [Confidentialité](docs/IA_ET_CONFIDENTIALITE.md)

## Explorer le dépôt

Le site est statique. Les sources historiques de `src/` alimentent `site/`. Le moteur déterministe du Réseau, le modèle de document et le rendu de création V5 se trouvent sous `v5/`. Le portefeuille repose sur IndexedDB. Le paquet complet assemble une liste explicite d’actifs et de modules. [Architecture](docs/ARCHITECTURE.md) · [Installation et fabrication](docs/INSTALLATION.md)

    node v5/reseau/serve.mjs 5794
    npm test

Ouvrez `http://127.0.0.1:5794/` après la première commande. Node.js 22 ou supérieur est requis. Python 3 permet de fabriquer le paquet complet. [Commandes et différences locales](docs/INSTALLATION.md)

[Manuel PDF](docs/manuals/village/MANUEL_VILLAGE.pdf) · [Version HTML et lecture hors ligne](docs/manuals/village/README.md) · [Markdown](docs/manuals/village/MANUEL_VILLAGE.md) · [Médias](docs/MEDIAS.md) · [Crédits et licences](LICENSES.md)
