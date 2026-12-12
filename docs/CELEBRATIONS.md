# Les fêtes à distance

## Distribution V5

Le paquet public de 143 fichiers conserve le lecteur historique et les célébrations automatiques. La copie de recette simule le calendrier et désactive le signal distant. Les commandes de distribution ci-dessous documentent le cycle historique. Utilisez la fabrication V5 pour reconstituer le paquet publié. [Fabrication V5](INSTALLATION.md) · [Captures en temps simulé](images/GALERIE_V5.md#les-fêtes-en-simulation-locale)

Le Village officiel peut recevoir un signal de célébration pendant une visite. Noël fait apparaître un cadeau lumineux et six vœux sur la piste 04 *Mobile et contrôle partout* (35 s). Pour le Nouvel An, une comète dessine un cadran, 2027 apparaît au centre et 27 salves accompagnent la piste 03 *Jingling Sleigh Bells* (45 s). La bannière et ses comptes à rebours suivent America/Toronto. Les spectacles automatiques existants gardent leur horloge locale du navigateur. [Jouer au Village](https://le-village-des-lumieres.pages.dev/).

Le lecteur écoute en premier plan, relit un instantané HTTPS après notification et vérifie son canal, sa révision et son échéance. Une arrivée dans les quinze premières secondes rejoint la phase en cours. Un onglet mémorise les événements déjà joués. Les dialogues occupés et les créations en cours bénéficient des gardes habituelles. En cas d’indisponibilité, le parcours ordinaire continue.

En dehors d’une fête, le son démarre sur demande. Pendant la fête, une piste festive remplace l’ambiance si le navigateur le permet. Un geste peut débloquer le son. Le mode silencieux volontaire reste prioritaire. À la fin, le lecteur retrouve la musique du lieu ou le silence. Les textes restent lisibles en mouvement réduit.

## Distribution

La copie locale dans `site/` démarre en mode autonome. Le paquet Pages utilise le lecteur de publication et le canal de diffusion de la cible choisie. Le script de construction vérifie l’empreinte de l’archive canonique du 21 novembre, conserve les paramètres publics existants et intègre les sources suivies. Depuis la racine d’un clone avec son historique, fournir la copie de référence conservée par l’exploitant et une destination vide.

```powershell
python scripts/package-celebrations.py publication.zip sortie-preview --channel preview
python scripts/package-celebrations.py publication.zip sortie-production --channel production
npm test
```

La comparaison HTTPS du 23 novembre a vérifié les 74 ressources servies. Hors en-têtes et raccordement HTML, les deux distributions partagent les mêmes ressources. Les essais de lecture audio couvrent Chromium et Firefox. L’écoute physique sur iPhone et Android reste à qualifier.

## Cycle éditorial publié en décembre 2026

La bannière compte les jours avant Noël, affiche « Joyeux Noël 2026 » pendant le 25 décembre puis compte les jours avant le Nouvel An dès le 26. Elle affiche « Bonne année 2027 » pendant le 1er janvier et reprend le compte à rebours de Noël 2027 le 2 janvier. Les quatre transitions interviennent à minuit à Toronto, sur une page ouverte. Les petites perles descendent dans le cadre réservé, avec un plan d’étoiles et un plan de halos. Le mouvement respecte la visibilité, la pause et les réglages du visiteur. Les perles au clic ont leur propre préférence persistante.
