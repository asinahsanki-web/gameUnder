import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  Send,
  Vote,
  LockKeyhole,
  Sparkles,
  X,
  Trophy,
  Timer,
  Layers,
  Dices,
  RotateCcw,
  WandSparkles,
  ChevronRight,
} from "lucide-react";
import { Photo } from "./profile";
import { Table } from "./table";
import { families, variants } from "./guide";
import { iconFor } from "./intro";
import "./tutorial.css";

const tutorialSteps = [
  ["secret", "Le principe", "Démasque le Mirage", "Retourner ma carte"],
  ["secret", "Ta carte", "Tu es un Écho", "Donner mon indice"],
  ["indice", "Les indices", "À toi de jouer", "Ouvrir la discussion"],
  ["débat", "La discussion", "Un seul message", "Passer au vote"],
  ["vote", "Le vote", "Qui bluffe ?", "Confirmer mon vote"],
  ["verdict", "Le verdict", "Les mots dévoilés", "Découvrir les rôles"],
  ["secret", "Les rôles", "Des objectifs secrets", "Rejoindre une partie"],
  ["hall", "Le hall", "À toi la table !", "Terminer le tuto"],
];
const players = [
  { name: "Toi", portrait: 1, hint: "Pollen" },
  { name: "Yuki", portrait: 3, hint: "Miel" },
  { name: "Luna", portrait: 5, hint: "Chenille" },
  { name: "Nino", portrait: 4, hint: "Ruche" },
];
const familyTips = [
  [
    "Échos",
    "Vous partagez un mot. Éliminez tous les Mirages pour gagner. Un Citoyen observe les indices. Un Détective peut aussi comparer deux mots une fois par partie.",
  ],
  [
    "Mirages",
    "Tu as un mot différent. Fais croire que tu es un Écho. Ton camp gagne quand il représente au moins la moitié des joueurs encore en lice.",
  ],
  [
    "Anomalies",
    "Le Bouffon gagne en se faisant éliminer. Le Fantôme joue sans mot. Si on l’élimine, il peut gagner en devinant le mot des Échos ou, en mode Inversé, celui des Mirages.",
  ],
  [
    "Empreintes",
    "Un lien secret peut s’ajouter à ton rôle. Les Amoureux peuvent se parler en privé. Si l’un tombe, l’autre aussi. S’ils restent seuls à la fin, ils gagnent ensemble. Les Jumeaux, eux, peuvent chacun envoyer un message par manche.",
  ],
];

function GuideBoard({ user, step, choice, setChoice, hint, camp, locked }) {
  const voting = step === 4,
    reveal = step === 5;
  return (
    <Table phase={tutorialSteps[step][0]} practice>
      {players.map((player, i) => {
        const mine = i === 0,
          suspected = (voting || reveal) && choice === i;
        const label =
          step === 0
            ? "?"
            : step === 1
              ? mine
                ? "Abeille"
                : "?"
              : step === 2 && !hint && mine
                ? "À toi !"
                : step <= 4
                  ? player.hint
                  : step === 5
                    ? i === 2
                      ? "Papillon"
                      : "Abeille"
                    : step === 6
                      ? ["Citoyen", "Infiltré", "Fantôme", "Amoureux"][i]
                      : "Prêt";
        return (
          <div
            key={i}
            className={"dealt" + (mine && step === 1 ? " flipmine" : "")}
            style={{ animationDelay: i * 75 + "ms" }}
          >
            <div
              className={
                "cluecard c" +
                [0, 1, 3, 2][i] +
                ((step === 6 && i === camp) ||
                (mine && (step === 1 || (step === 2 && !hint)))
                  ? " speaker"
                  : "") +
                (voting && !locked && !mine ? " pickable" : "") +
                (suspected ? " picked" : "")
              }
            >
              <small className="seatindex">0{i + 1}</small>
              <div className="matchphoto">
                <Photo
                  user={
                    mine && (user.photo || user.portrait >= 0) ? user : player
                  }
                />
              </div>
              <strong>{player.name}</strong>
              <div className="hint" key={label}>
                <div className="cluebubble">{label}</div>
              </div>
              {voting && !locked && !mine && (
                <button
                  className="pick"
                  aria-pressed={suspected}
                  aria-label={"Choisir " + player.name + " · " + player.hint}
                  onClick={() => setChoice(i)}
                />
              )}
              {suspected && (
                <span className="tickseal">
                  <Check size={15} />
                </span>
              )}
              {reveal && (
                <div className="showcamp">{i === 2 ? "Mirage" : "Écho"}</div>
              )}
            </div>
          </div>
        );
      })}
    </Table>
  );
}

