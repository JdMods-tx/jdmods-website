"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Part } from "@/lib/types";
import PartCard from "./PartCard";

type Status = "all" | Part["status"];

const STATUSES: { key: Status; label: string }[] = [
  { key: "all", label: "All" },
  { key: "available", label: "Available" },
  { key: "incoming", label: "Incoming" },
  { key: "sold", label: "Sold" },
];

export default function PartsGrid({ parts }: { parts: Part[] }) {
  const [status, setStatus] = useState<Status>("all");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(parts.map((p) => p.category).filter(Boolean))).sort(),
    [parts],
  );

  const counts = useMemo(() => {
    const c: Record<Status, number> = { all: parts.length, available: 0, incoming: 0, sold: 0 };
    for (const p of parts) c[p.status] += 1;
    return c;
  }, [parts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parts.filter((p) => {
      if (status !== "all" && p.status !== status) return false;
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      return [p.title, p.brand, p.partNumber, p.category, p.fits?.join(" ")]
        .some((f) => f?.toLowerCase().includes(q));
    });
  }, [parts, status, category, query]);

  const reset = () => {
    setStatus("all");
    setCategory("all");
    setQuery("");
  };

  return (
    <section className="inv">
      <div className="inv-bar">
        <div className="inv-tabs">
          {STATUSES.map((s) => (
            <button key={s.key} onClick={() => setStatus(s.key)} aria-pressed={status === s.key} data-cursor="Filter">
              {s.label}
              <small>{counts[s.key]}</small>
            </button>
          ))}
        </div>
        <input
          className="inv-search"
          type="search"
          placeholder="Search brand, part no., chassis"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search parts"
        />
      </div>

      {categories.length > 1 && (
        <div className="inv-chips">
          <button onClick={() => setCategory("all")} aria-pressed={category === "all"} data-cursor="Filter">All categories</button>
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} data-cursor="Filter">{c}</button>
          ))}
        </div>
      )}

      <p className="inv-count" aria-live="polite">
        Showing {filtered.length} of {parts.length}
      </p>

      <div className="inv-grid">
        <AnimatePresence mode="popLayout">
          {filtered.map((p, i) => (
            <motion.div
              key={p._id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
            >
              <PartCard p={p} i={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="inv-empty">
          <p>No parts match those filters.</p>
          <button onClick={reset}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
