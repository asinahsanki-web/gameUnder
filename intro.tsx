import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Clock3,
  Eye,
  Ghost,
  Heart,
  LockKeyhole,
  MessagesSquare,
  Search,
  Shield,
  Sparkles,
  Users,
  VenetianMask,
  Vote,
  WandSparkles,
  Zap,
  Fingerprint,
  Palette,
  AudioLines,
  Trophy,
  Puzzle,
  Dices,
  Crown,
  Orbit,
  Speech,
  BookOpen,
  Target,
  ShieldQuestion,
  Swords,
  Crosshair,
  Drama,
  Radio,
  ScanEye,
  Scale,
  Send,
  Bomb,
  UserRound,
  Layers,
  HeartPulse,
} from "lucide-react";
import { cardsFor, position } from "./briefing";
import { send } from "./session";
import "./intro.css";

const symbols = {
  link: { Amoureux: Heart, Jumeaux: Users },
  mode: {
    Blitz: Zap,
    Picasso: Palette,
    Classique: Dices,
    Silence: Speech,
    Mystère: Search,
    Chaos: Orbit,
    Psychologique: ShieldQuestion,
    "Double mot": Layers,
    "Double identité": Fingerprint,
    Inversé: Drama,
    Survie: HeartPulse,
    Duo: Heart,
    Trahison: Swords,
    Infection: Crosshair,
    Tournoi: Trophy,
    Madagascar: Sparkles,
    Compétitif: Crown,
  },
  team: {
    "Les Échos": AudioLines,
    "Les Mirages": VenetianMask,
    "Les Anomalies": Puzzle,
  },
  role: {
    Citoyen: UserRound,
    Infiltré: Fingerprint,
    Fantôme: Ghost,
    Bouffon: Drama,
    Détective: Search,
    Gardien: Shield,
    Mentaliste: ScanEye,
    Juge: Scale,
    Médium: Radio,
    Messager: Send,
    Caméléon: Eye,
    Saboteur: Bomb,
    Espion: Search,
  },
};
const fallback = {
  mode: WandSparkles,
  role: Sparkles,
  team: Users,
  mission: Target,
  link: Heart,
  hidden: CircleHelp,
  word: LockKeyhole,
  watch: Eye,
  talk: MessagesSquare,
  vote: Vote,
};
const actions = {
  team: "Découvrir mon camp",
  hidden: "Voir mon identité",
  role: "Découvrir mon rôle",
  link: "Découvrir mon lien",
  mission: "Voir ma mission",
  word: "Révéler mon mot",
};
export function iconFor(card) {
  return symbols[card.kind]?.[card.title] || fallback[card.kind];
}
function colorFor(card) {
  if (card.kind === "team")
    return card.title === "Les Échos"
      ? "blue"
      : card.title === "Les Mirages"
        ? "red"
        : "purple";
  return (
    {
      mode: "violet",
      role: "pink",
      word: "secret",
      link: "rose",
      mission: "blue",
      watch: "blue",
      vote: "secret",
      talk: "pink",
    }[card.kind] || "purple"
  );
}
// Only public card labels select an effect. Secret words and player names never do.
const motions = {
  mode: {
    Classique: "toss",
    Blitz: "dash",
    Chaos: "twist",
    Silence: "fade",
    Mystère: "scan",
    Psychologique: "fade",
    "Double mot": "split",
    Inversé: "twist",
    "Double identité": "split",
    Madagascar: "toss",
    Infection: "scan",
    Duo: "pulse",
    Trahison: "dash",
    Picasso: "trace",
    Survie: "pulse",
    Compétitif: "toss",
    Tournoi: "toss",
  },
  role: {
    Citoyen: "toss",
    Détective: "scan",
    Gardien: "pulse",
    Juge: "tilt",
    Mentaliste: "scan",
    Médium: "pulse",
    Messager: "dash",
    Infiltré: "fade",
    Caméléon: "twist",
    Espion: "scan",
    Saboteur: "tilt",
    Bouffon: "tilt",
    Fantôme: "fade",
  },
  link: { Amoureux: "pulse", Jumeaux: "split" },
};
function Emblem({ card, drawing }) {
  const Icon = drawing ? Dices : iconFor(card);
  return (
    <div className="emblem" aria-hidden="true">
      <svg
        className="rays"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            d={i % 3 === 0 ? "M100 8V30" : "M100 19V26"}
            transform={"rotate(" + 15 * i + " 100 100)"}
            strokeWidth={i % 3 === 0 ? 3 : 2}
          />
        ))}
      </svg>
      <div
        className="emblemface"
        data-motion={drawing ? undefined : motions[card.kind]?.[card.title]}
      >
        <Icon
          strokeWidth={2.3}
          fill={Icon === Zap || Icon === Heart ? "white" : "none"}
        />
      </div>
      <Sparkles className="glint leftglint" />
      <Sparkles className="glint rightglint" />
    </div>
  );
}

