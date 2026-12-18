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
const bots = ["Yuki", "Mango", "Nino", "Mochi", "Luna"];
s.users[me] = {
  ...player("Toi"),
  portrait: 1,
  ...JSON.parse(localStorage.getItem("ekko.ave") || "{}"),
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
    hat,
    skin,
    coins,
    games,
    wins,
    xp,
    owned,
    friends,
    found,
    votes,
    crystals,
    day,
    daily,
    winbonus,
    portrait,
    photo,
  } = s.users[me];
  localStorage.setItem(
    "ekko.ave",
    JSON.stringify({
      name,
      hat,
      skin,
      coins,
      games,
      wins,
      xp,
      owned,
      friends,
      found,
      votes,
      crystals,
      day,
      daily,
      winbonus,
      portrait,
      photo,
    }),
  );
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
  const prev = s.phase;
  tick(s, now);
  if (prev !== s.phase) {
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
    let text = hints[(s.order.indexOf(i) + s.round) % hints.length];
    if (a.role === "Fantôme" || s.mode === "Double mot")
      text = random([
        "Un souvenir",
        "Ça me plaît",
        "Dans mon enfance",
        "Un dimanche",
      ]);
    if (s.event === "Un seul mot") text = "Vacances";
    if (s.event === "Sans la lettre E") text = "Un truc sympa";
    if (s.event === "Trois mots maximum") text = "Dans mon quartier";
    if (s.event === "Question obligatoire") text += " ?";
    if (s.mode === "Silence" || s.event === "Emoji seulement")
      text = random(["😎", "💙", "🌞", "😍", "🍃", "💡"]);
    if (s.mode === "Picasso")
      text =
        "~" +
        Array.from(
          { length: 225 },
          (_, j) =>
            +(
              Math.abs(Math.hypot((j % 15) - 7, Math.floor(j / 15) - 7) - 5) <
              0.6
            ),
        ).join("");
    action = task("say", text);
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
      action = task(
        "say",
        random([
          "Je garde un œil sur " + name + " 👀",
          name + " a un indice plutôt vague…",
          "Je pense que " + name + " est un Écho.",
          "Moi ? Je suis innocent !",
          "Je vais suivre mon intuition.",
          "Il y a deux mots très proches.",
        ]),
      );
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
      if (s.phase === "indice") tick(s, s.until);
    }
    publish(snapshot());
    save();
  }
  autoAt = now + (s.phase === "indice" ? 1350 : 850);
}
const pictures = new Map<string, string>();
let busy = Promise.resolve(),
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
