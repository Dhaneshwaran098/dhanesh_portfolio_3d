import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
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
  themeColor: "#07050d",
};

export const metadata: Metadata = {
  title: {
    default: "Dhaneshwaran — Full Stack Developer & Cybersecurity Student",
    template: "%s | Dhaneshwaran",
  },
  description:
    "Engineering portfolio of Dhaneshwaran — Computer Science and Cyber Security student at Rajalakshmi Engineering College. Full Stack Developer specializing in Python, Node.js, Next.js, and defensive web engineering.",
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
  metadataBase: new URL("https://dhanesh-portfolio.vercel.app"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://dhanesh-portfolio.vercel.app",
    title: "Dhaneshwaran — Full Stack Developer & Cybersecurity Student",
    description:
      "Full Stack Developer and Cybersecurity student at Rajalakshmi Engineering College. Building digital experiences at the intersection of code, security and AI.",
    siteName: "Dhaneshwaran Engineering Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dhaneshwaran — Full Stack Developer & Cybersecurity Student",
    description:
      "Building digital experiences at the intersection of code, security and AI.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`h-full antialiased ${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-[#07050d] text-[#f5efff]">{children}</body>
    </html>
  );
}
