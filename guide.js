import { roles } from "./briefing.js";

// Each example is local to the tutorial. It never takes an action at the table.
const role = (name, timing, scene, action, result, active = false) => ({
  name,
  body: roles[name],
  timing,
  scene,
  action,
  result,
  active,
});
const power = (name, timing, scene, action, result) =>
  role(name, timing, scene, action, result, true);
const card = (name, body, timing, scene, action, result) => ({
  name,
  active: false,
  body,
  timing,
  scene,
  action,
  result,
});

export const families = [
  {
    name: "Échos",
    shade: "blue",
    entries: [
      power(
        "Détective",
        "Choisis deux joueurs différents dans Pouvoirs. Tu peux te choisir en second.",
        "Yuki propose « miel ». Luna propose « chenille ».",
        "Comparer Yuki et Luna",
        "Mots différents ! Tu ignores encore qui est le Mirage. Compare leurs indices au tien.",
      ),
      power(
        "Gardien",
        "Protège quelqu’un avant la fin du vote. Le bouclier disparaît à la manche suivante.",
        "Yuki risque l’élimination. Tu penses qu’elle est de ton camp.",
        "Protéger Yuki",
        "Yuki reçoit le plus de votes. Son bouclier absorbe le coup et personne ne sort.",
      ),
      power(
        "Mentaliste",
        "Ouvre Pouvoirs et confirme. Tu n’as personne à cibler.",
        "Ton mot est « Abeille ». Tu veux vérifier la première lettre du mot des Échos.",
        "Lire la première lettre",
        "Tu découvres la lettre A. Les autres joueurs ne voient pas ta réponse.",
      ),
      power(
        "Juge",
        "Agis avant le décompte des voix. Les messages déjà envoyés comptent toujours.",
        "La table accuse Nino. Un indice de Luna te fait douter.",
        "Annuler ce vote",
        "Les votes sont effacés. Les joueurs qui n’ont pas encore parlé ont 15 secondes pour le faire avant le nouveau vote.",
      ),
      power(
        "Médium",
        "Choisis un joueur éliminé qui a laissé un dernier message au verdict.",
        "Avant de sortir, Mochi a écrit quelques mots. Tu veux les relire.",
        "Écouter Mochi",
        "« Méfiez-vous de la personne qui a dit chenille. » C’est un témoignage, à toi de le vérifier.",
      ),
      power(
        "Messager",
        "Sélectionne une autre personne et envoie jusqu’à 140 caractères. Un Espion peut intercepter la lettre.",
        "Tu soupçonnes Mango et tu veux prévenir Yuki.",
        "Envoyer une lettre à Yuki",
        "Yuki reçoit « Compare les indices de Mango et Nino » sans voir ton nom. Cette lettre ne lui ouvre pas de canal de réponse.",
      ),
      role(
        "Citoyen",
        "À chaque manche, donne un nouvel indice. Ton camp gagne quand tous les Mirages sont éliminés.",
        "Ton mot est « Abeille ». Les autres ont dit « miel », « ruche » et « chenille ».",
        "Repérer l’intrus",
        "« Chenille » évoque plutôt un papillon. Demande à son auteur de défendre son indice avant de voter.",
      ),
    ],
  },
  {
    name: "Mirages",
    shade: "red",
    entries: [
      power(
        "Caméléon",
        "Choisis une autre personne avant de donner ton prochain indice. Tu gardes ton objectif de Mirage.",
        "Tu as « Papillon » et tu soupçonnes Yuki d’avoir le mot des Échos.",
        "Copier le mot de Yuki",
        "Ton mot devient « Abeille ». Yuki conserve le sien. Tu peux maintenant proposer « nectar ».",
      ),
      power(
        "Saboteur",
        "La limite vaut pour tout le monde, toi compris, si une autre manche commence.",
        "Les Échos donnent de longues explications pour se reconnaître.",
        "Limiter les indices",
        "À la prochaine manche, « sur les fleurs » passe. « Sur toutes les fleurs » est trop long.",
      ),
      power(
        "Espion",
        "Attends qu’une lettre ou un message de lien ait été envoyé. Tu en lis le texte, sans le nom de l’auteur.",
        "Deux joueurs semblent se coordonner en secret.",
        "Intercepter le dernier message",
        "« On vote contre Mango ? » Tu connais leur intention, mais un nouveau message ne te sera pas transmis.",
      ),
      role(
        "Infiltré",
        "Tu n’as pas de pouvoir à activer. Les Mirages gagnent dès qu’ils représentent au moins la moitié des survivants.",
        "Tu as « Papillon ». Les autres parlent de fleurs et de pollen.",
        "Choisir un indice discret",
        "« Ailes » convient à plusieurs insectes. Tu restes crédible sans donner ton mot.",
      ),
    ],
  },
  {
    name: "Anomalies",
    shade: "purple",
    entries: [
      role(
        "Fantôme",
        "Après ton élimination par le vote, écris une seule réponse au verdict en 15 secondes. En mode Inversé, vise le mot des Mirages.",
        "En Classique, tu as entendu « miel », « pollen » et « ruche ».",
        "Répondre « Abeille »",
        "C’était le mot des Échos. Tu remportes la partie en solo, même après ton élimination.",
      ),
      role(
        "Bouffon",
        "Tu reçois le mot des Échos. Tu dois vraiment sortir à la suite du vote, même en Survie.",
        "Il te reste deux vies en mode Survie et tout le monde vote contre toi.",
        "Voir le verdict",
        "Il te reste une vie. Pour gagner seul, tu dois encore te faire éliminer au vote.",
      ),
    ],
  },
  {
    name: "Empreintes",
    shade: "rose",
    entries: [
      card(
        "Amoureux",
        "Ce lien s’ajoute à ton rôle. Si l’un de vous est éliminé, l’autre tombe aussi. Restez les deux derniers pour gagner ensemble.",
        "En Duo ou en Trahison, ouvre Pouvoirs pour échanger avec ton partenaire tant que vous êtes en vie. Chaque message est limité à 140 caractères.",
        "Tu es lié à Nino. La table s’apprête à voter contre lui.",
        "Écrire à Nino",
        "Nino reçoit « Défends ton indice, je vais t’aider ». Vous pouvez vous répondre, mais un Espion peut lire le dernier message.",
      ),
      card(
        "Jumeaux",
        "Ce lien peut se former à partir de sept joueurs. Chacun garde son rôle et son objectif. Si ton jumeau tombe, tu restes en jeu.",
        "Dans Pouvoirs, chacun peut envoyer un message privé de 140 caractères par manche tant que les deux sont en vie.",
        "Mochi est ta jumelle. Vous hésitez entre deux suspects.",
        "Envoyer mon unique message",
        "Mochi reçoit « Je soupçonne Luna ». Elle peut te répondre, mais tu dois attendre la manche suivante pour lui réécrire.",
      ),
    ],
  },
];
export const activePowers = families.flatMap((group) =>
  group.entries.filter((c) => c.active).map((c) => c.name),
);

