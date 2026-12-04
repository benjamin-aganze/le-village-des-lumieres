# Guirlande architecturale V2 · version compacte

**V4_CHRISTMAS_GARLAND_V2_PHOTOREALISTIC_READY_FOR_REVIEW** · Revue artistique du propriétaire en attente.

La guirlande occupe exclusivement la jonction entre le panorama interactif et « UNE NUIT À RALLUMER · ÉDITION 2026 ». Les attaches sont au niveau du bord inférieur de la scène. La V1 sous les enseignes et les modifications suspendues du footer sont absentes. Le HEAD de départ et origin/main coïncidaient sur 384d8b4. Le HTML public a été vérifié identique à celui du paquet témoin.

## Direction et taille

Les rampes photographiées ont guidé la densité du sapin, les courbes et la profondeur des lampes. La capture Claude a servi au placement. Les agrandissements du maître montrent les boucles en laiton, les fils, le relief des cônes, les plis du velours et les aiguilles éclairées à proximité des lampes. Le vert est plus lisible que dans la V1 et les rubans restent bordeaux. La composition conserve une certaine régularité aux points d’attache.

La dernière demande réduit proportionnellement la largeur et la hauteur. À 1440 px, la guirlande occupe environ 1094 × 151 px au lieu de 1440 × 198 px. À 390 px, environ 320 × 62 px au lieu de 390 × 76 px. La composition mobile a ses propres branches et trois attaches. Quatre groupes de halos suivent les ampoules du visuel avec des cycles de 3,9 à 8,1 secondes. L’opacité est animée ; le feuillage reste fixe. Hors champ ou dans un onglet masqué, les cycles se suspendent. Le mode réduit, la pause et le mode sans animation laissent la guirlande éclairée.

## Performance et réception

| Largeur | LCP médian témoin | LCP médian V2 | CLS maximal V2 |
|---|---:|---:|---:|
| 390 px | 328 ms | 360 ms | 0.0009 |
| 1440 px | 468 ms | 336 ms | 0.0000 |

Trois chargements en contexte Chromium neuf par version à chaque largeur, depuis localhost, sans limitation CPU ou réseau. Une passe V2 par largeur comprenait l’enregistrement vidéo. La dispersion et le coût de l’enregistrement limitent l’interprétation des différences. CLS calculé par fenêtres de session. Vérifications supplémentaires à 320, 430 et 768 px. Aucun débordement. Les deux WebP ajoutent 87 136 octets pour mobile ou 222 468 pour grand écran ; une seule image est sélectionnée par viewport. Un CSS et un petit JS décoratif complètent les ressources.

35/35 tests réussis. Parcours complémentaire local avec configuration synthétique : Poste, Éloi, Alba, pont et demi-tour, mode calme, Grand Atelier, Carnet, Galerie, Studio, PNG et reprise. Contrôle des préférences de mouvement et de la suspension hors écran dans la recette responsive. Contrôle de l’onglet masqué par lecture du gestionnaire visibilitychange. Mobile émulé. Pas de certification Safari physique, ni de test de terrain sur réseau mobile. Les services distants restent exclus de la recette.

Comparée au paquet stable, la candidate complète modifie seulement index.html et ajoute guirlande.css, guirlande.js et deux WebP. Les scripts de livraison et les documents de continuité sont actualisés dans la branche locale. Aucun changement métier ni accès au Bureau privé. Aucun push, aucun déploiement, coût supplémentaire 0 $.

## Consultation portable

Ouvrir GALERIE.html pour les comparaisons, vidéos et gros plans. Pour le Village interactif dans l’archive décompressée, exécuter « node demo/scripts/serve.cjs » puis ouvrir http://127.0.0.1:8080/. La revue déjà lancée sur le poste utilise le port 5394. PROVENANCE.md documente le maître et les dérivés.
