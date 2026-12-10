// Génère superstes-lut.png : LUT 3D (32x32x32, 1024x32 px) pour le "Color theme > Custom"
// du style Mapbox Standard. Format identique au fichier neutral.png de Mapbox :
//   x = tranche(B) * 32 + R,  y = G,  valeur d'un niveau i = round(i * 255 / 31).
//
// Usage :  node mapbox/make-lut.cjs        (puis importer mapbox/superstes-lut.png dans Mapbox Studio)
// Pour changer le rendu, modifiez les réglages ci-dessous et relancez.
const sharp = require("sharp");
const path = require("path");

const N = 32;

// ---- Réglages du rendu ----
// Rendu volontairement très plat : presque aucune nuance de gris.
//  - tons très sombres  -> noir
//  - tons de terre      -> UN seul gris (LAND_LEVEL), sans relief ni massifs
//  - tons clairs (frontières, lignes) -> blanc
const FLOOR = 0.02; // en dessous : noir pur
const KNEE = 0.05; // au dessus : la terre est d'un gris uniforme
const LAND_LEVEL = 0.58; // gris de la terre (0 = noir, 1 = blanc)
const LINE_START = 0.2; // à partir d'ici : on monte vers le blanc (frontières)
const LINE_END = 0.4;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function grade(r, g, b) {
  const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const v = Math.max(smooth(FLOOR, KNEE, L) * LAND_LEVEL, smooth(LINE_START, LINE_END, L)) * 255;
  return [v, v, v];
}

const buf = Buffer.alloc(N * N * N * 3);
for (let s = 0; s < N; s++) {
  for (let y = 0; y < N; y++) {
    for (let u = 0; u < N; u++) {
      const r = Math.round((u * 255) / (N - 1));
      const g = Math.round((y * 255) / (N - 1));
      const b = Math.round((s * 255) / (N - 1));
      const [R, G, B] = grade(r, g, b);
      const i = (y * (N * N) + (s * N + u)) * 3;
      buf[i] = Math.round(R);
      buf[i + 1] = Math.round(G);
      buf[i + 2] = Math.round(B);
    }
  }
}

sharp(buf, { raw: { width: N * N, height: N, channels: 3 } })
  .png({ compressionLevel: 9 })
  .toFile(path.join(__dirname, "superstes-lut.png"))
  .then((info) => console.log("LUT écrite :", info.width + "x" + info.height, info.size + " octets"));
