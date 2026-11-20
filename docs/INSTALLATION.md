# Installer et vérifier

1. Cloner le dépôt ou télécharger son ZIP depuis GitHub, puis l’extraire avec ses sous-dossiers.
2. Dans ce dossier, vérifier `node --version` (22 ou supérieur), puis lancer `npm test`.
3. Lancer `npm start` et ouvrir http://127.0.0.1:8080/.
4. Arrêter le serveur avec Ctrl+C. Pour changer le port, définir la variable d’environnement `PORT`.

Aucune installation de paquet, clé ou authentification n’est nécessaire. Les fontes, GSAP, les quatre films et les quatre pistes musicales sont inclus. Le serveur lit les plages d’octets des médias, notamment pour le demi-tour du pont. Une fois l’archive téléchargée, le serveur et le navigateur peuvent fonctionner hors connexion.

La progression appartient à l’origine locale du navigateur. Garder le même protocole, la même adresse et le même port pour retrouver une visite. Le mode privé ou l’effacement du stockage peuvent la supprimer. Le partage dépend des capacités du navigateur. Le téléchargement local reste accessible.

Pour examiner une modification des sources, exécuter `npm run build`, puis `npm test`. Les tests du dépôt emploient le lanceur intégré à Node.
