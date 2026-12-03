"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import type { AnchorKey, Hotspot } from "./CarViewer";
import VehicleGallery from "./VehicleGallery";

const CarViewer = dynamic(() => import("./CarViewer"), {
  ssr: false,
  loading: () => <div className="vd-viewer" />,
});

export type StageRow = { label: string; value: string; anchor?: AnchorKey };

export default function VehicleStage({
  images,
  title,
  chassis,
  rows,
  head,
  actions,
}: {
  images: string[];
  title: string;
  chassis: string;
  rows: StageRow[];
  head: ReactNode;
  actions: ReactNode;
}) {
  const [tab, setTab] = useState<"3d" | "photos">("3d");
  const [active, setActive] = useState<number | null>(null);

  const hotspots: Hotspot[] = rows.flatMap((r, i) =>
    r.anchor ? [{ n: i + 1, key: r.anchor, label: r.label, value: r.value }] : [],
  );

  return (
    <div className="vd-layout">
      <div>
        <div className="vd-tabs">
          <button onClick={() => setTab("3d")} aria-pressed={tab === "3d"} data-cursor="3D">3D view</button>
          <button onClick={() => setTab("photos")} aria-pressed={tab === "photos"} data-cursor="Photos">
            Photos{images.length ? ` (${images.length})` : ""}
          </button>
        </div>
        {tab === "3d" ? (
          <>
            <CarViewer hotspots={hotspots} active={active} onActive={setActive} />
            <p className="vd-caption">
              Drag to rotate · Illustrative model, not this exact car. See Photos for the real vehicle.
            </p>
          </>
        ) : (
          <VehicleGallery images={images} title={title} chassis={chassis} />
        )}
      </div>

      <aside className="vd-info">
        {head}
        <dl className="vd-specs">
          {rows.map((r, i) => (
            <div
              key={i}
              className={active === i + 1 ? "on" : ""}
              onMouseEnter={() => r.anchor && setActive(i + 1)}
              onMouseLeave={() => setActive(null)}
            >
              <dt><b>{String(i + 1).padStart(2, "0")}</b>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        {actions}
      </aside>
    </div>
  );
}
