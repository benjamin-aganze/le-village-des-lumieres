# Carnet des Visites en Preview

La participation est volontaire. Dans le pied du Village de Preview, ouvrir **Confidentialité des visites**, puis **Participer au Carnet des Visites**. Le même emplacement permet de retirer l’accord. Le jeu et les créations restent accessibles indépendamment de ce choix.

Après le chargement de la page, le script compte l’accueil et des vues internes sur une liste fermée. Il envoie des lots légers après une ouverture ou une transition, au plus huit vues par lot et vingt-quatre lots par profil par jour UTC. Il relit l’exclusion avant chaque envoi. Le compte local des visites se prolonge tant que deux vues mesurées sont espacées de moins de trente minutes. Le stockage partagé et un verrou Web Locks coordonnent les onglets. Un rechargement est une vue supplémentaire. L’identité des personnes reste inconnue. Le format compact désigne une fenêtre de 767 pixels de large au plus.

Le navigateur conserve le choix de participation, le choix d’exclusion et quelques nombres nécessaires à la déduplication. Aucun identifiant de visiteur, URL libre, texte, photo, donnée de jeu ni identifiant de session administrative dans les événements. La liste publique des catégories couvre accueil, aventure, atelier, Studio, Carnet, Galerie et rues. Une vue détectée hors ligne peut être perdue. Les signaux GPC/DNT, le stockage indisponible ou les verrous indisponibles suspendent la mesure. Un profil privé peut participer indépendamment.

Le propriétaire ouvre le lien émis par son Bureau dans le même profil. La page de réglage est servie directement sur le Village, retire le fragment de l’adresse et affiche le résultat. Un lien consommé ou expiré demande un nouveau geste dans le Bureau. Chaque profil doit être configuré séparément. La suppression des données du site peut retirer l’exclusion et l’accord. Les agrégats ne permettent pas de retrouver une visite individuelle pour la corriger.

## Construire la Preview

Depuis la racine du dépôt officiel et avec l’archive canonique décrite dans [le contrat de distribution](CELEBRATIONS.md), exécuter dans un répertoire de sortie vide :

```powershell
python scripts/package-visites.py publication.zip sortie-visites-preview
```

La construction ajoute deux ressources et les raccordements HTML/CSP au paquet festif de Preview. Le collecteur s’active exclusivement sur l’alias `visites-preview.le-village-des-lumieres.pages.dev` ou les ports localhost de recette. Le paquet de Production conserve sa construction indépendante. Les données et le panneau de statistiques restent dans le dépôt privé du Bureau.
