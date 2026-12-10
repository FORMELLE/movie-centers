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
const BLACK_POINT = 0.045; // en dessous : noir pur (0 à 1). Les valeurs de la carte de nuit sont très basses.
const WHITE_POINT = 0.17; // au dessus : blanc pur
const GAMMA = 1.25; // > 1 assombrit les gris moyens (plus de contraste), < 1 les éclaircit
const WARM = 0.0; // 0 = gris neutre ; 0.05 = très léger ton chaud sur les blancs

function grade(r, g, b) {
  // luminance perçue (les couleurs sont d'abord ramenées en gris)
  const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  let t = (L - BLACK_POINT) / (WHITE_POINT - BLACK_POINT);
  t = Math.min(1, Math.max(0, t));
  t = Math.pow(t, GAMMA);
  const v = t * 255;
  return [Math.min(255, v * (1 + WARM)), v, Math.max(0, v * (1 - WARM))];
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
