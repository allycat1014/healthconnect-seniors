import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "HealthConnect Seniors",
    template: "%s | HealthConnect Seniors",
  },
  description: "Simple, accessible technology tools and learning resources for older adults.",
  openGraph: {
    title: "HealthConnect Seniors",
    description: "Making health technology simple for seniors.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "HealthConnect Seniors — Making Health Technology Simple for Seniors" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "HealthConnect Seniors",
    description: "Making Health Technology Simple for Seniors.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
