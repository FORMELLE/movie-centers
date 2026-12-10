"use client";

import { useEffect, useRef } from "react";

interface Props {
  src: string;
  effect: "mono" | "bitmap";
  alt?: string;
}

// Matrice de tramage de Bayer 8x8 (valeurs 0..63)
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

const CELL = 4; // taille d'un "pixel" bitmap à l'écran, en px
const INK = [242, 242, 242]; // pixels clairs
const PAPER = [11, 11, 12]; // pixels sombres

/**
 * Image plein cadre avec effet au survol de la colonne parente (.col) :
 *  - mono   : noir et blanc  -> couleurs
 *  - bitmap : image tramée 1 bit -> image normale
 * Les styles sont dans globals.css (.himg).
 */
export default function HoverImage({ src, effect, alt = "" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (effect !== "bitmap") return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const img = new Image();
    let raf = 0;
    let ready = false;

    const draw = () => {
      if (!ready) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;
      const cw = Math.max(1, Math.ceil(w / CELL));
      const ch = Math.max(1, Math.ceil(h / CELL));
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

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

      const data = ctx.getImageData(0, 0, cw, ch);
      const px = data.data;
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const i = (y * cw + x) * 4;
          const lum = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
          // léger contraste pour des aplats plus francs
          const v = Math.min(255, Math.max(0, (lum - 128) * 1.25 + 128));
          const on = v / 255 > (BAYER8[y % 8][x % 8] + 0.5) / 64;
          const c = on ? INK : PAPER;
          px[i] = c[0];
          px[i + 1] = c[1];
          px[i + 2] = c[2];
          px[i + 3] = 255;
        }
      }
      ctx.putImageData(data, 0, 0);
    };

    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };

    img.onload = () => {
      ready = true;
      schedule();
    };
    img.src = src;

    const ro = new ResizeObserver(schedule);
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [src, effect]);

  return (
    <div ref={wrapRef} className={`himg himg--${effect}`} aria-hidden={alt ? undefined : true}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="himg__img" src={src} alt={alt} loading="eager" />
      {effect === "bitmap" && <canvas ref={canvasRef} className="himg__bitmap" />}
    </div>
  );
}
