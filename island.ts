// Each integer is one pixel on the world grid. All scenery is local.
export function draw(canvas: HTMLCanvasElement, night: boolean) {
  const ctx = canvas.getContext("2d")!,
    w = canvas.width,
    h = canvas.height,
    m = w / 2;
  let seed = 471;
  function r(n = 1) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  }
  const box = (x, y, b, d, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(b), Math.round(d));
  };
  function oval(x, y, a, b, c) {
    for (let j = -b; j <= b; j++) {
      let t = Math.round(a * Math.sqrt(1 - (j * j) / (b * b)));
      box(x - t, y + j, t * 2 + 1, 1, c);
    }
  }
  function line(x, y, u, v, color, d = 1) {
    let n = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
    for (let i = 0; i <= n; i++)
      box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, d, d, color);
  }
  const sky = night
    ? ["#242a68", "#333e87", "#4955a6", "#685fae", "#936bbe", "#dc8cb9"]
    : ["#68cafd", "#76d4ff", "#89dcff", "#9fe2ff", "#b1ecff", "#c7f5ff"];
  const sea = night
    ? ["#4a5aaf", "#3d54a2", "#324e98", "#264888", "#30629b", "#4486ac"]
    : ["#48bdec", "#2db9e8", "#21bfdf", "#22cedb", "#49e2db", "#8befde"];
  let horizon = Math.round(h * 0.31);
  sky.forEach((c, i) => box(0, Math.floor((horizon * i) / 6), w, h / 16, c));
  if (night) {
    for (let i = 0; i < 100; i++) box(r(w), r(horizon), 1, 1, "#ffffdd");
    oval(m + w * 0.22, 31, 13, 13, "#fffad5");
    oval(m + w * 0.22 - 5, 27, 11, 11, sky[1]);
  }
  function cloud(x, y, z) {
    for (let j = 0; j < 3; j++) {
      let c = (
        night
          ? ["#595697", "#7472b4", "#9385c7"]
          : ["#a0ddf8", "#def7ff", "#fffefa"]
      )[j];
      for (let [dx, a, b] of [
        [-20, 8, 4],
        [-12, 10, 9],
        [0, 12, 15],
        [10, 11, 10],
        [21, 8, 5],
        [28, 6, 2],
      ]) {
        for (let k = 0; k < b * z; k++) {
          let a2 = Math.round(a * z * Math.sqrt(1 - (k / (b * z)) ** 2));
          box(x + dx * z - a2, y - k - j * 2, 2 * a2, 1, c);
        }
      }
    }
  }
  for (let i = 0; i < w / 75; i++)
    cloud(i * 90 + 12, 17 + r(22), 0.55 + r(6) / 10);
  for (let x = 0; x < w + 50; x += 40)
    cloud(x, horizon + 6 - r(8), 1 + r(9) / 10);
  sea.forEach((c, i) =>
    box(0, horizon + Math.floor(i * h * 0.093), w, h * 0.097 + 1, c),
  );
  box(0, horizon, w, 1, night ? "#e19cce" : "#fdfefe");
  for (let i = 0; i < 1150; i++) {
    let x = r(w),
      y = horizon + r(h - horizon);
    box(x, y, 1 + r(9), 1, r(3) ? "#ffffff49" : "#166aac19");
    if (!r(16)) box(x + 1, y - 1, 1, 3, "#fffde9");
  }
  for (let i = 0; i < 8; i++) {
    let x = m + r(w * 0.55) - w * 0.27,
      y = horizon - r(horizon * 0.65) - 6;
    line(x - 3, y, x, y + 2, "#34517a");
    line(x, y + 2, x + 3, y - 1, "#34517a");
  }
  function isle(x, y, s) {
    oval(x, y, 24 * s, 2, "#cbf6f6");
    box(x - 20 * s, y - 3, 40 * s, 4, "#7bc7ce");
    for (let i = 0; i < 11 * s; i++) {
      let xx = x - 17 * s + r(34 * s);
      oval(xx, y - 4, 5, 3 + r(5), "#55b7ac");
      oval(xx, y - 6, 4, 2 + r(4), "#83d6a3");
    }
  }
  isle(w * 0.09, horizon + 7, 1.6);
  isle(w * 0.84, horizon + 4, 1.1);
  isle(m - w * 0.195, horizon + 3, 0.45);
  function sail(x, y) {
    box(x - 5, y, 11, 2, "#855453");
    box(x - 3, y + 2, 7, 1, "#5d4357");
    box(x, y - 15, 1, 15, "#774c51");
    for (let j = 0; j < 12; j++) {
      box(x + 1, y - 14 + j, Math.ceil(j * 0.52), 1, "#fff8dd");
      box(x - j * 0.45 - 1, y - 13 + j, Math.ceil(j * 0.42), 1, "#ff9576");
    }
    box(x - 10, y + 4, 18, 1, "#ccffff");
  }
  sail(w * 0.265, horizon + 8);
  sail(w * 0.73, horizon - 0 + 5);
  let cy = h * 0.685,
    ry = h * 0.315;
  function bank(y) {
    let z = (y - cy) / ry;
    return (
      w * 0.433 * Math.sqrt(Math.max(0, 1 - z * z)) +
      Math.sin(y / 7) * 4 +
      Math.cos(y / 3) * 1.8
    );
  }
  let top = Math.round(cy - ry);
  for (let [dd, more, c] of [
    [26, 16, "#b8ffed"],
    [24, 14, "#fffff6"],
    [21, 12, "#ffdf91"],
    [17, 10, "#f8bb6b"],
    [14, 5, "#85504c"],
    [12, 4, "#c27a50"],
    [8, 4, "#e49e5c"],
    [6, 2, "#498c54"],
    [3, 2, "#7bc552"],
    [0, 0, "#b2e75c"],
  ] as any) {
    for (let j = top; j <= cy + ry; j++) {
      let a = bank(j) + more;
      box(m - a, j + dd, 2 * a, 1, c);
    }
  }
  const wood = "#78464a";
  function dock(x, y, n) {
    for (let j = 0; j < n; j++) {
      let yy = y + j * 6;
      box(x - 16, yy, 32, 7, wood);
      box(x - 15, yy, 30, 5, "#df8752");
      box(x - 15, yy, 30, 1, "#ffcb75");
      box(x - 10 + r(10), yy + 3, 9, 1, "#eea765");
      if (!(j % 3))
        for (let k of [-16, 12]) {
          box(x + k, yy - 5, 5, 11, wood);
          box(x + k + 1, yy - 5, 2, 9, "#c47d51");
          box(x + k, yy - 6, 5, 2, "#ffc67d");
        }
    }
  }
  dock(m, top - 15, 5);
  let sand = "#ffdf97";
  for (let j = top + 9; j < cy + ry - 5; j++) {
    let a = Math.min(
      bank(j) - 10,
      w * 0.35 * Math.sqrt(Math.max(0, 1 - ((j - cy) / (ry * 0.85)) ** 2)) +
        4 * Math.sin(j * 0.19) +
        r(3),
    );
    a = Math.max(11, a);
    box(m - a, j, 2 * a, 1, "#edbc6c");
    box(m - a + 2, j, 2 * a - 4, 1, "#fff0ab");
    box(m - a + 4, j, 2 * a - 8, 1, sand);
    for (let i = 0; i < a * 0.06; i++)
      box(m - a + r(2 * a), j, 1 + r(3), 1, r(2) ? "#fff1b3" : "#f4cc7c");
  }
  function flower(x, y) {
    let c = ["#fffbee", "#ff8382", "#ffabcb", "#fffceb"][r(4)];
    box(x, y, 1, 4, "#529e46");
    box(x - 2, y + 2, 2, 1, "#5baf43");
    box(x - 1, y - 2, 3, 5, c);
    box(x - 2, y - 1, 5, 3, c);
    box(x, y, 1, 1, "#ffb01f");
  }
  for (let i = 0; i < w * 1.6; i++) {
    let y = top + r(ry * 2 - 3),
      x = Math.round(m + (r(2) ? 1 : -1) * (bank(y) - r(31) - 1));
    if (ctx.getImageData(x, y, 1, 1).data[0] != 178) continue;
    box(x, y, 2 + r(3), 1, r(2) ? "#d3f66b" : "#85ce4e");
    if (!r(4)) box(x + 1, y - 1, 1, 2, "#77be52");
    if (!r(9)) flower(x, y);
  }
  function bush(x, y, k = 1) {
    for (let i = 0; i < k; i++) {
      let xx = x + r(16) - 8,
        yy = y + r(6);
      oval(xx, yy, 9, 6, "#277b54");
      oval(xx, yy - 2, 8, 6, "#46ad4e");
      oval(xx, yy - 4, 7, 5, "#79cf46");
      for (let j = 0; j < 6; j++)
        box(xx - 5 + r(10), yy - 7 + r(5), 3, 2, "#b3ea59");
    }
  }
  function fence(x, y, n) {
    for (let i = 0; i < n; i++) {
      let u = x + i * 12;
      let v = y + Math.abs(i - n / 2) * 2;
      for (let z of [-7, -3]) {
        box(u, v + z, 13, 3, "#935044");
        box(u, v + z, 13, 1, "#ffc06e");
      }
      box(u - 2, v - 11, 5, 14, wood);
      box(u - 1, v - 11, 3, 12, "#d78447");
      box(u - 2, v - 11, 5, 2, "#ffdb8d");
      box(u - 1, v - 9, 1, 8, "#f4a85d");
    }
  }
  let n = Math.round((w * 0.15) / 12);
  fence(m - 21 - n * 12, top + 12, n);
  fence(m + 13, top + 12, n);
  function palm(x, y, dir = 1, z = 1) {
    oval(x, y, 22, 5, "#538e524a");
    let xx = x;
    for (let i = 0; i < 61 * z; i++) {
      xx = x + dir * (Math.sin((i / 60 / z) * 2) * 13);
      let d = 5 - i / 27 / z;
      box(xx - d, y - i, d * 2, 1, "#69374a");
      box(xx - d + 1, y - i, d * 2 - 2, 1, i % 7 > 1 ? "#b4613e" : "#f3984d");
      box(xx - d + 1, y - i, 2, 1, "#ffaf52");
    }
    y -= 60 * z;
    function frond(l, a, b, side, p) {
      for (let j = 0; j < l * z; j++) {
        let t = j / l / z,
          tx = xx + j * side,
          ty = y + z * (b * t - a * 4 * t * (1 - t)),
          q = Math.sin(Math.PI * t),
          d = (1 + q * 11) * z;
        if (j % 7 == 0 && t > 0.38) d *= 0.48;
        box(tx, ty, 1, d + 2, "#145465");
        box(tx, ty, 1, d, p ? "#238953" : "#137c59");
        box(tx, ty, 1, d * 0.6, p ? "#68bf39" : "#23af5a");
        box(tx, ty, 1, d * 0.23 + 1, p ? "#b4dd3a" : "#65d647");
      }
    }
    for (let i of [-1, 1]) {
      frond(24, 13, -13, i, 0);
      frond(42, 10, 9, i, 1);
      frond(33, 13, 20, i, 0);
      frond(19, 6, 28, i, 1);
    }
    for (let i of [-5, 2]) {
      oval(xx + i, y + 9 + i / 2, 4, 5, "#68384a");
      oval(xx + i - 1, y + 7 + i / 2, 3, 3, "#b96632");
    }
  }
  for (let sign of [-1, 1]) {
    let x = m + sign * w * 0.344,
      y = top + h * 0.155;
    bush(x, y, 8);
    palm(x, y, -sign, Math.min(1.18, w / 390));
    bush(x + sign * 13, y + 10, 5);
    for (let j = 0; j < 8; j++) flower(x - 9 + r(18), y + r(14) + 5);
    let u = m + sign * w * 0.4,
      v = h * 0.79;
    bush(u, v, 12);
    palm(u, v, -sign, Math.min(0.76, w / 455));
    bush(u, v + 10, 6);
  }
  dock(m, h * 0.94, 9);
  for (let j = 0; j < 14; j++) {
    let x = r(w);
    if (Math.abs(x - m) < w * 0.24) continue;
    bush(x, h - r(5), 7);
  }
  if (night) {
    const tint = ctx.createLinearGradient(0, horizon - 38, 0, horizon + 10);
    tint.addColorStop(0, "#14105400");
    tint.addColorStop(1, "#10195c82");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      let x = r(w),
        y = horizon + r(h - horizon);
      oval(x, y, 3, 3, "#ffff9044");
      box(x, y, 1, 1, "#fffa9c");
    }
  }
}
