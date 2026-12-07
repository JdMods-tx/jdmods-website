"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring } from "framer-motion";
import type { Part, PartCondition } from "@/lib/types";

const STATUS_LABEL = { available: "Available", incoming: "Incoming", sold: "Sold" } as const;

const CONDITION_LABEL: Record<PartCondition, string> = {
  new: "New",
  used: "Used",
  refurbished: "Refurbished",
};

export default function PartCard({ p, i }: { p: Part; i: number }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });

  const fits = p.fits?.filter(Boolean).join(" · ");

  return (
    <motion.div data-card style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }} className="card-wrap"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
      }}
      onMouseLeave={() => { rx.set(0); ry.set(0); }}
    >
      <Link href={`/parts/${p.slug}`} className={`vcard ${p.status}`} data-cursor="View">
        <div className="vcard-media">
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image} alt={p.title} loading="lazy" />
          ) : (
            <div className="vcard-ph"><span>{p.brand ?? p.category}</span></div>
          )}
          <em className="badge">{STATUS_LABEL[p.status]}</em>
          <b className="idx">{String(i + 1).padStart(2, "0")}</b>
        </div>
        <div className="vcard-body">
          <h3>{p.title}</h3>
          <dl>
            {p.brand && <div><dt>Brand</dt><dd>{p.brand}</dd></div>}
            {p.partNumber && <div><dt>Part no.</dt><dd>{p.partNumber}</dd></div>}
            <div><dt>Condition</dt><dd>{CONDITION_LABEL[p.condition]}</dd></div>
            {fits && <div><dt>Fits</dt><dd>{fits}</dd></div>}
            {p.year && <div><dt>Year</dt><dd>{p.year}</dd></div>}
          </dl>
          <span className="vcard-price">{p.price ? `$${p.price.toLocaleString("en-US")}` : "Inquire"} <i>→</i></span>
        </div>
      </Link>
    </motion.div>
  );
}
