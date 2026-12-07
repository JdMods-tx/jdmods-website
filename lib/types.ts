export type Vehicle = {
  _id: string;
  title: string;
  slug: string;
  chassis: string;
  year?: number;
  make?: string;
  engine?: string;
  power?: string;
  drivetrain?: string;
  status: "available" | "incoming" | "sold";
  price?: number | null;
  image?: string | null;
};

export type StorySpan = { _key: string; text: string; marks?: string[] };

export type StoryBlock = {
  _key: string;
  _type: string;
  style?: string;
  listItem?: "bullet" | "number";
  children?: StorySpan[];
};

export type VehicleDetail = Vehicle & {
  mileage?: string;
  paymentUrl?: string | null;
  gallery: string[];
  story: StoryBlock[];
  specs: { label: string; value: string }[];
};

export type PartCondition = "new" | "used" | "refurbished";

export type Part = {
  _id: string;
  title: string;
  slug: string;
  category: string;
  brand?: string;
  partNumber?: string;
  condition: PartCondition;
  status: "available" | "incoming" | "sold";
  year?: number;
  fits?: string[];
  origin?: string;
  price?: number | null;
  image?: string | null;
};

export type PartDetail = Part & {
  paymentUrl?: string | null;
  gallery: string[];
  description: StoryBlock[];
  specs: { label: string; value: string }[];
};

export type Stat = { label: string; value: number; suffix?: string };

export type SiteSettings = {
  tagline?: string;
  heroImage?: string | null;
  stats: Stat[];
  marquee: string[];
  contact: { email?: string; phone?: string; address?: string };
  socials: { label: string; url: string }[];
};
