import { act, view, room, player, modes } from "./game.js";
const base = Deno.env.get("SUPABASE_URL")!,
  key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const hash = async (s: string) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
  )
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};
const reply = (data: any) => new Response(JSON.stringify(data), { headers });
async function db(path: string, body?: any) {
  const r = await fetch(base + "/rest/v1/" + path, {
    method: body ? "PATCH" : "GET",
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw Error("Service temporairement indisponible");
  return (await r.json())[0];
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply({ error: "POST requis" });
  try {
    const b = await req.json();
    if (b.type === "invite") {
      const row = await db("ekko_state?id=eq.1&select=code_hash");
      if (
        !row.code_hash ||
        typeof b.code !== "string" ||
        (await hash(b.code.trim())) !== row.code_hash
      )
        return reply({ error: "Code invalide" });
      const expiry = Date.now() + 600000;
      return reply({
        ticket:
          expiry + "." + (await hash(key + ":" + row.code_hash + ":" + expiry)),
      });
    }
    const auth = await fetch(base + "/auth/v1/user", {
      headers: {
        apikey: key,
        Authorization: req.headers.get("authorization") || "",
      },
    });
    if (!auth.ok)
      return reply({ error: "Connexion Google requise", login: true });
    const u = await auth.json(),
      id = u.id;
    if (
      !u.email_confirmed_at ||
      u.app_metadata?.provider !== "google" ||
      !u.identities?.some(
        (i) =>
          i.provider === "google" &&
          i.identity_data?.email_verified === true &&
          i.identity_data.email === u.email,
      )
    )
      return reply({
        error: "Utilise une adresse Google vérifiée.",
        login: true,
      });
    for (let n = 0; n < 7; n++) {
      const withPhoto =
        b.type === "profile" &&
        b.value?.portrait !== undefined &&
        b.value?.photo !== undefined;
      const row = await db(
        "ekko_state?id=eq.1" +
          (withPhoto
            ? ""
            : "&select=version,scene,banned,owner_email,code_hash"),
      );
      if (row.banned.includes(id))
        return reply({ error: "Accès suspendu", login: true });
      const admin =
          !!row.owner_email && row.owner_email === u.email.toLowerCase(),
        s = row.scene || room(),
        now = Date.now(),
        patch: any = {};
      const before = s.phase + "-" + s.round + "-" + s.turn + "-" + s.until;
      let changed = false;
      if (!s.users[id]) {
        const [e, sig] = String(b.ticket).split(".");
        if (
          !admin &&
          (!row.code_hash ||
            !(Number(e) > now) ||
            sig !== (await hash(key + ":" + row.code_hash + ":" + e)))
        )
          return reply({
            error: "Saisis le code pour ta première inscription.",
            invite: true,
          });
        s.users[id] = player(
          "Joueur " + id.slice(0, 5),
          Object.keys(s.users).length,
          now,
        );
        changed = true;
      }
      let p = s.users[id],
        old = p.seen;
      if (b.type === "photos") {
        if (changed || !Array.isArray(b.value) || b.value.length > 30)
          return reply({ photos: {} });
        const { portraits } = await db("ekko_state?id=eq.1&select=portraits");
        const photos: Record<string, string> = {};
        for (const userId of b.value) {
          if (
            typeof userId !== "string" ||
            !/^[a-f0-9-]{36}$/.test(userId) ||
            row.banned.includes(userId)
          )
            continue;
          const version = s.users[userId]?.photoId;
          if (version && portraits[userId]) photos[version] = portraits[userId];
        }
        return reply({ photos });
      }
      if (admin && b.type === "admin") {
        let v = b.value;
        if (v.code && v.code.trim().length >= 10)
          patch.code_hash = await hash(v.code.trim());
        else if (v.ban && v.ban !== id && s.users[v.ban])
          patch.banned = row.banned.includes(v.ban)
            ? row.banned.filter((x) => x !== v.ban)
            : [...row.banned, v.ban];
        else if (Object.hasOwn(modes, v.mode))
          s.config[v.mode] = !s.config[v.mode];
        else if (
          v.pair?.length === 2 &&
          v.pair.every(
            (x) =>
              typeof x === "string" && x.trim().length > 1 && x.length <= 30,
          )
        )
          s.extra.push(v.pair);
        else if (typeof v.announcement === "string")
          s.announcement = v.announcement.slice(0, 140);
        else return reply({ error: "Paramètre invalide" });
      } else act(s, id, b, now);
      if (withPhoto) {
        if (b.value.photo === null) {
          delete row.portraits[id];
          delete p.photoId;
        } else {
          row.portraits[id] = b.value.photo;
          p.photoId = crypto.randomUUID();
        }
        patch.portraits = row.portraits;
      }
      const notify =
        changed ||
        b.type !== "sync" ||
        before !== s.phase + "-" + s.round + "-" + s.turn + "-" + s.until ||
        now - old > 40000;
      if (notify || now - old > 13000) {
        const updated = await db(
          "ekko_state?id=eq.1&version=eq." + row.version + "&select=version",
          { ...patch, scene: s, version: row.version + 1 },
        );
        if (!updated) continue;
        if (notify)
          await db("ekko_signal?id=eq.1", { revision: updated.version }).catch(
            () => null,
          );
      }
      let directory = Object.entries(s.users).map(([i, x]: any) => ({
        id: i,
        name: x.name,
        xp: x.xp,
        wins: x.wins,
      }));
      return reply({
        ...view(s, id, now),
        id,
        directory,
        announcement: s.announcement,
        admin: admin
          ? { banned: patch.banned || row.banned, config: s.config }
          : null,
      });
    }
    return reply({ error: "Réessaie dans un instant." });
  } catch (e) {
    return reply({
      error: e instanceof Error ? e.message : "Action impossible",
    });
  }
});
