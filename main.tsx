import React, { useState as state, useRef, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import {
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Star,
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
  Home,
} from "lucide-react";
import "./style.css";
import "./match.css";
import { Match, Confetti } from "./match";
import { Intro, Reminder, iconFor } from "./intro";
import { Tutorial } from "./tutorial";
import { Logo, Photo, Editor } from "./profile";
import { Camera, Pencil, MessageCircleMore, Play } from "lucide-react";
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
import { GameHUD, Sky, Shortcuts, Token, Ranking, Missions } from "./arcade";
import { activePowers as powers } from "./guide";
import "./arcade.css";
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
const labels = {
  reminder: "Mes cartes",
  rules: "Règles du jeu",
  closet: "Mon profil",
  list: "Joueurs",
  ranking: "Classement",
  missions: "Missions du jour",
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
  disabled = false,
  secret = false,
}) {
  const [text, set] = state("");
  const [pick, display] = state(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!disabled && text.trim() && (await submit(text.trim())) !== false)
          set("");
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
      <button
        aria-label={button || "Envoyer"}
        disabled={disabled || !text.trim()}
      >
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
    <div className="messages" role="log" ref={box}>
      {items.map((e, i) => (
        <div key={e.at ? e.id + "-" + e.at : i} className="msg">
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
        <h2>Rejoins la table</h2>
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
          <p>Code accepté ! Connecte-toi avec ton compte Google.</p>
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
function PowerResult({ mine }) {
  const Glyph = iconFor({ kind: "role", title: mine.role });
  const feedback =
    mine.info ||
    {
      Gardien: "Protection activée pour ce vote.",
      Messager: "Ta lettre anonyme est partie.",
      Saboteur: "Trois mots maximum à la prochaine manche.",
      Juge: "Le vote a été annulé.",
      Caméléon: mine.word
        ? "Ton mot est maintenant « " + mine.word + " »."
        : "Tu as copié un joueur sans mot.",
    }[mine.role];
  return (
    <div role="status" className="powerresult">
      <Glyph />
      <div>
        <strong>Pouvoir utilisé</strong>
        <div>{feedback}</div>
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
    open((current) => (current === "rules" && !game ? current : ""));
    first("");
    second("");
    if (phase && phase !== "hall") chime(phase === "vote" ? 950 : 490);
    if (phase === "roulette" || phase === "hall") {
      note("");
    }
  }, [phase, s?.retry]);
  const firstVisit = !!s?.tutorialPending && !game;
  const showGuide =
    firstVisit || modal === "rules" || modal.startsWith("rules-");
  async function finishGuide() {
    if (!firstVisit && game && modal.startsWith("rules-")) {
      open(modal === "rules-power" ? "powers" : "reminder");
      return true;
    }
    if (firstVisit && !(await send("tutorialSeen"))) return false;
    open(
      firstVisit && online && p.name === "Joueur " + id.slice(0, 5)
        ? "closet"
        : "",
    );
    return true;
  }
  effect(() => {
    if (s?.phase === "fin") window.scrollTo({ top: 0, behavior: "instant" });
  }, [phase]);
  effect(() => {
    if (s?.turn === id && id) chime(850);
  }, [s?.turn]);
  effect(() => {
    const key = (e) => {
      if (e.key === "Escape" && !showGuide) open("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, game, modal, showGuide]);
  effect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", night ? "#2d2d88" : "#63e8db");
  }, [night]);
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
      <main className={"world gate" + (night ? " night" : "")}>
        <Sky />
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
    q = s.users[target];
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
  const joins = ids
      .filter((i) => s.users[i].join)
      .sort((a, b) => s.users[a].join - s.users[b].join),
    ready = joins.slice(0, 20).filter((i) => s.users[i].ready);
  const seats = Math.min(20, Math.max(3, joins.length));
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
  const canTarget = (i) => {
    if (!mine || !i || !s.order.includes(i) || i === id) return false;
    if (mine.role === "Médium") return s.users[i].dead && !!s.lastWords?.[i];
    if (["Gardien", "Messager"].includes(mine.role)) return !s.users[i].dead;
    return true;
  };
  function panel() {
    switch (modal) {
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
        return <Ranking {...{ scoreboard, s, online }} />;
      case "missions":
        return <Missions {...{ p, now, online }} />;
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
              <button onClick={() => open("missions")}>
                <Token kind="missions" />
                Missions du jour
              </button>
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
                    phase === "hall" &&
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
            <button onClick={() => open("list")}>
              <Users />
              Joueurs
            </button>
            <button onClick={() => open("missions")}>
              <Star />
              Missions du jour
            </button>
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
      case "reminder":
        return <Reminder s={s} name={name} open={open} />;
      case "book":
        return (
          <>
            <textarea
              placeholder="Tes soupçons, tes notes privées…"
              value={word}
              onChange={(e) => note(e.target.value)}
            />
            <h3>Indices</h3>
            {!s.clues.length && <p>Aucun indice dévoilé.</p>}
            {s.clues.map((e, j) => (
              <div className="bookentry" key={j}>
                <b>
                  {e.round} · {e.id ? name(e.id) : "Anonyme"}
                </b>
                {s.mode === "Picasso" && e.text.startsWith("~") ? (
                  <Painting value={e.text} />
                ) : (
                  <div>{e.text}</div>
                )}
              </div>
            ))}
            <h3>Votes précédents</h3>
            {s.history.map((v, j) => (
              <p key={j}>
                {s.secretVotes?.includes(j) ||
                (s.event === "Vote secret" && j === s.history.length - 1)
                  ? "Vote secret"
                  : Object.entries(v)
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
              {powers.includes(mine.role) && (
                <button className="lookup" onClick={() => open("rules-power")}>
                  <BookOpen size={16} />
                  Comment utiliser mon pouvoir ?
                </button>
              )}
              {mine.used && <PowerResult mine={mine} />}
              {powers.includes(mine.role) && !mine.used && (
                <>
                  {mine.role === "Médium" && !s.order.some(canTarget) && (
                    <p>Attends qu’un joueur éliminé laisse un message.</p>
                  )}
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
                    <select
                      aria-label="Choisir une cible"
                      value={a1}
                      onChange={(e) => {
                        first(e.target.value);
                        if (e.target.value === a2) second("");
                      }}
                    >
                      <option value="">Choisir une cible</option>
                      {s.order.filter(canTarget).map((i) => (
                        <option key={i} value={i}>
                          {name(i)}
                        </option>
                      ))}
                    </select>
                  )}
                  {mine.role === "Détective" && (
                    <select
                      aria-label="Autre joueur"
                      value={a2}
                      onChange={(e) => second(e.target.value)}
                    >
                      <option value="">Autre joueur</option>
                      {s.order
                        .filter((i) => i !== a1)
                        .map((i) => (
                          <option key={i} value={i}>
                            {name(i)}
                          </option>
                        ))}
                    </select>
                  )}
                  {mine.role === "Messager" ? (
                    <Input
                      disabled={!canTarget(a1) || phase === "verdict"}
                      placeholder="Ta lettre"
                      max={140}
                      submit={(text) => send("power", { target: a1, text })}
                    />
                  ) : (
                    <button
                      disabled={
                        !["indice", "débat", "vote"].includes(phase) ||
                        (mine.role === "Juge" && phase !== "vote") ||
                        ([
                          "Détective",
                          "Gardien",
                          "Caméléon",
                          "Médium",
                        ].includes(mine.role) &&
                          !canTarget(a1)) ||
                        (mine.role === "Détective" && (!a2 || a1 === a2))
                      }
                      onClick={() => send("power", { target: a1, other: a2 })}
                    >
                      {mine.role === "Juge" && phase !== "vote"
                        ? "Disponible pendant le vote"
                        : "Utiliser mon pouvoir"}
                    </button>
                  )}
                </>
              )}

              <Messages name={name} items={s.private} />
              {mine.link && (
                <>
                  <h3>
                    {mine.mark} · {name(mine.link)}
                  </h3>
                  {s.users[mine.link]?.dead ? (
                    <p>Ton partenaire a quitté la table.</p>
                  ) : mine.mark === "Jumeaux" && mine.sent === s.round ? (
                    <p>
                      Message envoyé. Tu pourras réécrire à la prochaine manche.
                    </p>
                  ) : (
                    <Input
                      placeholder="Message secret…"
                      max={140}
                      submit={(v) => send("secret", v)}
                    />
                  )}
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
    const end = phase === "fin";
    const controls = (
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
                <MessageCircle /> Spectateurs
              </button>
            ) : (
              <Icon icon={Smile} title="Réagir" click={() => open("emotes")} />
            )}
            {!!link && !watch && (
              <button onClick={() => open("powers")}>Pouvoirs</button>
            )}
          </>
        )}
        {!mine && (
          <>
            <button onClick={() => send("status", p.join ? "watch" : "queue")}>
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
    );
    if (phase === "roulette" || phase === "secret")
      return (
        <Intro key={s.serial} {...{ s, now, secs, name, chime, controls }} />
      );
    if (["indice", "débat", "vote", "verdict"].includes(phase))
      return (
        <Match
          key={s.serial + "-" + s.round}
          {...{
            s,
            now,
            secs,
            name,
            watch,
            open,
            select,
            choose,
            controls,
            reactions,
            Input,
            Messages,
            Painting,
          }}
        />
      );

    const hits = s.order
      .map((i) => ({
        i,
        n: s.history.filter((v) => s.roles[v[i]]?.team === "Mirages").length,
      }))
      .sort((a, b) => b.n - a.n);
    const podium = Object.entries<number>(s.tourney?.scores || {}).sort(
      (a, b) => b[1] - a[1],
    );
    return (
      <section key={phase} className={"play sheet scene " + phase}>
        <div className="gametop">
          <span>
            {s.mode} · Manche {s.round}
          </span>
          <strong>Résultats</strong>
          <span className={secs <= 5 ? "urgent" : ""}>
            <Timer size={18} />
            {secs} s
          </span>
        </div>
        <div className="gamebody">
          <div className="tcenter">
            {(!mine || mine.won) && <Confetti />}
            <div className="victory">
              {(!mine || mine.won) && <Token kind="ranking" />}
              <h2>
                {mine
                  ? mine.won
                    ? "Tu as gagné !"
                    : "Tu as perdu"
                  : "Résultats"}
              </h2>
              <p>Victoire · {s.winner}</p>
              {mine && (
                <div className="gains">
                  <span>+{s.roles[id].gain} XP</span>
                  <span>
                    <Token kind="coin" />+{s.roles[id].gain}
                  </span>
                  {s.roles[id].crystals > 0 && (
                    <span>
                      <Token kind="gem" />+{s.roles[id].crystals}
                    </span>
                  )}
                </div>
              )}
            </div>
            {hits[0]?.n > 0 &&
              hits[0]?.n !== hits[1]?.n &&
              !s.secretVotes?.length && (
                <p>Enquêteur de la partie · {name(hits[0].i)}</p>
              )}
            <p className="finalwords">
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
              <section className="tourney">
                <h3>
                  Tournoi ·{" "}
                  {s.tourney.left
                    ? "Partie " + (3 - s.tourney.left) + " sur 3"
                    : "Classement final"}
                </h3>
                {podium.map(([i, score]) => (
                  <div key={i}>
                    {score === podium[0][1] ? "🏆 " : ""}
                    {name(i)} · {score} pts
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
        <footer className="resultactions">
          <button onClick={() => open("book")}>
            <NotebookPen size={17} />
            Carnet
          </button>
          {!online ? (
            <button className="gold" onClick={() => send("back")}>
              <Home size={17} />
              Revenir au hall
            </button>
          ) : mine ? (
            <span>Retour au hall dans {secs} s</span>
          ) : (
            controls
          )}
        </footer>
      </section>
    );
  }
  return (
    <main
      className={
        "world " + (game ? "atgame" : "inlobby") + (night ? " night" : "")
      }
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) chime(420);
      }}
    >
      <Sky />
      <GameHUD
        {...{ p, open, online, sound, mute, theme, night }}
        report={error}
        profile={() => choose(id)}
      />
      {!game ? (
        <div className="hall">
          <Shortcuts open={open} count={ids.length} />
          <div className="board">
            <div className="hallhead">
              <h1>Hall d’attente</h1>
              <button className="readycount" onClick={() => open("list")}>
                {phase === "hall" ? (
                  <>
                    <span>
                      <b>
                        {ready.length}/{seats}
                      </b>{" "}
                      prêts
                    </span>
                    <div className="meter">
                      {Array.from({ length: Math.min(seats, 20) }, (_, i) => (
                        <i key={i} className={i < ready.length ? "on" : ""} />
                      ))}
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
                    style={{ animationDelay: Math.min(j, 6) * 55 + "ms" }}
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
              {online &&
                phase === "hall" &&
                Array.from(
                  { length: Math.max(0, 3 - ids.length) },
                  (_, index) => (
                    <div
                      key={"seat" + index}
                      className="emptyseat"
                      aria-hidden="true"
                    >
                      <span>?</span>Place libre
                    </div>
                  ),
                )}
            </div>
            {online && phase === "hall" && joins.length < 3 && (
              <p className="minplayers">
                Il faut au moins 3 joueurs prêts pour lancer la partie.
              </p>
            )}
            <div className="controls">
              {phase === "hall" ? (
                <>
                  <button
                    className={"gold big" + (p.ready ? " cancelready" : "")}
                    onClick={() =>
                      send(
                        "status",
                        p.ready || (online && !p.join) ? "wait" : "ready",
                      )
                    }
                  >
                    {p.ready ? (
                      <X size={23} />
                    ) : (
                      <Play fill="currentColor" size={24} />
                    )}
                    {p.ready
                      ? "Annuler"
                      : online && !p.join
                        ? "Rejoindre"
                        : "Je suis prêt"}
                  </button>
                  <button
                    className="spectate"
                    onClick={() => send("status", p.watch ? "hall" : "watch")}
                  >
                    {p.watch ? <Home /> : <Eye />}
                    {p.watch ? "Hall" : "Spectateur"}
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
            {phase === "hall" && online && joins.indexOf(id) >= 20 && (
              <p className="minplayers">
                La table est pleine. Ta place dans la file ·{" "}
                {joins.indexOf(id) - 19}
              </p>
            )}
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
        </div>
      ) : (
        <div className="center playing">{gameUI()}</div>
      )}
      {showGuide ? (
        <Tutorial
          user={p}
          key={id}
          first={firstVisit}
          startPage={
            modal === "rules-mode" ? 2 : modal.startsWith("rules-") ? 1 : 0
          }
          currentRole={game && mine?.role !== "?" ? mine?.role : undefined}
          currentLink={game ? mine?.mark : undefined}
          currentMode={game && phase !== "roulette" ? s.mode : undefined}
          initialLink={modal === "rules-link"}
          finish={finishGuide}
          live={!!game}
          chime={chime}
        />
      ) : (
        modal && (
          <div className="center modal" onClick={() => open("")}>
            <section
              role="dialog"
              aria-label={
                modal === "chat" && game ? "Spectateurs" : labels[modal]
              }
              aria-modal="true"
              className={"sheet panel panel-" + modal}
              onClick={(e) => e.stopPropagation()}
            >
              <header>
                {modal === "chat" && game ? "Spectateurs" : labels[modal]}
                <Icon
                  cls="flat"
                  title="Fermer"
                  icon={X}
                  click={() => open("")}
                />
              </header>
              <div className="panelbody">{panel()}</div>
            </section>
          </div>
        )
      )}
      {toast}
    </main>
  );
}
export { Input, Messages, Painting, PowerResult };
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
