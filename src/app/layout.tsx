import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { CommandPalette } from "@/components/CommandPalette";
import { AskPanel } from "@/components/ask/AskPanel";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/lib/content";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const description =
  "Nitin Kanzariya is a full-stack developer and AI platform engineer in Ahmedabad, India. He builds multi-tenant SaaS products and AI features: an AI workspace and MCP tool layer for an enterprise CRM, LangGraph RAG pipelines, real-time systems, with Next.js, Node.js, Payload CMS and Python.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Nitin Kanzariya · Full Stack Developer & AI Platform Engineer",
    template: "%s · Nitin Kanzariya",
  },
  description,
  keywords: [
    "Nitin Kanzariya",
    "Full Stack Developer",
    "AI Platform Engineer",
    "Next.js",
    "React",
    "Node.js",
    "Payload CMS",
    "MCP",
    "Model Context Protocol",
    "LangGraph",
    "RAG",
    "Multi-tenant SaaS",
    "Ahmedabad",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Nitin Kanzariya · Full Stack Developer & AI Platform Engineer",
    description:
      "Building production SaaS and AI systems, from database to deploy. Case studies, process, and what I'm shipping now.",
    type: "website",
    url: site.url,
    siteName: "Nitin Kanzariya",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nitin Kanzariya · Full Stack Developer & AI Platform Engineer",
    description: "Building production SaaS and AI systems, from database to deploy.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  verification: { google: "VN5iAO9sbN-Xo1wbcUDOKGmC72LgmVsAIWp6UP9JJz8" },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='12' fill='%23c6f24e'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-weight='700' font-size='28' fill='%230c0c0d'>nk</text></svg>",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0d" },
    { media: "(prefers-color-scheme: light)", color: "#f5f3ee" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} ${instrument.variable}`}
      // Next 16: lets the router switch off the CSS smooth scrolling during route changes.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Marks JS as available before first paint so scroll reveals never hide content without JS. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-screen">
        <Providers>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
          >
            Skip to content
          </a>
          <JsonLd />
          <ScrollToTop />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <CommandPalette />
          <AskPanel />
        </Providers>
      </body>
    </html>
  );
}
