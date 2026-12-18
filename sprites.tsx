import React from "react";
export const skins = [
  ["#9860fc", "#623ac4", "#c79cff"],
  ["#ffabbc", "#e46395", "#ffd3d6"],
  ["#ffd552", "#f89636", "#fff58f"],
  ["#66bcff", "#4673d7", "#a1ecff"],
  ["#5de3b8", "#24ab97", "#aaffd2"],
  ["#ff9166", "#df5257", "#ffc28b"],
  ["#f7f5ff", "#a9bbde", "#fff"],
  ["#8694ba", "#494e86", "#b1c7e4"],
];
export const hats = [
  "Couronne",
  "Lapin",
  "Pousse",
  "Casque",
  "Grenouille",
  "Béret",
  "Chat",
  "Aucun",
];
export function Ghost({
  skin = 0,
  hat = 0,
  dead = false,
}: {
  skin?: number;
  hat?: number;
  dead?: boolean;
}) {
  const [a, b, c] = skins[skin] || skins[0],
    k = "#26213f",
    p = "#ff6989",
    y = "#ffcc3c",
    g = "#64da50";
  let els: React.ReactNode[] = [];
  function rect(x, t, w, h, col = k) {
    els.push(
      <rect key={els.length} x={x} y={t} width={w} height={h} fill={col} />,
    );
  }
  const rows = [
    6, 8, 10, 11, 12, 12, 13, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 15, 15,
    15, 14, 13,
  ];
  rows.forEach((d, j) => rect(16 - d, 10 + j, d * 2, 1));
  for (let i of [3, 12, 22]) {
    rect(i, 31, 7, 2);
    rect(i + 1, 33, 5, 1);
  }
  rows.slice(0, -3).forEach((d, j) => {
    d -= 1;
    rect(16 - d, 12 + j, d * 2, 1, b);
    rect(16 - d, 12 + j, d * 2 - 2, 1, j < 3 ? c : a);
  });
  for (let i of [5, 14, 24]) rect(i, 30, 3, 2, b);
  rect(6, 17, 2, 2, c);
  rect(8, 15, 3, 1, "white");
  for (let i of [9, 20]) {
    if (!dead) {
      rect(i, 21, 3, 5);
      rect(i, 21, 1, 1, "white");
    } else {
      rect(i, 23, 3, 1);
    }
    rect(i === 9 ? 5 : 23, 25, 4, 2, p);
  }
  rect(14, 25, 1, 1);
  rect(15, 26, 2, 1);
  rect(17, 25, 1, 1);
  if (hat === 0) {
    rect(7, 4, 3, 7);
    rect(22, 4, 3, 7);
    rect(8, 8, 16, 6);
    rect(14, 3, 4, 7);
    rect(12, 6, 8, 4);
    rect(15, 2, 2, 2);
    rect(9, 6, 1, 5, y);
    rect(22, 6, 1, 5, y);
    rect(9, 9, 14, 3, y);
    rect(14, 7, 4, 4, y);
    rect(15, 4, 2, 6, y);
    rect(10, 10, 12, 1, "#fff397");
    rect(15, 9, 2, 3, "#ee4971");
  }
  if (hat === 1)
    for (let x of [6, 20]) {
      rect(x, 2, 6, 12);
      rect(x + 1, 1, 4, 1);
      rect(x + 2, 3, 2, 10, p);
      rect(x + 1, 3, 1, 10, c);
      rect(x + 4, 3, 1, 9, c);
    }
  if (hat === 2) {
    rect(15, 5, 2, 7);
    rect(7, 3, 8, 5);
    rect(9, 8, 5, 1);
    rect(18, 2, 6, 7);
    rect(17, 4, 9, 4);
    rect(9, 4, 4, 3, g);
    rect(19, 4, 5, 3, g);
    rect(20, 3, 3, 2, "#acff79");
  }
  if (hat === 3) {
    rect(8, 8, 16, 2);
    rect(5, 10, 5, 2);
    rect(22, 10, 5, 2);
    for (let x of [0, 26]) {
      rect(x + 3, 12, 2, 9);
      rect(x, 19, 6, 9);
      rect(x + 1, 20, 4, 7, "#594e8f");
      rect(x + 2, 21, 2, 5, "#ffda52");
    }
  }
  if (hat === 4)
    for (let x of [5, 19]) {
      rect(x, 8, 8, 7);
      rect(x + 1, 7, 6, 1);
      rect(x + 1, 9, 6, 6, a);
      rect(x + 2, 9, 4, 4, "white");
      rect(x + 3, 10, 2, 3);
    }
  if (hat === 5) {
    rect(5, 9, 22, 5);
    rect(8, 7, 16, 3);
    rect(11, 6, 9, 1);
    rect(13, 4, 3, 2);
    rect(7, 10, 18, 2, "#e5444e");
    rect(10, 8, 12, 3, "#ff6960");
    rect(12, 8, 4, 1, "#ffb977");
  }
  if (hat === 6)
    for (let x of [4, 21]) {
      rect(x, 6, 7, 9);
      rect(x + 1, 5, 4, 1);
      rect(x + 2, 8, 3, 6, p);
      rect(x + 2, 13, 5, 2, a);
    }
  return (
    <svg viewBox="0 0 32 35" shapeRendering="crispEdges" aria-hidden="true">
      {els}
    </svg>
  );
}
const letters = [
  "11111/10000/10000/11110/10000/10000/11111",
  "10001/10011/10110/11100/10110/10011/10001",
  "10001/10011/10110/11100/10110/10011/10001",
  "01110/11011/10001/10001/10001/11011/01110",
];
export function Logo() {
  let d = "";
  letters.forEach((l, i) =>
    l.split("/").forEach((row, j) =>
      [...row].forEach((v, n) => {
        if (v === "1")
          d += "M" + (i * 13 + n * 2) + " " + j * 2 + "h2.65v2.6h-2.65Z";
      }),
    ),
  );
  return (
    <svg viewBox="-3 -3 56 23" aria-label="Ekko">
      <path d={d} stroke="#201d42" strokeWidth="4" transform="translate(0 2)" />
      <path d={d} stroke="#201d42" strokeWidth="4" />
      <path d={d} fill="#56d6ff" transform="translate(0 1.8)" />
      <path d={d} fill="#fffdf3" />
    </svg>
  );
}
