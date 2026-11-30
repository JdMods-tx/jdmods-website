import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StoryText from "@/components/StoryText";
import VehicleCard from "@/components/VehicleCard";
import VehicleGallery from "@/components/VehicleGallery";
import { getAllVehicles, getSettings, getVehicle } from "@/lib/sanity";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

const STATUS_LABEL = { available: "Available", incoming: "Incoming", sold: "Sold" } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await getVehicle(slug);
  if (!v) return { title: "Vehicle not found" };
  const bits = [v.year, v.title, v.engine, v.power].filter(Boolean).join(" · ");
  return {
    title: v.title,
    description: bits,
    openGraph: v.image ? { images: [v.image] } : undefined,
  };
}

export default async function VehiclePage({ params }: Props) {
  const { slug } = await params;
  const [v, settings, all] = await Promise.all([getVehicle(slug), getSettings(), getAllVehicles()]);
  if (!v) notFound();

  const more = all.filter((x) => x._id !== v._id && x.status !== "sold").slice(0, 3);

  const rows = [
    { label: "Chassis", value: v.chassis },
    { label: "Year", value: v.year ? String(v.year) : "" },
    { label: "Make", value: v.make ?? "" },
    { label: "Engine", value: v.engine ?? "" },
    { label: "Power", value: v.power ?? "" },
    { label: "Drivetrain", value: v.drivetrain ?? "" },
    { label: "Mileage", value: v.mileage ?? "" },
  ]
    .filter((r) => r.value)
    .concat(v.specs);

  const price =
    v.status === "sold" ? "Sold" : v.price ? `$${v.price.toLocaleString("en-US")}` : "Inquire for price";

  const canBuy = Boolean(v.paymentUrl) && v.status !== "sold";
  const { email, phone } = settings.contact;
  const subject = `Inquiry: ${v.title}${v.year ? ` (${v.year})` : ""}`;
  const body = `Hi JDMods,\n\nI'm interested in the ${v.title}${v.year ? ` (${v.year})` : ""}. Is it still available?\n\n`;
  const mailto = email
    ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    : null;

  return (
    <div className="vd">
      <Link href="/inventory" className="vd-back" data-cursor="Back">← Back to inventory</Link>

      <div className="vd-layout">
        <VehicleGallery images={v.gallery} title={v.title} chassis={v.chassis} />

        <aside className="vd-info">
          <span className={`vd-status ${v.status}`}>{STATUS_LABEL[v.status]}</span>
          <h1 className="vd-title">{v.title}</h1>
          <p className="vd-sub">{[v.chassis, v.year].filter(Boolean).join(" · ")}</p>
          <p className="vd-price">{price}</p>

          <dl className="vd-specs">
            {rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>

          <div className="vd-cta">
            {canBuy && (
              <a className="vd-btn" href={v.paymentUrl!} target="_blank" rel="noopener noreferrer" data-cursor="Pay">
                Buy now
              </a>
            )}
            {mailto && (
              <a className={canBuy ? "vd-btn alt" : "vd-btn"} href={mailto} data-cursor="Email">
                {v.status === "sold" ? "Ask about similar cars" : "Inquire about this car"}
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

      {v.story.length > 0 && (
        <section className="vd-story">
          <p className="eyebrow"><span>—</span> The story</p>
          <StoryText blocks={v.story} />
        </section>
      )}

      {more.length > 0 && (
        <section className="vd-more">
          <h2>More from the <em>garage</em></h2>
          <div className="inv-grid">
            {more.map((m, i) => (
              <VehicleCard key={m._id} v={m} i={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
