import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { getPortfolioData } from "@/lib/portfolio-data";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const title = String(data.siteSettings?.site_title || `${data.profile.name} — ${data.profile.title}`);
  const description = String(data.siteSettings?.site_description || "Personal portfolio of Abubakr Odilov, focused on programming, artificial intelligence, web development and creative digital work.");
  const canonical = String(data.siteSettings?.canonical_url || siteUrl);
  const image = typeof data.siteSettings?.og_image_url === "string" ? data.siteSettings.og_image_url : undefined;

  return {
    metadataBase: new URL(canonical),
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      siteName: "ABUBAKR.DEV",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f8f5",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('abubakr-theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();` }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
