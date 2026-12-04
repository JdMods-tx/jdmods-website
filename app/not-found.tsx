import Link from "next/link";

export default function NotFound() {
  return (
    <div className="nf">
      <p className="eyebrow"><span>404</span> Wrong turn</p>
      <h1 className="nf-title">Lost in the <em>night.</em></h1>
      <p className="inv-sub">The page you&apos;re looking for doesn&apos;t exist or moved.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Link href="/" className="vd-btn" data-cursor="Home">Back home</Link>
        <Link href="/inventory" className="vd-btn alt" data-cursor="Garage">View inventory</Link>
      </div>
    </div>
  );
}
