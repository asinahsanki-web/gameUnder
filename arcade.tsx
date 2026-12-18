import React, { useState, useEffect, useId } from "react";
import { Photo, Logo } from "./profile";
import {
  Check,
  Gamepad2,
  Radio,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Maximize,
  Minimize,
  Settings,
  Crown,
} from "lucide-react";

// Hand-drawn tokens shared by the HUD, the shortcuts and the score screen.
export function Token({ kind }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fill = (n) => "url(#" + uid + n + ")";
  const metal = fill("gold"),
    sky = fill("sky"),
    violet = fill("violet"),
    pink = fill("pink");
  const star =
    "M32 17l4.8 9.4 10.4 1.7-7.6 7.4 1.8 10.4L32 41l-9.4 4.9 1.8-10.4-7.6-7.4 10.4-1.7z";
  return (
    <svg
      className={"token token-" + kind}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        {[
          ["gold", "#fffda0", "#ffcf25", "#ff8523"],
          ["sky", "#82ffff", "#07cefc", "#2765ff"],
          ["violet", "#eca6ff", "#b261ff", "#6232ed"],
          ["pink", "#ffb0bc", "#ff487e", "#c61758"],
        ].map(([n, a, b, c]) => (
          <linearGradient
            key={n}
            id={uid + n}
            x1=".22"
            x2=".72"
            y1="0"
            y2=".95"
          >
            <stop stopColor={a} />
            <stop offset=".48" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
      </defs>
      {kind === "coin" ? (
        <g transform="rotate(-12 32 32)">
          <circle
            cx="32"
            cy="34"
            r="28"
            fill="#df7224"
            stroke="#ad5015"
            strokeWidth="2"
          />
          <circle
            cx="32"
            cy="30"
            r="27"
            fill={metal}
            stroke="#ffef96"
            strokeWidth="2.4"
          />
          <circle
            cx="32"
            cy="30"
            r="20"
            fill="#ffae00"
            stroke="#da7023"
            strokeWidth="2.7"
          />
          <path
            d={star}
            fill="#fff68a"
            stroke="#fff49c"
            strokeWidth="2"
            transform="translate(0 -2)"
          />
          <path d="M11 22Q14 12 27 8" stroke="white" strokeWidth="3.5" />
        </g>
      ) : kind === "gem" ? (
        <g>
          <path
            d="M3 23L16 7H48L61 23 32 57Z"
            fill={sky}
            stroke="#214ec7"
            strokeWidth="3"
          />
          <path d="M3 23h58L32 57Z" fill="#195ced" />
          <path d="M3 23 21 22 32 57Z" fill="#039ffc" />
          <path d="M21 22h22L32 57Z" fill="#37eaff" />
          <path d="M43 22 48 7 61 23Z" fill="#00c8ff" />
          <path d="M16 7 21 22 32 7 43 22 48 7Z" fill="#e6ffff" />
          <path d="M7 22h48M10 17l6-8" stroke="white" strokeWidth="2.8" />
        </g>
      ) : kind === "ranking" ? (
        <g transform="rotate(-8 32 32)">
          <path
            d="M17 15H6q0 20 19 20M47 15H58q0 20-19 20"
            stroke="#da7527"
            strokeWidth="8"
          />
          <path
            d="M17 14H6q0 18 17 18M47 14H58q0 18-17 18"
            stroke="#ffde41"
            strokeWidth="5.5"
          />
          <path
            d="M27 35h10v9q0 5 7 6v5H20v-5q7-1 7-6Z"
            fill={metal}
            stroke="#d3731b"
            strokeWidth="2"
          />
          <path
            d="M14 8h36q1 32-18 32T14 8Z"
            fill={metal}
            stroke="#de811b"
            strokeWidth="2.5"
          />
          <rect
            x="12"
            y="5"
            width="40"
            height="7"
            rx="3.5"
            fill="#ffe86d"
            stroke="#ffbc1b"
            strokeWidth="2"
          />
          <path d="M16 7h26M18 15l1 6" stroke="white" strokeWidth="2.5" />
          <path
            d={star}
            transform="translate(11 3) scale(.66)"
            fill="#fff9c1"
            stroke="#ed8c20"
            strokeWidth="2"
          />
          <rect
            x="15"
            y="50"
            width="34"
            height="10"
            rx="4"
            fill={violet}
            stroke="#573196"
            strokeWidth="2"
          />
          <path d="M27 55h10" stroke="#ffea63" strokeWidth="4" />
        </g>
      ) : kind === "rules" ? (
        <g transform="rotate(10 32 32)">
          <path
            d="M5 14Q19 7 32 16Q46 7 59 14V55Q45 50 32 59Q17 50 5 55Z"
            fill={violet}
            stroke="#5030bb"
            strokeWidth="3"
          />
          <path
            d="M9 10Q21 5 32 14Q43 5 55 10V47Q44 44 32 53Q20 44 9 47Z"
            fill="#fff9dd"
            stroke="#9461d3"
            strokeWidth="2.5"
          />
          <path d="M32 15v36" stroke="#d5aefa" strokeWidth="3" />
          <path
            d="M15 20q4-1 11 2M15 28q4-1 11 2M15 36q4-1 9 2M39 36q4-2 10-2"
            stroke="#9d83db"
            strokeWidth="3.3"
          />
          <path
            d="M38 10V29l5-5 6 3V7Q44 6 38 10"
            fill={pink}
            stroke="#e42362"
            strokeWidth="1.6"
          />
        </g>
      ) : kind === "missions" ? (
        <g>
          <circle
            cx="29"
            cy="36"
            r="24"
            fill="#ef4984"
            stroke="#b63067"
            strokeWidth="2.5"
          />
          <circle
            cx="29"
            cy="33"
            r="23"
            fill="white"
            stroke="#ff738f"
            strokeWidth="3"
          />
          <circle cx="29" cy="33" r="15.5" stroke="#ff4772" strokeWidth="6" />
          <circle cx="29" cy="33" r="7" fill={pink} />
          <path d="M29 33 53 9" stroke="#2656ad" strokeWidth="6.5" />
          <path d="M29 32 53 8" stroke="#61ecff" strokeWidth="3.2" />
          <path
            d="m43 17 1-7 10-7v8l8 1-10 8-9-1Z"
            fill={metal}
            stroke="#e88624"
            strokeWidth="2"
          />
        </g>
      ) : kind === "list" ? (
        <g>
          <circle
            cx="44"
            cy="22"
            r="11"
            fill={violet}
            stroke="#6934cf"
            strokeWidth="2.6"
          />
          <path
            d="M28 50V39q15-15 30 1q7 14-15 13Z"
            fill={violet}
            stroke="#6134c2"
            strokeWidth="2.5"
          />
          <circle
            cx="23"
            cy="21"
            r="13"
            fill={sky}
            stroke="#2273cf"
            strokeWidth="2.8"
          />
          <path
            d="M4 50q1-14 19-14t19 14q0 7-19 7T4 50Z"
            fill={sky}
            stroke="#2068cf"
            strokeWidth="2.6"
          />
          <path
            d="M15 18q2-5 7-5M10 47q1-5 10-6"
            stroke="#e5ffff"
            strokeWidth="3"
          />
        </g>
      ) : (
        <g>
          <path
            d="M5 26Q5 7 32 7t27 19v7q0 16-23 16L18 60l1-13Q5 43 5 33Z"
            fill={sky}
            stroke="#235aca"
            strokeWidth="2.5"
          />
          {[20, 32, 44].map((x) => (
            <circle key={x} r="4" cx={x} cy="28" fill="white" />
          ))}
        </g>
      )}
    </svg>
  );
}

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="sunburst" />
      <div className="bigorbit" />
      <svg
        className="landscape"
        viewBox="0 0 1600 490"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path opacity=".14" d="M0 10Q260 265 640 280Q1180 340 1600 20V490H0Z" />
        <path opacity=".21" d="M0 152Q610 548 1600 203V490H0Z" />
        <path opacity=".28" d="M0 382Q470 265 834 380T1600 300V490H0Z" />
      </svg>
      {[
        [5, 17, 23],
        [18, 9, 11],
        [27, 19, 19],
        [41, 8, 12],
        [56, 13, 24],
        [72, 5, 13],
        [93, 23, 27],
        [97, 66, 15],
        [5, 90, 20],
        [38, 91, 18],
        [65, 93, 11],
        [83, 87, 25],
        [11, 75, 10],
        [95, 47, 20],
        [3, 36, 11],
      ].map(([x, y, size], i) => (
        <i
          key={i}
          style={{
            left: x + "%",
            top: y + "%",
            width: size,
            height: size,
            animationDelay: -i * 0.73 + "s",
          }}
        />
      ))}
    </div>
  );
}

const compact = new Intl.NumberFormat("fr-FR", {
  notation: "compact",
  maximumFractionDigits: 0,
});
const amount = (n: number) =>
  n >= 10000 ? compact.format(n).replace(/\s/g, "") : n;
export function GameHUD({
  p,
  online,
  open,
  profile,
  night,
  theme,
  sound,
  mute,
  report,
}) {
  const [full, change] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const handler = () => change(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      report("Le plein écran est indisponible dans cet aperçu.");
    }
  }
  const level = 1 + Math.floor(p.xp / 100);
  return (
    <div className="hud">
      <button
        className="identity"
        onClick={profile}
        aria-label="Mon profil"
        title={"Niveau " + level + " · " + p.xp + " XP"}
      >
        <div className="avatarframe">
          <Photo user={p} />
          <b>{level}</b>
        </div>
        <div className="idname">
          <b>{p.name}</b>
          <div className="levelbar">
            <i style={{ width: (p.xp % 100) + "%" }} />
            <small>{p.xp % 100} / 100 XP</small>
          </div>
        </div>
      </button>
      <div className="gamesign">
        <Logo />
        <button className="sessionmode" onClick={() => open("settings")}>
          {online ? <Radio /> : <Gamepad2 />}
          {online ? "En ligne" : "Entraînement"}
        </button>
      </div>
      <div className="hudtools">
        <button
          className="wallet"
          onClick={() => open("missions")}
          aria-label={
            "Missions · " +
            p.coins +
            " pièces et " +
            (p.crystals || 0) +
            " cristaux"
          }
        >
          <span title="Pièces">
            <Token kind="coin" />
            {amount(p.coins)}
          </span>
          <span title="Cristaux">
            <Token kind="gem" />
            {amount(p.crystals || 0)}
          </span>
        </button>
        {[
          [
            sound ? Volume2 : VolumeX,
            sound ? "Couper le son" : "Activer le son",
            mute,
            "sound",
          ],
          [
            night ? Sun : Moon,
            night ? "Mode clair" : "Mode sombre",
            theme,
            "light",
          ],
          ...(document.fullscreenEnabled
            ? [
                [
                  full ? Minimize : Maximize,
                  full ? "Quitter le plein écran" : "Plein écran",
                  fullscreen,
                  "expand",
                ],
              ]
            : []),
          [Settings, "Réglages", () => open("settings"), "config"],
        ].map(([Glyph, title, click, cls]: any) => (
          <button
            key={cls}
            className={"hudkey " + cls}
            title={title}
            aria-label={title}
            onClick={click}
          >
            <Glyph strokeWidth={2.5} />
          </button>
        ))}
      </div>
    </div>
  );
}

