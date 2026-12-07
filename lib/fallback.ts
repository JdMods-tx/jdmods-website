import type { PartDetail, SiteSettings, StoryBlock, Vehicle } from "./types";

/**
 * PLACEHOLDER CONTENT. Shown only until real documents exist in Sanity
 * (or until NEXT_PUBLIC_SANITY_PROJECT_ID is set). Replace everything here
 * by creating content in the Studio at /studio.
 */
export const fallbackVehicles: Vehicle[] = [
  { _id: "f1", title: "Nissan Silvia Spec-R", slug: "silvia-s15", chassis: "S15", year: 2000, make: "Nissan", engine: "SR20DET", power: "250 PS", drivetrain: "FR", status: "available", price: null },
  { _id: "f2", title: "Toyota Supra RZ", slug: "supra-a80", chassis: "JZA80", year: 1997, make: "Toyota", engine: "2JZ-GTE", power: "280 PS", drivetrain: "FR", status: "incoming", price: null },
  { _id: "f3", title: "Nissan Skyline GT-R", slug: "skyline-r34", chassis: "BNR34", year: 1999, make: "Nissan", engine: "RB26DETT", power: "280 PS", drivetrain: "AWD", status: "available", price: null },
  { _id: "f4", title: "Mazda RX-7 Type RS", slug: "rx7-fd3s", chassis: "FD3S", year: 1998, make: "Mazda", engine: "13B-REW", power: "255 PS", drivetrain: "FR", status: "incoming", price: null },
  { _id: "f5", title: "Honda NSX", slug: "nsx-na1", chassis: "NA1", year: 1996, make: "Honda", engine: "C30A", power: "280 PS", drivetrain: "MR", status: "available", price: null },
  { _id: "f6", title: "Toyota Sprinter Trueno", slug: "trueno-ae86", chassis: "AE86", year: 1985, make: "Toyota", engine: "4A-GE", power: "130 PS", drivetrain: "FR", status: "sold", price: null },
];

const para = (key: string, text: string): StoryBlock => ({
  _key: key,
  _type: "block",
  style: "normal",
  children: [{ _key: `${key}-span`, text }],
});

export const fallbackParts: PartDetail[] = [
  {
    _id: "p1", title: "HKS Hi-Power Exhaust", slug: "hks-hi-power-jza80", category: "Exhaust",
    brand: "HKS", partNumber: "3106-EX001", condition: "new", status: "available",
    year: 1997, fits: ["JZA80"], origin: "Japan", price: 1450, gallery: [],
    specs: [{ label: "Material", value: "SUS304 stainless" }, { label: "Piping", value: "80 mm" }, { label: "Tip", value: "120 mm" }],
    description: [para("p1", "A proper JDM exhaust for the 2JZ. The HKS Hi-Power is a straight-through stainless system built to sound as good as it flows — deep at idle, ferocious under boost, and bolt-on for a JZA80 Supra.")],
  },
  {
    _id: "p2", title: "Nismo LM GT4 Wheels", slug: "nismo-lmgt4-bnr34", category: "Wheels",
    brand: "Nismo", partNumber: "4030S-RSR45", condition: "used", status: "available",
    year: 1999, fits: ["BNR34", "BNR32"], origin: "Japan", price: 3200, gallery: [],
    specs: [{ label: "Size", value: '18×9.5" +22' }, { label: "Finish", value: "Gunmetal" }, { label: "Weight", value: "9.4 kg each" }],
    description: [para("p2", "The wheel that defined the R34 era. These genuine Nismo LM GT4s are forged and featherweight, with the correct offset for a Skyline that still has to look factory-plus.")],
  },
  {
    _id: "p3", title: "Tomei Poncams", slug: "tomei-poncams-sr20", category: "Engine",
    brand: "Tomei", partNumber: "14300-SR20", condition: "new", status: "available",
    year: 1999, fits: ["S13", "S14", "S15"], origin: "Japan", price: 890, gallery: [],
    specs: [{ label: "Duration", value: "256°" }, { label: "Lift", value: "11.0 mm" }, { label: "Engine", value: "SR20DET" }],
    description: [para("p3", "Drop-in cams for the SR20DET. Tomei Poncams wake the top end up without turning a street car into a nightmare — the classic first real engine mod for a Silvia.")],
  },
  {
    _id: "p4", title: "A'PEXi Power FC", slug: "apexi-power-fc-s15", category: "Electronics",
    brand: "A'PEXi", partNumber: "414-B501", condition: "used", status: "incoming",
    year: 2000, fits: ["S15"], origin: "Japan", price: 1100, gallery: [],
    specs: [{ label: "Type", value: "Standalone ECU" }, { label: "Connector", value: "S15 SR20DET" }, { label: "Includes", value: "Commander" }],
    description: [para("p4", "A JDM tuning icon. The Power FC is a plug-and-play standalone that lets you actually map an SR20 without rewiring the whole car. Comes with the hand controller.")],
  },
  {
    _id: "p5", title: "Bride Zeta III Seat", slug: "bride-zeta-iii", category: "Interior",
    brand: "Bride", partNumber: "Z3-BLK", condition: "new", status: "available",
    fits: ["Universal"], origin: "Japan", price: 1250, gallery: [],
    specs: [{ label: "Shell", value: "FRP" }, { label: "Cover", value: "Black gradation" }, { label: "Rail", value: "Sold separately" }],
    description: [para("p5", "The bucket seat every JDM build ends up wanting. A genuine Bride Zeta III with the low, locked-in feel that makes a fast car feel faster.")],
  },
  {
    _id: "p6", title: "Spoon Sports Header", slug: "spoon-header-ek9", category: "Engine",
    brand: "Spoon", partNumber: "18200-EK9-000", condition: "used", status: "sold",
    year: 1998, fits: ["EK9"], origin: "Japan", price: 780, gallery: [],
    specs: [{ label: "Material", value: "Stainless" }, { label: "Engine", value: "B16B" }, { label: "Type", value: "4-2-1" }],
    description: [para("p6", "A genuine Spoon 4-2-1 header for the B16B. Built for the high-rpm scream that made the EK9 Civic Type R famous.")],
  },
];

export const fallbackSettings: SiteSettings = {
  tagline: "Japanese legends. Imported, built, delivered.",
  stats: [
    { label: "Chassis imported", value: 120, suffix: "+" },
    { label: "Builds completed", value: 45, suffix: "" },
    { label: "Auction houses sourced", value: 8, suffix: "" },
    { label: "Horsepower we can't shut up about", value: 1000, suffix: "+" },
  ],
  marquee: ["S15", "JZA80", "BNR34", "FD3S", "NA1", "AE86", "EK9", "CT9A", "Z33", "GC8", "R32", "DC2"],
  contact: { email: "jdmods.tx@gmail.com" },
  socials: [
    { label: "TikTok", url: "https://www.tiktok.com/@jdmodstx" },
    { label: "Instagram", url: "https://www.instagram.com/jdmods_tx" },
    { label: "Twitter", url: "https://x.com/jdmodstx" },
  ],
};