export function Intro({ s, now, secs, name, chime, controls }) {
  const [manual, jump] = useState(null);
  const cards = cardsFor(s, name);
  const { index, fraction } = position(s, now, cards.length, manual);
  const drawing = s.phase === "roulette";
  const card = cards[index],
    next = cards[index + 1],
    last = !next;
  const go = (i) => jump({ at: Math.min(now, s.until), index: i });
  const color = colorFor(card);
  useEffect(() => {
    if (!drawing && index > 0) chime(last ? 910 : 490 + index * 75);
  }, [index, drawing]);
  const title = drawing ? "Tirage au sort" : card.title;
  return (
    <section className="intro" aria-label="Présentation de la partie">
      <div className="introtrack" aria-label="Étapes de la présentation">
        {cards.map((c, j) => (
          <button
            type="button"
            key={c.kind}
            disabled={drawing || j >= index}
            aria-current={index === j ? "step" : undefined}
            className={j <= index ? "reached" : ""}
            onClick={() => go(j)}
            aria-label={j < index ? "Revoir · " + c.short : c.short}
          >
            <span>
              <i
                style={{
                  transform:
                    "scaleX(" +
                    (j < index ? 1 : j > index || drawing ? 0 : fraction) +
                    ")",
                }}
              />
            </span>
            {c.short}
          </button>
        ))}
      </div>
      <div className={"introdeck " + (drawing ? "shuffling" : "")}>
        <i className="backcard" />
        <i className="backcard" />
        <div
          className={
            "frontcard shade-" + color + (drawing ? " drawing-mode" : "")
          }
          key={drawing ? "draw" : card.kind}
        >
          <span className="introindex" aria-hidden="true">
            {drawing ? "?" : String(index + 1).padStart(2, "0")}
          </span>
          <span className="intromark" aria-hidden="true">
            ekko
          </span>
          <div className="intro-content" role="status" aria-atomic="true">
            <Emblem card={card} drawing={drawing} />
            <div className="introlabel">
              {drawing ? "Mode de jeu" : card.label}
            </div>
            <h1
              className={
                title.length > 22
                  ? "longtitle"
                  : title.length > 13
                    ? "midtitle"
                    : ""
              }
            >
              {title}
            </h1>
            <p>
              {drawing ? "Le jeu choisit le mode de cette partie…" : card.body}
            </p>
          </div>
        </div>
      </div>
      <div className="introactions">
        <button
          className="goback"
          aria-label="Carte précédente"
          title="Carte précédente"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <ArrowLeft size={20} />
        </button>
        <span className="starts">
          <Clock3 size={17} />
          {drawing ? (
            "Tirage en cours"
          ) : (
            <>
              Début dans <b>{secs} s</b>
            </>
          )}
        </span>
        {drawing ? (
          <span className="shufflewait" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : !last ? (
          <button className="introbtn" onClick={() => go(index + 1)}>
            {next.kind === "word" && !s.mine?.word
              ? "Voir ma consigne"
              : s.mode === "Double mot" && next.kind === "word"
                ? "Révéler mes mots"
                : actions[next.kind] || "Suivant"}
            <ArrowRight size={18} />
          </button>
        ) : s.mine ? (
          <button
            className="introbtn"
            disabled={s.mine.understood || !secs}
            onClick={() => send("understood", s.serial)}
          >
            <Check size={19} />
            {s.mine.understood ? "En attente des autres" : "J’ai compris"}
          </button>
        ) : (
          <button className="introbtn" onClick={() => go(0)}>
            Revoir <BookOpen size={18} />
          </button>
        )}
      </div>
      {!s.mine && controls}
    </section>
  );
}
export function Reminder({ s, name, open }) {
  return (
    <div className="reminder">
      {cardsFor(s, name)
        .reverse()
        .map((c) => {
          const Icon = iconFor(c);
          return (
            <section key={c.kind}>
              <span className={"shade-" + colorFor(c)}>
                <Icon size={21} />
              </span>
              <div>
                <small>{c.label}</small>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
                {["mode", "role", "link"].includes(c.kind) && (
                  <button
                    className="lookup"
                    onClick={() => open("rules-" + c.kind)}
                  >
                    <BookOpen size={15} />
                    {c.kind === "mode"
                      ? "Comprendre le mode"
                      : c.kind === "role"
                        ? "Comprendre mon rôle"
                        : "Comprendre mon lien"}
                  </button>
                )}
              </div>
            </section>
          );
        })}
    </div>
  );
}
