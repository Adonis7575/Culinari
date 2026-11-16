"use client";

import { useEffect } from "react";

// Catches a crash anywhere in the app so visitors get a way back instead of a blank page.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Culinaria crashed:", error);
  }, [error]);

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "28rem" }}>
        <h1 style={{ fontSize: "1.6rem", marginBottom: "0.75rem" }}>Something went wrong in the kitchen.</h1>
        <p style={{ marginBottom: "1.5rem", lineHeight: 1.6 }}>
          Your saved recipes, pantry and journal are still on this device. Try again, or reload the page.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{ minHeight: 44, padding: "0.7rem 1.4rem", borderRadius: 12, border: "none", background: "#b9512a", color: "#fffaf5", fontWeight: 600, cursor: "pointer" }}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
