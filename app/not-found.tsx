import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "28rem" }}>
        <h1 style={{ fontSize: "1.6rem", marginBottom: "0.75rem" }}>That page is not on the menu.</h1>
        <p style={{ marginBottom: "1.5rem", lineHeight: 1.6 }}>The link may be old or mistyped.</p>
        <Link href="/" style={{ display: "inline-block", padding: "0.7rem 1.4rem", borderRadius: 12, background: "#b9512a", color: "#fffaf5", fontWeight: 600, textDecoration: "none" }}>
          Back to Culinaria
        </Link>
      </div>
    </main>
  );
}
