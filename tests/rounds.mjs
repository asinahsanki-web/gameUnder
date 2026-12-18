import { test } from "node:test";
import assert from "node:assert/strict";
import { act, tick, player, room, view, modes } from "../server/game.js";
import { cardsFor } from "../briefing.js";

function table(mode = "Classique", count = 8) {
  const s = room();
  for (let m in modes) s.config[m] = m !== mode;
  for (let i = 1; i <= count; i++)
    s.users["p" + i] = { ...player("P" + i, 0, 1000), join: i, ready: true };
  s.users.watch = { ...player("Public", 0, 1000), watch: true };
  tick(s, 1001);
  assert.equal(s.mode, mode);
  tick(s, s.until);
  tick(s, s.until);
  return s;
}
const clue = (s, text) =>
  act(
    s,
    s.turn,
    { type: "clue", value: { text, round: s.round, serial: s.serial } },
    s.until - 100,
  );
const until = (s, phase) => {
  for (let i = 0; i < 100 && s.phase !== phase; i++) tick(s, s.until);
  assert.equal(s.phase, phase);
};
const voteOut = (s, id) => {
  until(s, "vote");
  const other = s.targets.find((i) => i !== id);
  for (const i of s.targets)
    act(s, i, { type: "vote", value: i === id ? other : id }, s.until - 1);
  assert.equal(s.phase, "verdict");
};
test("Anonyme · publication groupée sans identité ni heure, même à la manche suivante", () => {
  const s = table("Chaos");
  s.event = "Anonyme";
  let i = 0;
  while (s.phase === "indice") {
    assert.equal(view(s, "watch", s.until - 1).clues.length, 0);
    clue(s, "Indice " + ++i);
  }
  const batch = view(s, "p2", s.until - 1).clues;
  assert.equal(batch.length, 8);
  assert.ok(batch.every((e) => e.id === null && !e.at));
  assert.deepEqual(view(s, "watch", s.until - 1).clues, batch);
  voteOut(
    s,
    s.order.find((id) => s.roles[id].role === "Citoyen"),
  );
  tick(s, s.until);
  assert.deepEqual(view(s, "p1", s.until - 1).clues, batch);
});
test("Vote secret · totaux publics, bulletins privés au verdict et dans le carnet", () => {
  const s = table("Chaos");
  s.event = "Vote secret";
  const target = s.order.find((id) => s.roles[id].role === "Citoyen");
  voteOut(s, target);
  for (const i of ["watch", ...s.order]) {
    const v = view(s, i, s.until - 1);
    assert.deepEqual(v.history, [{}]);
    assert.deepEqual(v.secretVotes, [0]);
    assert.equal(v.voteCounts[target], 7);
  }
  assert.equal(Object.keys(s.history[0]).length, 8);
  tick(s, s.until);
  assert.deepEqual(view(s, "watch", s.until - 1).history, [{}]);
});
test("Les pronostics n’existent que pendant le vote et sont effacés au second tour", () => {
  const s = table();
  const predict = { type: "predict", value: "p1" };
  assert.throws(() => act(s, "watch", predict, s.until - 1));
  until(s, "vote");
  act(s, "watch", predict, s.until - 1);
  assert.equal(s.predict.watch, "p1");
  tick(s, s.until);
  assert.equal(s.retry, true);
  assert.deepEqual(s.predict, {});
});
test("Double mot · les deux paires restent secrètes et apparaissent au bilan", () => {
  const s = table("Double mot");
  for (const word of [...s.pair.slice(0, 2), ...s.secondPair])
    assert.throws(() => clue(s, word));
  assert.equal(view(s, "watch", s.until - 1).pair, undefined);
  until(s, "fin");
  assert.deepEqual(
    view(s, "watch", s.until - 1).pair,
    s.pair.slice(0, 2).map((word, i) => word + " + " + s.secondPair[i]),
  );
});
test("Infection · mise à jour du mot et de la carte du seul joueur converti", () => {
  const s = table("Infection", 9);
  for (let i = 0; i < 2; i++) {
    voteOut(
      s,
      s.order.find((id) => !s.roles[id].dead && s.roles[id].team === "Échos"),
    );
    tick(s, s.until);
  }
  const changed = s.order.filter((id) => s.roles[id].converted);
  assert.equal(changed.length, 1);
  const v = view(s, changed[0], s.until - 1);
  assert.equal(v.infected, true);
  assert.equal(v.mine.team, "Mirages");
  assert.equal(v.mine.word, s.pair[1]);
  assert.equal(cardsFor(v, (i) => i).at(-1).title, s.pair[1]);
  assert.ok(!view(s, "watch", s.until - 1).users[changed[0]].converted);
});
test("Picasso · un dessin valide peut contenir les lettres du mot dans son encodage", () => {
  const s = table("Picasso");
  s.pair[0] = "Chat";
  assert.throws(() => clue(s, "~v...."));
  clue(s, "~vChatAA");
  assert.equal(s.logs[0].text, "~vChatAA");
});
test("Mystère · la durée du verdict ne révèle pas le Fantôme", () => {
  const s = table("Mystère");
  const id = s.order.find((i) => s.roles[i].role === "Citoyen");
  voteOut(s, id);
  assert.equal(s.duration, 15);
  assert.equal(view(s, "watch", s.until - 1).users[id].role, null);
});
test("Trahison · les deux partenaires disparaissent ensemble", () => {
  const s = table("Trahison");
  const id = s.order.find((i) => s.roles[i].link);
  voteOut(s, id);
  assert.ok(s.roles[id].dead && s.roles[s.roles[id].link].dead);
  assert.equal(s.out.length, 2);
});
test("Survie · le premier verdict ne laisse pas une élimination fantôme", () => {
  const s = table("Survie");
  voteOut(s, "p1");
  assert.equal(s.roles.p1.life, 1);
  assert.deepEqual(s.out, []);
  tick(s, s.until);
  assert.equal(s.result, null);
  assert.equal(s.note, "");
});
test("Tournoi · 3 résultats cumulés, sans double attribution au retour au hall", () => {
  const s = table("Tournoi", 6);
  for (let j = 1; j <= 3; j++) {
    until(s, "fin");
    assert.equal(s.tourney.left, 3 - j);
    for (let id of s.order) assert.equal(s.tourney.scores[id], s.users[id].xp);
    tick(s, s.until);
    assert.equal(s.phase, "hall");
    if (j < 3) {
      for (const [id, p] of Object.entries(s.users))
        if (id !== "watch")
          Object.assign(p, { ready: true, join: 2, seen: 1e8 });
      tick(s, 1e8);
      assert.equal(s.mode, "Tournoi");
    }
  }
});
test("La file conserve les personnes au-delà des vingt premières places", () => {
  const s = table("Classique", 24);
  assert.equal(s.order.length, 20);
  for (let n = 21; n <= 24; n++) {
    const id = "p" + n;
    assert.ok(!s.order.includes(id));
    assert.ok(s.users[id].join);
    assert.equal(view(s, id, s.until - 1).mine, undefined);
  }
});
test("Fin, bilan et retour au hall pour chaque mode et chaque taille admissible", () => {
  for (const mode in modes)
    for (let size = 3; size <= 20; size++) {
      if (
        size < 6 &&
        ["Duo", "Infection", "Trahison", "Inversé"].includes(mode)
      )
        continue;
      const s = table(mode, size);
      for (let n = 0; n < 1500 && s.phase !== "fin"; n++) {
        const t = s.until - 10;
        if (s.phase === "indice") {
          const code = String.fromCharCode(65 + (s.round % 24));
          const text =
            s.mode === "Picasso"
              ? "~vAAAB" + code + "A"
              : s.mode === "Silence" || s.event === "Emoji seulement"
                ? String.fromCodePoint(0x1f600 + s.round)
                : "xyz" +
                  s.round +
                  (s.event === "Question obligatoire" ? "?" : "");
          clue(s, text);
        } else if (s.phase === "débat") {
          for (const i of s.order.filter((i) => !s.roles[i].dead))
            act(
              s,
              i,
              {
                type: "debate",
                value: {
                  serial: s.serial,
                  round: s.round,
                  text: "Je réfléchis…",
                },
              },
              t,
            );
        } else if (s.phase === "vote") {
          const voters = s.order.filter((i) => !s.roles[i].dead);
          for (const i of voters)
            act(
              s,
              i,
              { type: "vote", value: s.targets.find((j) => j !== i) },
              t,
            );
        } else tick(s, s.until);
      }
      assert.equal(s.phase, "fin", mode + " " + size);
      assert.ok(s.winner);
      assert.ok(Object.values(s.roles).some((r) => r.won));
      tick(s, s.until);
      assert.equal(s.phase, "hall");
    }
});
