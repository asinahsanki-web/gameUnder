import React, { useRef, useState } from "react";
import { Upload, Trash2, ZoomIn, Check, UserRound } from "lucide-react";
import { portraits } from "./portraits";
import { send, online } from "./session";

export function Logo() {
  return (
    <div className="logo" aria-label="Ekko">
      <span className="logomark">
        <i />
        <i />
        <i />
      </span>
      ekko
    </div>
  );
}

export function Photo({ user: u }) {
  if (u?.photo)
    return <img className="photo" src={u.photo} alt="" draggable={false} />;
  const n = u?.portrait;
  if (n >= 0 && n < 6)
    return (
      <span
        className="photo"
        style={{
          backgroundImage: "url(" + portraits + ")",
          backgroundSize: "300% 200%",
          backgroundPosition:
            (n % 3) * 50 + "% " + Math.floor(n / 3) * 100 + "%",
        }}
      />
    );
  return (
    <span className="photo initial" aria-hidden="true">
      {u?.name?.trim()?.slice(0, 1)?.toUpperCase() || <UserRound size={22} />}
    </span>
  );
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
export function Editor({ user, close, report }) {
  const [nick, rename] = useState(user.name),
    [choice, pick] = useState(user.portrait ?? -1),
    [changed, change] = useState(false);
  const [source, load] = useState<HTMLImageElement | null>(null),
    [crop, adjust] = useState({ z: 1, x: 0, y: 0 }),
    [busy, wait] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    start = useRef<any>(null);
  const scale = source ? crop.z / Math.min(source.width, source.height) : 1;
  const w = source ? source.width * scale : 1,
    h = source ? source.height * scale : 1;
  function position(z, x, y) {
    const limX = ((w * z) / crop.z - 1) / 2,
      limY = ((h * z) / crop.z - 1) / 2;
    adjust({ z, x: clamp(x, -limX, limX), y: clamp(y, -limY, limY) });
  }
  async function select(file) {
    if (!file) return;
    if (
      !/^image\/(jpeg|png|webp|avif|gif)$/i.test(file.type) ||
      file.size > 16 * 1024 * 1024
    )
      return report(
        "Choisis une image JPG, PNG, GIF, AVIF ou WebP de 16 Mo maximum.",
      );

    try {
      const img = new Image();
      img.src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await img.decode();
      if (img.width * img.height > 60000000) throw Error();
      adjust({ x: 0, y: 0, z: 1 });
      load(img);
      pick(-1);
      change(true);
    } catch {
      report("Impossible de lire cette image. Essaie une autre photo.");
    }
  }
  function encode() {
    const c = document.createElement("canvas");
    c.width = c.height = 320;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 320, 320);
    g.imageSmoothingQuality = "high";
    g.drawImage(
      source!,
      320 * ((1 - w) / 2 + crop.x),
      320 * ((1 - h) / 2 + crop.y),
      320 * w,
      320 * h,
    );
    for (let quality of [0.9, 0.8, 0.67, 0.55]) {
      let result = c.toDataURL("image/jpeg", quality);
      if (result.length <= 135000) return result;
    }
    throw Error("La photo est trop lourde.");
  }
  function useChoice(i) {
    pick(i);
    change(true);
    load(null);
  }
  async function submit() {
    wait(true);
    try {
      const ok = await send("profile", {
        name: nick.trim(),
        portrait: choice,
        ...(changed ? { photo: source ? encode() : null } : {}),
      });
      if (ok) close();
    } catch (e) {
      report(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="editor">
      <div
        className={"editorpic " + (source ? "cropping" : "")}
        onClick={() => {
          if (!source) input.current.click();
        }}
        onPointerDown={(e) => {
          if (!source) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY, crop };
        }}
        onPointerMove={(e) => {
          const d = start.current;
          if (!d || !source) return;
          let len = e.currentTarget.clientWidth;
          position(
            crop.z,
            d.crop.x + (e.clientX - d.x) / len,
            d.crop.y + (e.clientY - d.y) / len,
          );
        }}
        onLostPointerCapture={() => (start.current = null)}
      >
        {source ? (
          <img
            draggable={false}
            src={source.src}
            style={{
              width: w * 100 + "%",
              height: h * 100 + "%",
              left: 100 * ((1 - w) / 2 + crop.x) + "%",
              top: 100 * ((1 - h) / 2 + crop.y) + "%",
            }}
            alt="Aperçu"
          />
        ) : (
          <Photo user={changed ? { name: nick, portrait: choice } : user} />
        )}
      </div>
      {source && (
        <>
          <label className="zoom">
            <ZoomIn size={18} />{" "}
            <input
              aria-label="Zoom"
              type="range"
              min="1"
              max="4"
              step=".01"
              value={crop.z}
              onChange={(e) => {
                let z = +e.target.value;
                position(z, (crop.x * z) / crop.z, (crop.y * z) / crop.z);
              }}
            />
          </label>
          <small>Fais glisser la photo pour la recadrer.</small>
        </>
      )}
      <div className="photoactions">
        <input
          hidden
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          onChange={(e) => {
            select(e.target.files[0]);
            e.target.value = "";
          }}
        />
        <button onClick={() => input.current.click()}>
          <Upload size={17} />
          Importer une photo
        </button>
        <button
          title="Retirer la photo"
          aria-label="Retirer la photo"
          onClick={() => useChoice(-1)}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <div className="samples">
        {Array.from({ length: 6 }, (_, n) => (
          <button
            key={n}
            aria-label={"Portrait " + (n + 1)}
            className={choice === n ? "selected" : ""}
            onClick={() => useChoice(n)}
          >
            <Photo user={{ portrait: n }} />
          </button>
        ))}
      </div>
      <label className="field">
        Pseudo
        <input
          value={nick}
          onChange={(e) => rename(e.target.value)}
          maxLength={16}
          autoComplete="off"
        />
      </label>
      <small>
        {online
          ? "Ta photo est visible par les membres du jeu."
          : "Ton profil d’entraînement reste sur cet appareil."}
      </small>
      <button
        className="gold wide"
        disabled={busy || !nick.trim()}
        onClick={submit}
      >
        <Check size={18} />
        {busy ? "Enregistrement…" : "Enregistrer"}
      </button>
    </div>
  );
}
