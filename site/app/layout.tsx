import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { person } from "@/content/profile";
import { SmoothScroll } from "@/motion/SmoothScroll";
import { FlightDirector } from "@/motion/FlightDirector";
import "./globals.css";
import "@/components/flap.css";
import "@/components/board.css";
import "@/motion/motion.css";
import "@/chapters/takeoff.css";
import "@/chapters/climb.css";
import "@/chapters/cruise.css";
import "@/chapters/manifest.css";
import "@/chapters/stopovers.css";
import "@/chapters/skills.css";
import "@/chapters/cabin.css";
import "@/chapters/landing.css";

const bigShoulders = localFont({
  src: "../fonts/BigShouldersDisplay-Variable.woff2",
  variable: "--font-bigshoulders",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

const switzer = localFont({
  src: [
    { path: "../fonts/Switzer-400.woff2", weight: "400" },
    { path: "../fonts/Switzer-500.woff2", weight: "500" },
    { path: "../fonts/Switzer-600.woff2", weight: "600" },
  ],
  variable: "--font-switzer",
  display: "swap",
});

const barlow = localFont({
  src: [
    { path: "../fonts/BarlowSemiCondensed-500.woff2", weight: "500" },
    { path: "../fonts/BarlowSemiCondensed-600.woff2", weight: "600" },
  ],
  variable: "--font-barlow",
  display: "swap",
  // the board's tiles stay blank until they flip, so this font has time to arrive
  preload: false,
});

const description = `${person.intro} ${person.availability}`;

const preview = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Boarding pass for Aadharsh Arunn: Madurai to your team, boards summer 2027.",
};

export const metadata: Metadata = {
  // the production address assigned on Vercel; previews resolve the image against it too
  metadataBase: new URL("https://aadharsh.vercel.app"),
  title: person.name,
  description,
  authors: [{ name: person.name, url: person.links.github }],
  creator: person.name,
  publisher: person.name,
  generator: null,
  openGraph: {
    title: person.name,
    description,
    type: "website",
    siteName: person.name,
    images: [preview],
  },
  twitter: { card: "summary_large_image", title: person.name, description, images: [preview] },
};

export const viewport: Viewport = {
  themeColor: "#05070d",
  colorScheme: "dark",
};

// Runs before first paint: marks JS as on so intro pieces wait for their cue.
// If the app never hydrates, the mark comes off and everything shows as plain HTML.
const bootScript = `document.documentElement.classList.add('js');setTimeout(function(){if(!window.__aa21)document.documentElement.classList.remove('js')},3500);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bigShoulders.variable} ${switzer.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a
          href="#contact"
          className="skip-link fixed top-3 left-3 z-[60] rounded-full bg-taxi px-4 py-3 text-cloud"
        >
          Skip to contact
        </a>
        <SmoothScroll />
        <FlightDirector />
        {children}
      </body>
    </html>
  );
}
