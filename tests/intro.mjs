import test from "node:test";
import assert from "node:assert/strict";
import { act, room, player, tick, view, modes } from "../server/game.js";
import { cardsFor, position } from "../briefing.js";
const name = (i) => "Joueur " + i;
const ids = ["a", "b", "c", "d", "e", "f"];
function game(mode) {
  const s = room();
  for (const m in modes) s.config[m] = m !== mode;
  for (const i of [...ids, "viewer"]) s.users[i] = player(name(i));
  for (const i of ids) act(s, i, { type: "status", value: "wait" }, 2000);
  for (const i of ids) act(s, i, { type: "status", value: "ready" }, 2001);
  tick(s, s.until);
  return s;
}
test("Blitz, Échos, Citoyen, Abeille sont présentés séparément dans cet ordre", () => {
  const cards = cardsFor(
    {
      mode: "Blitz",
      mine: { team: "Échos", role: "Citoyen", word: "Abeille" },
    },
    name,
  );
  assert.deepEqual(
    cards.map((c) => [c.label, c.title]),
    [
      ["Mode de jeu", "Blitz"],
      ["Ton camp", "Les Échos"],
      ["Ton rôle", "Citoyen"],
      ["Ton mot secret", "Abeille"],
    ],
  );
  assert.match(cards[0].body, /8 secondes/);
  assert.match(cards[1].body, /même mot/);
  assert.match(cards[2].body, /pouvoir/);
  assert.ok(!JSON.stringify(cards.slice(0, -1)).includes("Abeille"));
});
test("Tous les modes ont des cartes lisibles, les spectateurs ne reçoivent aucun secret", () => {
  for (const mode in modes) {
    const s = game(mode);
    assert.equal(s.mode, mode);
    for (const id of ids) {
      const v = view(s, id, s.until - 1);
      const cards = cardsFor(v, name);
      for (const c of cards)
        assert.ok(c.label && c.title && c.body, mode + " " + c.title);
      assert.equal(cards.at(-1).kind, "word");
      assert.equal(cards.at(-1).title, v.mine.word || "Aucun mot");
      assert.equal(
        cards.some((c) => c.kind === "link"),
        !!v.mine.mark,
      );
      assert.equal(
        cards.some((c) => c.kind === "mission"),
        !!v.mine.mission,
      );
      if (mode === "Psychologique")
        assert.deepEqual(
          cards.map((c) => c.kind),
          ["mode", "hidden", "word"],
        );
      if (mode === "Double mot")
        assert.equal(cards.at(-1).label, "Tes mots secrets");
      if (mode === "Inversé" && v.mine.role === "Fantôme")
        assert.match(cards.find((c) => c.kind === "role").body, /Mirages/);
    }
    assert.deepEqual(
      cardsFor(view(s, "viewer", s.until - 1), name).map((c) => c.kind),
      ["mode", "watch", "talk", "vote"],
    );
  }
});
test("Défilement automatique, retour et horloge commune", () => {
  const s = game("Blitz"),
    start = s.until - s.duration * 1000;
  assert.equal(s.duration, 24);
  for (let i = 0; i < 4; i++)
    assert.equal(position(s, start + 6000 * i, 4, null).index, i);
  assert.equal(
    position(s, s.until - 1, 4, { at: start + 16000, index: 1 }).index,
    3,
  );
  assert.equal(
    position(s, start + 16000, 4, { at: start + 16000, index: 1 }).index,
    1,
  );
  assert.equal(
    position(s, start + 1000, 4, { at: start + 1000, index: 3 }).index,
    3,
  );
  tick(s, s.until - 1);
  assert.equal(s.phase, "secret");
  tick(s, s.until);
  assert.equal(s.phase, "indice");
});
test("Le dernier joueur peut lancer les indices, sans vote d’un spectateur ni double confirmation", () => {
  const s = game("Duo"),
    t = s.until - 15000;
  const ack = { type: "understood", value: s.serial };
  assert.throws(() => act(s, "viewer", ack, t));
  assert.throws(() => act(s, "a", { ...ack, value: s.serial - 1 }, t));
  for (const i of ids.slice(0, -1)) act(s, i, ack, t);
  act(s, "a", ack, t);
  assert.equal(view(s, "a", t).mine.understood, true);
  assert.equal(s.phase, "secret");
  act(s, "f", ack, t);
  assert.equal(s.phase, "indice");
  assert.equal(s.round, 1);
  assert.equal(s.until, t + 15000);
});
