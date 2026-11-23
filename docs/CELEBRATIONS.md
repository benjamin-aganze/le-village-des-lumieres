# Les fêtes à distance

Le Village officiel peut recevoir un signal de célébration pendant une visite. Noël fait apparaître un cadeau lumineux et six vœux sur la piste 04 *Mobile et contrôle partout* (35 s). Pour le Nouvel An, une comète dessine un cadran, 2027 apparaît au centre et 27 salves accompagnent la piste 03 *Jingling Sleigh Bells* (45 s). Les dates officielles et le compte à rebours suivent l’horloge locale. [Jouer au Village](https://le-village-des-lumieres.pages.dev/).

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
