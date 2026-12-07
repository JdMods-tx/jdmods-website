import { createClient } from "next-sanity";
import { cache } from "react";
import { fallbackParts, fallbackSettings, fallbackVehicles } from "./fallback";
import type { Part, PartDetail, SiteSettings, Vehicle, VehicleDetail } from "./types";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

const client = projectId
  ? createClient({ projectId, dataset, apiVersion: "2025-01-01", useCdn: true })
  : null;

async function load<T>(query: string, fallback: T, params: Record<string, string> = {}): Promise<T> {
  if (!client) return fallback;
  try {
    const res = await client.fetch<T>(query, params, { next: { revalidate: 60 } });
    if (res == null || (Array.isArray(res) && res.length === 0)) return fallback;
    return res;
  } catch {
    return fallback;
  }
}

const VEHICLE_FIELDS = `
  _id, title, "slug": slug.current, chassis, year, make, engine, power,
  drivetrain, status, price,
  "image": gallery[0].asset->url + "?w=1400&auto=format"`;

export const getFeaturedVehicles = cache(() =>
  load<Vehicle[]>(
    `*[_type == "vehicle" && featured == true] | order(_createdAt desc)[0...8]{${VEHICLE_FIELDS}}`,
    fallbackVehicles,
  ),
);

export const getAllVehicles = cache(() =>
  load<Vehicle[]>(
    `*[_type == "vehicle"] | order(_createdAt desc){${VEHICLE_FIELDS}}`,
    fallbackVehicles,
  ),
);

const VEHICLE_DETAIL = `*[_type == "vehicle" && slug.current == $slug][0]{
  _id, title, "slug": slug.current, chassis, year, make, engine, power,
  drivetrain, mileage, status, price, paymentUrl,
  "image": gallery[0].asset->url + "?w=1400&auto=format",
  "gallery": gallery[].asset->url,
  story,
  specs[]{label, value}
}`;

export const getVehicle = cache(async (slug: string): Promise<VehicleDetail | null> => {
  const v = await load<Partial<VehicleDetail> | null>(VEHICLE_DETAIL, null, { slug });
  if (v) {
    return {
      ...v,
      gallery: v.gallery ?? [],
      story: v.story ?? [],
      specs: (v.specs ?? []).filter((s) => s.label && s.value),
    } as VehicleDetail;
  }
  // Placeholder cars only resolve while the whole site is still showing placeholders.
  const all = await getAllVehicles();
  const ph = all === fallbackVehicles ? fallbackVehicles.find((x) => x.slug === slug) : undefined;
  return ph ? { ...ph, gallery: [], story: [], specs: [] } : null;
});

const PART_FIELDS = `
  _id, title, "slug": slug.current, category, brand, partNumber,
  condition, status, year, fits, origin, price,
  "image": gallery[0].asset->url + "?w=1400&auto=format"`;

export const getFeaturedParts = cache(() =>
  load<Part[]>(
    `*[_type == "part" && featured == true] | order(_createdAt desc)[0...8]{${PART_FIELDS}}`,
    fallbackParts,
  ),
);

export const getAllParts = cache(() =>
  load<Part[]>(
    `*[_type == "part"] | order(_createdAt desc){${PART_FIELDS}}`,
    fallbackParts,
  ),
);

const PART_DETAIL = `*[_type == "part" && slug.current == $slug][0]{
  _id, title, "slug": slug.current, category, brand, partNumber,
  condition, status, year, fits, origin, price, paymentUrl,
  "image": gallery[0].asset->url + "?w=1400&auto=format",
  "gallery": gallery[].asset->url,
  description,
  specs[]{label, value}
}`;

export const getPart = cache(async (slug: string): Promise<PartDetail | null> => {
  const p = await load<Partial<PartDetail> | null>(PART_DETAIL, null, { slug });
  if (p) {
    return {
      ...p,
      gallery: p.gallery ?? [],
      description: p.description ?? [],
      specs: (p.specs ?? []).filter((s) => s.label && s.value),
    } as PartDetail;
  }
  // Placeholder parts only resolve while the whole site is still showing placeholders.
  const all = await getAllParts();
  const ph = all === fallbackParts ? fallbackParts.find((x) => x.slug === slug) : undefined;
  return ph ?? null;
});

export const getSettings = cache(async () => {
  const s = await load<Partial<SiteSettings> | null>(
    `*[_type == "siteSettings"][0]{
      tagline, "heroImage": heroImage.asset->url + "?w=2400&auto=format",
      stats[]{label, value, suffix}, marquee,
      contact, socials[]{label, url}
    }`,
    null,
  );
  return {
    ...fallbackSettings,
    ...(s ?? {}),
    stats: s?.stats?.length ? s.stats : fallbackSettings.stats,
    marquee: s?.marquee?.length ? s.marquee : fallbackSettings.marquee,
    contact: { ...fallbackSettings.contact, ...(s?.contact ?? {}) },
    socials: s?.socials?.length ? s.socials : fallbackSettings.socials,
  } as SiteSettings;
});
