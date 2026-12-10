// Réglages du site : textes et sections. À modifier librement.

export const SITE = {
  name: "Superstes",
  tagline:
    "Rencontres, projections, images et sons autour du cinéma, de l'art contemporain et de l'archive",
  description:
    "Superstes est une association qui organise des rencontres et des projections, et publie des images et des sons autour du cinéma, de l'art contemporain et de l'archive. Elle tient aussi une carte interactive des archives audiovisuelles de la planète.",
  // TODO : remplacer par l'adresse e-mail réelle de l'association
  email: "contact@superstes.fr",
};

export type SectionId = "evenements" | "articles" | "images-et-son" | "carte";

export interface SectionDef {
  id: SectionId;
  title: string;
  href: string;
  // Image de la page d'accueil + effet au survol :
  //  - "mono"   : noir et blanc  -> couleurs
  //  - "bitmap" : bitmap (pixels) -> image normale
  image: string;
  effect: "mono" | "bitmap";
}

export const SECTIONS: SectionDef[] = [
  {
    id: "evenements",
    title: "Événements",
    href: "/evenements",
    image: "/images/home/evenements.svg",
    effect: "mono",
  },
  {
    id: "articles",
    title: "Articles",
    href: "/articles",
    image: "/images/home/articles.svg",
    effect: "bitmap",
  },
  {
    id: "images-et-son",
    title: "Images et son",
    href: "/images-et-son",
    image: "/images/home/images-et-son.svg",
    effect: "mono",
  },
  {
    id: "carte",
    title: "Carte interactive des archives audiovisuelles",
    href: "/carte",
    image: "/images/home/carte.svg",
    effect: "bitmap",
  },
];

export type ContentSection = "evenements" | "articles" | "images-et-son";
export const CONTENT_SECTIONS: ContentSection[] = ["evenements", "articles", "images-et-son"];

export interface ItemMeta {
  slug: string;
  title: string;
  date: string; // AAAA-MM-JJ
  // Champs facultatifs selon la section
  time?: string;
  place?: string;
  category?: string;
  kind?: "image" | "audio";
  file?: string;
  cover?: string;
  credit?: string;
  author?: string;
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions) {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  }).format(d);
}
