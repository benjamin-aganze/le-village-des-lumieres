# Carnet des Visites

La participation est volontaire. Dans le pied du Village, ouvrir **Confidentialité des visites**, puis **Participer au Carnet des Visites**. Le même emplacement permet de retirer l’accord. Le jeu et les créations restent accessibles indépendamment de ce choix.

Après le chargement de la page, le script compte l’accueil et des vues internes sur une liste fermée. Il envoie des lots légers après une ouverture ou une transition, au plus huit vues par lot et vingt-quatre lots par profil par jour UTC. Il relit l’exclusion avant chaque envoi. Le compte local des visites se prolonge tant que deux vues mesurées sont espacées de moins de trente minutes. Le stockage partagé et un verrou Web Locks coordonnent les onglets. Un rechargement est une vue supplémentaire. L’identité des personnes reste inconnue. Le format compact désigne une fenêtre de 767 pixels de large au plus.

Le navigateur conserve le choix de participation, le choix d’exclusion et quelques nombres nécessaires à la déduplication. Aucun identifiant de visiteur, URL libre, texte, photo, donnée de jeu ni identifiant de session administrative dans les événements. La liste publique des catégories couvre accueil, aventure, atelier, Studio, Carnet, Galerie et rues. Une vue détectée hors ligne peut être perdue. Les signaux GPC/DNT, le stockage indisponible ou les verrous indisponibles suspendent la mesure. Un profil privé peut participer indépendamment.

Le propriétaire ouvre le lien émis par son Bureau dans le même profil. La page de réglage est servie directement sur le Village, retire le fragment de l’adresse et affiche le résultat. Un lien consommé ou expiré demande un nouveau geste dans le Bureau. Chaque profil doit être configuré séparément. La suppression des données du site peut retirer l’exclusion et l’accord. Les agrégats ne permettent pas de retrouver une visite individuelle pour la corriger.

## Construire le paquet

Depuis la racine du dépôt officiel et avec l’archive canonique décrite dans [le contrat de distribution](CELEBRATIONS.md), exécuter dans un répertoire de sortie vide :

```powershell
python scripts/package-visites.py publication.zip sortie-visites-preview --channel preview
python scripts/package-visites.py publication.zip sortie-visites-production --channel production
```

La construction ajoute deux ressources au paquet festif du canal demandé et adapte son HTML, son lecteur de publication et sa CSP. Le script reconnaît exactement le domaine public, la Preview et le couple de ports localhost de recette. Chaque origine conserve ses propres préférences et contacte son Bureau dédié.

## Démarrage et confidentialité

Le compteur de Production commence avec des agrégats vierges. Le premier appareil propriétaire enregistre son exclusion sur le domaine du Village, puis confirme cette écriture avec un reçu HTTPS à usage unique. Le serveur ouvre alors la collecte et horodate le démarrage en UTC. Avant cette confirmation, même un visiteur volontaire ne transmet aucun événement de fréquentation. Une panne laisse les jeux et les créations disponibles.

Benjamin Aganze M. utilise ces totaux pour suivre les vues volontaires et les visites du Village. Cloudflare assure l’hébergement et peut traiter les connexions hors Québec. Le choix de mesure est accessible en pied de page. Le retrait arrête les envois suivants. Les statistiques du Carnet excluent les navigateurs configurés individuellement. Les agrégats journaliers expirent après la période de 30 jours. Les métriques techniques du fournisseur suivent une autre méthode. Une personne utilisant plusieurs profils peut apparaître plusieurs fois dans l’estimation.