const links = [
  ["list", "Joueurs"],
  ["ranking", "Classement"],
  ["missions", "Missions"],
  ["rules", "Règles"],
  ["chat", "Discussion"],
];
export function Shortcuts({ open, count }) {
  return (
    <div role="navigation" aria-label="Menu du jeu" className="shortcuts">
      {links.map(([kind, title]) => (
        <button
          key={kind}
          className={"shortcut sc-" + kind}
          onClick={() => open(kind)}
          aria-label={title}
          title={kind === "list" ? count + " en ligne" : title}
        >
          <span>
            <Token kind={kind} />
            {kind === "list" && <b>{count}</b>}
          </span>
          {title}
        </button>
      ))}
    </div>
  );
}

export function Missions({ p, now, online }) {
  const today = p.day === new Date(now).toISOString().slice(0, 10);
  const missions = [
    [
      "Terminer 3 parties",
      Math.min(3, today ? p.daily || 0 : 0),
      3,
      5,
      "missions",
    ],
    ["Gagner une partie", Number(today && !!p.winbonus), 1, 3, "ranking"],
  ];
  return (
    <div className="quests">
      <div className="treasure">
        <span>
          <Token kind="coin" />
          <strong>{p.coins}</strong> pièces
        </span>
        <span>
          <Token kind="gem" />
          <strong>{p.crystals || 0}</strong> cristaux
        </span>
      </div>
      {missions.map(([title, value, total, reward, icon]: any) => (
        <div className="quest" key={title}>
          <Token kind={icon} />
          <div>
            <b>{title}</b>
            <span className="xpstrip">
              <i style={{ width: (value / total) * 100 + "%" }} />
            </span>
            <small>
              {value === total ? "Récompense reçue" : value + " / " + total}
            </small>
          </div>
          <span className="prize">
            {value === total ? <Check size={17} /> : "+" + reward}
            <Token kind="gem" />
          </span>
        </div>
      ))}
      <small>
        Les récompenses sont ajoutées automatiquement. Les missions se
        renouvellent à minuit UTC.
        {!online &&
          " Ton entraînement et tes parties en ligne ont des scores séparés."}
      </small>
    </div>
  );
}

