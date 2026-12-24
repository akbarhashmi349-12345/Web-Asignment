import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DBZ Universe | 3D Dragon Ball Multiverse & AI Scouter",
  description:
    "Ultra-graphical 3D Dragon Ball Universe featuring 100+ fighters, live transformations, Kamehameha energy blasts, Top 10 Strongest rankings, and OpenRouter AI Character Chat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Orbitron:wght@600;700;800;900&family=Rajdhani:wght@500;600;700&display=swap"
        />
      </head>
      <body className="antialiased bg-[#03050a] text-slate-100 selection:bg-orange-500/30 selection:text-orange-200">
        {children}
      </body>
    </html>
  );
}
