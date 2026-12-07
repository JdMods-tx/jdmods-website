import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PartCard from "@/components/PartCard";
import StoryText from "@/components/StoryText";
import VehicleGallery from "@/components/VehicleGallery";
import { getAllParts, getPart, getSettings } from "@/lib/sanity";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

const STATUS_LABEL = { available: "Available", incoming: "Incoming", sold: "Sold" } as const;

const CONDITION_LABEL = { new: "New", used: "Used", refurbished: "Refurbished" } as const;

type Row = { label: string; value: string };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPart(slug);
  if (!p) return { title: "Part not found" };
  const bits = [p.brand, p.category, p.year, ...(p.fits ?? [])].filter(Boolean).join(" · ");
  return {
    title: p.title,
    description: bits,
    openGraph: p.image ? { images: [p.image] } : undefined,
  };
}

export default async function PartPage({ params }: Props) {
  const { slug } = await params;
  const [p, settings, all] = await Promise.all([getPart(slug), getSettings(), getAllParts()]);
  if (!p) notFound();

  const more = all
    .filter((x) => x._id !== p._id && x.status !== "sold")
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 3);

  const rows: Row[] = ([
    { label: "Category", value: p.category },
    { label: "Brand", value: p.brand ?? "" },
    { label: "Part number", value: p.partNumber ?? "" },
    { label: "Condition", value: CONDITION_LABEL[p.condition] },
    { label: "Year", value: p.year ? String(p.year) : "" },
    { label: "Fits", value: p.fits?.filter(Boolean).join(" · ") ?? "" },
    { label: "Origin", value: p.origin ?? "" },
  ] satisfies Row[])
    .filter((r) => r.value)
    .concat(p.specs);

  const price =
    p.status === "sold" ? "Sold" : p.price ? `$${p.price.toLocaleString("en-US")}` : "Inquire for price";

  const canBuy = Boolean(p.paymentUrl) && p.status !== "sold";
  const { email, phone } = settings.contact;
  const subject = `Part inquiry: ${p.title}${p.partNumber ? ` (${p.partNumber})` : ""}`;
  const body = `Hi JDMods,\n\nI'm interested in the ${p.title}${p.partNumber ? ` (${p.partNumber})` : ""}. Is it still available?\n\n`;
  const mailto = email
    ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : null;

  return (
    <div className="vd">
      <Link href="/parts" className="vd-back" data-cursor="Back">← Back to parts</Link>

      <div className="vd-layout">
        <div>
          <VehicleGallery
            images={p.gallery}
            title={p.title}
            chassis={p.partNumber ?? p.category}
          />
        </div>

        <aside className="vd-info">
          <span className={`vd-status ${p.status}`}>{STATUS_LABEL[p.status]}</span>
          <h1 className="vd-title">{p.title}</h1>
          <p className="vd-sub">
            {[p.brand, p.category, p.year].filter(Boolean).join(" · ")}
          </p>
          <p className="vd-price">{price}</p>

          <dl className="vd-specs">
            {rows.map((r, i) => (
              <div key={i}>
                <dt><b>{String(i + 1).padStart(2, "0")}</b>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>

          <div className="vd-cta">
            {canBuy && (
              <a className="vd-btn" href={p.paymentUrl!} target="_blank" rel="noopener noreferrer" data-cursor="Pay">
                Buy now
              </a>
            )}
            {mailto && (
              <a className={canBuy ? "vd-btn alt" : "vd-btn"} href={mailto} data-cursor="Email">
                {p.status === "sold" ? "Ask about similar parts" : "Inquire about this part"}
              </a>
            )}
            {phone && (
              <a className="vd-btn alt" href={`tel:${phone}`} data-cursor="Call">
                Call {phone}
              </a>
            )}
          </div>
        </aside>
      </div>

      {p.description.length > 0 && (
        <section className="vd-story">
          <p className="eyebrow"><span>—</span> What it is</p>
          <StoryText blocks={p.description} />
        </section>
      )}

      {more.length > 0 && (
        <section className="vd-more">
          <h2>More JDM <em>hardware</em></h2>
          <div className="inv-grid">
            {more.map((m, i) => (
              <PartCard key={m._id} p={m} i={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
