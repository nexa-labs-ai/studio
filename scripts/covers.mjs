import sharp from "sharp";
// Original layered landscapes, drawn at print resolution and textured before export.
let seed = 6712;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const paints = [
  [
    "#f38570",
    "#ffcf97",
    "#ffebba",
    "#eb8864",
    "#dc6251",
    "#a9453c",
    "#572f36",
    "#251f2d",
  ],
  [
    "#5cacc9",
    "#e2f4d5",
    "#fffcd7",
    "#8cb9aa",
    "#549491",
    "#357b79",
    "#185358",
    "#0e343d",
  ],
  [
    "#6756b2",
    "#ffbdac",
    "#fff3d7",
    "#b990d4",
    "#846aba",
    "#5b4a99",
    "#373468",
    "#201d42",
  ],
];
for (const [index, c] of paints.entries()) {
  let out =
    '<svg width="1800" height="600" viewBox="0 0 900 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="' +
    c[0] +
    '"/><stop offset=".79" stop-color="' +
    c[1] +
    '"/></linearGradient></defs><rect width="900" height="300" fill="url(#sky)"/>';
  function path(d, color, opacity = 1) {
    out +=
      '<path d="' + d + '" fill="' + color + '" opacity="' + opacity + '"/>';
  }
  function circle(x, y, r, col, alpha = 1) {
    out +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r +
      '" opacity="' +
      alpha +
      '" fill="' +
      col +
      '"/>';
  }
  function line(x, y, a, b, w, color) {
    out +=
      '<path d="M' +
      x +
      " " +
      y +
      "L" +
      a +
      " " +
      b +
      '" stroke="' +
      color +
      '" stroke-width="' +
      w +
      '"/>';
  }
  function jag(a, b, z, n = 1) {
    if (b[0] - a[0] < 2) return [a];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (rand() - 0.5) * z];
    return [...jag(a, m, z * 0.62), ...jag(m, b, z * 0.62)];
  }
  function pine(x, y, h, col) {
    let d = "M" + x + " " + (y - h);
    for (let i = 1; i <= 24; i++)
      d +=
        " L" +
        (x - (h * (0.02 + rand() * 0.1) * i) / 24) +
        " " +
        (y - h + (h * i) / 24);
    for (let i = 24; i > 0; i--)
      d +=
        " L" +
        (x + (h * (0.02 + rand() * 0.1) * i) / 24) +
        " " +
        (y - h + (h * i) / 24);
    path(d, col);
    line(x, y, x, y + h * 0.12, h * 0.021, col);
  }
  function ridge(ys, color, rough = 15, trees = 0) {
    const p = ys.map((y, i) => [(i * 900) / (ys.length - 1), y]);
    let pts = p.slice(1).flatMap((b, i) => jag(p[i], b, rough));
    pts.push(p.at(-1));
    path("M0 315L" + pts.join("L") + "L900 315Z", color);
    if (trees)
      pts.forEach(([x, y]) => {
        if (rand() > 0.36) pine(x, y + 3, trees * (0.15 + rand() ** 3), color);
      });
  }
  if (index === 2) {
    for (let i = 0; i < 145; i++)
      circle(rand() * 900, rand() * 155, 0.4 + rand() * 1.1, "white", rand());
    for (let [x, y] of [
      [251, 54],
      [560, 89],
      [775, 36],
      [484, 25],
    ]) {
      path(
        "M" + x + " " + y + "l1 6 5 1 -5 1 -1 6 -1 -6 -5 -1 5 -1Z",
        "#fffbea",
      );
    }
    circle(623, 120, 78, c[2], 0.86);
    out +=
      '<path d="M555 99 Q645 75 744 70 C837 66 481 188 502 156 Q506 147 547 130 C500 156 490 170 665 113 Q821 61 555 99" fill="#fff1dc"/>';
  } else {
    if (!index) circle(603, 126, 81, c[2]);
    for (let i = 0; i < 16; i++) {
      let x = rand() * 1040 - 100,
        y = rand() * 132 + 33,
        w = rand() * 200 + 40;
      let points = jag([x, y], [x + w, y], 10);
      path(
        "M" +
          points
            .map(([a, b]) => [
              a,
              b - Math.sin(((a - x) * Math.PI) / w) ** 2 * rand() * 6,
            ])
            .join("L") +
          "Z",
        c[2],
        0.55,
      );
    }
  }
  if (!index) {
    ridge(
      [98, 128, 166, 144, 168, 130, 170, 183, 174, 143, 128, 105],
      c[3],
      30,
    );
    ridge([170, 146, 121, 153, 168, 194, 181, 175, 135, 121, 143], c[4], 24);
    ridge([103, 131, 156, 181, 182, 207, 222, 202, 187, 164, 143], c[5], 16, 9);
    ridge(
      [231, 233, 225, 228, 241, 232, 211, 212, 191, 175, 156],
      c[6],
      12,
      20,
    );
    ridge(
      [165, 191, 222, 224, 254, 270, 303, 315, 304, 264, 235],
      c[7],
      17,
      33,
    );
    for (let i = 0; i < 23; i++) {
      let x = rand() * 201;
      pine(x, 201 + x * 0.33, rand() * 114 * (1 - x / 280) + 33, c[7]);
    }
    for (let i = 0; i < 8; i++)
      pine(835 + rand() * 70, 316, rand() * 119, c[7]);
  } else if (index === 1) {
    for (let [x, y, s] of [
      [650, 96, 1],
      [744, 104, 0.63],
      [140, 89, 1],
      [90, 82, 0.6],
      [36, 78, 1.5],
      [536, 134, 0.5],
      [834, 103, 1.1],
    ]) {
      for (let j = 0; j < 70; j++) {
        let k = rand() - 0.5;
        circle(
          x + k * 165 * s,
          y - (0.5 - Math.abs(k)) * rand() * 95 * s,
          6 + rand() * 16 * s,
          "#fffde6",
          0.28,
        );
      }
    }
    ridge([142, 126, 145, 134, 167, 154, 116, 136, 99], c[3], 24);
    ridge([131, 134, 154, 165, 175, 188, 146, 150, 119], c[4], 15);
    ridge([210, 193, 179, 172, 184, 211, 214, 184, 157], c[5], 12, 5);
    function wind(x, y, h, deg) {
      path("M" + x + " " + y + "l-2.5 0 1.5 -" + h + "h2l2 " + h, c[2]);
      circle(x, y - h, 3, c[2]);
      for (let i = 0; i < 3; i++)
        out +=
          '<path transform="translate(' +
          x +
          " " +
          (y - h) +
          ") rotate(" +
          (deg + i * 120) +
          ") scale(" +
          h / 90 +
          ')" fill="' +
          c[2] +
          '" d="M0 0L-3 -21L0 -77L2 -14Z"/>';
    }
    wind(311, 186, 96, 22);
    wind(433, 203, 65, 39);
    wind(528, 216, 54, 46);
    ridge([269, 257, 232, 229, 217, 196, 174, 167, 158], c[6], 10, 6);
    ridge([192, 217, 219, 243, 267, 278, 280, 249, 230], c[7], 13, 19);
    for (let i = 0; i < 14; i++)
      pine(800 + rand() * 100, 277, rand() * 113, c[7]);
  } else {
    ridge([145, 143, 166, 148, 122, 164, 178, 164, 159, 127, 104], c[3], 33);
    ridge([121, 148, 142, 151, 184, 200, 194, 211, 181, 157, 163], c[4], 29);
    ridge([196, 173, 170, 213, 239, 226, 228, 180, 153, 140, 75], c[5], 21);
    ridge([97, 145, 171, 202, 219, 267, 274, 232, 208, 176, 147], c[6], 27);
    ridge([128, 190, 224, 258, 247, 297, 308, 289, 258, 199, 178], c[7], 24, 6);
    for (let x of [192, 206, 220]) {
      line(x - 8, 242, x + 5, 135, 5, c[7]);
      line(x + 12, 242, x + 4, 135, 4, c[7]);
    }
    path(
      "M180 140h52v15h-52z M173 139l32 -20 34 20z M177 154h59v4h-59z M202 120v-19h2v19Z",
      c[7],
    );
    for (let i = 0; i < 5; i++)
      path("M" + (184 + 9 * i) + " 142h6v8h-6z", c[1]);
    line(184, 207, 224, 158, 3, c[7]);
    line(188, 158, 228, 207, 3, c[7]);
  }
  if (index !== 2)
    for (let i = 0; i < 6; i++) {
      let x = (index ? 612 : 303) + rand() * 138,
        y = 48 + rand() * 51;
      out +=
        '<path transform="translate(' +
        x +
        " " +
        y +
        ") rotate(" +
        (rand() * 30 - 15) +
        ") scale(" +
        (rand() * 0.8 + 0.45) +
        ')" d="M-12 -5Q-3 -6 0 0Q3 -7 12 -6Q6 -5 0 3Q-4 -3 -12 -5" fill="' +
        c[7] +
        '"/>';
    }
  const { data, info } = await sharp(Buffer.from(out + "</svg>"))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let n = 0; n < data.length; n += 3) {
    const noise = (rand() + rand() - 1) * 23;
    for (let j = 0; j < 3; j++)
      data[n + j] = Math.min(255, Math.max(0, data[n + j] + noise));
  }
  await sharp(data, { raw: info })
    .resize(1200)
    .webp({ quality: 91 })
    .toFile("public/cover" + index + ".webp");
}
