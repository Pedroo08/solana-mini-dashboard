import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Solana Faucet",
  description: "Gerador de airdrop para Devnet",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      {/* A correção vai aqui: suppressHydrationWarning na tag body */}
      <body suppressHydrationWarning className="antialiased">
        {children}
      </body>
    </html>
  );
}
