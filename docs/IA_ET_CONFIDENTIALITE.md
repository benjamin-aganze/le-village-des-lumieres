# Création et confidentialité

La copie GitHub démarre en mode local. Un moteur déterministe combine l’occasion, le destinataire, le ton et le parcours pour proposer un souhait et une finition. Les propositions sont éditables. Le visiteur décide de les appliquer et d’enregistrer sa création.

Sur le site officiel, une option contextuelle permet d’autoriser une variante distante. Le navigateur présente d’abord la proposition locale. Après consentement, il vérifie la disponibilité du service et sollicite la vérification humaine de Cloudflare. Le contrat transmet des catégories fermées et une autorisation à usage limité. Le Worker vérifie l’origine, le consentement, le challenge et la disponibilité du quota avant d’appeler Workers AI. Un modèle de texte peut rendre un message, un choix de composition et un ruban. Le parcours illustré du Studio peut recevoir une image.

Seuls les codes de contexte créatif sont transmis comme contenu au modèle. Les noms, signatures, souhaits libres et fichiers photo restent sur l’appareil. La connexion à Cloudflare après autorisation expose les informations réseau nécessaires à ce service. Le navigateur valide la proposition reçue. En cas de service fermé, d’échec, de délai dépassé ou de quota consommé, la proposition locale reste utilisable. Une réponse tardive ne remplace pas un texte en cours de modification.

La progression V1/V2, le brouillon volontaire du Studio et les objets sauvegardés restent dans le stockage local de l’origine visitée. Les photos personnelles sont temporaires. La Galerie conserve les paramètres nécessaires pour retrouver les objets. Le partage natif ou par courriel passe par une action volontaire.

Pour examiner le contrat, consulter `src/creative-model.js`, `src/creative-brief.js` et `src/creative-engine.js`. La configuration livrée dans `src/creative-config.js` désactive les appels externes pour tous les clones.
