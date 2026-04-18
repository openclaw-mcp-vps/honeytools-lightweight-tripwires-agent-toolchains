import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const sans = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap"
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://honeytools.dev"),
  title: "Honeytools | Lightweight tripwires for agent toolchains",
  description:
    "Honeytools monitors AI agent file access, API calls, and command execution. Catch risky behavior early with actionable tripwire alerts.",
  keywords: [
    "AI agent monitoring",
    "tripwire alerts",
    "agent toolchain security",
    "agent observability",
    "Lemon Squeezy SaaS"
  ],
  openGraph: {
    title: "Honeytools: lightweight tripwires for agent toolchains",
    description:
      "Detect suspicious file access, API calls, and commands before your agents cause production damage.",
    url: "https://honeytools.dev",
    siteName: "Honeytools",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Honeytools: lightweight tripwires for agent toolchains",
    description:
      "Set tripwires for agent workflows and get high-signal alerts when behavior drifts into risky territory."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="bg-[#0d1117] text-[#c9d1d9] [font-family:var(--font-sans)] antialiased">
        <Script src="https://assets.lemonsqueezy.com/lemon.js" strategy="afterInteractive" />
        {children}
      </body>
    </html>
  );
}
