
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BEYOND — Beyond Earth's Horizon",
  description:
    "A cinematic journey beyond Earth's horizon. Explore distant worlds, discover the unknown, and begin your journey.",
  applicationName: "BEYOND",

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    title: "BEYOND — Beyond Earth's Horizon",
    description:
      "A cinematic journey beyond Earth's horizon. Explore distant worlds and discover the unknown.",
    siteName: "BEYOND",
    locale: "en_US",
  },

  twitter: {
    card: "summary",
    title: "BEYOND — Beyond Earth's Horizon",
    description:
      "A cinematic journey beyond Earth's horizon.",
  },
};

export const viewport: Viewport = {
  themeColor: "#03070d",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
