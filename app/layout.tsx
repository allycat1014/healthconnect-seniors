import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.GITHUB_PAGES === "true"
      ? "https://allycat1014.github.io/healthconnect-seniors/"
      : "https://healthconnect-seniors.realhrk1.chatgpt.site/"
  ),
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
      <body className="antialiased">{children}</body>
    </html>
  );
}
