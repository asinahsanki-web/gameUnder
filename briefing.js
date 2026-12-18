import { modes } from "./server/game.js";

const descriptions = {
  Classique:
    "Chacun donne un indice à son tour. Puis on discute et on vote pour éliminer un suspect.",
  Blitz:
    "Tu as 8 secondes pour donner ton indice. Le groupe a ensuite 30 secondes pour discuter.",
  Chaos:
    "À chaque manche, une nouvelle règle change la façon de donner un indice ou de voter.",
  Mystère:
    "Même après le vote, le rôle de la personne éliminée reste secret jusqu’à la fin de la partie.",
  Psychologique:
    "Tu verras ton mot, mais ton camp et ton rôle resteront cachés. Écoute les autres pour trouver tes alliés.",
  "Double mot":
    "Tu recevras deux mots. À ton tour, trouve un seul indice qui évoque les deux.",
  Inversé:
    "Si le Fantôme est de la partie, il doit retrouver le mot des Mirages pour gagner.",
  "Double identité":
    "En plus de ton rôle, tu auras une mission secrète. Réussis-la pour gagner 10 XP de plus.",
  Infection:
    "Après le deuxième vote, un Écho peut devenir Mirage. Surveille ton camp et ton mot.",
  Duo: "Deux joueurs sont liés en secret. Si l’un est éliminé, l’autre quitte aussi la partie.",
  Trahison:
    "Deux joueurs de camps opposés sont liés. Ils peuvent gagner ensemble en restant les deux derniers.",
  Picasso:
    "À ton tour, dessine un indice. Les autres devront comprendre ton dessin sans lire un seul mot.",
  Compétitif:
    "Tes indices sont limités à 60 caractères. Aucun pouvoir spécial et deux fois plus de points.",
  Tournoi:
    "Vous allez jouer trois parties. Les points gagnés s’additionnent au fil des parties.",
};
const teams = {
  Échos:
    "Tu es un Écho. Les autres Échos ont le même mot que toi. Ton équipe gagne en éliminant tous les Mirages, qui ont un mot différent.",
  Mirages:
    "Tu es un Mirage. Fais croire aux Échos que tu as leur mot. Ton camp gagne dès qu’il représente la moitié des joueurs encore en lice.",
  Anomalies:
    "Tu joues en solo. Ton rôle te donne une façon bien à toi de gagner, indépendamment des deux équipes.",
};
export const roles = {
  Citoyen:
    "Tu n’as pas de pouvoir spécial. Compare les indices et vote contre la personne qui semble avoir un autre mot.",
  Infiltré:
    "Donne un indice assez vague pour te fondre dans le groupe. Pendant la discussion, détourne les soupçons.",
  Bouffon:
    "Fais-toi éliminer par le vote pour gagner. Un indice un peu suspect peut t’aider.",
  Fantôme:
    "Tu joues sans mot. Improvise un indice et, si le vote t’élimine, devine le mot des Échos pour gagner.",
  Détective:
    "Tu peux comparer deux joueurs pour savoir s’ils ont le même mot. Tu n’as droit qu’à un essai.",
  Gardien:
    "Une fois dans la partie, protège un autre joueur avant le décompte. Le vote ne pourra pas l’éliminer.",
  Mentaliste:
    "Une fois dans la partie, découvre la première lettre du mot des Échos.",
  Juge: "Une fois dans la partie, tu peux annuler le vote en cours et rouvrir la discussion pendant 15 secondes.",
  Médium:
    "Une fois dans la partie, retrouve les dernières paroles d’un joueur éliminé.",
  Messager:
    "Une fois dans la partie, envoie un message anonyme au joueur de ton choix.",
  Caméléon:
    "Tu peux copier le mot d’un autre joueur une seule fois. Tu restes dans ton camp.",
  Saboteur:
    "Une fois dans la partie, limite les indices de la prochaine manche à trois mots.",
  Espion:
    "Une fois dans la partie, intercepte le dernier message privé échangé en jeu.",
};

