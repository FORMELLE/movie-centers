"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import HoverImage from "./HoverImage";
import {
  SECTIONS,
  SITE,
  formatDate,
  type ContentSection,
  type ItemMeta,
  type SectionDef,
} from "../lib/site";

type MetaBySection = Record<ContentSection, ItemMeta[]>;

interface ShellProps {
  meta: MetaBySection;
  buildDate: string; // AAAA-MM-JJ, date du build (valeur de départ avant hydratation)
  children: ReactNode;
}

const shortDate = (iso: string) =>
  formatDate(iso, { day: "numeric", month: "short", year: "numeric" });

function Icon({ open }: { open: boolean }) {
  return (
    <span className="icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="24" height="24">
        <path
          d={open ? "M7 7l10 10M17 7L7 17" : "M12 6v12M6 12h12"}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </span>
  );
}

function Pill({ href, title, meta }: { href: string; title: string; meta?: string }) {
  return (
    <Link href={href} className="pill pill--item">
      <span className="pill__title">{title}</span>
      {meta && <span className="pill__meta">{meta}</span>}
    </Link>
  );
}

function EventsList({ items, today }: { items: ItemMeta[]; today: string }) {
  const upcoming = items.filter((i) => i.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1));
  const past = items.filter((i) => i.date < today);
  const label = (i: ItemMeta) => [shortDate(i.date), i.place].filter(Boolean).join(" · ");
  return (
    <>
      <h2 className="group-title">À venir</h2>
      {upcoming.length === 0 && <p className="empty">Aucun événement programmé pour le moment.</p>}
      <div className="pills">
        {upcoming.map((i) => (
          <Pill key={i.slug} href={`/evenements/${i.slug}`} title={i.title} meta={label(i)} />
        ))}
      </div>
      <h2 className="group-title">Passés</h2>
      {past.length === 0 && <p className="empty">Aucun événement passé.</p>}
      <div className="pills">
        {past.map((i) => (
          <Pill key={i.slug} href={`/evenements/${i.slug}`} title={i.title} meta={label(i)} />
        ))}
      </div>
    </>
  );
}

function ArticlesList({ items }: { items: ItemMeta[] }) {
  return (
    <div className="pills">
      {items.length === 0 && <p className="empty">Aucun article pour le moment.</p>}
      {items.map((i) => (
        <Pill key={i.slug} href={`/articles/${i.slug}`} title={i.title} meta={shortDate(i.date)} />
      ))}
    </div>
  );
}

function MediaGrid({ items }: { items: ItemMeta[] }) {
  if (items.length === 0) return <p className="empty">Rien à voir ni à entendre pour le moment.</p>;
  return (
    <div className="grid">
      {items.map((i) => {
        const thumb = i.cover || (i.kind === "image" ? i.file : undefined);
        return (
          <Link key={i.slug} href={`/images-et-son/${i.slug}`} className="tile">
            <span className={`tile__frame${thumb ? "" : " tile__frame--audio"}`}>
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" loading="lazy" />
              ) : (
                <span className="tile__wave" aria-hidden="true">
                  {Array.from({ length: 24 }, (_, k) => (
                    <i key={k} style={{ height: `${20 + ((k * 37) % 70)}%` }} />
                  ))}
                </span>
              )}
              <span className="tile__kind">{i.kind === "audio" ? "Son" : "Image"}</span>
            </span>
            <span className="tile__title">{i.title}</span>
            <span className="tile__meta">{shortDate(i.date)}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default function Shell({ meta, buildDate, children }: ShellProps) {
  const pathname = (usePathname() || "/").replace(/\/+$/, "") || "/";
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];
  const isInfo = first === "info";
  const active: SectionDef | undefined = SECTIONS.find((s) => s.id === first);
  const isHome = !active && !isInfo;
  const isDetail = !!active && active.id !== "carte" && segments.length > 1;

  // Les événements "à venir / passés" se calculent à la date du visiteur
  const [today, setToday] = useState(buildDate);
  useEffect(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    setToday(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  }, []);

  function renderBody(section: SectionDef) {
    if (section.id === "carte") return children;
    if (isDetail) {
      return (
        <>
          <Link href={section.href} className="pill pill--back">
            ← {section.title}
          </Link>
          {children}
        </>
      );
    }
    const items = meta[section.id as ContentSection];
    if (section.id === "evenements") return <EventsList items={items} today={today} />;
    if (section.id === "articles") return <ArticlesList items={items} />;
    return <MediaGrid items={items} />;
  }

  return (
    <div className="shell">
      <header className="header">
        <h1 className="header__name">
          <Link href="/">{SITE.name}</Link>
        </h1>
        <p className="header__tagline">{SITE.tagline}</p>
        <nav aria-label="Informations">
          <Link href="/info" className="pill pill--accent" aria-current={isInfo ? "page" : undefined}>
            Info
          </Link>
        </nav>
      </header>

      <main className={`cols${isHome ? " cols--home" : ""}`}>
        {isInfo ? (
          <section className="info">
            <div className="info__head">
              <h2 className="col__title">À propos</h2>
              <Link href="/" className="info__close" aria-label="Fermer">
                <Icon open />
              </Link>
            </div>
            <div className="col__body">{children}</div>
          </section>
        ) : (
          SECTIONS.map((section) => {
            const isActive = active?.id === section.id;
            return (
              <section
                key={section.id}
                className={`col${isActive ? " is-active" : ""}${section.id === "carte" ? " col--map" : ""}`}
                aria-label={section.title}
              >
                <HoverImage src={section.image} show={isHome} />
                {isHome && (
                  // Sur l'accueil, toute la colonne (l'image) est cliquable, pas seulement le "+"
                  <Link href={section.href} className="col__cover" aria-hidden="true" tabIndex={-1} />
                )}
                <Link
                  href={isActive ? "/" : section.href}
                  className="col__head"
                  aria-label={isActive ? `Fermer ${section.title}` : `Ouvrir ${section.title}`}
                >
                  <h2 className="col__title">
                    <span>{section.title}</span>
                  </h2>
                  <Icon open={isActive} />
                </Link>
                {isActive && (
                  <div className={`col__body${section.id === "carte" ? " col__body--map" : ""}`}>
                    {renderBody(section)}
                  </div>
                )}
              </section>
            );
          })
        )}
      </main>

      <footer className="footer">
        <Link href="/" className="footer__logo" aria-label={`${SITE.name} — accueil`}>
          <svg viewBox="0 0 48 24" width="48" height="24" aria-hidden="true">
            <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3.6" fill="currentColor" />
            <circle cx="36" cy="12" r="10.5" fill="currentColor" />
            <path d="M28 18L44 6" stroke="#000000" strokeWidth="2.2" />
          </svg>
        </Link>
        <nav className="footer__links" aria-label="Pied de page">
          <Link href="/info" className="pill">
            À propos
          </Link>
          <a
            className="pill"
            href={`mailto:${SITE.email}?subject=${encodeURIComponent("Proposer une archive pour la carte")}`}
          >
            Proposer une archive
          </a>
          <a className="pill" href={`mailto:${SITE.email}`}>
            Contact
          </a>
        </nav>
      </footer>
    </div>
  );
}
