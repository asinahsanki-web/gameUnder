# Ekko

Jeu de bluff en français pour une communauté privée. Le hall accueille une seule partie à la fois, de 3 à 20 participants. Le mode Entraînement réunit une personne et cinq robots dans le navigateur. Les comptes et statistiques en ligne restent séparés.

## Lancer le jeu

Avec Node 22 ou 24, exécuter `npm ci`, `npm test`, puis `npm run dev`. Pour lancer une partie d’essai, cliquer sur **Je suis prêt**. Le bouton lune change l’ambiance. Cliquer sur sa carte ouvre l’éditeur du pseudo et de la photo. Choisir un portrait ou importer une image, puis faire glisser et zoomer avant de valider. Les six photos de démonstration sont générées.

L’adresse locale ouvre l’entraînement par défaut. Ajouter `?online` pour accéder à la communauté. Sur Netlify, le mode en ligne est sélectionné par défaut. Ajouter `?demo` pour essayer sans accès à la base commune.

## Déploiement

1. Importer le dépôt depuis GitHub dans Netlify et sélectionner main. Le fichier netlify.toml donne la commande de compilation et le dossier dist.
2. Activer le fournisseur Google dans Supabase Auth avec un client OAuth Web. Copier dans Google Cloud l’URL de rappel fournie par Supabase. Renseigner l’identifiant et le secret du client dans Supabase uniquement.
3. Dans Supabase Auth, régler Site URL sur l’origine HTTPS Netlify et autoriser la redirection du jeu vers cette origine avec le chemin /?online. Tester la connexion avec le compte administrateur avant l’ouverture.
4. Avec le compte Google autorisé, choisir **Déjà inscrit · Google**, puis **Réglages > Administration**. Définir le code d’accès initial et le transmettre en privé. Sa rotation ne révoque pas les inscriptions existantes.
5. Essayer avec trois comptes distincts et un spectateur. Les joueurs rejoignent la file avant de se déclarer prêts. Un joueur qui reste dans le hall ne bloque pas le départ.

## Architecture

React et TypeScript pour le client, cartes CSS et dessins vectoriels. Le client recadre la photo en JPEG de 320 × 320 pixels. Les photos du jeu privé restent séparées des réponses de synchronisation et sont récupérées par les comptes inscrits uniquement. Le client n’utilise que la clé publiable. La fonction Supabase ekko contrôle l’identité Google, les rôles, les pouvoirs, les phases, les votes et les récompenses. Le signal Realtime ne transporte qu’un numéro de révision.

Les deux tables de server/setup.sql et la fonction server/index.ts avec server/game.js sont à déployer séparément du client. La fonction valide elle-même la session auprès de Supabase Auth. La seule action avant authentification est la validation du code de première inscription. Les secrets d’administration restent côté serveur. Pour un nouveau projet, définir owner_email en minuscules dans ekko_state, ligne 1, depuis la console privée, et remplacer les paramètres publics de session.ts.

## Limites de cette version

Le serveur garde la salle et les profils dans une ligne versionnée. Une interaction ou une synchronisation déclenche le passage des échéances. Les minuteurs reprennent à la reconnexion. Tester la charge avant d’élargir la communauté et prévoir une limitation de débit en amont. Les robots utilisent des indices préparés et des votes simulés. La banque de mots, les variantes de rôles et les récompenses sont une première série. La personnalisation avancée, les saisons et la modération détaillée restent à développer.

## Début de partie

Après le tirage, les cartes présentent le mode, le camp, le rôle, les éventuels liens ou missions et le mot secret. Les joueurs peuvent avancer, revenir en arrière et retrouver leurs informations dans **Mes cartes** pendant la manche. Les spectateurs ont une présentation distincte.

La lecture dure 24 à 36 secondes selon le mode et la taille du groupe. L’action `understood` permet au serveur de démarrer dès que tous les participants ont validé **J’ai compris**. Un joueur inactif ne bloque pas la partie au-delà du temps prévu.

## Déroulement d’une manche

Chacun pose un indice sur sa carte à son tour. Le panneau Discussion s’ouvre ensuite pour un seul message par joueur encore en lice, puis reste en lecture seule pendant le vote et le verdict. Le vote se fait sur une carte et demande une confirmation. Les spectateurs disposent de leur propre chat. Sur mobile, le panneau de discussion passe au-dessus des cartes pendant le débat.

Le serveur distingue les actions `clue` et `debate` et contrôle les numéros de partie et de manche. Déployer la fonction et le client de la même version ensemble. Les animations suivent la préférence de réduction des mouvements du navigateur.

## Tutoriel et plateau

À sa première inscription, chaque membre découvre une mini-manche privée avant de personnaliser son profil. Les exercices ne publient rien dans la partie. Terminer ou passer le tutoriel enregistre ce choix sur le compte. Les profils plus anciens peuvent le lancer depuis **Règles**. La version d’entraînement enregistre le choix dans le navigateur.

La table de jeu regroupe les cartes en deux rangées pour les petits groupes et ajoute des rangées pour les parties plus nombreuses. Le jeton central indique la phase. Le hall conserve sa disposition habituelle.

## Vérification avant ouverture

Exécuter `npm run typecheck`, `npm test` et `npm run build`. Après `npm run dev`, ouvrir `/tests/visual.html?demo` pour vérifier les animations et le placement des cartes sur quatre largeurs d’écran. Ajouter `&reduce` pour simuler la réduction des animations. Ces vérifications utilisent des personnages fictifs et sont exclues de la version publiée.

Avant d’accueillir les joueurs, déployer ensemble `server/index.ts` et `server/game.js` dans la fonction Supabase `ekko`. Netlify publie uniquement le client. Tester ensuite les inscriptions et une partie avec plusieurs comptes distincts.
