import localFont from "next/font/local";
import "./globals.css";

const cormorant = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond-normal.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

const newsreader = localFont({
  src: [
    {
      path: "./fonts/newsreader-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
    {
      path: "./fonts/newsreader-italic.woff2",
      weight: "200 800",
      style: "italic",
    },
  ],
  variable: "--font-newsreader",
  display: "swap",
});

const ibmPlexMono = localFont({
  src: [
    {
      path: "./fonts/ibm-plex-mono-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ibm-plex-mono-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/ibm-plex-mono-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/ibm-plex-mono-500-italic.woff2",
      weight: "500",
      style: "italic",
    },
  ],
  variable: "--font-ibm-mono",
  display: "swap",
});

const notoDevanagari = localFont({
  src: [
    {
      path: "./fonts/noto-serif-devanagari.woff2",
      weight: "300 500",
      style: "normal",
    },
  ],
  variable: "--font-devanagari",
  display: "swap",
});
import NoiseOverlay from "@/components/NoiseOverlay";
import Navigation from "@/components/Navigation";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import ApertureCursor from "@/components/ApertureCursor";
import CinemaLeader from "@/components/CinemaLeader";
import { Analytics } from "@vercel/analytics/next";

// Archive pages are backed by Neon and must query live content at request time.
// This keeps deployment builds independent of database network access.
export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.yashvirafterhours.me";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yashvir Singh — Software, Films, Photography & Writing",
    template: "%s | Yashvir Singh",
  },
  description:
    "Personal archive of Yashvir Singh — projects like Sonus, SIRA, and Fathom alongside short films, photographs, poems, and late-night notes.",
  keywords: [
    "Yashvir",
    "Yashvir Singh",
    "Yashvir Singh portfolio",
    "Yashvir-13",
    "yashvirafterhours.me",
    "Sonus",
    "Sonus LLM",
    "SIRA",
    "Fathom",
    "Multi-Agent LLM",
    "Asteria",
    "Where Nothing Happens",
  ],
  authors: [{ name: "Yashvir Singh", url: SITE_URL }],
  creator: "Yashvir Singh",
  publisher: "Yashvir Singh",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Yashvir Singh — Software, Films, Photography & Writing",
    description:
      "Personal archive of Yashvir Singh: Sonus, SIRA, Fathom, multi-agent research, short films, photography, and poems.",
    url: SITE_URL,
    siteName: "Yashvir Singh",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/asteria.jpg",
        width: 1200,
        height: 630,
        alt: "Yashvir Singh — Archive",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yashvir Singh — Software, Films, Photography & Writing",
    description:
      "Personal archive of Yashvir Singh: Sonus, SIRA, Fathom, multi-agent research, short films, photography, and poems.",
    images: ["/images/asteria.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Yashvir Singh",
      givenName: "Yashvir",
      familyName: "Singh",
      alternateName: ["Yashvir", "Yashvir-13", "yashvirafterhours"],
      url: SITE_URL,
      image: `${SITE_URL}/images/asteria.jpg`,
      sameAs: [
        "https://github.com/Yashvir-13",
        "https://www.linkedin.com/in/yashvir-s-71281228a",
        "https://doi.org/10.5281/zenodo.23187620",
      ],
      jobTitle: "Software Engineer & Computer Science Researcher",
      knowsAbout: [
        "Sonus",
        "SIRA",
        "Fathom",
        "Multi-Agent LLM Systems",
        "Game Theory",
        "Cinema",
        "Photography",
        "Poetry",
        "Music",
      ],
      description:
        "Personal archive of Yashvir Singh: software projects (Sonus, SIRA, Fathom), multi-agent LLM research, films, photography, and writing.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Yashvir Singh",
      description: "Personal archive of Yashvir Singh",
      publisher: {
        "@id": `${SITE_URL}/#person`,
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${newsreader.variable} ${ibmPlexMono.variable} ${notoDevanagari.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <SmoothScrollProvider>
          <CinemaLeader />
          <ApertureCursor />
          <NoiseOverlay />
          <Navigation />
          <main>{children}</main>
        </SmoothScrollProvider>
        <Analytics />
      </body>
    </html>
  );
}

