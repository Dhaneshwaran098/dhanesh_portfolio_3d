import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/data/site";
import { GITHUB_URL } from "@/data/socialLinks";

const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#08070b",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Dhaneshwaran",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Dhaneshwaran Portfolio",
  keywords: [
    "Dhaneshwaran",
    "Full Stack Developer",
    "Cyber Security",
    "Rajalakshmi Engineering College",
    "Software Developer Portfolio",
    "Python",
    "Node.js",
    "Express.js",
    "Next.js",
    "Three.js",
    "React",
    "Web Security",
  ],
  authors: [{ name: "Dhaneshwaran", url: GITHUB_URL }],
  creator: "Dhaneshwaran",
  alternates: { canonical: "/" },
  // The preview image comes from app/opengraph-image.jpg.
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Dhaneshwaran",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full antialiased ${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-ink text-foreground">{children}</body>
    </html>
  );
}
