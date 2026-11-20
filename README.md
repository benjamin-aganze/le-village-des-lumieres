# Le Village des Lumières

**Une création originale de Benjamin Aganze M.**

À la veille de Noël, les fenêtres du Village attendent qu’on les rallume. Mira accueille les premiers souhaits à la Poste, Éloi prête ses outils et Alba prépare les cadeaux. Imaginée, conçue, écrite et dirigée par Benjamin Aganze M., cette aventure se prolonge jusqu’au Nouvel An.

[Jouer au Village](https://le-village-des-lumieres.pages.dev/)

![La place du Village et ses maisons éclairées](docs/images/village.jpg)

## Du premier souhait au Grand Sapin

La visite compte douze activités. On remet du courrier en ordre, on reproduit une mélodie et on assemble une lanterne. Trois rues prolongent le parcours. Le Pont des Souhaits se traverse au moyen de films calculés à partir d’une scène 3D. On peut faire demi-tour en mouvement, passer immédiatement ou choisir la traversée calme en images fixes. Le Carnet conserve les découvertes et les récompenses.

## À l’établi du Père Noël

Le Grand Atelier permet de fabriquer une carte, une lettre, une lanterne, une boule à neige, un coffret, une constellation ou un souvenir musical. Les choix de l’aventure se retrouvent dans les motifs et les finitions. Une création sauvegardée peut servir de point de départ à une variante dans la Galerie.

![Le Père Noël et la création installée sur son établi](docs/images/grand-atelier.jpg)

Dans le Studio, on peut associer une photographie personnelle à un souhait et essayer trois compositions éditoriales. Le texte reste modifiable jusqu’à l’export PNG. Le souvenir musical peut aussi être emporté au format WAV. Quatre ambiances accompagnent les lieux, les jeux, Noël et le Réveillon. Le visiteur commande le son. Les spectacles du 25 décembre 2026 et du Nouvel An 2027 suivent l’horloge locale.

![La composition d’une carte dans le Studio des souhaits](docs/images/studio.jpg)

## Lancer une visite locale

Avec **Node.js 22 ou plus récent**, depuis la racine du dépôt, exécuter **`npm start`** puis ouvrir **http://127.0.0.1:8080/**. Le démarrage utilise exclusivement Node et les fichiers inclus. On peut lancer directement `node scripts/serve.cjs`.

| Commande | Usage |
|---|---|
| `npm start` | Servir le Village sur l’interface de boucle locale |
| `npm test` | Vérifier la concordance des bundles et les règles du jeu, du Studio et des sauvegardes |
| `npm run build` | Régénérer les deux bundles JavaScript et la feuille de styles à partir des sources éditables |

Le moteur créatif local compose des suggestions à partir du parcours. Sur le site officiel, le visiteur peut aussi autoriser une variante en ligne sous quota. Les noms, photos et textes personnels restent sur son appareil. [Fonctionnement et confidentialité](docs/IA_ET_CONFIDENTIALITE.md)

## Parcourir les sources

Le site est écrit en HTML, CSS et JavaScript. Les scènes utilisent les photographies et films distribués, Canvas dessine les créations et Web Audio accompagne les activités. Le clavier, le mouvement réduit, les contrôles du son et les solutions de repli font partie du parcours.

- [Architecture et carte des sources](docs/ARCHITECTURE.md)
- [Installation et vérification locale](docs/INSTALLATION.md)
- [Fonctionnalités et accès](docs/FONCTIONNALITES.md)
- [Accessibilité](docs/ACCESSIBILITE.md)
- [Présentation Festive.js et contributions](docs/FESTIVEJS_2026.md)
- [Crédits, licences et inventaire des médias](LICENSES.md)
- [Contribuer](CONTRIBUTING.md) · [Signaler un problème de sécurité](SECURITY.md)