export const variants = [
  {
    name: "Rythme et indices",
    shade: "violet",
    entries: [
      card(
        "Classique",
        "Décris ton mot sans le citer. Écoute les indices, puis utilise ton unique message pour défendre ton camp ou accuser un suspect.",
        "Chacun a 15 secondes pour son indice. La discussion dure jusqu’à 60 secondes et le vote jusqu’à 20 secondes.",
        "Mango et Luna ont reçu le même nombre de voix.",
        "Départager les suspects",
        "Le groupe a 10 secondes pour revoter entre les ex æquo. Si l’égalité persiste, le hasard les départage.",
      ),
      card(
        "Blitz",
        "Les règles de base restent les mêmes, mais tu as seulement 8 secondes par indice et 30 secondes de discussion.",
        "Prépare ton indice pendant le tour des autres. Le vote garde sa limite de 20 secondes.",
        "Tu hésites entre deux formulations et les 8 secondes s’écoulent.",
        "Voir la suite",
        "La table voit « Temps écoulé » et le tour passe au suivant. Tu peux toujours te défendre dans la discussion.",
      ),
      card(
        "Silence",
        "Donne ton indice avec un à trois émojis simples. Garde le texte pour la discussion.",
        "Envoie les émojis sans espaces ni ponctuation. Change d’indice à la manche suivante.",
        "Ton mot secret est « Cinéma ». Comment le faire comprendre ?",
        "Montrer un indice",
        "🎬🍿 évoque une séance de cinéma. La discussion écrite s’ouvre après le dernier indice.",
      ),
      card(
        "Picasso",
        "Tu as 35 secondes pour dessiner ton indice à main levée. Les autres voient ton dessin sur ta carte.",
        "Trace un détail reconnaissable sans écrire le mot. Valide ton dessin avant la fin du chrono.",
        "Ton mot est « Abeille ». Tu veux éviter un dessin trop évident.",
        "Trouver une idée",
        "Dessine les alvéoles d’une ruche. Les Échos peuvent faire le rapprochement sans que tu dévoiles tout.",
      ),
      card(
        "Double mot",
        "Tu reçois deux mots secrets. Cherche un point commun et donne un seul indice pour les deux.",
        "Les deux mots sont interdits dans ton indice. Les Mirages ont chacun une autre paire.",
        "Tu reçois « Abeille » et « Gâteau ».",
        "Trouver le lien",
        "« Miel » peut évoquer ce que produit l’une et un ingrédient de l’autre.",
      ),
      card(
        "Madagascar",
        "Les mots secrets viennent de Madagascar. Les Échos et les Mirages peuvent avoir deux plats, deux plantes ou deux lieux proches.",
        "Tu as 15 secondes pour évoquer une particularité du mot, sans le nommer.",
        "Ton mot est « Ravitoto ». Quel détail le distingue du romazava ?",
        "Montrer un indice",
        "« Feuilles pilées » décrit la préparation du ravitoto. Quelqu’un qui dit « bouillon » a peut-être l’autre plat.",
      ),
    ],
  },
  {
    name: "Secrets et surprises",
    shade: "secret",
    entries: [
      card(
        "Chaos",
        "À chaque manche, lis la consigne de la table. Elle peut changer la façon de donner les indices ou masquer des informations.",
        "Une question, un seul mot, trois mots maximum, des émojis ou l’interdiction du E peuvent être imposés. La panique réduit le temps à 5 secondes. Le vote secret masque les votants. Les indices anonymes sont mélangés et révélés ensemble après le dernier tour.",
        "La consigne est « Sans la lettre E ». Ton mot est « Abeille ».",
        "Essayer « miel »",
        "Refusé, « miel » contient un E ! Essaie plutôt « dard ». Les lettres accentuées comptent aussi.",
      ),
      card(
        "Mystère",
        "Quand un joueur est éliminé, son rôle reste caché. Tu ne sauras qu’à la fin si tes soupçons étaient justes.",
        "Garde une trace des indices et des votes dans ton carnet privé. Les rôles sont dévoilés au résultat final.",
        "Luna vient d’être éliminée après un indice suspect.",
        "Voir le verdict",
        "Tu apprends que Luna quitte la table. Son rôle reste inconnu, même si la partie continue.",
      ),
      card(
        "Psychologique",
        "Ton mot est visible, mais tu ignores ton camp et ton rôle. Les autres sont dans la même situation.",
        "Compare ton indice à ceux du groupe pour deviner si tu appartiens à la majorité. Il n’y a aucun pouvoir à activer.",
        "Tu as « Papillon ». Trois personnes évoquent le miel.",
        "Interpréter les indices",
        "Tu es peut-être un Mirage. Avec « fleurs », tu peux tester cette hypothèse sans dévoiler ton mot.",
      ),
      card(
        "Double identité",
        "Ta carte de mission te donne un objectif individuel. Tu peux gagner le bonus même si ton camp perd.",
        "Évite tous les votes contre toi, reste en vie ou vote contre un Mirage, selon la mission reçue. Réussir rapporte 10 XP et 10 pièces en plus.",
        "Ta mission est « Ne reçois aucun vote ». Une seule personne vote contre toi, puis change de cible au second tour.",
        "Vérifier la mission",
        "La mission est manquée. Le premier vote compte aussi. Tu peux encore gagner avec ton camp.",
      ),
      card(
        "Inversé",
        "Le Fantôme doit deviner le mot de la minorité, celui des Mirages. Les deux camps conservent leurs objectifs habituels.",
        "À partir de 6 joueurs. Une fois éliminé, le Fantôme a 15 secondes pour proposer un seul mot.",
        "Les Échos ont « Abeille » et les Mirages « Papillon ». Tu es le Fantôme.",
        "Répondre « Papillon »",
        "Tu gagnes seul. Dans ce mode, répondre « Abeille » t’aurait fait perdre ta chance.",
      ),
      card(
        "Infection",
        "À la fin de la deuxième manche, un Écho peut devenir un Mirage. Son rôle devient Infiltré et son mot change.",
        "À partir de 6 joueurs. La partie doit encore être en cours avec au moins 5 survivants. Vérifie Mes cartes avant de donner ton prochain indice.",
        "Il reste six joueurs et deux Mirages. Un Écho est infecté.",
        "Recompter les camps",
        "Il y a maintenant trois Mirages sur six joueurs. Ils atteignent la moitié et gagnent immédiatement.",
      ),
    ],
  },
  {
    name: "Liens et défis",
    shade: "pink",
    entries: [
      card(
        "Duo",
        "Deux joueurs tirés au sort deviennent Amoureux. Ils peuvent partager le même camp ou appartenir à des camps différents.",
        "À partir de 6 joueurs. Utilisez Pouvoirs pour vous parler en privé. Une élimination vous emporte tous les deux.",
        "Ta partenaire reçoit le plus de votes. Le Gardien l’a protégée.",
        "Voir le verdict",
        "Elle reste à la table et toi aussi. Si vous restez seuls à la fin, vous gagnez ensemble.",
      ),
      card(
        "Trahison",
        "Les deux Amoureux viennent forcément de camps opposés. Chacun connaît son partenaire et peut lui écrire en privé.",
        "À partir de 6 joueurs. Si l’un est éliminé, l’autre aussi. Pour remporter une victoire commune, restez seuls avant qu’un camp ne gagne.",
        "Il reste un Écho, un Mirage et toi, un Écho lié au Mirage. Le troisième joueur est éliminé.",
        "Qui gagne ?",
        "Vous êtes les deux derniers Amoureux. Votre victoire commune passe avant celle des Mirages.",
      ),
      card(
        "Survie",
        "Chaque joueur commence avec deux vies. La personne désignée par le vote perd une vie, sauf si elle est protégée.",
        "Après ta première vie perdue, tu participes encore aux indices, à la discussion et au vote. La seconde perte t’élimine.",
        "Tu as deux vies. Quatre personnes votent contre toi et tu arrives en tête.",
        "Compter mes vies",
        "Tu perds une seule vie pour ce verdict, quel que soit le nombre de voix.",
      ),
      card(
        "Compétitif",
        "Les indices sont limités à 60 caractères. Les joueurs sont Citoyens ou Infiltrés, sans pouvoir spécial.",
        "Les gains de fin de partie en XP et en pièces sont doublés. Les bonus quotidiens en cristaux gardent leur valeur habituelle.",
        "Ton camp gagne. Une victoire vaut normalement 10 XP de participation et 25 XP de victoire.",
        "Calculer mes gains",
        "Tu gagnes 70 XP et 70 pièces. Si ton camp avait perdu, tu aurais gagné 20 XP et 20 pièces.",
      ),
      card(
        "Tournoi",
        "Ton score cumule les points de trois parties. Les camps, les rôles et les mots sont redistribués à chaque partie.",
        "Retourne au hall et remets-toi prêt pour la suite. Le mode reste Tournoi jusqu’à la fin de la série.",
        "Tu remportes deux parties et perds la troisième.",
        "Calculer mon score",
        "Tes deux victoires valent 35 points chacune. Avec les 10 points de la troisième partie, tu termines à 80 points.",
      ),
    ],
  },
];