export function Ranking({ scoreboard, s, online }) {
  const scores = [...scoreboard].sort((a, b) => b.xp - a.xp || b.wins - a.wins);
  const places = new Map();
  scores.forEach((p, i) => {
    const key = p.xp + "-" + p.wins;
    if (!places.has(key)) places.set(key, i + 1);
  });
  const top = scores.slice(0, 3);
  const ranked = top.filter((p) => p.xp > 0);
  return (
    <div className="leaderboard">
      {ranked.length > 0 ? (
        <div className="podium">
          {ranked.map((p) => (
            <div
              className={"place place" + (places.get(p.xp + "-" + p.wins) - 1)}
              key={p.id}
            >
              <div>
                {places.get(p.xp + "-" + p.wins) === 1 && (
                  <Crown fill="#ffdd32" stroke="#d47d03" />
                )}
                <Photo user={s.users[p.id] || p} />
              </div>
              <strong>{p.name}</strong>
              <b>{p.xp} XP</b>
            </div>
          ))}
        </div>
      ) : (
        <div className="emptytrophy">
          <Token kind="ranking" />
          <b>La première place est à prendre !</b>
        </div>
      )}
      <small>
        {online ? "Classement général" : "Classement de l’entraînement"}
      </small>
      {scores.map((p) => (
        <div
          className={"scoreline" + (s.id === p.id ? " self" : "")}
          key={p.id}
        >
          <span>{p.xp ? places.get(p.xp + "-" + p.wins) : "–"}</span>
          <Photo user={s.users[p.id] || p} />
          <div>
            <strong>{p.name}</strong>
            <small>
              {p.wins} victoire{p.wins === 1 ? "" : "s"}
            </small>
          </div>
          <b>{p.xp} XP</b>
        </div>
      ))}
    </div>
  );
}
