# CLAUDE.md

Guide pour Claude Code dans ce dépôt. Répondre en français.

## Projet

VYNKONFC : boutique en ligne de plaques NFC qui ouvrent la page d'avis Google d'un commerce, et de sites web pour commerçants. Site en français.

Tout le site tient dans `index.html` (HTML, CSS, JavaScript et images en base64). Pas de framework, de dépendance à installer, de compilation ni de tests.

## Lire et modifier `index.html`

- Ne pas lire le fichier en entier : deux règles CSS contiennent de très longues images base64, `.plq` (photo de la plaque) et `.logo`. Chercher avec Grep, puis lire par plages en évitant ces deux lignes.
- Ordre du fichier : styles, HTML de l'accueil, puis un seul `<script>`. Les sections CSS sont repérées par des commentaires (`/* nav */`, `/* panier & compte */`, `/* film produit */`...).
- Le code est volontairement compact : garder ce style et ne pas reformater le fichier.

## Fonctionnement

- **Produits** : le tableau `P` génère les cartes, les pages produit et les prix du panier. Les prix y sont des chaînes à virgule (`"19,99"`), converties en centimes par `cents()`. Ne pas changer un `id` existant : il sert aux URL, aux paniers enregistrés et aux commandes.
- **Navigation** : `route()` lit le hash. `#produit-<id>` affiche une page produit dans `#prod`, tout autre hash affiche l'accueil `#home`.
- **Film produit** : `film()` crée la plaque 3D, `runFilm()` l'anime au défilement.
- **Apparitions** : un élément `.fold` reste invisible tant que `fold()` ne l'observe pas. Rappeler `fold()` après tout ajout dynamique.
- **Panier** : stocké dans `localStorage` (`vk-cart`), fusionné avec Firebase à la connexion, 20 unités maximum par produit.
- **Firebase** (projet `vynko-nfc`, SDK chargé depuis gstatic) : connexion Google et Realtime Database, chemins `users/<uid>/cart` et `orders/<uid>`.

## Valeurs répétées à garder synchronisées

- **Livraison** (4,90 €, offerte dès 79 €) : constantes `SHIP` et `FREE` en centimes, et textes du bandeau d'atouts `.plus`, des questions `#questions`, du pied de page, de `page()` et de `PRIX()`.
- **Déroulé de commande** : section `#commande` et constante `PROC`.
- **TVA** (non applicable, art. 293 B du CGI) : constante `TVA`, et textes du pied de page, de `page()`, de `PRIX()` et de `draw()`.
- **Prix des sites web** (à partir de 200 €) : écrit directement dans la section `#sites`.

- **Assistant Vynko** : bouton et fenêtre dans `index.html`, IA dans `api/vynko.js` (variable `ANTHROPIC_API_KEY` sur Vercel). Les prix et informations sont répétés dans `SYSTEM`, `FICHE` et `VK` (réponses de secours). Mode test Gemini : taper `/cle VOTRE_CLE` dans Vynko enregistre la clé dans le `localStorage` du navigateur (`vk-gemini`) ; `/cle` seul l'efface. Sinon, la constante `GEMINI_CLE` (clé visible par tous, réservée aux tests). Les consignes `VKSYS` sont copiées depuis `SYSTEM`.

## Design

- Thème clair, effet verre (`.glass`), formes très arrondies, accent bleu `#0071e3`. Réutiliser les variables de `:root`.
- Fond pastel fixe commun à tout le site (`body::before`) : garder les sections transparentes ou en blanc translucide.
- Police Syncopate réservée au nom de marque (`.wm`).
- Vérifier chaque changement visuel sur mobile et ordinateur, et respecter `prefers-reduced-motion`.

## Pas encore terminé

- Paiement en ligne non branché : une commande est enregistrée « en attente de paiement », et seulement si le client est connecté, alors que le texte du compte dit que la connexion est facultative.
- Devis : fenêtre `#devis` (besoin, nom, commerce, adresse avec suggestions adresse.data.gouv.fr et carte Google Maps, e-mail ou téléphone). Envoi vers `api/devis.js` : e-mail via Resend si `RESEND_API_KEY` et `DEVIS_TO` sont définies sur Vercel (`DEVIS_FROM` facultatif), sinon la demande est seulement écrite dans les journaux Vercel. E-mail pas encore configuré.
- Le panier ne demande ni le lien d'avis Google ni l'adresse de livraison, pourtant nécessaires pour traiter une commande.
- Aucun moyen de contact sur le site.
- Mentions légales et CGV absentes.
- Règles de sécurité Firebase absentes du dépôt et non vérifiées.
- Site non hébergé. Une fois en ligne, ajouter son domaine aux domaines autorisés de Firebase Authentication.

## Sécurité

- La clé `apiKey` de Firebase dans `index.html` est publique par conception. La protection des données repose sur les règles de la base.
- Ne jamais mettre de vrai secret dans ce dépôt (jeton GitHub, clé secrète de paiement, compte de service Firebase) : tout le code est visible dans le navigateur.
- Les montants sont calculés dans le navigateur, donc falsifiables. Un futur paiement devra recalculer les prix côté serveur.

## Git

- Dépôt : `https://github.com/martinqueritet-web/site-web`, branche `main`.
- Si `git` est introuvable, utiliser `C:\Program Files\Git\cmd\git.exe`.
- Messages de commit en français. N'envoyer sur GitHub que lorsque c'est demandé.
