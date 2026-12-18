import test from "node:test";
import assert from "node:assert/strict";
import {
  player,
  room,
  act,
  view,
  isPhoto,
  tick,
  modes,
} from "../server/game.js";

test("Photos et validation des profils", () => {
  const s = room();
  s.users.a = player("A");
  s.users.b = player("B");
  for (let photo of [
    "https://invalid",
    "data:image/svg+xml;base64,abcd",
    "data:image/jpeg;base64,/9j/" + "a".repeat(150000),
  ])
    assert.throws(() =>
      act(
        s,
        "a",
        { type: "profile", value: { name: "A", portrait: -1, photo } },
        100,
      ),
    );
  assert.throws(() =>
    act(s, "a", { type: "profile", value: { name: "B", portrait: 2 } }, 100),
  );
  act(s, "a", { type: "profile", value: { name: "Alice", portrait: 3 } }, 100);
  assert.equal(view(s, "b", 101).users.a.portrait, 3);
});

test("Dessin continu sans grille", () => {
  const s = room();
  for (let m in modes) s.config[m] = m !== "Picasso";
  for (let i of ["a", "b", "c"])
    s.users[i] = { ...player(i), ready: true, join: 1 };
  tick(s, 100);
  tick(s, s.until);
  tick(s, s.until);
  const value = "~v" + "AAABACAD".repeat(80);
  act(
    s,
    s.turn,
    { type: "clue", value: { text: value, round: s.round, serial: s.serial } },
    s.until - 1,
  );
  assert.equal(s.logs[0].text, value);
});

test("Fonction simulée : photos séparées, accès réservé et suppression", async () => {
  const id = "1".repeat(36),
    guest = "2".repeat(36),
    other = "3".repeat(36);
  const scene = room();
  scene.users[id] = player("Alice");
  scene.users[other] = player("Eve");
  let row = { scene, version: 0, banned: [], portraits: {} },
    handler;
  const orig = globalThis.fetch;
  globalThis.Deno = {
    env: { get: () => "https://example.invalid" },
    serve: (f) => (handler = f),
  };
  globalThis.fetch = async (url, options) => {
    if (url.endsWith("/user")) {
      const u = options.headers.Authorization;
      return Response.json({
        id: u,
        email: "test@example.invalid",
        email_confirmed_at: "yes",
        app_metadata: { provider: "google" },
        identities: [
          {
            provider: "google",
            identity_data: {
              email_verified: true,
              email: "test@example.invalid",
            },
          },
        ],
      });
    }
    if (url.includes("signal")) return Response.json([{}]);
    if (options.body) Object.assign(row, JSON.parse(options.body));
    return Response.json([row]);
  };
  try {
    await import("../server/index.ts");
    async function invoke(user, type, value, extra = {}) {
      return (
        await handler(
          new Request("https://example.invalid", {
            method: "POST",
            headers: { authorization: user },
            body: JSON.stringify({ type, value, ...extra }),
          }),
        )
      ).json();
    }
    const photo = "data:image/jpeg;base64,/9j/" + "a".repeat(256);
    assert.ok(isPhoto(photo));
    const r = await invoke(id, "profile", {
      name: "Alice",
      portrait: -1,
      photo,
    });
    assert.ok(r.users[id].photoId);
    assert.equal(JSON.stringify(r).includes(photo), false);
    const pictures = (await invoke(other, "photos", [id])).photos;
    assert.equal(pictures[r.users[id].photoId], photo);
    assert.ok((await invoke(guest, "photos", [id])).invite);
    await invoke(id, "profile", { name: "Alice", portrait: 2, photo: null });
    assert.equal(row.portraits[id], undefined);
    assert.deepEqual((await invoke(other, "photos", [id])).photos, {});

    // First login via a simulated Google identity, followed by a fresh session.
    const code = "test-only-invite";
    row.code_hash = Buffer.from(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code)),
    ).toString("hex");
    const { ticket } = await invoke(guest, "invite", undefined, { code });
    assert.ok(ticket);
    const welcome = await invoke(guest, "sync", undefined, { ticket });
    assert.equal(welcome.tutorialPending, true);
    assert.equal((await invoke(guest, "tutorialSeen")).tutorialPending, false);
    assert.equal((await invoke(guest, "sync")).tutorialPending, false);
    const untouched = await invoke(other, "sync");
    assert.equal(untouched.tutorialPending, true);
    assert.equal("tutorialPending" in untouched.users[guest], false);
  } finally {
    globalThis.fetch = orig;
    delete globalThis.Deno;
  }
});
