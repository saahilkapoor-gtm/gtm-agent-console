import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GTM Agent Console",
  description: "Tell it what you sell and who buys it. It ranks your accounts and drafts the emails. You read them and send.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=Instrument+Serif&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
