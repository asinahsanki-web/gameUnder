import React, { useEffect, useRef } from "react";
import {
  Check,
  ChevronRight,
  LockKeyhole,
  MessageCircleMore,
  MessagesSquare,
  Eye,
  CircleCheck,
  BookOpen,
  Lightbulb,
  Vote,
  Ellipsis,
  Flag,
  ArrowRight,
  PencilLine,
} from "lucide-react";
import { Photo } from "./profile";
import { send } from "./session";
import { Table } from "./table";
export function Confetti() {
  return (
    <div className="bits" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        <i
          key={i}
          className={"c" + (i % 6)}
          style={{
            left: ((i * 37) % 100) + "%",
            animationDuration: 1.5 + (i % 8) * 0.21 + "s",
            animationDelay: (i % 11) * 0.11 + "s",
          }}
        />
      ))}
    </div>
  );
}
function Dots() {
  return (
    <span className="bouncing" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
const stages = [
  ["indice", "Indices", Lightbulb],
  ["débat", "Discussion", MessagesSquare],
  ["vote", "Vote", Vote],
  ["verdict", "Verdict", Flag],
] as const;
function Clock({ s, now, secs }) {
  const left = Math.min(
    1,
    Math.max(0, (s.until - now) / (1000 * (s.duration || 60))),
  );
  return (
    <div className={"countdown" + (secs <= 5 ? " urgent" : "")}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15" stroke="var(--line)" />
        <circle
          key={s.until}
          cx="18"
          cy="18"
          r="15"
          pathLength="100"
          stroke="currentColor"
          strokeDasharray="100"
          strokeDashoffset={100 - 100 * left}
        />
      </svg>
      <span key={secs}>{secs} s</span>
    </div>
  );
}
function ClosedDiscussion({ watch }) {
  return (
    <div className="closed-disc">
      <div className="chatart" aria-hidden="true">
        <i className="c5">
          <Ellipsis size={41} />
        </i>
        <i className="c0">
          <Ellipsis size={44} />
        </i>
      </div>
      <b>Encore un peu de suspense…</b>
      <p>
        La discussion s’ouvre après le dernier indice.{" "}
        {watch
          ? "Tu peux discuter avec les autres spectateurs."
          : "Tu auras un message pour te défendre ou accuser quelqu’un."}
      </p>
    </div>
  );
}
function Verdict({ s, name, Input }) {
  const tally = Object.entries(s.history.at(-1) || {});
  return (
    <div className="verdictbox">
      <h3>
        {s.note} · {name(s.result)}
      </h3>
      {s.out.map((i) => (
        <div key={i}>
          {name(i)} · {s.users[i].role || "Rôle caché"}{" "}
          {s.lastWords?.[i] && <strong> « {s.lastWords[i]} »</strong>}
        </div>
      ))}
      {s.out.includes(s.id) && !s.mine.last && (
        <Input
          max={100}
          placeholder={
            s.mine.role === "Fantôme" ? "Devine le mot…" : "Dernières paroles…"
          }
          submit={(v) => send("last", v)}
        />
      )}
      {s.event === "Vote secret" ? (
        <strong>Vote secret · seuls les totaux sont visibles.</strong>
      ) : (
        <details>
          <summary>Détail des votes</summary>
          {tally.length
            ? tally.map(([i, j]) => (
                <span key={i}>
                  {name(i)} <ArrowRight size={14} /> {name(j)}
                </span>
              ))
            : "Abstentions"}
        </details>
      )}
    </div>
  );
}

export function Match({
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
}) {
  const { phase, id, mine, users, turn, round, serial, discussion } = s;
  const giving = phase === "indice",
    talking = phase === "débat",
    voting = phase === "vote",
    verdict = phase === "verdict";
  const anonymous = s.event === "Anonyme";
  const clues = s.clues.filter((e) => e.round === round);
  const ownTurn = giving && turn === id && !watch;
  const sent = discussion.some((e) => e.id === id);
  const stage = stages.findIndex(([key]) => key === phase);
  const sketch = s.mode === "Picasso",
    emojis = s.mode === "Silence" || s.event === "Emoji seulement";
  const submitClue = (text) => send("clue", { round, serial, text });
  const submitDebate = (text) => send("debate", { round, serial, text });
  const active = s.order.filter(
    (i) => !users[i].dead || (verdict && s.out.includes(i)),
  );
  const seats = [id, ...Object.keys(users).filter((i) => i !== id)].filter(
    (i) => s.order.includes(i),
  );
  const mobile = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(max-width: 800px)").matches)
      mobile.current?.scrollIntoView({ block: "start" });
  }, [phase, ownTurn, s.retry]);
  const showVote = (i) => {
    if (watch) send("predict", i);
    else {
      select(i);
      open("vote");
    }
  };
  const clueContent = (e) =>
    sketch && e.text.startsWith("~") ? <Painting value={e.text} /> : e.text;
  const choice = watch ? s.prediction : s.vote;
  return (
    <section className={"match stage-" + stage} ref={mobile}>
      <div className="matchhead">
        <div className="roundtag">
          <b>Manche {round}</b>
          <small>Mode {s.mode}</small>
        </div>
        <div className="steps" aria-label="Étapes de la manche">
          {stages.map(([key, title, Icon], index) => (
            <React.Fragment key={key}>
              {index !== 0 && <ChevronRight size={15} />}
              <span
                aria-current={index === stage ? "step" : undefined}
                className={
                  stage === index ? "current" : stage > index ? "done" : ""
                }
              >
                {stage > index ? <CircleCheck size={17} /> : <Icon size={17} />}
                <b>{title}</b>
              </span>
            </React.Fragment>
          ))}
        </div>
        <Clock {...{ s, now, secs }} />
      </div>
      <div className="splits">
        <div className="cluezone">
          <div className="sectiontitle">
            <h2>
              Indices{" "}
              <small>
                {s.clueCount ?? clues.length}/{active.length}
              </small>
            </h2>
            {mine && !mine.dead ? (
              <div
                className="myword"
                title={
                  mine.team === "?"
                    ? "Camp secret"
                    : mine.team + " · " + mine.role
                }
              >
                <LockKeyhole size={14} />{" "}
                {s.mode === "Double mot"
                  ? "Tes mots secrets"
                  : "Ton mot secret"}{" "}
                <b>{mine.word || "Aucun"}</b>
              </div>
            ) : (
              <div className="myword">
                <Eye size={16} /> Spectateur
              </div>
            )}
          </div>
          {s.mode === "Infection" && s.infected && round === 3 && (
            <div className="modechange" role="status">
              {mine?.converted
                ? "Tu deviens Mirage ! Ton mot a changé. Consulte Mes cartes."
                : "Un Écho a rejoint les Mirages."}
            </div>
          )}
          {talking && s.duration === 15 && (
            <div className="modechange" role="status">
              Le Juge a annulé le vote. La discussion reprend pendant 15
              secondes.
            </div>
          )}
          <div className="cue" key={phase + turn + s.retry} aria-live="polite">
            {s.event && <span className="eventname">{s.event}</span>}
            {giving ? (
              ownTurn ? (
                <>
                  <b>
                    <PencilLine size={17} />À toi de{" "}
                    {sketch ? "dessiner" : "donner ton indice"} !
                  </b>
                  {sketch ? (
                    <Painting submit={submitClue} />
                  ) : (
                    <Input
                      emoji={emojis}
                      max={s.mode === "Compétitif" ? 60 : 250}
                      placeholder={
                        emojis
                          ? "1 à 3 émojis…"
                          : "Décris ton mot sans le citer…"
                      }
                      submit={submitClue}
                      button="Poser l’indice"
                    />
                  )}
                </>
              ) : (
                <b>
                  <span className="speaking" />
                  {anonymous ? "Un joueur" : name(turn)} prépare son indice
                  <Dots />
                </b>
              )
            ) : talking ? (
              <b>
                <MessagesSquare size={18} />
                {watch
                  ? "Discussion en cours"
                  : sent
                    ? "Message envoyé. Le vote approche…"
                    : "Compare les indices avant de parler."}
              </b>
            ) : voting ? (
              <b>
                <Vote size={19} />
                {s.retry ? "Égalité · " : ""}
                {choice
                  ? (watch ? "Ton pronostic · " : "Vote confirmé · ") +
                    name(choice)
                  : watch
                    ? "Choisis une carte pour ton pronostic."
                    : "Clique sur la carte de ton suspect."}
              </b>
            ) : (
              <Verdict {...{ s, name, Input }} />
            )}
          </div>
          <Table phase={phase}>
            {seats.map((i, j) => {
              const u = users[i],
                speaker = giving && turn === i && (!anonymous || ownTurn);
              const clue = clues.find((e) => e.id === i);
              const canVote =
                voting && s.targets.includes(i) && i !== id && !s.vote;
              const count = verdict
                ? (s.voteCounts?.[i] ??
                  Object.values(s.history.at(-1) || {}).filter((v) => v === i)
                    .length)
                : 0;
              const out = verdict && s.out.includes(i);
              return (
                <div
                  key={i}
                  style={{ animationDelay: Math.min(j, 7) * 58 + "ms" }}
                  className="dealt"
                >
                  <div
                    className={
                      "cluecard c" +
                      (j % 6) +
                      (speaker ? " speaker" : "") +
                      (u.dead ? " removed" : "") +
                      (out ? " knocked" : "") +
                      (canVote ? " pickable" : "") +
                      (voting && choice === i ? " picked" : "")
                    }
                  >
                    <small className="seatindex">
                      {String(j + 1).padStart(2, "0")}
                    </small>
                    {s.mode === "Survie" && (
                      <small className="lives">{u.life} ♥</small>
                    )}
                    <div className="matchphoto">
                      <Photo user={u} />
                      {now - u.reactAt < 3000 && (
                        <em key={u.reactAt}>{reactions[u.reaction]}</em>
                      )}
                    </div>
                    <strong>{name(i)}</strong>
                    <div className="hint" key={clue ? "shown" : "empty"}>
                      {clue ? (
                        <div className="cluebubble">{clueContent(clue)}</div>
                      ) : u.dead ? (
                        "Éliminé"
                      ) : speaker ? (
                        <span>
                          {ownTurn ? "À toi !" : "À son tour"} <Dots />
                        </span>
                      ) : anonymous ? (
                        "Anonyme"
                      ) : (
                        <span className="pending">En attente</span>
                      )}
                    </div>
                    {canVote && (
                      <button
                        className="pick"
                        aria-label={
                          (watch ? "Pronostic pour " : "Voter contre ") +
                          name(i)
                        }
                        onClick={() => showVote(i)}
                      />
                    )}
                    {voting && choice === i && (
                      <span className="tickseal">
                        <Check size={18} />
                      </span>
                    )}
                    {verdict && count > 0 && (
                      <span
                        className="vote-count"
                        style={{ animationDelay: j * 0.09 + "s" }}
                      >
                        {count} vote{count > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </Table>
          {anonymous && (
            <section className="anonymous">
              <h3>Indices anonymes</h3>
              {giving && (
                <p>
                  Les indices seront mélangés et dévoilés ensemble après le
                  dernier tour.
                </p>
              )}
              {!giving &&
                clues.map((e, i) => <span key={i}>{clueContent(e)}</span>)}
            </section>
          )}
          <div className="toolbar">
            {mine && !mine.dead && (
              <button className="reviewcards" onClick={() => open("reminder")}>
                <BookOpen size={17} />
                Mes cartes
              </button>
            )}
            {controls}
          </div>
        </div>
        <aside
          className={"discussion sheet" + (talking ? " unlocked" : "")}
          aria-label="Discussion de la manche"
        >
          <header>
            <MessageCircleMore size={23} />
            Discussion
            <small>
              {giving ? (
                <>
                  <LockKeyhole size={14} /> Fermée
                </>
              ) : talking ? (
                <>
                  <i /> En direct
                </>
              ) : (
                "Terminée"
              )}
            </small>
          </header>
          {giving ? (
            <ClosedDiscussion watch={watch} />
          ) : (
            <div className="chatbody">
              {discussion.length ? (
                <Messages
                  items={discussion}
                  name={name}
                  users={users}
                  select={choose}
                />
              ) : (
                <div className="empty">
                  {talking
                    ? "Qui te paraît suspect ?"
                    : "Aucun message pendant cette manche."}
                </div>
              )}
              <div className="debate-end">
                {talking && !watch && !sent ? (
                  <>
                    <small>1 message par personne</small>
                    <Input
                      emoji
                      placeholder="Ton avis, tes soupçons…"
                      submit={submitDebate}
                    />
                  </>
                ) : (
                  <span>
                    <Check size={16} />
                    {!talking
                      ? "Discussion terminée"
                      : watch
                        ? "Lecture seule"
                        : "Ton message a été envoyé"}
                  </span>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
