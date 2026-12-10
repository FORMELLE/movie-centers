import { notFound } from "next/navigation";
import { getItem, getSlugs } from "../../../lib/content";
import { CONTENT_SECTIONS, formatDate, type ContentSection } from "../../../lib/site";

export const dynamicParams = false;

type Params = { section: string; slug: string };

export function generateStaticParams() {
  return CONTENT_SECTIONS.flatMap((section) =>
    getSlugs(section).map((slug) => ({ section, slug }))
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { section, slug } = await params;
  if (!CONTENT_SECTIONS.includes(section as ContentSection)) return {};
  const { meta } = await getItem(section as ContentSection, slug);
  return { title: meta.title };
}

export default async function EntryPage({ params }: { params: Promise<Params> }) {
  const { section, slug } = await params;
  if (!CONTENT_SECTIONS.includes(section as ContentSection)) notFound();

  const { meta, contentHtml } = await getItem(section as ContentSection, slug);
  const isEvent = section === "evenements";

  return (
    <article className="entry">
      <h1 className="entry__title">{meta.title}</h1>
      <div className="entry__meta">
        <span className={`tag${isEvent ? " tag--accent" : ""}`}>{formatDate(meta.date)}</span>
        {meta.time && <span className="tag">{meta.time}</span>}
        {meta.place && <span className="tag">{meta.place}</span>}
        {meta.category && <span className="tag">{meta.category}</span>}
        {meta.author && <span className="tag">{meta.author}</span>}
      </div>

      {section === "images-et-son" && meta.file && (
        <figure className="entry__media">
          {meta.kind === "audio" ? (
            <>
              {meta.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={meta.cover} alt="" />
              )}
              <audio controls preload="none" src={meta.file} />
            </>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={meta.file} alt={meta.title} />
          )}
          {meta.credit && <figcaption className="entry__credit">{meta.credit}</figcaption>}
        </figure>
      )}

      <div className="markdown" dangerouslySetInnerHTML={{ __html: contentHtml }} />
    </article>
  );
}
