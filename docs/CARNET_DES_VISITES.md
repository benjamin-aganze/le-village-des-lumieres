## V1.2 · Accord adulte mémorisé

Le compteur mesure les vues des sections des navigateurs participants. Une première ouverture reste silencieuse. Après un choix explicite dans « Confidentialité des visites », chaque document visible et chaque changement de section peuvent produire une vue, y compris après fermeture du navigateur. Deux onglets peuvent produire deux vues. La persistance porte sur une préférence identique pour tous, sans identifiant, date de visite ou journal de parcours. Les totaux sont regroupés par jour UTC et section pendant 30 jours. Le premier jour mesuré est conservé pour dater la série.

Un ancien accord V1 ne suffit pas. Un état indéterminé, un refus, une exclusion du propriétaire, GPC/DNT ou l’impossibilité d’utiliser le stockage suspendent la mesure. Le retrait est accessible depuis la même notice. Sur un appareil partagé, le choix vaut pour le profil du navigateur. Une personne peut le retirer ou utiliser un autre profil. L’exclusion propriétaire conserve son invitation privée et temporaire.

Le paquet est construit avec `scripts/package-visites.py`, l’archive de référence et l’option `--channel production --release-v12`. Le cache du document ne mesure aucune vue lui-même. Les catégories sont transmises après le rendu, sans cookie ni référent. Un robot exécutant JavaScript et imitant un accord reste techniquement possible. Les plafonds, échecs réseau, onglets masqués ou refus réduisent les totaux. La série porte uniquement sur la participation volontaire.

## 26 novembre 2026 · V1.2, compteur minimal en recette locale

Une requête HTML du Village ne contient pas l’exclusion ni le refus enregistrés par le navigateur. Ouvrir le Carnet ou le Studio peut changer de catégorie sans charger de nouveau document. Les accès au CDN incluent aussi des robots et des revalidations. Le Village public conserve la participation volontaire V1.

Dans la recette V1.2, la notice « Confidentialité des visites » permet de participer pour la page ouverte. Une fois ce choix fait, les changements de catégorie sont comptés automatiquement. L’accord reste en mémoire et expire au rechargement. Un refus ou une exclusion durable reste prioritaire et silencieux. Seule une action volontaire de refus écrit un choix négatif. Aucune date de dernière visite, aucun cookie analytique, aucune adresse réseau et aucun identifiant de personne dans les lots. La recette ne recherche ni géographie ni appareil. Les valeurs quotidiennes par catégorie expirent après 30 jours UTC.

Construction depuis la racine de ce dépôt avec une destination vide et l’archive canonique vérifiée : `python scripts/package-visites.py ../ui-mobile-preloader-2026-11-21/publication.zip ../carnet-minimal-20261126/preview-locale --channel preview --recette-v12-locale`. Seule l’origine de recette localhost:5862 reconnaît le modèle `recette=vues-v12`. Le paramètre sélectionne le test, sans conférer d’accord ni de privilège. Les invitations authentifiées à usage unique restent le mécanisme d’exclusion propriétaire. Le lancement des deux interfaces de recette figure dans le rapport privé.

**ADMIN_VISITES_MINIMAL_AGGREGATE_COMPLIANCE_BLOCKED** pour le comptage automatique de la fréquentation réelle sans accord. L’essai local mesure uniquement les pages des testeurs participants.

## 26 novembre 2026 · V1.1 avec accord préalable

Sur la Preview dédiée, « Confidentialité des visites » est accessible à l’entrée de la scène d’accueil et dans le pied de page. Le premier choix est libre. Fermer la notice ou continuer à jouer laisse le comptage désactivé. Un accord V1.1 explicite autorise les vues suivantes sur ce même profil. Le retrait prend effet pour les futurs envois. [Ouvrir la Preview](https://visites-preview.le-village-des-lumieres.pages.dev/?recette=vues-v11)

La mesure envoie les totaux par catégorie pour alimenter les agrégats journaliers conservés 30 jours. Elle reprend après rechargement seulement si l’accord V1.1 existe et que les contrôles de confidentialité le permettent. Un refus identifiable ou une exclusion existante a priorité. Une ancienne participation V1 seule, un retrait V1 indétectable et un navigateur neuf demandent tous un choix V1.1. Le refus n’expédie aucun accusé de réception. GPC, DNT et le stockage inaccessible suspendent la mesure. Le retrait de l’exclusion propriétaire restaure le choix du profil.

Le site canonique utilise toujours V1. Le modèle sans accord du premier essai décrit ci-dessous a été retiré en Preview et son point de collecte fermé. La nouvelle série commence au premier lot consenti. La recette utilise la même commande de construction Preview que ci-dessous. Un futur passage en Production exige une décision distincte sur la notice, les publics et le traitement par l’hébergeur.

## 26 novembre 2026 · Recette V1.1

La Production utilise la participation volontaire V1. Le nouveau modèle s’essaie sur l’URL dédiée de Preview. Son ouverture envoie automatiquement les effectifs des catégories visibles. La première ouverture et une recharge constituent chacune une vue. Le changement de catégorie compte une vue supplémentaire. La mesure ne permet pas d’estimer des sessions ou des visiteurs distincts. [Ouvrir la recette de mesure automatique](https://visites-preview.le-village-des-lumieres.pages.dev/?recette=vues-v11)

« Confidentialité des visites » affiche l’information et permet le refus ou la réactivation. Le refus vide le lot en attente et se conserve sur ce profil. Une exclusion propriétaire existante sur l’origine reste prioritaire. GPC, DNT et un stockage indisponible suspendent l’envoi. Les lots contiennent uniquement des effectifs par catégorie. Le compteur conserve les sommes par jour UTC pendant 30 jours. Cloudflare traite les connexions nécessaires au transport. La Preview ordinaire continue d’offrir la participation volontaire.

Construction depuis l’archive festive vérifiée : `python scripts/package-visites.py ARCHIVE SORTIE --channel preview --recette-v11`. Le constructeur refuse cette option avec le canal Production. Les protections d’origine restent présentes dans le client et le collecteur.

**Décision : ADMIN_VISITES_AUTO_COUNT_COMPLIANCE_BLOCKED.** Le dossier de Production devra établir les conditions de traitement des métadonnées par le fournisseur, la justification applicable aux publics visés et le traitement des anciens retraits. V1 effaçait l’accord au retrait. Un profil sans marqueur peut donc avoir déjà refusé. Le plan prévoit un choix affirmatif pour ces profils et une lecture séparée des séries. Aucun basculement Production dans ce lot.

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
