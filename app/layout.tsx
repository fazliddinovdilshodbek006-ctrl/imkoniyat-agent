import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Imkoniyat agenti — qishda ham tovaringiz sotilsin",
  description: "Tikuv fabrikalariga chet eldan xaridor, imtiyoz va kreditlarni manbasi bilan topadigan AI agent",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
