"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  src: string;
  alt?: string;
  /** false : l'image s'efface en fondu puis disparaît (l'animation s'arrête). */
  show?: boolean;
}

// ---------- Réglages de l'effet bitmap ----------
const CELL_CSS = 0.75; // taille d'un "pixel" du bitmap, en px CSS (converti en pixels physiques, minimum 1). Plus petit = plus fin.
const INK = [205, 205, 205]; // pixels clairs (gris doux, pas de blanc dur)
const PAPER = [0, 0, 0]; // pixels sombres
const FPS = 30; // images par seconde (plus haut = plus fluide)
const PERIOD_MS = 4500; // durée d'un fondu entre deux grains (plus grand = mouvement plus lent)
const PERIOD_REDUCED_MS = 12000; // si le visiteur a demandé "réduire les animations"
const MOTION = 0.2; // amplitude du grain animé (0 = trame fixe, 0.3 = très agité)

// Matrice de tramage de Bayer 8x8 (valeurs 0..63), convertie en seuils 0..255
const BAYER8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];
const BAYER_T = new Int16Array(64);
for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) BAYER_T[(y << 3) | x] = BAYER8[y][x] * 4 + 2;

// Tuile de bruit aléatoire. Le grain passe en fondu d'une tuile à la suivante : mouvement lent et continu.
const NOISE_N = 128;
function makeNoise() {
  const n = new Uint8Array(NOISE_N * NOISE_N);
  for (let i = 0; i < n.length; i++) n[i] = (Math.random() * 256) | 0;
  return n;
}

const pack = (c: number[]) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
const INK32 = pack(INK);
const PAPER32 = pack(PAPER);

/**
 * Image plein cadre en noir et blanc, affichée en bitmap très fin avec un léger grain animé.
 * Sur ordinateur, au survol de la colonne (.col), le bitmap disparaît en fondu (et l'animation
 * se met en pause) : on voit l'image nette. Sur téléphone, le bitmap reste visible.
 * Le composant n'existe que sur l'accueil : dès qu'on ouvre une rubrique, l'effet s'arrête.
 * Styles : globals.css (.himg).
 */
const FADE_OUT_MS = 600;

export default function HoverImage({ src, alt = "", show = true }: Props) {
  const [mounted, setMounted] = useState(show);
  useEffect(() => {
    if (show) {
      setMounted(true);
      return;
    }
    // on laisse le temps au fondu de se terminer avant de retirer l'image (et son animation)
    const t = window.setTimeout(() => setMounted(false), FADE_OUT_MS);
    return () => window.clearTimeout(t);
  }, [show]);
  return mounted ? <BitmapImage src={src} alt={alt} off={!show} /> : null;
}

function BitmapImage({ src, alt, off }: { src: string; alt: string; off: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let noiseA = makeNoise();
    let noiseB = makeNoise();
    let phase = 0; // 0..1 : avancement du fondu de A vers B
    const period = reduceMotion ? PERIOD_REDUCED_MS : PERIOD_MS;

    const img = new Image();
    let ctx: CanvasRenderingContext2D | null = null;
    let lum: Uint8Array | null = null;
    let imageData: ImageData | null = null;
    let u32: Uint32Array | null = null;
    let cw = 0;
    let ch = 0;
    let paused = false;
    let raf = 0;
    let last = 0;
    let resizeRaf = 0;

    // Calcule la géométrie et la luminance de l'image (à chaque redimensionnement)
    const layout = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h || !img.naturalWidth) return;
      const dpr = window.devicePixelRatio || 1;
      const cell = Math.max(1, Math.round(CELL_CSS * dpr)); // en pixels physiques
      cw = Math.max(1, Math.round((w * dpr) / cell));
      ch = Math.max(1, Math.round((h * dpr) / cell));
      canvas.width = cw;
      canvas.height = ch;
      ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // "object-fit: cover" à la main
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      let sx = 0;
      let sy = 0;
      if (ir > cr) {
        sw = img.naturalHeight * cr;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / cr;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

      const src = ctx.getImageData(0, 0, cw, ch).data;
      lum = new Uint8Array(cw * ch);
      for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
        lum[i] = (src[p] * 54 + src[p + 1] * 183 + src[p + 2] * 19) >> 8; // luminance 0..255
      }
      imageData = ctx.createImageData(cw, ch);
      u32 = new Uint32Array(imageData.data.buffer);
      renderFrame();
    };

    // Dessine une image du bitmap, avec un décalage aléatoire du grain
    const renderFrame = () => {
      if (!ctx || !lum || !imageData || !u32) return;
      const amp = MOTION * 255;
      const k = (phase * 256) | 0; // 0..256
      let i = 0;
      for (let y = 0; y < ch; y++) {
        const by = (y & 7) << 3;
        const ny = (y & (NOISE_N - 1)) * NOISE_N;
        for (let x = 0; x < cw; x++, i++) {
          let thr = BAYER_T[by | (x & 7)];
          const a = noiseA[ny + (x & (NOISE_N - 1))];
          const b = noiseB[ny + (x & (NOISE_N - 1))];
          thr += (((a + (((b - a) * k) >> 8)) - 128) * amp) >> 8;
          u32[i] = lum[i] > thr ? INK32 : PAPER32;
        }
      }
      ctx.putImageData(imageData, 0, 0);
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = t - last;
      if (dt < 1000 / FPS) return;
      last = t;
      if (paused) return;
      phase += Math.min(dt, 100) / period;
      if (phase >= 1) {
        phase -= 1;
        noiseA = noiseB;
        noiseB = makeNoise();
      }
      renderFrame();
    };

    img.onload = () => {
      layout();
      raf = requestAnimationFrame(loop);
    };
    img.src = src;

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(layout);
    });
    ro.observe(wrap);

    // Sur ordinateur : pause pendant le survol (l'image nette est affichée)
    const col = wrap.closest(".col");
    const onEnter = (e: Event) => {
      if ((e as PointerEvent).pointerType === "mouse") paused = true;
    };
    const onLeave = () => {
      paused = false;
    };
    col?.addEventListener("pointerenter", onEnter);
    col?.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
      col?.removeEventListener("pointerenter", onEnter);
      col?.removeEventListener("pointerleave", onLeave);
    };
  }, [src]);

  return (
    <div ref={wrapRef} className={`himg${off ? " himg--off" : ""}`} aria-hidden={alt ? undefined : true}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="himg__img" src={src} alt={alt} loading="eager" />
      <canvas ref={canvasRef} className="himg__bitmap" />
    </div>
  );
}
