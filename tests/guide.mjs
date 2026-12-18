import test from "node:test";
import assert from "node:assert/strict";
import { act, room, player, modes, tick } from "../server/game.js";
import { roles } from "../briefing.js";
import { activePowers, families, variants } from "../guide.js";

test("Le guide couvre exactement les rôles, les liens et les modes jouables", () => {
  const list = (groups) =>
    groups.flatMap((g) => g.entries.map((e) => e.name)).sort();
  assert.deepEqual(list(variants), Object.keys(modes).sort());
  assert.deepEqual(
    list(families),
    [...Object.keys(roles), "Amoureux", "Jumeaux"].sort(),
  );
  assert.deepEqual(
    families.map((g) => g.name),
    ["Échos", "Mirages", "Anomalies", "Empreintes"],
  );
  for (const group of [...families, ...variants])
    for (const item of group.entries) {
      for (const field of ["body", "timing", "scene", "action", "result"])
        assert.ok(item[field]?.trim(), item.name + " · " + field);
    }
});
const examples = {
  Détective: (s) => assert.equal(s.roles.a.info, "Mots différents"),
  Gardien: (s) => assert.equal(s.blocked, "b"),
  Caméléon: (s) => {
    assert.equal(s.roles.a.word, "Abeille");
    assert.equal(s.roles.a.team, "Mirages");
  },
  Saboteur: (s) => assert.equal(s.silenced, true),
  Juge: (s) => {
    assert.equal(s.phase, "débat");
    assert.equal(s.duration, 15);
    assert.deepEqual(s.votes, {});
  },
  Mentaliste: (s) =>
    assert.equal(s.roles.a.info, "Première lettre des Échos : A"),
  Espion: (s) => assert.equal(s.roles.a.info, "On vote contre Mango ?"),
  Médium: (s) => assert.equal(s.roles.a.info, "Je soupçonne Luna"),
  Messager: (s) => {
    const letter = s.private.at(-1);
    assert.equal(letter.to, "b");
    assert.equal(letter.text, "Regarde les indices");
    assert.ok(!letter.id);
  },
};
test("Les neuf pouvoirs actifs sont tous illustrés", () =>
  assert.deepEqual([...activePowers].sort(), Object.keys(examples).sort()));
for (const role of activePowers)
  test(role + " · effet annoncé et usage unique", () => {
    const s = room();
    for (const id of ["a", "b", "c", "d", "e", "f"]) s.users[id] = player(id);
    for (const id in s.users)
      act(s, id, { type: "status", value: "wait" }, 100);
    for (const id in s.users)
      act(s, id, { type: "status", value: "ready" }, 101);
    tick(s, s.until);
    tick(s, s.until);
    s.mode = "Classique";
    s.pair = ["Abeille", "Papillon"];
    Object.assign(s.roles.a, {
      role,
      team: role === "Caméléon" ? "Mirages" : "Échos",
      word: "Papillon",
    });
    s.roles.b.word = "Abeille";
    s.roles.c.word = "Papillon";
    s.private.push({ to: "c", text: "On vote contre Mango ?" });
    if (role === "Médium")
      Object.assign(s.roles.b, { dead: true, last: "Je soupçonne Luna" });
    const t = s.until - 500;
    const action = {
      type: "power",
      value: { target: "b", other: "c", text: "Regarde les indices" },
    };
    if (role === "Juge") {
      assert.throws(() => act(s, "a", action, t), /Attends le vote/);
      s.phase = "vote";
      s.votes = { c: "b" };
    }
    act(s, "a", action, t);
    examples[role](s);
    assert.equal(s.roles.a.used, true);
    assert.throws(() => act(s, "a", action, t + 1));
  });
