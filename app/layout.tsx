import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Imkoniyat agenti",
  description: "Tikuv fabrikalariga mos imtiyoz, kredit va hamkorlarni manbasi bilan topadi",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;500;600;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
