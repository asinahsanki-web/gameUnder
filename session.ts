import { room, act, tick, player, view } from "./server/game.js";
import { createClient } from "@supabase/supabase-js";
const url = "https://wkbpmaulujmezrubjafn.supabase.co",
  key = "sb_publishable_uIczUn8eVAR1Z5i_nQbKHg_xG-kiJXE";
export const online =
  (import.meta.env.VITE_ONLINE === "yes" ||
    location.search.includes("online")) &&
  !location.search.includes("demo") &&
  location.protocol !== "file:";
const sup = online ? createClient(url, key) : null;
const task = (type, value?) => ({ type, value });
const random = (a) => a[Math.floor(Math.random() * a.length)];
const s: any = room(),
  me = "moi";
let publish,
  fail,
  autoAt = 0,
  nextGame = 0;
function loadTrainingProfile() {
  if (online) return {};
  try {
    return JSON.parse(localStorage.getItem("ekko.ave") || "{}");
  } catch {
    return {};
  }
}
const bots = ["Yuki", "Mango", "Nino", "Mochi", "Luna"];
s.users[me] = {
  ...player("Toi"),
  portrait: 1,
  ...loadTrainingProfile(),
  join: Date.now(),
};
bots.forEach(
  (name, j) =>
    (s.users[name] = {
      ...player(name, j + 1),
      portrait: [3, 2, 4, 0, 5][j],
      join: 1,
      ready: true,
    }),
);
s.chat = [
  { id: "Yuki", text: "Coucou tout le monde ! 👋", at: Date.now() - 180000 },
  { id: "Nino", text: "On lance une partie ?", at: Date.now() - 124000 },
  { id: "Luna", text: "Je suis prête !", at: Date.now() - 81000 },
  { id: "Mango", text: "Cette fois, je me méfie 😂", at: Date.now() - 45000 },
  { id: "Mochi", text: "On n’attend plus que toi 👀", at: Date.now() - 8000 },
];
const snapshot = () => structuredClone({ ...view(s, me, Date.now()), id: me });
export const initial = online ? null : snapshot();
function save() {
  let {
    name,
    coins,
    games,
    wins,
    xp,
    friends,
    found,
    votes,
    crystals,
    day,
    daily,
    winbonus,
    tutorialPending,
    portrait,
    photo,
  } = s.users[me];
  try {
    localStorage.setItem(
      "ekko.ave",
      JSON.stringify({
        name,
        coins,
        games,
        wins,
        xp,
        friends,
        found,
        votes,
        crystals,
        day,
        daily,
        winbonus,
        tutorialPending,
        portrait,
        photo,
      }),
    );
  } catch {
    fail?.("Entraînement non enregistré. Espace de stockage insuffisant.");
  }
}
function step() {
  const now = Date.now(),
    p = s.users[me];
  Object.values(s.users).forEach((x: any) => (x.seen = now));
  if (s.phase === "hall") {
    if ((!p.ready && p.join) || now < nextGame) return;
    for (let i of bots) {
      s.users[i].ready = true;
      s.users[i].join = 1;
    }
  }
  const prev = s.phase,
    oldTurn = s.turn;
  tick(s, now);
  if (prev !== s.phase || oldTurn !== s.turn) {
    autoAt = now + 1350;
    if (s.phase === "secret" && s.roles[me]) {
      for (const bot of bots) act(s, bot, task("understood", s.serial), now);
    }
    if (s.phase === "hall") {
      p.join = Date.now();
      p.watch = false;
      for (let i of bots) Object.assign(s.users[i], { join: 1, ready: true });
      nextGame = now + 1200;
    }
    save();
    publish(snapshot());
    return;
  }
  if (now < autoAt) return;
  const partner = s.roles[me]?.link;
  if (
    partner &&
    !s.roles[me].dead &&
    !s.roles[partner].dead &&
    s.phase === "indice" &&
    !s.private.some((e) => e.id === partner && e.round === s.round)
  ) {
    act(
      s,
      partner,
      task(
        "secret",
        random([
          "Je te fais confiance… ou presque !",
          "On se protège ?",
          "Je garde un œil sur les autres.",
        ]),
      ),
      now,
    );
    publish(snapshot());
  }
  const living = s.order.filter((i) => !s.roles[i].dead);
  let i, action;
  if (s.phase === "indice" && s.turn !== me) {
    i = s.turn;
    let a = s.roles[i],
      hints = (s.pair[2 + a.side] || "Un souvenir").split("|");
    const chooseHint = (pool: string[]) => {
      const first = (s.order.indexOf(i) + s.round) % pool.length;
      const options = pool.slice(first).concat(pool.slice(0, first));
      const own = options.filter(
        (text) =>
          !s.logs.some(
            (e) => e.phase === "indice" && e.id === i && e.text === text,
          ),
      );
      return (
        own.find(
          (text) =>
            !s.logs.some(
              (e) =>
                e.phase === "indice" && e.round === s.round && e.text === text,
            ),
        ) ||
        own[0] ||
        options[0]
      );
    };
    if (a.role === "Fantôme" || s.mode === "Double mot")
      hints = [
        "Un souvenir",
        "Ça me plaît",
        "Dans mon enfance",
        "Un dimanche",
        "C’est familier",
        "En famille",
        "En vacances",
      ];
    if (s.event === "Un seul mot")
      hints = hints.map((h) => h.split(" ").at(-1));
    if (s.event === "Sans la lettre E")
      hints = hints.filter((h) => !/[eêëèé]/i.test(h));
    if (s.event === "Trois mots maximum")
      hints = hints.map((h) => h.split(" ").slice(0, 3).join(" "));
    if (!hints.length)
      hints = ["Un truc sympa", "Un jour", "Dans un film", "Un ami"];
    if (s.event === "Question obligatoire") hints = hints.map((h) => h + " ?");
    if (s.mode === "Silence" || s.event === "Emoji seulement")
      hints = ["😎", "💙", "🌞", "😍", "🍃", "💡", "✨", "🔥"];
    // Never submit a house hint that directly names a secret word.
    if (s.mode !== "Picasso") {
      const normalize = (v: string) =>
        v
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
      const secrets = [...s.pair.slice(0, 2), ...(s.secondPair || [])].map(
        normalize,
      );
      const allowed = (h) => !secrets.some((w) => normalize(h).includes(w));
      hints = hints.filter(allowed);
      if (
        !hints.length ||
        hints.every((h) =>
          s.logs.some(
            (e) => e.phase === "indice" && e.id === i && e.text === h,
          ),
        )
      ) {
        const extra = [
          "Souvenir",
          "Familial",
          "Matin",
          "Vacances",
          "Chaud",
          "Joli",
          "Original",
          "Grand",
          "Parfois",
          "Rond",
        ];
        hints.push(
          ...extra
            .filter(allowed)
            .filter(
              (h) =>
                s.event !== "Sans la lettre E" || !normalize(h).includes("e"),
            )
            .map((h) => (s.event === "Question obligatoire" ? h + " ?" : h)),
        );
      }
    }
    let text = chooseHint(hints);
    if (s.mode === "Picasso") {
      // Different continuous strokes for the demo players.
      const shapes = [
        [
          [6, 46],
          [31, 7],
          [56, 46],
          [6, 46],
        ],
        [
          [9, 30],
          [19, 15],
          [44, 15],
          [54, 30],
          [32, 54],
          [9, 30],
        ],
        [
          [10, 49],
          [10, 22],
          [32, 6],
          [54, 22],
          [54, 49],
          [10, 49],
        ],
        [
          [7, 35],
          [20, 20],
          [30, 35],
          [42, 20],
          [55, 35],
        ],
        [
          [9, 18],
          [19, 10],
          [32, 21],
          [45, 10],
          [55, 18],
          [55, 29],
          [32, 53],
          [9, 29],
          [9, 18],
        ],
      ];
      const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      text =
        "~v" +
        shapes[(bots.indexOf(i) + s.round - 1) % shapes.length]
          .map(([x, y]) => chars[x] + chars[y])
          .join("");
    }
    action = task("clue", { text, round: s.round, serial: s.serial });
  } else if (s.phase === "débat") {
    i = living.find(
      (i) =>
        i !== me &&
        !s.logs.some(
          (e) => e.round === s.round && e.id === i && e.phase === "débat",
        ),
    );
    if (i) {
      let other = random(living.filter((j) => j !== i)),
        name = s.users[other].name;
      const previous = s.logs.filter(
        (e) => e.round === s.round && e.phase === "débat",
      );
      const comments = [
        "Je garde un œil sur " + name + " 👀",
        name + " a un indice plutôt vague…",
        "Je pense que " + name + " est un Écho.",
        "Moi ? Je suis innocent !",
        "Il y a deux mots très proches.",
        "Je vais suivre mon intuition.",
      ];
      const clue = s.logs.find(
        (e) =>
          e.round === s.round && e.phase === "indice" && e.id === other && e.at,
      );
      const text =
        previous.length === 0 &&
        clue &&
        s.mode !== "Picasso" &&
        s.event !== "Anonyme"
          ? "« " +
            clue.text.slice(0, 48) +
            " »… tu veux dire quoi par là, " +
            name +
            " ?"
          : comments[(previous.length + s.round) % comments.length];
      action = task("debate", { text, round: s.round, serial: s.serial });
    }
  } else if (s.phase === "vote") {
    i = living.find((i) => i !== me && !s.votes[i]);
    if (i) action = task("vote", random(s.targets.filter((j) => j !== i)));
  } else if (
    s.phase === "verdict" &&
    s.out.length &&
    s.result !== me &&
    !s.roles[s.result].last
  ) {
    i = s.result;
    action = task("last", "Ma revanche arrive !");
  }
  if (i && action) {
    try {
      act(s, i, action, now);
    } catch {
      if (s.phase === "indice") {
        // Let the real clock handle an invalid automated submission.
        autoAt = Math.min(now + 1400, s.until);
        return;
      }
    }
    publish(snapshot());
    save();
  }
  autoAt =
    now + (s.phase === "indice" ? 1750 : s.phase === "débat" ? 1900 : 900);
}
const pictures = new Map<string, string>();
let busy: Promise<void | boolean> = Promise.resolve(),
  subscription = false;
