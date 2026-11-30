"use client";

import { useState } from "react";

const src = (url: string, w: number) => `${url}?w=${w}&auto=format`;

export default function VehicleGallery({
  images,
  title,
  chassis,
}: {
  images: string[];
  title: string;
  chassis: string;
}) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="vd-gallery">
        <div className="vd-main">
          <div className="vcard-ph"><span>{chassis}</span></div>
        </div>
      </div>
    );
  }

  return (
    <div className="vd-gallery">
      <div className="vd-main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(images[active], 2000)} alt={`${title}, photo ${active + 1}`} />
      </div>
      {images.length > 1 && (
        <div className="vd-thumbs">
          {images.map((u, i) => (
            <button
              key={u + i}
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              aria-label={`Show photo ${i + 1}`}
              data-cursor="View"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src(u, 300)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
