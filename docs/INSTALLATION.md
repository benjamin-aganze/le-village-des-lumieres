# Installer et vérifier

## Visiter la V5 localement

Depuis la racine du clone, utilisez Node.js 22 ou supérieur. Le serveur de visite utilise la boucle locale et ne demande aucune clé. La configuration embarquée suffit à jouer. Exécutez les commandes suivantes dans des terminaux distincts.

    node v5/reseau/serve.mjs 5794
    npm test

Ouvrez [http://127.0.0.1:5794/](http://127.0.0.1:5794/). Ctrl+C arrête le serveur. `npm start` expose le dossier historique `site/` sur le port 8080 par défaut. Le serveur V5 ajoute les routes des quatre jeux et du Studio. La Table de ce serveur peut demander des ressources de revue absentes du clone public. Le paquet de diffusion, construit ci-dessous, utilise les photographies et les formes de secours publiées. `npm run build` assemble les bundles historiques. `npm test` contrôle cet assemblage et exécute les 35 tests V4 de ce clone. La qualification de publication a également exécuté 32 tests V5 dans le worktree de recette, avec des parcours Chromium et WebKit soumis à interception des services externes.

## Fabriquer le paquet statique complet

Python 3 et la liste explicite `v5/reseau/public-complet.txt` permettent de reconstituer le ZIP depuis le clone public. L’import ci-dessous appelle le constructeur et l’écriture déterministe du paquet. Choisissez une destination de travail locale.

    python -B -c "import importlib,sys; from pathlib import Path; sys.path.insert(0,'v5/reseau'); r=importlib.import_module('release-full'); print(r.base.write_zip(Path('VDL-V5-statique-complet.zip'),{'public/'+k:v for k,v in r.public_files().items()}))"

Le ZIP V5 publié le 12 décembre 2026 contient 148 fichiers publics. Son SHA-256 est `e06b4e77f3afa73f66fc338ccd65cf9e3e38601263a523c9e0a253d20f5777cf`. Le manifeste interne permet de vérifier l’extraction. Le dossier `public/` contient le site et les deux fichiers de règles Pages. Les intégrations publiques historiques de consentement, de configuration et de célébration sont raccordées au paquet complet. La recette neutralisée utilise une configuration embarquée, sans trafic de statistiques, et possède sa propre origine. Testez avec un profil et des données fictifs.

## Publier et restaurer

Cloudflare Pages utilise Direct Upload pour ce projet. GitHub conserve les sources. Le dépôt ne contient aucun workflow de publication à la date de la V5. La publication requiert un contrôle préalable indépendant de la branche, du paquet, du déploiement actif et du retour possible. Les ressources publiques seules alimentent le déploiement. Pour restaurer le Village après ce polissage, sélectionnez d’abord la V5 stable `50109770-cd1b-4246-9f2d-4c41555758d8` si elle est toujours disponible. Le retour V4 `7fc57fd7-bacc-41ca-a822-4b9ca5d70533` reste une référence historique. Contrôlez ensuite le domaine et les empreintes servies. Avant un retour, exportez les projets V5 accessibles. Conservez le stockage du navigateur afin de retrouver les projets à la prochaine ouverture de V5. [Historique de publication](CODEX_HANDOFF.md)

Le protocole, le domaine et le port forment l’origine d’une sauvegarde. Gardez la même origine et le même profil pour reprendre une visite. Le mode privé ou l’effacement du stockage peuvent la supprimer. Les fonctions de partage varient selon le navigateur.
