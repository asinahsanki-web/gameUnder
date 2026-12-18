import { test } from "node:test";
import assert from "node:assert/strict";
import { room, act, view, player, tick, modes } from "../server/game.js";
const players = ["a", "b", "c", "d", "e", "f"];
function base() {
  const s = room();
  for (let i of [...players, "observer", "late"]) s.users[i] = player(i);
  return s;
}
function prepare(mode = "Classique") {
  const s = base();
  for (const m in modes) s.config[m] = m !== mode;
  for (const i of players) act(s, i, { type: "status", value: "wait" }, 100);
  for (const i of players) act(s, i, { type: "status", value: "ready" }, 101);
  return s;
}
test("Aucun départ tant que le dernier inscrit est en attente", () => {
  const s = base();
  act(s, "observer", { type: "status", value: "watch" }, 1);
  act(s, "d", { type: "status", value: "wait" }, 2);
  for (let id of ["a", "b", "c"])
    act(s, id, { type: "status", value: "ready" }, 3);
  assert.equal(s.phase, "hall");
  act(s, "d", { type: "status", value: "ready" }, 4);
  assert.equal(s.order.length, 4);
  assert.equal(s.phase, "roulette");
  act(s, "late", { type: "status", value: "queue" }, 5);
  for (let id of ["observer", "late"]) {
    let v = view(s, id, 6);
    assert.equal(v.mine, undefined);
    assert.equal(v.pair, undefined);
    assert.equal(v.roles, undefined);
    assert.throws(() =>
      act(
        s,
        id,
        {
          type: "clue",
          value: { text: "spoiler", round: s.round, serial: s.serial },
        },
        6,
      ),
    );
  }
});
test("Un seul message de débat et vote non modifiable", () => {
  let s = prepare();
  tick(s, s.until);
  tick(s, s.until);
  let t = s.until - 100;
  assert.throws(() =>
    act(
      s,
      players.find((i) => i !== s.turn),
      {
        type: "clue",
        value: { text: "hey", round: s.round, serial: s.serial },
      },
      t,
    ),
  );
  assert.throws(() =>
    act(
      s,
      s.turn,
      {
        type: "clue",
        value: { text: s.pair[0], round: s.round, serial: s.serial },
      },
      t,
    ),
  );
  for (let i = 0; i < 6; i++)
    act(
      s,
      s.turn,
      {
        type: "clue",
        value: { text: "Mon indice", round: s.round, serial: s.serial },
      },
      t,
    );
  assert.equal(s.phase, "débat");
  for (let id of players) {
    act(
      s,
      id,
      {
        type: "debate",
        value: { text: "Mon avis", round: s.round, serial: s.serial },
      },
      t,
    );
    assert.throws(() =>
      act(
        s,
        id,
        {
          type: "debate",
          value: { text: "bis", round: s.round, serial: s.serial },
        },
        t,
      ),
    );
  }
  assert.equal(s.phase, "vote");
  for (let i = 0; i < 6; i++) {
    act(s, players[i], { type: "vote", value: players[(i + 1) % 6] }, t);
    if (!i) assert.throws(() => act(s, "a", { type: "vote", value: "f" }, t));
  }
  assert.equal(s.retry, true);
  assert.equal(s.until, t + 10000);
  tick(s, s.until);
  assert.equal(s.phase, "verdict");
});
test("Les conversations privées sont limitées aux partenaires", () => {
  const s = prepare("Duo"),
    [i, j] = players.filter((i) => s.roles[i].link),
    other = players.find((k) => ![i, j].includes(k));
  act(s, i, { type: "secret", value: "test" }, 200);
  assert.equal(view(s, j, 202).private.length, 1);
  assert.equal(view(s, other, 202).private.length, 0);
  assert.throws(() => act(s, other, { type: "secret", value: "test" }, 200));
  assert.throws(() =>
    act(s, i, { type: "dm", value: { to: other, text: "non" } }, 300),
  );
});
for (let mode in modes)
  test(mode + " : partie avec délais expirés et retour au hall", () => {
    for (let j = 0; j < 25; j++) {
      let s = prepare(mode);
      assert.equal(s.mode, mode);
      for (let count = 0; count < 220 && s.phase !== "fin"; count++)
        tick(s, s.until);
      assert.equal(s.phase, "fin");
      assert.ok(s.winner);
      assert.equal(s.users.a.games, 1);
      tick(s, s.until);
      assert.equal(s.phase, "hall");
    }
  });
