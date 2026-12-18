import React, { useState as state, useRef, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import {
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Settings,
  Users,
  Trophy,
  BookOpen,
  MessageCircle,
  Send,
  Smile,
  Eye,
  Check,
  X,
  LogOut,
  Globe2,
  NotebookPen,
  Timer,
  Heart,
  Shield,
  Gamepad2,
  Radio,
  Home,
} from "lucide-react";
import "./style.css";
import { Logo, Photo, Editor } from "./profile";
import { Camera, Pencil, MessageCircleMore, CircleCheck } from "lucide-react";
import {
  initial,
  connect,
  send,
  online,
  invite,
  google,
  logout,
} from "./session";
import { modes } from "./server/game.js";
const reactions = [
  "🤨",
  "😂",
  "😰",
  "👀",
  "👉",
  "🤦",
  "😇",
  "🤡",
  "🙄",
  "🍿",
  "📝",
  "😭",
];
const phases = {
  secret: "Ton rôle",
  indice: "Descriptions",
  débat: "Discussion",
  vote: "Vote",
  verdict: "Verdict",
  fin: "Résultats",
  roulette: "Tirage au sort",
};
const labels = {
  rules: "Règles du jeu",
  closet: "Mon profil",
  list: "Joueurs",
  ranking: "Classement",
  settings: "Réglages",
  book: "Carnet privé",
  profile: "Profil",
  emotes: "Réactions",
  powers: "Pouvoirs et liens",
  admin: "Administration",
  chat: "Discussion",
  dm: "Message privé",
  vote: "Confirmer le vote",
};
const powers = [
  "Détective",
  "Caméléon",
  "Gardien",
  "Juge",
  "Espion",
  "Saboteur",
  "Mentaliste",
  "Médium",
  "Messager",
];
let audio;
function chime(freq = 600) {
  if (localStorage.muted === "1") return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    let o = audio.createOscillator(),
      g = audio.createGain();
    o.type = "sine";
    o.connect(g);
    g.connect(audio.destination);
    o.frequency.setValueAtTime(freq, audio.currentTime);
    o.frequency.linearRampToValueAtTime(freq * 1.45, audio.currentTime + 0.1);
    g.gain.setValueAtTime(0.055, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.15);
    o.start();
    o.stop(audio.currentTime + 0.16);
  } catch {}
}
function Icon({ icon: I, title, click, cls = "", color = "", fill = "none" }) {
  return (
    <button
      type="button"
      className={"ico " + cls}
      aria-label={title}
      title={title}
      onClick={click}
    >
      <I strokeWidth={2} color={color || undefined} fill={fill} />
    </button>
  );
}
function Input({
  emoji = false,
  placeholder,
  submit,
  max = 250,
  button = "",
  secret = false,
}) {
  const [text, set] = state("");
  const [pick, display] = state(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (text.trim() && (await submit(text.trim())) !== false) set("");
      }}
    >
      {emoji && (
        <button
          className="chatemoji"
          type="button"
          aria-label="Émojis"
          onClick={() => display(!pick)}
        >
          <Smile size={20} />
        </button>
      )}
      {emoji && pick && (
        <div className="smilelist">
          {reactions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                set((text + r).slice(0, max));
                display(false);
              }}
            >
              {r}
            </button>
          ))}
        </div>
      )}
      <input
        aria-label={placeholder}
        autoComplete="off"
        type={secret ? "password" : "text"}
        maxLength={max}
        value={text}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
      />
      <button aria-label={button || "Envoyer"} disabled={!text.trim()}>
        {button || <Send size={18} />}
      </button>
    </form>
  );
}
function Painting({ value = "", submit }: any) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const [data, set] = state("");
  const coord = (v: number) =>
    chars[Math.min(63, Math.max(0, Math.round(v * 63)))];
  function draw(e, begin = false) {
    if (value) return;
    const el = e.currentTarget;
    if (begin) el.setPointerCapture(e.pointerId);
    if (!el.hasPointerCapture(e.pointerId)) return;
    const b = el.getBoundingClientRect();
    const point =
      coord((e.clientX - b.left) / b.width) +
      coord((e.clientY - b.top) / b.height);
    set((old) =>
      old.length > 1792 || (!begin && old.endsWith(point))
        ? old
        : old + (begin && old ? "." : "") + point,
    );
  }
  const vector = value ? value.slice(2) : data;
  return (
    <div className="sketch">
      <svg
        className="drawing"
        viewBox="-2 -2 67 67"
        width={value ? 94 : 210}
        onPointerDown={(e) => draw(e, true)}
        onPointerMove={(e) => draw(e)}
        aria-label="Dessin"
      >
        {value.startsWith("~") && !value.startsWith("~v")
          ? [...value.slice(1)].map((c, i) =>
              c === "1" ? (
                <circle
                  key={i}
                  cx={(i % 15) * 4 + 3}
                  cy={Math.floor(i / 15) * 4 + 3}
                  r={3}
                />
              ) : null,
            )
          : vector.split(".").map((path, i) => {
              const pts = path
                .match(/../g)
                ?.map((p) => [chars.indexOf(p[0]), chars.indexOf(p[1])]);
              if (!pts) return null;
              return pts.length === 1 ? (
                <circle key={i} cx={pts[0][0]} cy={pts[0][1]} r={1.1} />
              ) : (
                <polyline
                  key={i}
                  points={pts.map((t) => t.join(",")).join(" ")}
                  stroke="#13131a"
                  strokeWidth={2.1}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  fill="none"
                />
              );
            })}
      </svg>
      {!value && (
        <>
          <button onClick={() => set("")}>Effacer</button>
          <button
            className="gold"
            disabled={data.length < 4}
            onClick={() => submit("~v" + data)}
          >
            Envoyer mon dessin
          </button>
        </>
      )}
    </div>
  );
}
function Messages({ items, name, users = null, select = null }: any) {
  let box = useRef<HTMLDivElement>(null);
  effect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [items.length, items.at(-1)?.text]);
  return (
    <div className="messages" ref={box}>
      {items.map((e, i) => (
        <div key={i} className="msg">
          {users && (
            <button
              className="thumb"
              aria-label={"Profil de " + name(e.id)}
              onClick={() => select(e.id)}
            >
              <Photo user={users[e.id]} />
            </button>
          )}
          <div className="copy">
            <div className="author">
              <b>
                {e.id ? name(e.id) : "Anonyme"}
                {e.to ? " · privé" : ""}
              </b>
              {users && e.at && (
                <time>
                  {new Date(e.at).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              )}
            </div>
            {/^~([01]{225}|v[A-Za-z0-9_.-]+)$/.test(e.text) ? (
              <Painting value={e.text} />
            ) : (
              <div>{e.text}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
function Login({ error }) {
  let [ok, set] = state(false);
  return (
    <div className="center">
      <div className="sheet login">
        <Logo />
        <h2>Bienvenue sur Ekko</h2>
        <p>
          À ta première visite, saisis le code partagé par l’administration.
        </p>
        {!ok ? (
          <Input
            secret
            placeholder="Code d’accès"
            submit={async (v) => {
              try {
                await invite(v);
                set(true);
                if (location.search.includes("online")) send("sync");
              } catch (e) {
                error(e.message);
              }
            }}
            button="Valider"
          />
        ) : (
          <p>Code accepté !</p>
        )}
        <button
          className="gold"
          onClick={() => google().catch((e) => error(e.message))}
        >
          {ok ? "Continuer avec Google" : "Déjà inscrit · Google"}
        </button>
        <button onClick={() => location.assign("?demo")}>
          Essayer avec des robots
        </button>
      </div>
    </div>
  );
}
function App() {
  let [s, put] = state<any>(initial),
    [night, dark] = state(localStorage.theme === "night"),
    [sound, toggle] = state(localStorage.muted !== "1"),
    [modal, open] = state(""),
    [notice, msg] = state(""),
    [now, clock] = state(Date.now()),
    [target, select] = state(""),
    [a1, first] = state(""),
    [a2, second] = state(""),
    [word, note] = state("");
  const tim = useRef<any>(null),
    offset = useRef(0);
  function error(x) {
    msg(x);
    clearTimeout(tim.current);
    tim.current = setTimeout(() => msg(""), 3600);
  }
  effect(
    () =>
      connect((v) => {
        if (v) {
          offset.current = v.serverTime - Date.now();
          clock(v.serverTime);
        }
        put(v);
      }, error),
    [],
  );
  effect(() => {
    let i = setInterval(() => clock(Date.now() + offset.current), 280);
    return () => clearInterval(i);
  }, []);
  let phase = s?.phase,
    id = s?.id,
    p = s?.users[id],
    mine = s?.mine,
    game = phase !== "hall" && (mine || p?.watch),
    watch = !mine || mine?.dead;
  let secs = Math.max(0, Math.ceil((s?.until - now) / 1000));
  effect(() => {
    if (phase !== "hall" && online && !secs && s) send("sync");
  }, [phase, secs]);
  effect(() => {
    open("");
    if (phase && phase !== "hall") chime(phase === "vote" ? 950 : 490);
    if (phase === "roulette") {
      note("");
    }
  }, [phase]);
  effect(() => {
    if (
      online &&
      p &&
      phase === "hall" &&
      p.name === "Joueur " + id.slice(0, 5) &&
      !sessionStorage.getItem("welcome")
    ) {
      sessionStorage.setItem("welcome", "1");
      closet();
    }
  }, [id]);
  effect(() => {
    if (s?.turn === id && id) chime(850);
  }, [s?.turn]);
  effect(() => {
    const key = (e) => {
      if (e.key === "Escape") open("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, game, modal]);
  function theme() {
    localStorage.theme = night ? "day" : "night";
    dark(!night);
  }
  const toast = notice && (
    <div className="toast" role="status">
      {notice}
    </div>
  );
  if (!s || !p)
    return (
      <main className={night ? "night" : ""}>
        <div className="loginbg">
          <i />
          <i />
          <i />
        </div>
        <Icon
          icon={night ? Sun : Moon}
          click={theme}
          cls="loginTheme"
          title="Changer de thème"
        />
        <Login error={error} />
        {toast}
      </main>
    );
  const ids = Object.keys(s.users),
    name = (i) =>
      s.users[i]?.name ||
      s.directory?.find((j) => j.id === i)?.name ||
      "Joueur",
    q = s.users[target],
    canSay =
      phase === "indice"
        ? s.turn === id
        : phase === "débat" &&
          !s.logs.some(
            (e) => e.phase === "débat" && e.round === s.round && e.id === id,
          ),
    round = s.logs.filter((e) => e.round === s.round);
  const status = (i) =>
    s.order.includes(i)
      ? s.users[i].dead
        ? "Spectateur"
        : "En partie"
      : s.users[i].watch
        ? "Spectateur"
        : s.users[i].ready
          ? "Prêt"
          : "";
  const joins = ids.filter((i) => s.users[i].join),
    ready = joins.filter((i) => s.users[i].ready);
  function choose(i) {
    select(i);
    open("profile");
  }
  function closet() {
    open("closet");
  }
  function picture(o) {
    return <Photo user={o} />;
  }
  function chatbox() {
    return (
      <div className="chatbody">
        {s.chat.length ? (
          <Messages
            name={name}
            items={s.chat}
            users={s.users}
            select={choose}
          />
        ) : (
          <div className="empty">La discussion est ouverte.</div>
        )}
        <Input
          emoji
          placeholder={game ? "Entre spectateurs…" : "Écrire un message…"}
          submit={(v) => send("chat", v)}
        />
      </div>
    );
  }
  const scoreboard = s.directory || ids.map((i) => ({ ...s.users[i], id: i }));
  function panel() {
    switch (modal) {
      case "rules":
        return (
          <>
            <p>
              <b>1. Rassemblez-vous.</b> À partir de trois joueurs, la partie
              commence quand tous les inscrits sont prêts. Le mode est tiré au
              sort.
            </p>
            <p>
              <b>2. Décris ton mot</b> à ton tour, sans le citer. Les Échos ont
              le même mot, les Mirages en ont un autre. Les Anomalies ont leur
              propre objectif. Les Empreintes créent des liens secrets.
            </p>
            <p>
              <b>3. Convaincs les autres.</b> Tu as un seul message de
              discussion par manche. Vote avant la fin du chrono. En cas
              d’égalité, un second vote départage les suspects, puis le hasard
              tranche.
            </p>
            <p>
              <b>4. Survis !</b> Les Échos gagnent en éliminant les Mirages. Les
              Mirages gagnent à parité. Un Fantôme éliminé peut gagner en
              devinant le mot. Le Bouffon veut être éliminé.
            </p>
            <p>
              Dans le hall, clique sur ta carte pour choisir ta photo et ton
              pseudo. Les autres cartes donnent accès aux profils.
            </p>
            <details>
              <summary>Les modes de jeu</summary>
              {Object.entries(modes).map(([k, v]) => (
                <p key={k}>
                  <b>{k}</b> · {v}
                </p>
              ))}
            </details>
          </>
        );
      case "list":
        return (
          <>
            {!online && <p>Entraînement avec cinq joueurs simulés.</p>}
            {ids.map((i) => (
              <button key={i} className="playerline" onClick={() => choose(i)}>
                {picture(s.users[i])}
                {name(i)} {i === id ? "(toi)" : ""}
                <small>{status(i)}</small>
              </button>
            ))}
          </>
        );
      case "ranking":
        return (
          <>
            {!online && <p>Classement de l’entraînement</p>}
            {[...scoreboard]
              .sort((a, b) => b.xp - a.xp)
              .map((o, i) => (
                <div key={i} className="row">
                  {i + 1}. {picture(s.users[o.id] || o)} {o.name}
                  <small>
                    {o.wins} vict. · {o.xp} XP
                  </small>
                </div>
              ))}
          </>
        );
      case "profile":
        return q ? (
          <div className="tcenter">
            <div className="portrait">{picture(q)}</div>
            <h2>
              {q.name} · Niv. {1 + Math.floor(q.xp / 100)}
            </h2>
            <p>
              {q.games} parties · {q.wins} victoires · {q.xp} XP
            </p>
            <p>
              {q.coins} pièces · {q.crystals || 0} cristaux
            </p>
            <p>
              {q.found || 0} votes contre un Mirage sur {q.votes || 0}
            </p>
            {q.wins > 0 && (
              <h3>
                🏆 {q.wins >= 10 ? "Vétéran du jeu" : "Première victoire"}
              </h3>
            )}
            {id === target && (
              <details>
                <summary>Missions du jour</summary>
                <p>
                  Terminer 3 parties ·{" "}
                  {q.day === new Date(now).toISOString().slice(0, 10)
                    ? Math.min(3, q.daily)
                    : 0}
                  /3 · 5 cristaux
                </p>
                <p>
                  {q.winbonus &&
                  q.day === new Date(now).toISOString().slice(0, 10)
                    ? "✅ "
                    : ""}
                  Remporter une partie · 3 cristaux
                </p>
              </details>
            )}
            {id === target && !mine ? (
              <button onClick={closet}>
                <Camera /> Modifier mon profil
              </button>
            ) : (
              id !== target && (
                <>
                  <button onClick={() => send("friend", target)}>
                    <Heart
                      fill={p.friends.includes(target) ? "#ff6683" : "none"}
                    />
                    {p.friends.includes(target)
                      ? "Retirer des favoris"
                      : "Ajouter aux favoris"}
                  </button>
                  {online &&
                    !mine &&
                    !s.roles &&
                    !s.order.includes(target) &&
                    !q.watch &&
                    !p.watch && (
                      <button onClick={() => open("dm")}>Message privé</button>
                    )}
                </>
              )
            )}
          </div>
        ) : (
          <p>Joueur déconnecté.</p>
        );
      case "dm":
        return (
          <Input
            placeholder={"À " + name(target)}
            submit={async (text) => {
              if (await send("dm", { to: target, text })) open("");
            }}
          />
        );
      case "closet":
        return <Editor user={p} close={() => open("")} report={error} />;
      case "settings":
        return (
          <div className="stack">
            <button onClick={theme}>
              {night ? <Sun /> : <Moon />} Mode {night ? "clair" : "sombre"}
            </button>
            <button onClick={mute}>
              {sound ? <Volume2 /> : <VolumeX />} Son{" "}
              {sound ? "activé" : "coupé"}
            </button>
            <button onClick={() => open("rules")}>
              <BookOpen /> Règles
            </button>
            <button onClick={() => open("ranking")}>
              <Trophy /> Classement
            </button>
            {s.admin && (
              <button onClick={() => open("admin")}>
                <Shield /> Administration
              </button>
            )}
            {online ? (
              <button onClick={logout}>
                <LogOut /> Se déconnecter
              </button>
            ) : (
              <>
                <p>
                  L’entraînement se joue localement avec cinq robots. Aucun
                  point ne compte dans le jeu en ligne.
                </p>
                {location.protocol !== "file:" && (
                  <button onClick={() => location.assign("?online")}>
                    <Globe2 /> Connexion au jeu privé
                  </button>
                )}
                <button onClick={() => location.reload()}>
                  Réinitialiser la partie
                </button>
              </>
            )}
          </div>
        );
      case "book":
        return (
          <>
            <textarea
              placeholder="Tes soupçons, tes notes privées…"
              value={word}
              onChange={(e) => note(e.target.value)}
            />
            {s.order.map((i) => (
              <div key={i}>
                <b>{name(i)}</b>
                <Messages
                  items={s.logs.filter(
                    (e) => e.id === i && e.phase === "indice",
                  )}
                  name={() => ""}
                />
              </div>
            ))}
            <h3>Votes précédents</h3>
            {s.history.map((v, j) => (
              <p key={j}>
                {Object.entries(v)
                  .map(([i, k]) => name(i) + " contre " + name(k))
                  .join(" · ") || "Abstentions"}
              </p>
            ))}
          </>
        );
      case "emotes":
        return (
          <div className="emotes">
            {reactions.map((r, i) => (
              <button
                key={i}
                onClick={() => {
                  send("react", i);
                  open("");
                }}
              >
                {r}
              </button>
            ))}
          </div>
        );
      case "chat":
        return chatbox();
      case "vote":
        return (
          <>
            <p>
              Voter contre <b>{name(target)}</b> ? Ton vote sera définitif.
            </p>
            <button
              className="gold"
              onClick={() => {
                send("vote", target);
                open("");
              }}
            >
              Confirmer
            </button>
          </>
        );
      case "powers":
        return (
          mine && (
            <>
              <h3>
                {mine.role} {mine.mark && "· " + mine.mark}
              </h3>
              {mine.info && <p>{mine.info}</p>}
              {powers.includes(mine.role) && !mine.used && (
                <>
                  <p>
                    {
                      {
                        Détective: "Compare les mots de deux personnes.",
                        Gardien: "Protège une personne pour ce vote.",
                        Caméléon: "Copie le mot de ta cible.",
                        Saboteur: "Impose trois mots maximum au prochain tour.",
                        Juge: "Rouvre le débat pendant le vote.",
                        Mentaliste:
                          "Découvre la première lettre du mot des Échos.",
                        Espion: "Intercepte la dernière communication privée.",
                        Médium: "Relis les derniers mots d’un éliminé.",
                        Messager: "Envoie une lettre anonyme.",
                      }[mine.role]
                    }
                  </p>
                  {[
                    "Détective",
                    "Gardien",
                    "Caméléon",
                    "Médium",
                    "Messager",
                  ].includes(mine.role) && (
                    <select value={a1} onChange={(e) => first(e.target.value)}>
                      <option value="">Choisir une cible</option>
                      {s.order
                        .filter((i) => i !== id)
                        .map((i) => (
                          <option key={i} value={i}>
                            {name(i)}
                          </option>
                        ))}
                    </select>
                  )}
                  {mine.role === "Détective" && (
                    <select value={a2} onChange={(e) => second(e.target.value)}>
                      <option value="">Autre joueur</option>
                      {s.order.map((i) => (
                        <option key={i} value={i}>
                          {name(i)}
                        </option>
                      ))}
                    </select>
                  )}
                  {mine.role === "Messager" ? (
                    <Input
                      placeholder="Ta lettre"
                      max={140}
                      submit={(text) => send("power", { target: a1, text })}
                    />
                  ) : (
                    <button
                      onClick={() => send("power", { target: a1, other: a2 })}
                    >
                      Utiliser mon pouvoir
                    </button>
                  )}
                </>
              )}
              {mine.used && <p>Pouvoir utilisé.</p>}
              <Messages name={name} items={s.private} />
              {mine.link && (
                <>
                  <h3>
                    {mine.mark} · {name(mine.link)}
                  </h3>
                  <Input
                    placeholder="Message secret…"
                    max={140}
                    submit={(v) => send("secret", v)}
                  />
                </>
              )}
            </>
          )
        );
      case "admin":
        return (
          s.admin && (
            <>
              <Input
                secret
                placeholder="Nouveau code (10 caractères min.)"
                button="Changer"
                submit={(code) => send("admin", { code })}
              />
              <Input
                placeholder="Annonce"
                button="Publier"
                submit={(announcement) => send("admin", { announcement })}
              />
              <Input
                placeholder="Mot 1 / Mot 2"
                button="Ajouter"
                submit={(v) =>
                  send("admin", { pair: v.split("/").map((x) => x.trim()) })
                }
              />
              <h3>Modes autorisés</h3>
              {Object.keys(modes).map((m) => (
                <button key={m} onClick={() => send("admin", { mode: m })}>
                  {s.admin.config[m] ? "☐" : "☑"} {m}
                </button>
              ))}
              <h3>Comptes</h3>
              {scoreboard
                .filter((i) => i.id !== id)
                .map((i) => (
                  <button
                    key={i.id}
                    onClick={() =>
                      confirm("Modifier l’accès de " + i.name + " ?") &&
                      send("admin", { ban: i.id })
                    }
                  >
                    {i.name} ·{" "}
                    {s.admin.banned.includes(i.id) ? "Rétablir" : "Bannir"}
                  </button>
                ))}
            </>
          )
        );
    }
  }
  function mute() {
    localStorage.muted = sound ? "1" : "0";
    toggle(!sound);
  }
  function gameUI() {
    const link =
      mine && (mine.mark || powers.includes(mine.role) || s.private.length);
    const last = phase === "verdict" && s.out?.includes(id) && !mine.last;
    const end = phase === "fin";
    return (
      <section className="play sheet">
        <div className="gametop">
          <span>
            {phase === "roulette" ? "Ekko" : s.mode}{" "}
            {s.round > 0 ? "· " + s.round : ""}
          </span>
          <strong>
            {!mine && phase === "secret" ? "Règles" : phases[phase]}
          </strong>
          <span className={secs <= 5 ? "urgent" : ""}>
            <Timer size={18} />
            {secs} s
          </span>
        </div>
        <div className="gamebody">
          {phase === "roulette" ? (
            <div className="reveal">
              <div className="wheel">?</div>
              <h2>
                {
                  Object.keys(modes)[
                    Math.floor(now / 280) % Object.keys(modes).length
                  ]
                }
              </h2>
            </div>
          ) : end ? (
            <div className="tcenter">
              <Trophy size={50} fill="#ffc546" />
              <h2>Victoire · {s.winner}</h2>
              <p>
                Enquêteur de la partie ·{" "}
                {name(
                  [...s.order].sort(
                    (i, j) =>
                      s.history.filter((v) => s.roles[v[j]]?.team === "Mirages")
                        .length -
                      s.history.filter((v) => s.roles[v[i]]?.team === "Mirages")
                        .length,
                  )[0],
                )}
              </p>
              <p>
                Échos · {s.pair[0]} &nbsp; Mirages · {s.pair[1]}
              </p>
              {s.order.map((i) => (
                <div className="row" key={i}>
                  {picture(s.users[i])}
                  <b>
                    {name(i)} {s.roles[i].won ? "🏆" : ""}
                  </b>
                  <small>
                    {s.roles[i].role} {s.roles[i].mark} · +{s.roles[i].gain} XP{" "}
                    {s.roles[i].crystals > 0 &&
                      " +" + s.roles[i].crystals + " 💎"}
                  </small>
                </div>
              ))}
              {s.tourney && (
                <p>Tournoi · {s.tourney.left} partie(s) restante(s)</p>
              )}
              <button
                className="gold"
                onClick={() => (online ? open("book") : send("back"))}
              >
                {online ? "Voir les votes" : "Revenir au hall"}
              </button>
            </div>
          ) : (
            <>
              {mine ? (
                <div
                  className={
                    "role " +
                    (mine.team === "Mirages"
                      ? "c3"
                      : mine.team === "Anomalies"
                        ? "c1"
                        : "c0")
                  }
                >
                  <strong>
                    {mine.team === "?"
                      ? "Camp secret"
                      : mine.team + " · " + mine.role}
                  </strong>{" "}
                  <b>{mine.word || "Aucun mot"}</b>
                  {mine.mark && (
                    <div>
                      {mine.mark} · {name(mine.link)}
                    </div>
                  )}
                  {mine.mission && <div>{mine.mission}</div>}
                </div>
              ) : (
                <h3>Mode spectateur</h3>
              )}
              {phase === "secret" ? (
                <div className="reveal">
                  <div className="portrait">{picture(p)}</div>
                  <h2>{s.mode}</h2>
                  <p>{modes[s.mode]}</p>
                  {mine?.role === "Bouffon" && (
                    <b>Fais-toi éliminer pour gagner.</b>
                  )}
                  {mine?.role === "Fantôme" && (
                    <b>Devine le mot en cas d’élimination.</b>
                  )}
                </div>
              ) : (
                <>
                  <div className="seats">
                    {s.order.map((i) => (
                      <div
                        key={i}
                        className={
                          "c" +
                          ([id, ...ids.filter((x) => x !== id)].indexOf(i) %
                            6) +
                          " " +
                          (s.users[i].dead ? "dead " : "") +
                          (phase === "verdict" && s.out.includes(i)
                            ? "gone "
                            : "") +
                          (s.turn === i ? "turn" : "")
                        }
                      >
                        {picture(s.users[i])}
                        <small>
                          {name(i)}{" "}
                          {s.mode === "Survie" ? s.users[i].life + "♥" : ""}
                        </small>
                        {now - s.users[i].reactAt < 3000 && (
                          <em>{reactions[s.users[i].reaction]}</em>
                        )}
                      </div>
                    ))}
                  </div>
                  {s.event && <b>{s.event}</b>}
                  {phase === "verdict" ? (
                    <div className="tcenter">
                      <h2>
                        {s.note} · {name(s.result)}
                      </h2>
                      {s.out.map((i) => (
                        <p key={i}>
                          {name(i)} · {s.users[i].role || "Rôle caché"}{" "}
                          {s.lastWords?.[i] && "« " + s.lastWords[i] + " »"}
                        </p>
                      ))}
                      <p>
                        {Object.entries(s.history.at(-1))
                          .map(([i, j]) => name(i) + " contre " + name(j))
                          .join(" · ") || "Abstentions"}
                      </p>
                      {last && (
                        <Input
                          max={100}
                          placeholder={
                            mine.role === "Fantôme"
                              ? "Devine le mot…"
                              : "Dernières paroles…"
                          }
                          submit={(v) => send("last", v)}
                        />
                      )}
                    </div>
                  ) : (
                    <>
                      <Messages items={round} name={name} />
                      {phase === "vote" ? (
                        <>
                          <h3>
                            {s.retry ? "Égalité · " : ""}
                            {watch
                              ? "Ton pronostic"
                              : s.vote
                                ? "Vote confirmé · " + name(s.vote)
                                : "Qui suspectes-tu ?"}
                          </h3>
                          <div className="votes">
                            {s.targets
                              .filter((i) => i !== id)
                              .map((i) => (
                                <button
                                  key={i}
                                  className={
                                    s.prediction === i || s.vote === i
                                      ? "gold"
                                      : ""
                                  }
                                  disabled={!!s.vote}
                                  onClick={() => {
                                    if (watch) send("predict", i);
                                    else {
                                      select(i);
                                      open("vote");
                                    }
                                  }}
                                >
                                  {picture(s.users[i])}
                                  {name(i)}
                                </button>
                              ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <h3>
                            {phase === "indice"
                              ? s.turn === id
                                ? "À toi de décrire ton mot !"
                                : name(s.turn) + " donne un indice…"
                              : watch
                                ? "Débat en cours"
                                : canSay
                                  ? "Un message pour convaincre !"
                                  : "Message envoyé"}
                          </h3>
                          {canSay &&
                            !watch &&
                            (s.mode === "Picasso" && phase === "indice" ? (
                              <Painting submit={(v) => send("say", v)} />
                            ) : (
                              <Input
                                key={phase + s.round}
                                placeholder={
                                  phase === "débat"
                                    ? "Ton unique message…"
                                    : s.mode === "Silence"
                                      ? "1 à 3 émojis…"
                                      : "Ton indice…"
                                }
                                submit={(v) => send("say", v)}
                              />
                            ))}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </div>
        <div className="bar">
          {!end && (
            <>
              <Icon
                icon={NotebookPen}
                click={() => open("book")}
                title="Carnet"
              />
              {watch ? (
                <button onClick={() => open("chat")}>
                  <MessageCircle /> Chat
                </button>
              ) : (
                <Icon
                  icon={Smile}
                  title="Réagir"
                  click={() => open("emotes")}
                />
              )}
              {!!link && !watch && (
                <button onClick={() => open("powers")}>Pouvoirs</button>
              )}
            </>
          )}
          {!mine && (
            <>
              <button
                onClick={() => send("status", p.join ? "watch" : "queue")}
              >
                {p.join
                  ? "File · " +
                    (joins
                      .sort((a, b) => s.users[a].join - s.users[b].join)
                      .indexOf(id) +
                      1)
                  : "File d’attente"}
              </button>
              <button onClick={() => send("status", "hall")}>
                <Home /> Hall
              </button>
            </>
          )}
          {!online && mine && (
            <Icon
              icon={LogOut}
              title="Quitter l’entraînement"
              click={() => location.reload()}
            />
          )}
        </div>
      </section>
    );
  }
  return (
    <main
      className={night ? "night" : ""}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) chime(420);
      }}
    >
      <div className="topbar">
        <div className="topinner">
          <div className="brand">
            <Logo />
            <button className="training" onClick={() => open("settings")}>
              {online ? <Radio size={16} /> : <Gamepad2 size={17} />}
              {online ? "En ligne" : "Entraînement"}
            </button>
          </div>
          <nav>
            <button className="active" onClick={() => open("list")}>
              <Users />
              {game ? "Joueurs" : "Hall"}
            </button>
            <button onClick={() => open("ranking")}>
              <Trophy />
              Classement
            </button>
            <button onClick={() => open("rules")}>
              <BookOpen />
              Règles
            </button>
          </nav>
          <div className="actions">
            <Icon
              icon={sound ? Volume2 : VolumeX}
              title={sound ? "Couper le son" : "Activer le son"}
              click={mute}
            />
            <Icon
              icon={night ? Sun : Moon}
              title={night ? "Mode clair" : "Mode sombre"}
              click={theme}
            />
            <Icon
              icon={Settings}
              title="Réglages"
              click={() => open("settings")}
            />
            <button
              className="myphoto"
              aria-label="Mon profil"
              title="Mon profil"
              onClick={() => (mine ? choose(id) : closet())}
            >
              {picture(p)}
            </button>
          </div>
        </div>
      </div>
      {!game ? (
        <div className="hall">
          <div className="board">
            <div className="hallhead">
              <h1>Hall d’attente</h1>
              <button className="readycount" onClick={() => open("list")}>
                {phase === "hall" ? (
                  <>
                    <span>
                      <b>
                        {ready.length}/{joins.length}
                      </b>{" "}
                      prêts
                    </span>
                    <div className="meter">
                      {Array.from(
                        { length: Math.min(joins.length, 20) },
                        (_, i) => (
                          <i key={i} className={i < ready.length ? "on" : ""} />
                        ),
                      )}
                    </div>
                  </>
                ) : (
                  <span>{s.order.length} en partie</span>
                )}
              </button>
            </div>
            {s.announcement && <p className="announcement">{s.announcement}</p>}
            <div className="deck">
              {[id, ...ids.filter((i) => i !== id)].map((i, j) => {
                const o = s.users[i],
                  you = i === id,
                  tag = status(i);
                return (
                  <button
                    className={"card c" + (j % 6) + (you ? " you" : "")}
                    key={i}
                    onClick={() => (you ? closet() : choose(i))}
                    title={you ? "Modifier mon profil" : name(i)}
                    aria-label={
                      name(i) +
                      (tag ? " · " + tag : "") +
                      (you ? " · Modifier mon profil" : "")
                    }
                  >
                    <span className="num">
                      {String(j + 1).padStart(2, "0")}
                    </span>
                    {you && (
                      <span className="pen">
                        <Pencil size={16} />
                      </span>
                    )}
                    <div className="cardface">
                      {picture(o)}
                      {now - o.reactAt < 3000 && (
                        <span className="reaction">
                          {reactions[o.reaction]}
                        </span>
                      )}
                    </div>
                    <strong>{o.name}</strong>
                    <div className="tag">
                      {tag ? (
                        <>
                          {o.ready ? (
                            <Check size={15} strokeWidth={3} />
                          ) : tag === "Spectateur" ? (
                            <Eye size={15} />
                          ) : (
                            <Gamepad2 size={15} />
                          )}
                          {tag}
                        </>
                      ) : you ? (
                        p.name === "Toi" ? (
                          "Mon profil"
                        ) : (
                          "Toi"
                        )
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="controls">
              {phase === "hall" ? (
                <>
                  <button
                    className="gold big"
                    onClick={() =>
                      send(
                        "status",
                        p.ready || (online && !p.join) ? "wait" : "ready",
                      )
                    }
                  >
                    <CircleCheck size={22} />
                    {p.ready
                      ? "Annuler"
                      : online && !p.join
                        ? "Rejoindre"
                        : "Je suis prêt"}
                  </button>
                  <button
                    className="spectate"
                    onClick={() => send("status", p.watch ? "wait" : "watch")}
                  >
                    <Eye />
                    {p.watch ? "Participer" : "Spectateur"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="gold"
                    onClick={() => send("status", "watch")}
                  >
                    <Eye /> Regarder
                  </button>
                  <button onClick={() => send("status", "queue")}>
                    File d’attente
                  </button>
                </>
              )}
            </div>
            {phase === "hall" && p.join && online && (
              <button className="leave" onClick={() => send("status", "hall")}>
                Quitter la file
              </button>
            )}
            {p.watch && phase === "hall" && (
              <div className="spectext">
                Spectateur · la partie commencera sans toi
              </div>
            )}
          </div>
          <aside className="chatwin sheet">
            <header>
              <span className="chatheading">
                <MessageCircleMore size={22} />
                Discussion
              </span>
              <button onClick={() => open("list")} className="presence">
                <i />
                {ids.length} en ligne
              </button>
            </header>
            {chatbox()}
          </aside>
          <button className="mobilechat" onClick={() => open("chat")}>
            <MessageCircleMore />
            Discussion · {ids.length} en ligne
          </button>
        </div>
      ) : (
        <div className="center playing">{gameUI()}</div>
      )}
      {modal && (
        <div className="center modal" onClick={() => open("")}>
          <section
            role="dialog"
            aria-label={labels[modal]}
            aria-modal="true"
            className="sheet panel"
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              {labels[modal]}
              <Icon cls="flat" title="Fermer" icon={X} click={() => open("")} />
            </header>
            <div className="panelbody">{panel()}</div>
          </section>
        </div>
      )}
      {toast}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
