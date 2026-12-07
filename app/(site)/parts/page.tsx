import type { Metadata } from "next";
import PartsGrid from "@/components/PartsGrid";
import { getAllParts } from "@/lib/sanity";

export const metadata: Metadata = {
  title: "Parts",
  description: "Genuine JDM parts: new, used and refurbished hardware sourced from Japan.",
};

export default async function PartsPage() {
  const parts = await getAllParts();

  return (
    <div className="inv-page">
      <header className="inv-head">
        <p className="eyebrow"><span>02</span> Parts</p>
        <h1>The <em>parts.</em></h1>
        <p className="inv-sub">
          Genuine JDM hardware — new, used and refurbished, sourced from Japan. Filter by status, category or chassis.
        </p>
      </header>
      <PartsGrid parts={parts} />
    </div>
  );
}
