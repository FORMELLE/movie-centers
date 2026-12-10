import { CONTENT_SECTIONS, SECTIONS } from "../../lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return CONTENT_SECTIONS.map((section) => ({ section }));
}

export function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  return params.then(({ section }) => ({
    title: SECTIONS.find((s) => s.id === section)?.title,
  }));
}

// La liste est affichée par le composant Shell (colonne ouverte).
export default function SectionIndex() {
  return null;
}