export function cardsFor(s, name) {
  const { mode, mine: p } = s;
  const cards = [
    {
      kind: "mode",
      short: "Mode",
      label: "Mode de jeu",
      title: mode,
      body: descriptions[mode] || modes[mode],
    },
  ];
  if (!p)
    return cards.concat([
      {
        kind: "watch",
        short: "Spectateur",
        label: "Ta place",
        title: "Spectateur",
        body: "Tu vois les indices et les discussions. Les mots et les rôles restent secrets.",
      },
      {
        kind: "talk",
        short: "Discussion",
        label: "Ton espace",
        title: "Entre spectateurs",
        body: "Utilise le chat des spectateurs. Les joueurs en lice ne verront pas tes messages.",
      },
      {
        kind: "vote",
        short: "Pronostic",
        label: "Au moment du vote",
        title: "À toi de deviner",
        body: "Choisis qui sera éliminé. Un bon pronostic rapporte 5 pièces, sans modifier le vote.",
      },
    ]);
  if (p.team === "?") {
    cards.push({
      kind: "hidden",
      short: "Identité",
      label: "Ton identité",
      title: "Camp inconnu",
      body: "Ton rôle aussi est caché. Compare ton mot aux indices des autres avant de choisir à qui faire confiance.",
    });
  } else {
    cards.push({
      kind: "team",
      short: "Camp",
      label: "Ton camp",
      title: "Les " + p.team,
      body: teams[p.team],
    });
    cards.push({
      kind: "role",
      short: "Rôle",
      label: "Ton rôle",
      title: p.role,
      body:
        p.role === "Fantôme" && mode === "Inversé"
          ? roles.Fantôme.replace("des Échos", "des Mirages")
          : roles[p.role],
    });
  }
  if (p.mark)
    cards.push({
      kind: "link",
      short: "Lien",
      label: "Ton lien secret",
      title: p.mark,
      body:
        p.mark === "Amoureux"
          ? "Tu peux parler en privé avec " +
            name(p.link) +
            ". Si l’un de vous tombe, l’autre aussi. Restez les deux derniers pour gagner ensemble."
          : "Ton jumeau de jeu est " +
            name(p.link) +
            ". Vous pouvez chacun envoyer un message privé par manche.",
    });
  if (p.mission)
    cards.push({
      kind: "mission",
      short: "Mission",
      label: "Ta mission secrète",
      title: p.mission,
      body: "Garde cet objectif pour toi. Si tu le remplis, tu gagnes 10 XP supplémentaires.",
    });
  const two = mode === "Double mot";
  const helper =
    mode === "Silence"
      ? "À ton tour, utilise seulement un à trois émojis pour le faire deviner."
      : mode === "Picasso"
        ? "À ton tour, dessine un indice sans écrire ton mot."
        : two
          ? "Trouve un seul indice qui évoque ces deux mots, sans les prononcer."
          : "À ton tour, donne un indice sans écrire ce mot. Garde-le secret, même pendant la discussion.";
  cards.push({
    kind: "word",
    short: two ? "Mots" : "Mot",
    label: two ? "Tes mots secrets" : "Ton mot secret",
    title: p.word || "Aucun mot",
    body: p.word
      ? helper
      : "Écoute les autres et invente un indice crédible. Personne ne doit deviner que tu joues sans mot.",
  });
  return cards;
}

// A local reread never extends the shared deadline. Keep time for the last card.
export function position(s, now, count, manual) {
  if (s.phase === "roulette") return { index: 0, fraction: 0 };
  const start = manual?.at ?? s.until - s.duration * 1000;
  const first = manual?.index ?? 0;
  const period = Math.max(
    1,
    Math.min(6000, (s.until - start) / (count - first)),
  );
  const value = first + Math.max(0, now - start) / period;
  const index = Math.min(Math.floor(value), count - 1);
  return {
    index,
    fraction:
      index === count - 1
        ? Math.max(
            0,
            Math.min(
              1,
              (now - start - (index - first) * period) /
                Math.max(1, s.until - start - (index - first) * period),
            ),
          )
        : value - index,
  };
}
