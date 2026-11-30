import Link from "next/link";

export default function VehicleNotFound() {
  return (
    <div className="nf">
      <p className="eyebrow"><span>404</span> Vehicle not found</p>
      <h1 className="nf-title">That one&apos;s <em>gone.</em></h1>
      <p className="inv-sub">It may have been sold, or the link is out of date.</p>
      <Link href="/inventory" className="vd-btn" data-cursor="Back">Back to inventory</Link>
    </div>
  );
}
