import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Space_Mono } from "next/font/google";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

const description = "Turn the ingredients you have into complete recipes, plan your week, and keep a food journal with macros and plate balance.";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Culinaria — AI Recipe Platform",
  description,
  applicationName: "Culinaria",
  openGraph: {
    title: "Culinaria — AI Recipe Platform",
    description,
    type: "website",
    siteName: "Culinaria",
    images: [{ url: "/images/editorial/chicken-hero.webp", width: 1254, height: 1254, alt: "Roasted lemon chicken with tomatoes and herbs" }],
  },
  twitter: { card: "summary_large_image", title: "Culinaria — AI Recipe Platform", description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f1" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1410" },
  ],
};

const themeInitScript = `
  (() => {
    try {
      const savedTheme = JSON.parse(localStorage.getItem("culina.theme.v1") ?? "null");
      const theme = savedTheme === "dark" ? "dark" : "light";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      const savedLanguage = JSON.parse(localStorage.getItem("culina.language.v1") ?? "null");
      if (/^(en|es|fr|pt|de|it|id)$/.test(savedLanguage)) document.documentElement.lang = savedLanguage;
    } catch {
      document.documentElement.dataset.theme = "light";
      document.documentElement.style.colorScheme = "light";
    }
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${dmSans.variable} ${cormorant.variable} ${spaceMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