export function Tutorial({
  user,
  first,
  finish,
  live,
  chime,
  startPage,
  initialLink,
  currentMode,
  currentRole,
  currentLink,
}) {
  const box = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0),
    [choice, setChoice] = useState(0),
    [locked, lock] = useState(false),
    [hint, setHint] = useState(""),
    [message, write] = useState(""),
    [published, publish] = useState(false),
    [camp, describe] = useState(0),
    [saving, save] = useState(false),
    [failed, retry] = useState(false),
    [reference, showRef] = useState(startPage),
    [roleName, chooseRole] = useState(initialLink ? currentLink : currentRole),
    [modeName, chooseMode] = useState(currentMode);
  const [, label, title, action] = tutorialSteps[step],
    end = step === tutorialSteps.length - 1;
  const blocked =
    (step === 2 && hint !== "Pollen") ||
    (step === 3 && !published) ||
    (step === 4 && !choice);
  useEffect(() => {
    const el = box.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    box.current.scrollTop = 0;
    box.current
      .querySelector<HTMLElement>("h2")
      ?.focus({ preventScroll: true });
  }, [step, reference]);
  async function close() {
    if (saving) return;
    save(true);
    retry(false);
    try {
      if (await finish()) return;
    } catch {}
    retry(true);
    save(false);
  }
  function go(n) {
    if (n === 5) lock(true);
    setStep(n);
    chime(480 + n * 45);
  }
  function lesson() {
    switch (step) {
      case 0:
        return (
          <>
            <p>
              Imagine une table de quatre joueurs. Trois reçoivent le même mot.
              Le quatrième, le <b>Mirage</b>, reçoit un mot proche et essaie de
              passer inaperçu.
            </p>
            <p>
              Ton défi est de le trouver grâce aux indices. Pour cet essai, tu
              joues sans chrono et tout reste privé.
            </p>
            <div className="guideflow">
              <span>
                <Lightbulb />
                Indice
              </span>
              <ArrowRight />
              <span>
                <Send />
                Discussion
              </span>
              <ArrowRight />
              <span>
                <Vote />
                Vote
              </span>
            </div>
          </>
        );
      case 1:
        return (
          <>
            <div className="secretword">
              <LockKeyhole size={17} />
              Ton mot secret <b>Abeille</b>
            </div>
            <p>
              <b>Les Échos, c’est ton camp.</b> Deux autres personnes ont le mot
              « Abeille » comme toi. Une seule a reçu un autre mot.
            </p>
            <p>
              Ton rôle est <b>Citoyen</b>. Tu n’as pas de pouvoir spécial.
              Observe les indices et aide ton camp à éliminer le Mirage.
            </p>
          </>
        );
      case 2:
        return (
          <>
            <p>
              Chacun décrit son mot à son tour, avant la fin du chrono. Les
              indices restent visibles pendant le débat et le vote.
            </p>
            <p>
              <b>Quel indice choisir pour « Abeille » ?</b> Évoque ton mot sans
              l’écrire.
            </p>
            <div className="hintchoices">
              {["Abeille", "Pollen", "C’est Luna !"].map((text) => (
                <button
                  key={text}
                  disabled={hint === "Pollen"}
                  aria-pressed={hint === text}
                  onClick={() => {
                    setHint(text);
                    chime(text === "Pollen" ? 850 : 240);
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
            <div className="guidefeedback" role="status">
              {hint === "Abeille"
                ? "Tu viens de révéler ton mot ! Cherche plutôt ce que l’abeille récolte."
                : hint === "Pollen"
                  ? "Bien joué ! « Pollen » donne une piste sans révéler le mot."
                  : hint
                    ? "Garde ton accusation pour la discussion. Ici, on attend un indice."
                    : ""}
            </div>
          </>
        );
      case 3:
        return (
          <>
            <p>
              Tous les indices sont posés. Le chat s’ouvre maintenant. Chacun
              peut <b>envoyer un seul message</b> pour accuser, se défendre ou
              bluffer.
            </p>
            <div className="trialchat">
              <div>
                <Photo user={players[1]} />
                <span>
                  <b>Yuki</b>« Chenille » me fait penser à un autre insecte…
                </span>
              </div>
              {published ? (
                <div>
                  <Photo user={user} />
                  <span>
                    <b>Toi</b>
                    {message}
                  </span>
                </div>
              ) : (
                <>
                  <button
                    className="sample"
                    onClick={() => write("Luna, pourquoi « Chenille » ?")}
                  >
                    Essayer « Luna, pourquoi “Chenille” ? »
                  </button>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (message.trim()) {
                        publish(true);
                        chime(720);
                      }
                    }}
                  >
                    <input
                      value={message}
                      maxLength={250}
                      aria-label="Message d’essai"
                      placeholder="Ton message d’essai…"
                      onChange={(e) => write(e.target.value)}
                    />
                    <button
                      disabled={!message.trim()}
                      aria-label="Envoyer le message d’essai"
                    >
                      <Send size={17} />
                    </button>
                  </form>
                </>
              )}
            </div>
            <small>
              {published
                ? "Message envoyé dans le tuto. Tu ne peux plus en ajouter."
                : "Choisis la suggestion ou écris ton propre message."}
            </small>
          </>
        );
      case 4:
        return (
          <>
            <p>
              « Miel », « Ruche », « Chenille »… Quel indice semble décrire un
              autre insecte ?
            </p>
            {locked ? (
              <p>Ton vote est enregistré. Tu peux revoir le verdict.</p>
            ) : (
              <p>
                <b>Touche la carte de ton suspect</b>, puis confirme avant la
                fin du chrono. Tu peux changer de cible jusqu’à la confirmation.
                Ensuite, ton vote est définitif.
              </p>
            )}
            <div className="guidefocus">
              <Vote size={21} />
              {choice
                ? "Ton choix · " + players[choice].name
                : "Sélectionne une carte sur la table."}
            </div>
            <small>Dans cet exercice, on révèle les mots dès ton vote.</small>
          </>
        );
      case 5:
        return (
          <>
            <p>
              {choice === 2
                ? "Tu as repéré l’intruse !"
                : players[choice].name + " avait le même mot que toi."}{" "}
              <b>Luna était le Mirage.</b> Son mot était « Papillon ». Une
              chenille devient un papillon. Voilà pourquoi son indice détonnait
              parmi « Miel », « Pollen » et « Ruche ».
            </p>
            <p>
              En partie, la personne qui reçoit le plus de votes est normalement
              éliminée. En cas d’égalité, on revote entre les ex æquo. Une
              seconde égalité se joue au hasard.
            </p>
            <div className="guidefocus">
              <Trophy size={21} />
              Éliminez tous les Mirages pour gagner. Tant qu’aucun camp n’a
              gagné, rejouez avec un nouvel indice.
            </div>
          </>
        );
      case 6:
        return (
          <>
            <p>
              Explore les quatre familles. Si ton rôle te donne un pouvoir,
              ouvre <b>Pouvoirs</b> pour l’utiliser une fois par partie. Tu peux
              essayer un exemple ici.
            </p>
            <div className="camppicker">
              {familyTips.map(([name], i) => (
                <button
                  key={name}
                  aria-pressed={camp === i}
                  onClick={() => describe(i)}
                >
                  <i />
                  {name}
                </button>
              ))}
            </div>
            <p className="guidefeedback" key={camp}>
              {familyTips[camp][1]}
            </p>
            <button
              className="lookup"
              onClick={() => {
                chooseRole(families[camp].entries[0].name);
                showRef(1);
              }}
            >
              <Layers size={18} />
              Explorer les {familyTips[camp][0]}
              <ChevronRight size={16} />
            </button>
          </>
        );
      case 7:
        return (
          <>
            <p>
              Choisis ton pseudo et ta photo sur ta carte. Il y a{" "}
              <b>une seule table</b>. Rejoins-la, puis clique sur{" "}
              <b>Je suis prêt</b>. Dès que tous les inscrits sont prêts, à
              partir de trois joueurs, le mode est tiré au sort.
            </p>
            <p>
              Si la partie a commencé, tu peux regarder et rejoindre la file
              d’attente pour la suivante. Tu peux aussi rester spectateur par
              choix.
            </p>
            <p>
              Retrouve ton mot et ton rôle dans <b>Mes cartes</b> en partie. Le
              bouton <b>Règles</b> te permet de rejouer ce tuto.
            </p>
            <button className="lookup" onClick={() => showRef(2)}>
              <Dices size={18} />
              Découvrir les 17 modes
              <ChevronRight size={16} />
            </button>
          </>
        );
    }
  }
  return (
    <dialog
      ref={box}
      className="tutorial"
      aria-label="Règles d’Ekko"
      onCancel={(e) => {
        e.preventDefault();
        if (reference && !startPage) showRef(0);
        else close();
      }}
    >
      <div
        role="navigation"
        aria-label="Sections des règles"
        className="guidetop"
      >
        {[
          [0, "Tuto", Sparkles],
          [1, "Rôles et pouvoirs", Layers],
          [2, "Modes", Dices],
        ].map(([key, text, Glyph]: any) => (
          <button
            key={key}
            aria-pressed={reference === key}
            onClick={() => showRef(key)}
          >
            <Glyph size={17} />
            {text}
          </button>
        ))}
        <button
          className="quitguide"
          disabled={saving}
          onClick={close}
          aria-label={first ? "Passer le tuto" : "Fermer les règles"}
        >
          {first && <span>Passer</span>}
          <X size={19} />
        </button>
      </div>
      {live && (
        <div className="livehint">
          <Timer size={16} />
          Le chrono de la partie continue.
        </div>
      )}
      {failed && (
        <p role="alert">
          Impossible d’enregistrer ta progression. Réessaie dans un instant.
        </p>
      )}
      {reference ? (
        <Handbook
          key={reference}
          isMode={reference === 2}
          selected={reference === 2 ? modeName : roleName}
          select={reference === 2 ? chooseMode : chooseRole}
          currentMode={currentMode}
          currentRole={currentRole}
          currentLink={currentLink}
          chime={chime}
        />
      ) : (
        <div className="guidegrid">
          <div className="guidescene">
            <GuideBoard
              {...{
                step,
                choice,
                setChoice,
                user,
                camp,
                locked,
                hint: hint === "Pollen",
              }}
            />
          </div>
          <div className="guidelesson">
            <div className="guideprogress">
              {tutorialSteps.map((x, i) => (
                <i key={i} className={i <= step ? "filled" : ""} />
              ))}
            </div>
            <div className="guidetext" key={step}>
              <div className="guidekicker">
                {step + 1} / {tutorialSteps.length} &nbsp;·&nbsp; {label}
              </div>
              <h2 tabIndex={-1}>
                {step === 5 && choice === 2 ? "Bravo, c’était Luna !" : title}
              </h2>
              {lesson()}
            </div>
            <div className="guideactions">
              {step > 0 && (
                <button
                  aria-label="Étape précédente"
                  className="guideprev"
                  onClick={() => go(step - 1)}
                >
                  <ArrowLeft size={20} />
                </button>
              )}
              <button
                className="guidenext"
                disabled={blocked || saving}
                onClick={() => (end ? close() : go(step + 1))}
              >
                {end
                  ? first
                    ? "J’ai compris"
                    : live
                      ? "Retour au jeu"
                      : "Retour au hall"
                  : step === 4 && locked
                    ? "Revoir le verdict"
                    : step === 4 && choice
                      ? "Voter contre " + players[choice].name
                      : action}
                {end ? <Check size={19} /> : <ArrowRight size={18} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
function Handbook({
  isMode,
  selected,
  select,
  currentMode,
  currentRole,
  currentLink,
  chime,
}) {
  const groups = isMode ? variants : families;
  const cards = groups.flatMap((group) =>
    group.entries.map((entry) => ({
      ...entry,
      group: group.name,
      shade: group.shade,
    })),
  );
  const index = Math.max(
    0,
    cards.findIndex((c) => c.name === selected),
  );
  const card = cards[index];
  const [reveal, flip] = useState(false);
  const detail = useRef<HTMLElement>(null);

  const symbol = (title) =>
    iconFor({
      kind: isMode
        ? "mode"
        : ["Amoureux", "Jumeaux"].includes(title)
          ? "link"
          : "role",
      title,
    });
  const Icon = symbol(card.name);
  function pick(name) {
    select(name);
    flip(false);
    chime(590);
    const dialog = detail.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    if (window.matchMedia("(max-width:720px)").matches)
      detail.current?.focus({ preventScroll: true });
  }
  const mine = [currentRole, currentLink, currentMode];
  const navigate = (diff) =>
    pick(cards[(index + diff + cards.length) % cards.length].name);
  return (
    <div className="fieldguide">
      <section
        className="guidecard"
        ref={detail}
        tabIndex={-1}
        aria-label="Fiche détaillée"
      >
        <div className="decknav">
          <button onClick={() => navigate(-1)} aria-label="Fiche précédente">
            <ArrowLeft size={19} />
          </button>
          <b>
            {isMode ? "Mode de jeu" : "Fiche"} · {index + 1} / {cards.length}
          </b>
          <button onClick={() => navigate(1)} aria-label="Fiche suivante">
            <ArrowRight size={19} />
          </button>
        </div>
        <div key={card.name} className="revealsheet" aria-live="polite">
          <div className={"lessonhero shade-" + card.shade}>
            <div className="lessoncoin" aria-hidden="true">
              <Icon size={39} />
            </div>
            <div>
              <strong>
                {card.group}
                {mine.includes(card.name) ? " · En jeu" : ""}
              </strong>
              <h2 tabIndex={-1}>{card.name}</h2>
            </div>
          </div>
          <div className="sheetcopy">
            <p>{card.body}</p>
            <div className="when">
              <Timer size={17} />
              <div>
                {card.active && (
                  <b className="powerphase">
                    {card.name === "Juge"
                      ? "Pouvoir · Vote uniquement"
                      : "Pouvoir · Indices, discussion ou vote"}
                  </b>
                )}
                {card.timing}
              </div>
            </div>
            <div className="tryout">
              <b>
                <WandSparkles size={16} />{" "}
                {reveal ? "Résultat de l’exemple" : "À toi d’essayer"}
              </b>
              <p key={String(reveal)}>{reveal ? card.result : card.scene}</p>
              <button
                className={reveal ? "again" : "guidenext"}
                onClick={() => {
                  flip(!reveal);
                  chime(reveal ? 420 : 810);
                }}
              >
                {reveal ? (
                  <>
                    <RotateCcw size={16} />
                    Rejouer l’exemple
                  </>
                ) : (
                  <>
                    {card.action}
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
      <div className="cardindex">
        <h3>{isMode ? "Les 17 modes" : "Les quatre familles"}</h3>
        <p>
          {isMode
            ? "Le jeu tire le mode au sort pour toute la table. Explore ses règles ici."
            : "Les Échos et les Mirages s’affrontent. Les Anomalies jouent en solo. Une Empreinte ajoute un lien à ton rôle."}
        </p>
        {groups.map((g) => (
          <section key={g.name} className={"shade-" + g.shade}>
            <h4>
              <i />
              {g.name}
            </h4>
            <div>
              {g.entries.map((c) => {
                const Mini = symbol(c.name);
                return (
                  <button
                    key={c.name}
                    aria-pressed={c.name === card.name}
                    onClick={() => pick(c.name)}
                  >
                    <span>
                      <Mini size={18} />
                    </span>
                    {c.name}
                    {mine.includes(c.name) && (
                      <i title="En jeu" aria-label="En jeu" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        <small>
          {isMode
            ? "Infection, Inversé, Duo et Trahison demandent au moins 6 joueurs."
            : "Utilise le bouton Pouvoirs pour activer ta capacité une fois par partie, contacter ton partenaire ou lire tes messages privés."}
        </small>
      </div>
    </div>
  );
}
