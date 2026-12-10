import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "../../lib/site";

export const metadata: Metadata = { title: "À propos" };

export default function InfoPage() {
  return (
    <div className="markdown">
      <p>
        <strong>{SITE.name}</strong> est une association qui organise régulièrement des rencontres et
        des projections, et publie des images et des sons en lien avec le cinéma, l&apos;art
        contemporain et l&apos;archive.
      </p>
      <h2>Ce que vous trouverez ici</h2>
      <ul>
        <li>
          <Link href="/evenements">Événements</Link> : les rencontres et projections à venir, et celles qui
          ont déjà eu lieu.
        </li>
        <li>
          <Link href="/articles">Articles</Link> : textes, notes de lecture et recherches.
        </li>
        <li>
          <Link href="/images-et-son">Images & sons</Link> : documents visuels et sonores.
        </li>
        <li>
          <Link href="/carte">Carte</Link> : la carte interactive des archives audiovisuelles, les institutions qui
          conservent la mémoire des images et des sons dans le monde.
        </li>
      </ul>
      <h2>Contact</h2>
      <p>
        Pour nous écrire, proposer une archive à ajouter à la carte ou signaler un lien mort :{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </p>
      <p style={{ fontSize: "13px", opacity: 0.6 }}>
        Fond de carte : © Mapbox, © OpenStreetMap contributors.
      </p>
    </div>
  );
}