export async function google() {
  const { error } = await sup.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: location.origin + location.pathname + "?online" },
  });
  if (error) throw error;
}
export async function invite(code) {
  let r = await request({ type: "invite", code });
  if (!r.ticket) throw Error(r.error);
  sessionStorage.setItem("ekko.invite", r.ticket);
}
async function request(data) {
  let token = (await sup.auth.getSession()).data.session?.access_token;
  const res = await fetch(url + "/functions/v1/ekko", {
    method: "POST",
    headers: {
      apikey: key,
      ...(token ? { Authorization: "Bearer " + token } : {}),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...data,
      ticket: sessionStorage.getItem("ekko.invite"),
    }),
  });
  if (!res.ok) throw Error("Connexion indisponible (" + res.status + ")");
  return await res.json();
}
export async function logout() {
  await sup?.auth.signOut();
  location.assign(location.pathname + "?online");
}
let last = 0,
  awaiting = false;
export function send(type, value?: any) {
  if (!online) {
    try {
      if (type === "back") {
        s.until = 0;
        tick(s, Date.now());
        s.users[me].join = Date.now();
        s.users[me].watch = false;
        bots.forEach((i) =>
          Object.assign(s.users[i], { join: 1, ready: true }),
        );
      } else if (type === "home") {
        Object.assign(s, room(), { users: s.users });
        location.reload();
        return true;
      } else {
        act(s, me, task(type, value), Date.now());
        if (type === "understood") autoAt = Date.now() + 1350;
        if (type === "profile" && value.photo !== undefined)
          s.users[me].photo = value.photo;
      }
      save();
      publish(snapshot());
      return true;
    } catch (e) {
      fail(e.message);
      return false;
    }
  }
  if (type === "sync" && awaiting) return;
  if (type === "sync") awaiting = true;
  busy = busy.then(async () => {
    try {
      let r = await request(task(type, value));
      if (r.invite || r.login) {
        publish(null);
        fail(r.error);
        return false;
      }
      if (r.error) throw Error(r.error);
      sessionStorage.removeItem("ekko.invite");
      last = Date.now();
      const images = Object.entries(r.users) as [string, any][];
      const missing = images
        .filter(([, u]) => u.photoId && !pictures.has(u.photoId))
        .map(([i]) => i);
      while (missing.length) {
        try {
          const res = await request({
            type: "photos",
            value: missing.splice(0, 30),
          });
          for (const [version, photo] of Object.entries(res.photos || {}))
            pictures.set(version, photo as string);
        } catch {
          break;
        }
      }
      for (const [, u] of images)
        if (u.photoId) u.photo = pictures.get(u.photoId);
      publish(r);
      return true;
    } catch (e) {
      fail(e.message);
      return false;
    } finally {
      if (type === "sync") awaiting = false;
    }
  });
  return busy;
}
export function connect(update, error) {
  publish = update;
  fail = error;
  if (!online) {
    let timer = setInterval(step, 200);
    return () => clearInterval(timer);
  }
  let timer, channel;
  sup.auth.getSession().then(({ data }) => {
    if (!data.session) return;
    send("sync");
    channel = sup
      .channel("ekko")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "ekko_signal" },
        () => send("sync"),
      )
      .subscribe((x) => (subscription = x === "SUBSCRIBED"));
    timer = setInterval(() => {
      if (Date.now() - last > (subscription ? 9000 : 2200)) send("sync");
    }, 1100);
  });
  return () => {
    clearInterval(timer);
    if (channel) sup.removeChannel(channel);
  };
}
