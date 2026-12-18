// Open /tests/visual.html?demo with the Vite development server.
// Isolated components, fictional players, no actions sent to any session.
import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Input, Painting, Messages, PowerResult } from "../main";
import { Intro } from "../intro";
import { Match, Confetti } from "../match";
import { roles, cardsFor } from "../briefing";
import { activePowers } from "../guide";
import { modes } from "../server/game";
const container = document.getElementById("fixture")!;
const query = new URLSearchParams(location.search);
const noop = () => {};
const root = createRoot(container);
const frame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
function dashboard() {
  const widths = [375, 1280, 320, 768];
  root.render(
    <div style={{ font: "16px sans-serif", padding: 10 }}>
      <h1>Tests d’animation · Ekko</h1>
      {widths.map((w) => (
        <p key={w} id={"report" + w}>
          {w} px · en cours…
        </p>
      ))}
      <div style={{ display: "flex", gap: 10 }}>
        {widths.map((width, i) => (
          <iframe
            key={width}
            width={width}
            height={[745, 840, 620, 760][i]}
            title={width + " pixels"}
            style={{ flex: "none" }}
            src={
              "?demo&width=" + width + (query.has("reduce") ? "&reduce" : "")
            }
          />
        ))}
      </div>
    </div>,
  );
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin || !widths.includes(e.data?.width)) return;
    const result = document.getElementById("report" + e.data.width);
    if (result) result.textContent = e.data.width + " px · " + e.data.message;
  });
}
async function exercise() {
  const width = Number(query.get("width"));
  const errors = new Set<string>(),
    animations = new Set<string>();
  let count = 0;
  const report = (message) =>
    parent.postMessage({ width, message }, location.origin);
  const secret = { role: "Citoyen", team: "Échos", word: "Abeille", life: 2 };
  const base = {
    phase: "secret",
    mode: "Classique",
    duration: 24,
    until: 24000,
    mine: secret,
  };
  const actions = (
    <div className="bar">
      <button>Carnet</button>
      <button>Pouvoirs</button>
    </div>
  );
  const name = (i) => "Joueur " + i;
  const single = query.get("show");
  // Apply the game's own reduced-motion rules inside this test frame only.
  if (query.has("reduce")) {
    const sheet = document.createElement("style");
    for (const style of document.styleSheets) {
      for (const rule of style.cssRules) {
        if (
          rule instanceof CSSMediaRule &&
          rule.conditionText.includes("prefers-reduced-motion: reduce")
        ) {
          for (const inner of rule.cssRules) sheet.append(inner.cssText + "\n");
        }
      }
    }
    document.head.append(sheet);
  }
  const reduced =
    query.has("reduce") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  async function test(label, node, expected, section, token = "") {
    if (single && label !== single) return;
    count++;
    flushSync(() =>
      root.render(
        <main
          className={
            "world atgame" + (width === 320 || width === 768 ? " night" : "")
          }
          key={label}
        >
          <div className="center playing">{node}</div>
        </main>,
      ),
    );
    await frame();
    const box = container.querySelector(section) as HTMLElement;
    if (!box) {
      errors.add(label + " absent");
      return;
    }
    const anim = container
      .getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSAnimation) as CSSAnimation[];
    const names = anim.map((a) => a.animationName);
    names.forEach((n) => animations.add(n));
    if (
      !reduced &&
      (!names.includes(expected) ||
        (token && !names.some((n) => n.endsWith("Mark"))))
    )
      errors.add(label + " animation " + expected);
    if (reduced && names.length) errors.add(label + " mouvement");
    if (reduced && label === "victoire") {
      if (getComputedStyle(box).display !== "none")
        errors.add(label + " confettis");
      return;
    }
    if (single) return;
    // Sample actual CSS keyframes on both sides of the midpoint, then inspect settled layout.
    for (const f of [0.18, 0.58, 1]) {
      for (const a of anim) {
        const timing = a.effect!.getTiming();
        a.pause();
        a.currentTime = Number(timing.delay) + Number(timing.duration) * f;
      }
      const rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height || !Number.isFinite(rect.x))
        errors.add(label + " vide");
    }
    if (getComputedStyle(box).opacity === "0") errors.add(label + " invisible");
    if (container.scrollWidth > document.documentElement.clientWidth + 2)
      errors.add(label + " largeur " + container.scrollWidth);
    for (const el of container.querySelectorAll<HTMLElement>(
      ".introtrack button, .intro-content h1, .intro-content p, .introbtn, .matchhead, .cue, .gametable, .toolbar, .myword, .cluebubble, .matchhead .steps",
    )) {
      if (el.scrollWidth > el.clientWidth + 3)
        errors.add(
          label +
            " débordement " +
            el.className +
            " +" +
            (el.scrollWidth - el.clientWidth),
        );
    }
    const front = container
      .querySelector(".frontcard")
      ?.getBoundingClientRect();
    if (front)
      for (const el of container.querySelectorAll(
        ".intro-content h1, .intro-content p, .introlabel",
      )) {
        const bounds = el.getBoundingClientRect();
        if (
          bounds.left < front.left - 1 ||
          bounds.right > front.right + 1 ||
          bounds.top < front.top - 1 ||
          bounds.bottom > front.bottom + 1
        )
          errors.add(label + " texte coupé");
      }
    if (count % 16 === 0) report(count + " vues en cours…");
  }
  async function intro(label, s, index, token = "") {
    const now = 6000 * index + 50;
    const cards = cardsFor(s, name);
    await test(
      label,
      <Intro
        {...{
          s,
          now,
          secs: Math.ceil((s.until - now) / 1000),
          name,
          chime: noop,
          controls: actions,
        }}
      />,
      s.phase === "roulette" ? "shuffle" : "dealintro",
      ".frontcard",
      token,
    );
    if (
      (!single || single === label) &&
      s.phase === "secret" &&
      container.querySelector("h1")?.textContent !== cards[index].title
    )
      errors.add(label + " mauvaise carte");
  }
  await Promise.all([
    document.fonts.load("700 16px Outfit"),
    document.fonts.load("500 15px Jakarta"),
  ]);
  await intro("roulette", { ...base, phase: "roulette" }, 0);
  for (const mode of Object.keys(modes))
    await intro(mode, { ...base, mode }, 0, "mode");
  for (const role of Object.keys(roles))
    await intro(role, { ...base, mine: { ...secret, role } }, 2, "role");
  for (const team of ["Échos", "Mirages", "Anomalies"])
    await intro(team, { ...base, mine: { ...secret, team } }, 1);
  for (const mark of ["Amoureux", "Jumeaux"])
    await intro(
      mark,
      {
        ...base,
        duration: 36,
        until: 36000,
        mine: { ...secret, mark, link: 2, mission: "Ne reçois aucun vote" },
      },
      3,
      "link",
    );
  await intro(
    "mission",
    {
      ...base,
      duration: 30,
      until: 30000,
      mine: { ...secret, mission: "Vote contre un Mirage" },
    },
    3,
  );
  await intro(
    "inconnu",
    { ...base, mine: { ...secret, team: "?", role: "?" } },
    1,
  );
  await intro(
    "deux",
    {
      ...base,
      mode: "Double mot",
      mine: { ...secret, word: "Sainte-Marie + Montagne" },
    },
    3,
  );
  await intro(
    "sans mot",
    { ...base, mine: { ...secret, role: "Fantôme", word: "" } },
    3,
  );
  for (let j = 1; j <= 3; j++)
    await intro("spectateur" + j, { ...base, mine: null }, j);
  for (const role of activePowers)
    await test(
      "effet" + role,
      <PowerResult mine={{ ...secret, role, used: true, info: "Exemple" }} />,
      "stamp",
      ".powerresult",
    );
  for (const n of [3, 6, 7, 20])
    for (const phase of ["indice", "débat", "vote", "verdict"]) {
      const order = Array.from({ length: n }, (_, j) => String(j + 1));
      const users = Object.fromEntries(
        order.map((id, j) => [
          id,
          { name: name(id), portrait: j % 6, life: 2 },
        ]),
      );
      const s = {
        ...base,
        phase,
        mode: n === 3 ? "Double mot" : n === 7 ? "Psychologique" : "Survie",
        mine: {
          ...secret,
          word: n === 3 ? "Sainte-Marie + Montagne" : "Abeille",
        },
        order,
        users,
        targets: order,
        id: "1",
        round: 1,
        serial: 1,
        turn: phase === "indice" ? "1" : null,
        discussion: [],
        clues: order
          .slice(1)
          .map((id) => ({ id, round: 1, text: "Bibliothèque" })),
        out: phase === "verdict" ? ["2"] : [],
        result: "2",
        history: [{ "1": "2" }],
        note: "Élimination",
        vote: phase === "vote" ? "2" : null,
      };
      await test(
        phase + n,
        <Match
          {...{
            s,
            now: 0,
            secs: 24,
            name,
            open: noop,
            watch: false,
            select: noop,
            choose: noop,
            controls: actions,
            reactions: [],
            Input,
            Messages,
            Painting,
          }}
        />,
        { indice: "signal", débat: "grow", vote: "stamp", verdict: "shake" }[
          phase
        ],
        ".gametable",
      );
    }
  await test("victoire", <Confetti />, "fall", ".bits");
  report(
    count +
      " vues · " +
      animations.size +
      " animations · " +
      errors.size +
      " alertes " +
      [...errors].join(", "),
  );
}
if (query.has("width"))
  exercise().catch((e) =>
    parent.postMessage(
      { width: Number(query.get("width")), message: String(e) },
      location.origin,
    ),
  );
else dashboard();