test("Une personne hors partie peut voir le résultat et rejoindre la prochaine file sans révéler les lettres privées", () => {
  const s = prepare("Classique");
  act(s, "late", { type: "status", value: "queue" }, 102);
  s.roles.a.info = "privé";
  for (let i = 0; i < 200 && s.phase !== "fin"; i++) tick(s, s.until);
  assert.equal(s.phase, "fin");
  act(s, "late", { type: "sync" }, s.until - 200);
  let v = view(s, "late", s.until - 100);
  assert.equal(v.roles.a.info, undefined);
  assert.equal(v.users.late.role, null);
  assert.equal(v.mine, undefined);
  tick(s, s.until);
  assert.ok(s.users.late.join);
  assert.equal(s.users.late.watch, false);
});
test("Deux canaux indépendants, même si un indice arrive en retard", () => {
  const s = prepare();
  tick(s, s.until);
  tick(s, s.until);
  const t = s.until - 1,
    id = s.turn;
  const data = { text: "Nuance", round: s.round, serial: s.serial };
  const clue = { type: "clue", value: data },
    debate = { type: "debate", value: data };
  assert.throws(() => act(s, id, debate, t));
  assert.throws(() =>
    act(s, id, { type: "clue", value: { ...data, round: 0 } }, t),
  );
  assert.throws(() =>
    act(s, id, { type: "clue", value: { ...data, serial: 0 } }, t),
  );
  while (s.phase === "indice") act(s, s.turn, clue, t);
  assert.equal(view(s, id, t).discussion.length, 0);
  assert.throws(() => act(s, id, clue, t));
  assert.throws(() => act(s, id, { type: "say", value: "test" }, t));
  assert.throws(() => act(s, "observer", debate, t));
  act(s, id, { ...debate, value: { ...data, text: "Je doute." } }, t);
  assert.throws(() => act(s, id, debate, t));
  tick(s, s.until);
  const v = view(s, id, s.until - 1);
  assert.equal(v.phase, "vote");
  assert.equal(v.clues.length, 6);
  assert.ok(v.clues.every((e) => e.text === "Nuance"));
  assert.deepEqual(
    v.discussion.map((e) => e.text),
    ["Je doute."],
  );
  assert.throws(() => act(s, players[1], debate, s.until - 1));
});
test("Les indices anonymes restent séparés des avis signés", () => {
  const s = prepare();
  tick(s, s.until);
  tick(s, s.until);
  s.event = "Anonyme";
  const t = s.until - 1;
  const value = { round: s.round, serial: s.serial, text: "Une idée" };
  while (s.phase === "indice") act(s, s.turn, { type: "clue", value }, t);
  act(s, "a", { type: "debate", value }, t);
  const v = view(s, "observer", t);
  assert.ok(v.clues.every((e) => e.id === null));
  assert.equal(v.discussion[0].id, "a");
});
test("Le tutoriel est privé, sans participation à la table ni message public", () => {
  const s = prepare();
  let t = s.until - 1;
  const original = structuredClone(s);
  assert.equal(view(s, "late", t).tutorialPending, true);
  act(s, "late", { type: "tutorialSeen" }, t);
  act(s, "late", { type: "tutorialSeen" }, t);
  assert.equal(view(s, "late", t).tutorialPending, false);
  assert.equal(view(s, "observer", t).tutorialPending, true);
  assert.equal("tutorialPending" in view(s, "observer", t).users.late, false);
  assert.deepEqual(s.users.late, {
    ...original.users.late,
    seen: t,
    tutorialPending: false,
  });
  s.users.late = original.users.late;
  assert.deepEqual(s, original);
});
test("Un profil antérieur au tutoriel ne reçoit pas la présentation automatiquement", () => {
  const s = base();
  delete s.users.a.tutorialPending;
  assert.equal(view(s, "a", 100).tutorialPending, false);
});
