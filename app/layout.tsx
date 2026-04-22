import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700"]
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://honeytools.app"),
  title: {
    default: "Honeytools | Lightweight Tripwires For Agent Toolchains",
    template: "%s | Honeytools"
  },
  description:
    "Deploy lightweight tripwires that detect risky AI agent behavior across file access, API calls, and shell command execution before incidents escalate.",
  applicationName: "Honeytools",
  keywords: [
    "AI agent monitoring",
    "tripwires",
    "agent toolchains",
    "security alerts",
    "command execution monitoring"
  ],
  openGraph: {
    title: "Honeytools: lightweight tripwires for agent toolchains",
    description:
      "Catch unsafe agent actions with real-time tripwires for file access, API calls, and command execution patterns.",
    type: "website",
    url: "https://honeytools.app",
    siteName: "Honeytools"
  },
  twitter: {
    card: "summary_large_image",
    title: "Honeytools: lightweight tripwires for agent toolchains",
    description:
      "Detect risky AI agent behavior before it impacts production systems."
  },
  alternates: {
    canonical: "/"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${headingFont.variable} ${monoFont.variable}`}>
      <body className="bg-[#0d1117] text-[#e6edf3] antialiased">{children}</body>
    </html>
  );
}
