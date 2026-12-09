import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pokémon World — HD-2D Open-World Hybrid (Gen 1–9)",
  description:
    "2D HD-2D Pixel Art Pokémon Open-World Hybrid featuring all 9 regions, Gen 9 Battle Engine, 1,025 Pokémon, Linking Cord QoL, Trainer & Pokémon Customization, and Real-Time Multiplayer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased select-none overflow-x-hidden" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
