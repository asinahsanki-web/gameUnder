// Shared rules. Online clients only receive view(), never the room.
export const modes = {
  Classique: "Donne un indice sans citer ton mot. Repère les Mirages.",
  Blitz: "Huit secondes par indice, trente secondes de discussion.",
  Chaos: "Une nouvelle contrainte à chaque manche.",
  Silence: "Donne ton indice avec un à trois émojis.",
  Mystère: "Le rôle des éliminés reste secret jusqu’à la fin.",
  Psychologique: "Tu connais ton mot, mais pas ton camp.",
  "Double mot": "Trouve un indice qui décrit tes deux mots.",
  Inversé:
    "La minorité des Mirages connaît le mot que le Fantôme doit deviner.",
  "Double identité": "Réussis ta mission secrète pour gagner un bonus.",
  Madagascar: "Les indices portent sur Madagascar.",
  Infection: "Après deux votes, un Écho peut devenir Mirage.",
  Duo: "Deux Amoureux peuvent se parler. Si l’un tombe, l’autre aussi.",
  Trahison:
    "Deux Amoureux de camps opposés gagnent ensemble en survivant seuls.",
  Picasso: "Dessine ton indice à main levée.",
  Survie: "Chaque joueur a deux vies. Un vote enlève une vie.",
  Compétitif: "Descriptions courtes, aucun pouvoir et récompenses doublées.",
  Tournoi: "Les points des trois parties du tournoi s’additionnent.",
};
export const words = [
  [
    "Plage",
    "Piscine",
    "Sable chaud|Coquillages|Une serviette|Des vagues",
    "Une bouée|Des longueurs|Du chlore|Un plongeon",
  ],
  [
    "Chat",
    "Chien",
    "Des moustaches|Coussinet|La nuit|Griffes",
    "Fidèle|Une laisse|Promenade|Un os",
  ],
  [
    "Soleil",
    "Lune",
    "Chaleur|Été|Rayons|Bronzage",
    "Marées|La nuit|Un croissant|Reflet",
  ],
  [
    "Café",
    "Thé",
    "Grain|Au réveil|Terrasse|Serré",
    "Feuilles|Infusion|Menthe|Tasse",
  ],
  ["Train", "Avion", "Quai|Rails|Wagon|Tunnel", "Bagage|Ciel|Pilote|Décollage"],
  [
    "Manga",
    "Anime",
    "Bulles|Des pages|Noir et blanc|Encre",
    "Générique|Épisode|Voix|Écran",
  ],
  [
    "Pizza",
    "Burger",
    "Fromage|Four|Tomate|Italie",
    "Du pain|Steak|Sauce|Frites",
  ],
  [
    "Cinéma",
    "Théâtre",
    "Pop-corn|Écran|Séance|Caméra",
    "Rideau|Applaudissements|Scène|Costume",
  ],
  [
    "Neige",
    "Glace",
    "Flocons|Montagne|Ski|Bonhomme",
    "Patins|Glaçons|Congélateur|Transparente",
  ],
  [
    "Forêt",
    "Jardin",
    "Des sentiers|Champignons|Hibou|Promenade",
    "Tondeuse|Fleurs|Arroser|Clôture",
  ],
  [
    "École",
    "Université",
    "Cartable|Récréation|Craie|Enfants",
    "Diplôme|Amphi|Étudiant|Campus",
  ],
  [
    "Téléphone",
    "Ordinateur",
    "Poche|Appel|Vibreur|Selfie",
    "Clavier|Souris|Bureau|Portable",
  ],
  [
    "Piano",
    "Guitare",
    "Touches|Noir et blanc|Pédale|Clavier",
    "Médiator|Cordes|Manche|Rock",
  ],
  ["Stylo", "Crayon", "Bleu|Encre|Bille|Signature", "Bois|Gomme|Mine|Gris"],
  [
    "Vélo",
    "Moto",
    "Pédales|Sport|Guidon|Panier",
    "Casque|Bruit|Moteur|Essence",
  ],
  [
    "Bateau",
    "Sous-marin",
    "Voile|Ancre|Port|Pont",
    "Profondeur|Périscope|Sous l’eau|Plongée",
  ],
  [
    "Livre",
    "Journal",
    "Roman|Chapitre|Bibliothèque|Couverture",
    "Matin|Actualité|Kiosque|Article",
  ],
  [
    "Montagne",
    "Colline",
    "Neige|Sommet|Altitude|Escalade",
    "Verte|Douce|Vignes|Pente",
  ],
  [
    "Abeille",
    "Papillon",
    "Miel|Piqûre|Ruche|Jaune",
    "Couleurs|Chenille|Ailes|Fleurs",
  ],
  [
    "Gâteau",
    "Crêpe",
    "Bougies|Anniversaire|Parts|Four",
    "Chandeleur|Poêle|Fine|Pliée",
  ],
  [
    "Baobab",
    "Ravinala",
    "Morondava|Tronc|Allée|Géant",
    "Voyageur|Feuilles|Éventail|Emblème",
  ],
  [
    "Nosy Be",
    "Sainte-Marie",
    "Ylang-ylang|Parfums|Nord-ouest|Plongée",
    "Baleines|Pirates|Est|Lagons",
  ],
  [
    "Ravitoto",
    "Romazava",
    "Manioc|Feuilles pilées|Porc|Vert",
    "Bouillon|Brèdes|Chaud|Viande",
  ],
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[j], a[i]] = [a[i], a[j]];
  }
  return a;
};
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
const live = (s) => s.order.filter((i) => !s.roles[i].dead);
const ids = (s) => Object.keys(s.users);
const need = (v, t = "Action indisponible") => {
  if (!v) throw Error(t);
};
const clean = (v, n = 250) => {
  need(
    typeof v === "string" && v.trim() && v.length <= n,
    "Message vide ou trop long",
  );
  return v.trim();
};
export function room() {
  return {
    phase: "hall",
    users: {},
    order: [],
    roles: {},
    logs: [],
    chat: [],
    ghost: [],
    private: [],
    history: [],
    votes: {},
    round: 0,
    until: 0,
    used: [],
    mode: "",
    serial: 0,
    extra: [],
    config: {},
    tourney: null,
  };
}
export function player(name, _index = 0, now = Date.now()) {
  return {
    name,
    portrait: -1,
    tutorialPending: true,
    ready: false,
    join: false,
    watch: false,
    seen: now,
    xp: 0,
    wins: 0,
    games: 0,
    coins: 0,
    friends: [],
  };
}
const set = (s, phase, t, sec) => {
  s.phase = phase;
  s.duration = sec;
  s.until = t + sec * 1000;
};
function start(s, t) {
  s.order = shuffle(
    ids(s)
      .filter((i) => s.users[i].ready && s.users[i].join)
      .sort((a, b) => s.users[a].join - s.users[b].join)
      .slice(0, 20),
  );
  const n = s.order.length;
  let options = Object.keys(modes).filter(
    (m) =>
      !s.config[m] &&
      (n >= 6 || !["Infection", "Duo", "Trahison", "Inversé"].includes(m)),
  );
  if (options.length > 1) options = options.filter((m) => m !== s.mode);
  if (s.tourney?.left > 0) s.mode = "Tournoi";
  else {
    s.mode = pick(options) || "Classique";
    s.tourney = s.mode === "Tournoi" ? { left: 3, scores: {} } : null;
  }
  let pack =
    s.mode === "Madagascar"
      ? words.slice(-3)
      : [...words.slice(0, -3), ...s.extra];
  let pair = pick(pack.filter((w) => !s.used.includes(w[0]))) || pick(pack);
  s.used = [...s.used.slice(-9), pair[0]];
  s.pair = pair;
  s.serial++;
  s.logs = [];
  s.ghost = [];
  s.history = [];
  s.secretVotes = [];
  s.blindRounds = {};
  s.roles = {};
  s.votes = {};
  s.private = [];
  s.round = 0;
  s.winner = null;
  s.out = [];
  s.event = "";
  s.targets = [];
  s.turn = null;
  s.predict = {};
  s.lastWords = {};
  s.infected = false;
  s.silenced = false;
  let k = Math.max(1, Math.floor(n / 4)),
    mix = shuffle(s.order),
    special =
      n >= 5 &&
      ![
        "Compétitif",
        "Psychologique",
        "Trahison",
        "Duo",
        "Double mot",
        "Infection",
      ].includes(s.mode);
  const sub = pick(
    words.filter(
      (x) => !x.slice(0, 2).some((w) => pair.slice(0, 2).includes(w)),
    ),
  );
  s.secondPair = s.mode === "Double mot" ? sub.slice(0, 2) : null;
  for (const [j, i] of mix.entries()) {
    let team = j < k ? "Mirages" : "Échos",
      role = j < k ? "Infiltré" : "Citoyen";
    if (special && j === k) {
      role = s.mode === "Inversé" ? "Fantôme" : pick(["Bouffon", "Fantôme"]);
      team = "Anomalies";
    }
    if ((special || s.mode === "Duo") && j === n - 1)
      role = pick([
        "Détective",
        "Gardien",
        "Mentaliste",
        "Juge",
        "Médium",
        "Messager",
      ]);
    if (special && j === 0)
      role = pick(["Infiltré", "Caméléon", "Saboteur", "Espion"]);
    const side = team === "Mirages" ? 1 : 0;
    s.roles[i] = {
      team,
      role,
      word:
        role === "Fantôme"
          ? ""
          : pair[side] + (s.mode === "Double mot" ? " + " + sub[side] : ""),
      side,
      life: s.mode === "Survie" ? 2 : 1,
      mission:
        s.mode === "Double identité"
          ? pick([
              "Ne reçois aucun vote",
              "Reste en vie",
              "Vote contre un Mirage",
            ])
          : "",
      mark: "",
      link: null,
    };
    Object.assign(s.users[i], { ready: false, join: false, watch: false });
  }
  if (
    ["Duo", "Trahison"].includes(s.mode) ||
    (n >= 7 && special && Math.random() < 0.4)
  ) {
    let [a, b] = s.mode === "Trahison" ? [mix[0], mix[n - 1]] : shuffle(mix);
    for (let i of [a, b]) {
      s.roles[i].link = i === a ? b : a;
      s.roles[i].mark =
        s.mode === "Duo" || s.mode === "Trahison" ? "Amoureux" : "Jumeaux";
    }
  }
  set(s, "roulette", t, 3);
}
function startClues(s, t) {
  s.round++;
  s.current = shuffle(live(s));
  s.votes = {};
  s.targets = [];
  s.retry = false;
  s.blocked = null;
  s.event = s.silenced
    ? "Trois mots maximum"
    : s.mode === "Chaos"
      ? pick([
          "Sans la lettre E",
          "Un seul mot",
          "Trois mots maximum",
          "Question obligatoire",
          "Panique générale",
          "Emoji seulement",
          "Vote secret",
          "Anonyme",
        ])
      : "";
  s.silenced = false;
  s.out = [];
  s.result = null;
  s.note = "";
  next(s, t);
}
function next(s, t) {
  s.turn = s.current.shift();
  if (s.turn)
    set(
      s,
      "indice",
      t,
      s.event === "Panique générale"
        ? 5
        : s.mode === "Blitz"
          ? 8
          : s.mode === "Picasso"
            ? 35
            : 15,
    );
  else {
    if (s.event === "Anonyme") {
      // Reveal one shuffled batch without timestamps or seat numbers.
      s.blindRounds ??= {};
      s.blindRounds[s.round] = shuffle(
        s.logs
          .filter((e) => e.phase === "indice" && e.round === s.round)
          .map((e) => ({
            id: null,
            round: e.round,
            phase: "indice",
            text: e.text,
          })),
      );
    }
    set(s, "débat", t, s.mode === "Blitz" ? 30 : 60);
  }
}
function finish(s, t, winner, who) {
  s.winner = winner;
  s.turn = null;
  for (let i of s.order) {
    let p = s.users[i],
      a = s.roles[i],
      won = who ? who.includes(i) : a.team === winner;
    let bonus =
      a.mission &&
      [
        !s.history.some((v) => Object.values(v).includes(i)),
        !a.dead,
        s.history.some((v) => s.roles[v[i]]?.team === "Mirages"),
      ][
        [
          "Ne reçois aucun vote",
          "Reste en vie",
          "Vote contre un Mirage",
        ].indexOf(a.mission)
      ];
    a.gain =
      (10 + Number(won) * 25 + Number(!!bonus) * 10) *
      (s.mode === "Compétitif" ? 2 : 1);
    a.won = won;
    let day = new Date(t).toISOString().slice(0, 10);
    if (p.day !== day) {
      p.day = day;
      p.daily = 0;
      p.winbonus = false;
    }
    p.daily++;
    a.crystals = Number(p.daily === 3) * 5 + Number(won && !p.winbonus) * 3;
    p.crystals = (p.crystals || 0) + a.crystals;
    p.winbonus = p.winbonus || won;
    p.votes = (p.votes || 0) + s.history.filter((h) => h[i]).length;
    p.found =
      (p.found || 0) +
      s.history.filter((h) => s.roles[h[i]]?.team === "Mirages").length;
    p.games++;
    p.wins += +won;
    p.xp += a.gain;
    p.coins += a.gain;
    if (s.tourney) s.tourney.scores[i] = (s.tourney.scores[i] || 0) + a.gain;
  }
  if (s.tourney) s.tourney.left--;
  set(s, "fin", t, 30);
}
function check(s, t) {
  let l = live(s),
    m = l.filter((i) => s.roles[i].team === "Mirages");
  if (
    l.length === 2 &&
    s.roles[l[0]].link === l[1] &&
    s.roles[l[0]].mark === "Amoureux"
  )
    return finish(s, t, "Amoureux", l);
  if (!m.length) return finish(s, t, "Échos");
  if (m.length * 2 >= l.length) return finish(s, t, "Mirages");
  if (s.mode === "Infection" && s.round === 2 && l.length > 4) {
    let a = s.roles[pick(l.filter((i) => !m.includes(i)))];
    Object.assign(a, {
      converted: true,
      team: "Mirages",
      role: "Infiltré",
      word: s.pair[1],
      side: 1,
    });
    s.infected = true;
    return checkInfection(s, t);
  }
  startClues(s, t);
}
function checkInfection(s, t) {
  if (live(s).filter((i) => s.roles[i].side).length * 2 >= live(s).length)
    finish(s, t, "Mirages");
  else startClues(s, t);
}
function tally(s, t) {
  let l = live(s),
    n = l.map((i) => Object.values(s.votes).filter((v) => v === i).length),
    max = Math.max(...n),
    ties = l.filter(
      (_, j) => n[j] === max && (!s.retry || s.targets.includes(l[j])),
    );
  if (s.event === "Vote secret") (s.secretVotes ??= []).push(s.history.length);
  s.history.push({ ...s.votes });
  if (ties.length !== 1 && !s.retry) {
    s.retry = true;
    s.predict = {};
    s.targets = ties;
    s.votes = {};
    return set(s, "vote", t, 10);
  }
  let id = pick(ties),
    a = s.roles[id];
  s.out = [];
  s.result = id;
  if (s.blocked === id) s.note = "Protection du Gardien";
  else if (--a.life > 0) s.note = "Une vie perdue";
  else {
    s.note = "Élimination";
    s.out.push(id);
    a.dead = true;
    if (a.mark === "Amoureux") {
      s.out.push(a.link);
      s.roles[a.link].dead = true;
    }
    for (let [p, v] of Object.entries(s.predict))
      if (v === id && s.users[p]) s.users[p].coins += 5;
  }
  s.predict = {};
  set(
    s,
    "verdict",
    t,
    (a.role === "Fantôme" && a.dead) || s.mode === "Mystère" ? 15 : 8,
  );
}
function reset(s) {
  for (let i of s.order) {
    s.users[i].join = false;
    s.users[i].ready = false;
  }
  for (const i of ids(s)) if (s.users[i].join) s.users[i].watch = false;
  s.phase = "hall";
  s.order = [];
  s.roles = {};
  s.logs = [];
  s.ghost = [];
  s.private = [];
  s.until = 0;
  s.votes = {};
  s.history = [];
  s.secretVotes = [];
  s.blindRounds = {};
  s.note = "";
  s.predict = {};
  s.lastWords = {};
  s.winner = null;
  s.round = 0;
  s.out = [];
  s.event = "";
  s.turn = null;
  s.targets = [];
  s.result = null;
  s.infected = false;
}
export function tick(s, t) {
  if (s.phase === "hall") {
    let joined = ids(s)
      .filter((i) => s.users[i].join && t - s.users[i].seen < 45000)
      .sort((a, b) => s.users[a].join - s.users[b].join)
      .slice(0, 20);
    for (let i of ids(s))
      if (t - s.users[i].seen >= 45000)
        Object.assign(s.users[i], { ready: false, join: false, watch: false });
    if (joined.length >= 3 && joined.every((i) => s.users[i].ready))
      start(s, t);
    return;
  }
  if (t < s.until) return;
  switch (s.phase) {
    case "roulette":
      // Give every player the same deadline, including those with a private link.
      set(
        s,
        "secret",
        t,
        24 +
          (s.mode === "Double identité" ? 6 : 0) +
          (s.order.length >= 7 || ["Duo", "Trahison"].includes(s.mode) ? 6 : 0),
      );
      break;
    case "secret":
      startClues(s, t);
      break;
    case "indice":
      s.logs.push({
        id: s.turn,
        text: "Temps écoulé",
        round: s.round,
        phase: s.phase,
      });
      next(s, t);
      break;
    case "débat":
      s.targets = live(s);
      set(s, "vote", t, 20);
      break;
    case "vote":
      tally(s, t);
      break;
    case "verdict":
      if (s.out.includes(s.result) && s.roles[s.result].role === "Bouffon")
        finish(s, t, "Bouffon", [s.result]);
      else check(s, t);
      break;
    case "fin":
      reset(s);
  }
}
export function act(s, id, { type, value: v }, t) {
  let p = s.users[id];
  need(p);
  p.seen = t;
  const expired = s.phase !== "hall" && t >= s.until;
  tick(s, t);
  if (
    expired &&
    [
      "understood",
      "clue",
      "debate",
      "vote",
      "last",
      "power",
      "secret",
    ].includes(type)
  )
    return;
  let a = s.roles[id],
    l = live(s),
    playing = a && !a.dead,
    phase = s.phase,
    round = s.round,
    entry = { id, round, phase, at: t };
  if (type === "sync") return;
  if (type === "tutorialSeen") {
    p.tutorialPending = false;
    return;
  }
  if (type === "profile") {
    need(!a);
    let name = clean(v.name, 16);
    need(
      !ids(s).some((i) => i !== id && norm(s.users[i].name) === norm(name)),
      "Pseudo déjà pris",
    );
    if (v.portrait !== undefined) {
      need(
        Number.isInteger(v.portrait) && v.portrait >= -1 && v.portrait <= 5,
        "Portrait indisponible",
      );
      if (v.photo !== undefined && v.photo !== null)
        need(isPhoto(v.photo), "Image non valide");
      p.portrait = v.portrait;
      p.name = name;
      return;
    }
    p.name = name;
    return;
  }
  if (type === "friend") {
    need(v !== id && ids(s).includes(v));
    p.friends = p.friends.includes(v)
      ? p.friends.filter((x) => x !== v)
      : [...p.friends, v];
    return;
  }
  if (type === "react") {
    need(
      ((!a && s.phase === "hall") || playing) &&
        (!p.reactAt || t - p.reactAt >= 1000),
      "Un instant…",
    );
    need(Number.isInteger(v) && v >= 0 && v < 12);
    p.reaction = v;
    p.reactAt = t;
    return;
  }
  if (type === "status") {
    need(!a && ["ready", "wait", "hall", "watch", "queue"].includes(v));
    p.watch = v === "watch" || v === "queue";
    p.join = ["ready", "wait", "queue"].includes(v) ? p.join || t : false;
    p.ready = v === "ready" && phase === "hall";
    tick(s, t);
    return;
  }
  if (type === "chat" || type === "dm") {
    need(!playing && (!a || phase !== "verdict" || !s.out.includes(id)));
    let audience = a || (p.watch && phase !== "hall") ? "ghost" : "chat";
    if (type === "dm") {
      need(
        phase === "hall" &&
          audience === "chat" &&
          ids(s).includes(v.to) &&
          !s.roles[v.to] &&
          !s.users[v.to].watch,
      );
      entry.to = v.to;
      v = v.text;
    }
    need(!p.last || t - p.last > 650, "Un instant…");
    p.last = t;
    s[audience] = [...s[audience].slice(-49), { ...entry, text: clean(v) }];
    return;
  }
  if (type === "predict") {
    need(
      !playing &&
        (a?.dead || p.watch) &&
        phase === "vote" &&
        s.targets.includes(v),
    );
    s.predict[id] = v;
    return;
  }
  if (type === "last") {
    need(phase === "verdict" && s.out.includes(id) && !a.last);
    a.last = clean(v, 100);
    s.lastWords[id] = a.last;
    if (
      a.role === "Fantôme" &&
      norm(a.last) === norm(s.pair[s.mode === "Inversé" ? 1 : 0])
    )
      finish(s, t, "Fantôme", [id]);
    return;
  }
  need(playing);
  if (type === "understood") {
    need(phase === "secret" && v === s.serial);
    a.understood = true;
    if (l.every((i) => s.roles[i].understood)) return startClues(s, t);
    return;
  }
  if (type === "secret") {
    need(
      a.link &&
        !s.roles[a.link].dead &&
        (a.sent === undefined || a.mark === "Amoureux" || a.sent !== round),
    );
    a.sent = round;
    s.private = [
      ...s.private.slice(-40),
      { ...entry, to: a.link, text: clean(v, 140) },
    ];
    return;
  }
  if (type === "power") {
    need(!a.used && ["indice", "débat", "vote"].includes(phase));
    let b = s.roles[v.target],
      role = a.role;
    if (!["Espion", "Mentaliste", "Saboteur", "Juge"].includes(role))
      need(b && v.target !== id);
    if (["Gardien", "Messager"].includes(role))
      need(!b.dead, "Choisis un joueur encore en lice");
    if (role === "Détective") {
      need(s.roles[v.other] && v.other !== v.target);
      a.info =
        b.word === s.roles[v.other].word ? "Même mot" : "Mots différents";
    } else if (role === "Gardien") s.blocked = v.target;
    else if (role === "Caméléon") a.word = b.word;
    else if (role === "Mentaliste")
      a.info = "Première lettre des Échos : " + s.pair[0][0];
    else if (role === "Juge") {
      need(phase === "vote", "Attends le vote");
      s.votes = {};
      s.predict = {};
      s.retry = false;
      set(s, "débat", t, 15);
    } else if (role === "Saboteur") s.silenced = true;
    else if (role === "Espion") {
      need(s.private.length, "Aucun message");
      a.info = s.private.at(-1).text;
    } else if (role === "Médium") {
      need(b.dead && b.last, "Choisis un éliminé ayant parlé");
      a.info = b.last;
    } else if (role === "Messager")
      s.private.push({ to: v.target, text: clean(v.text, 140) });
    else need(false);
    a.used = true;
    return;
  }
  if (type === "vote") {
    need(phase === "vote" && !s.votes[id] && s.targets.includes(v) && v !== id);
    s.votes[id] = v;
    if (Object.keys(s.votes).length === l.length) tally(s, t);
    return;
  }
  need(
    (type === "clue" && phase === "indice") ||
      (type === "debate" && phase === "débat"),
    "Ce canal est fermé.",
  );
  need(
    v?.round === round && v.serial === s.serial,
    "Cette manche est terminée.",
  );
  v = v.text;
  let text = clean(
    v,
    phase === "indice" && s.mode === "Picasso"
      ? 1800
      : phase === "indice" && s.mode === "Compétitif"
        ? 60
        : 250,
  );
  if (phase === "indice") {
    need(s.turn === id);
    need(
      s.mode === "Picasso" ||
        ![
          ...s.pair.slice(0, 2),
          ...(s.secondPair || []),
          ...a.word.split(" + "),
        ].some((x) => x && norm(text).includes(norm(x))),
      "Ne révèle pas le mot !",
    );
    need(
      !s.logs.some(
        (e) =>
          e.phase === phase &&
          e.id === id &&
          (s.mode === "Picasso"
            ? e.text === text
            : norm(e.text) === norm(text)),
      ),
      "Donne un nouvel indice",
    );
    if (s.mode === "Silence" || s.event === "Emoji seulement")
      need(
        /^(?:\p{Extended_Pictographic}\uFE0F?){1,3}$/u.test(text),
        "Utilise 1 à 3 émojis simples",
      );
    if (s.mode === "Picasso")
      need(
        (/^~[01]{225}$/.test(text) && text.includes("1")) ||
          (/^~v(?:[A-Za-z0-9_-]{2})+(?:\.(?:[A-Za-z0-9_-]{2})+)*$/.test(text) &&
            text.length > 5),
        "Dessine un indice",
      );
    if (s.event === "Sans la lettre E")
      need(!norm(text).includes("e"), "Évite la lettre E");
    if (s.event === "Question obligatoire")
      need(text.endsWith("?"), "Termine par ?");
    if (s.event === "Un seul mot" || s.event === "Trois mots maximum")
      need(
        text.split(/\s+/).length <= (s.event === "Un seul mot" ? 1 : 3),
        s.event,
      );
    s.logs.push({ ...entry, text });
    next(s, t);
  } else {
    need(
      !s.logs.some(
        (e) => e.phase === phase && e.round === round && e.id === id,
      ),
      "Message déjà envoyé",
    );
    s.logs.push({ ...entry, text });
    if (
      l.every((i) =>
        s.logs.some(
          (e) => e.id === i && e.round === round && e.phase === phase,
        ),
      )
    ) {
      s.targets = l;
      set(s, "vote", t, 20);
    }
  }
}
export function view(s, id, t) {
  let a = s.roles[id],
    end = s.phase === "fin",
    watch = a?.dead || s.users[id]?.watch,
    chat =
      watch && s.phase !== "hall"
        ? s.ghost
        : a
          ? []
          : s.chat.filter((e) => !e.to || [e.id, e.to].includes(id));
  const users = Object.fromEntries(
    ids(s)
      .filter((i) => s.roles[i] || t - s.users[i].seen < 45000)
      .map((i) => {
        let { friends, tutorialPending, ...p } = s.users[i];
        return [
          i,
          {
            ...p,
            friends: i === id ? friends : [],
            dead: !!s.roles[i]?.dead,
            life: s.roles[i]?.life,
            role:
              end || (s.roles[i]?.dead && s.mode !== "Mystère")
                ? (s.roles[i]?.role ?? null)
                : null,
          },
        ];
      }),
  );
  let mine = a && { ...a };
  if (mine) {
    delete mine.side;
    if (!end && s.mode === "Psychologique") {
      mine.team = "?";
      mine.role = "?";
    }
  }
  return {
    phase: s.phase,
    tutorialPending: s.users[id]?.tutorialPending === true,
    users,
    order: s.order,
    round: s.round,
    until: s.until,
    duration: s.duration,
    serial: s.serial,
    mode: s.mode,
    turn: s.turn,
    targets: s.targets,
    event: s.event,
    retry: s.retry,
    history: s.history.map((v, i) => (s.secretVotes?.includes(i) ? {} : v)),
    secretVotes: s.secretVotes || [],
    voteCounts:
      s.phase === "verdict"
        ? Object.values(s.history.at(-1) || {}).reduce((counts, key) => {
            counts[key] = (counts[key] || 0) + 1;
            return counts;
          }, {})
        : {},
    clueCount: s.logs.filter((e) => e.phase === "indice" && e.round === s.round)
      .length,
    infected: !!s.infected,
    mine,
    chat,
    private: s.private.filter((e) => e.to === id || e.id === id),
    vote: s.votes[id],
    out: s.out,
    result: s.result,
    note: s.note,
    lastWords: s.lastWords,
    prediction: s.predict?.[id],
    winner: s.winner,
    tourney: s.tourney,
    discussion: s.logs.filter(
      (e) => e.phase === "débat" && e.round === s.round,
    ),
    clues: [
      ...s.logs.filter(
        (e) =>
          e.phase === "indice" &&
          !s.blindRounds?.[e.round] &&
          !(e.round === s.round && s.event === "Anonyme"),
      ),
      ...Object.values(s.blindRounds || {}).flat(),
    ].sort((x, y) => x.round - y.round),
    serverTime: t,
    ...(end
      ? {
          roles: Object.fromEntries(
            s.order.map((i) => {
              let { role, team, mark, won, gain, crystals, mission, used } =
                s.roles[i];
              return [
                i,
                { role, team, mark, won, gain, crystals, mission, used },
              ];
            }),
          ),
          pair: s.pair
            .slice(0, 2)
            .map((w, i) => (s.secondPair ? w + " + " + s.secondPair[i] : w)),
        }
      : {}),
  };
}

export function isPhoto(value) {
  return (
    typeof value === "string" &&
    value.length >= 100 &&
    value.length <= 135000 &&
    /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value)
  );
}
