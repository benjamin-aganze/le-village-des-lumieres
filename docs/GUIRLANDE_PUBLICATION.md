# Publication de la guirlande · 4 décembre 2026

**V4_CHRISTMAS_GARLAND_PRODUCTION_SUCCESS**

[Village public](https://le-village-des-lumieres.pages.dev/) · [Preview finale](https://aa2214e0.le-village-des-lumieres.pages.dev/). Le manifeste des 84 ressources servies concorde avec chaque réponse de la Preview et de la Production. Les deux configurations Pages portent le total du ZIP à 86 fichiers.

- Déploiement Production : 7fc57fd7-bacc-41ca-a822-4b9ca5d70533
- Commit applicatif : 8bf6e5a58917d146d46c6954ccfe1d0e9f9bd076. Les trois fichiers de finition n’étaient pas encore committés sur la branche locale issue de 89fa78d. Cette livraison incorpore les dernières textures et les quatre groupes lumineux.
- ZIP reproductible : village-guirlande.zip · SHA-256 d236336a62ebf274d035b84824f26b9c1a24e5dbd4c11e2765948fbc0c4bf901
- Retour arrière : restaurer le déploiement Pages adae9019-7a09-4027-a7e6-d65359d8089f du bandeau compact puis vérifier ses 80 ressources contre le manifeste précédent et reprendre une sauvegarde. Le ZIP précédent a pour SHA-256 d0e32b04841d760e1199e1e1b56941b1462112c738940cebb5070cf0268e6531.

## Réception technique

35 tests existants réussis. Sur la Preview, les cinq largeurs de 320 à 1440 px ont été exercées dans Chromium et WebKit. Chromium a lu le site directement ; WebKit a exécuté les réponses HTTPS récupérées via un relais local de test avec vérification TLS et cache. Mobile émulé. Aucun téléphone physique certifié dans cette livraison.

Le test suspend la réponse WebP avant affichage, vérifie les halos invisibles, libère la photo et vérifie leur affichage après décodage. Les extrémités et ornements proviennent des deux images approuvées. Seul le garde de chargement a été ajouté à leur présentation. Les essais vérifient le scintillement par pixels, le clavier et le tactile, le mouvement réduit, le mode sans animation, la pause et la suspension hors écran. Les captures et enregistrements de Production sont dans captures/.

Parcours de réception sur Preview et Production : accueil, crédits, trois maisons, pont animé et demi-tour, déplacement calme, Grand Atelier et coffret, Carnet, Galerie, Studio, sauvegarde et reprise, export PNG, repli courriel et partage natif simulé. Les tests navigateur isolent les services distants. Aucun spectacle public, écriture statistique ni génération IA distante. Le compte à rebours est relevé sur la page publique. Les autres scripts métier, médias et réglages de sécurité restent identiques au manifeste précédent. Le Bureau privé, Gate B, D1 et les Workers n’ont fait l’objet d’aucune modification.

## Performance

| Format | Cache | LCP médian précédent | LCP médian guirlande (Preview) | CLS maximal guirlande |
|---|---|---:|---:|---:|
| 390 px | froid | 584 ms | 740 ms | 0.00259 |
| 390 px | chaud | 212 ms | 248 ms | 0.00000 |
| 1440 px | froid | 968 ms | 1544 ms | 0.00116 |
| 1440 px | chaud | 248 ms | 768 ms | 0.00000 |


Trois contextes Chromium neufs par site et largeur, avec un second chargement dans chaque contexte pour le cache chaud. Réseau HTTPS du poste, sans bridage artificiel. Les mesures comparent la Production précédente et la Preview de la guirlande avant bascule. Le rapport ne mesure pas les performances de terrain. Le CLS emploie les fenêtres de session et exclut les entrées récentes du visiteur.

## Budget et droits

Publication statique en téléversement direct sur le projet existant. Aucun achat, service ajouté ou appel à Workers AI. Le propriétaire avait attesté le forfait Free. Cloudflare renvoie HTTP 403 sur le profil de facturation et les abonnements, la facture réelle reste donc inaccessible. La livraison respecte les [limites Pages Free](https://developers.cloudflare.com/pages/platform/limits/). Le maître original et les dérivés finaux sont documentés dans GUIRLANDE_V2_PROVENANCE.md, avec autorisation de diffusion donnée par le propriétaire. Les ressources publiques ont été contrôlées avant publication ; le paquet exclut le maître et les pièces internes.
