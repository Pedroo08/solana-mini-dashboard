import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Solana Mini Dashboard",
  description: "Mini Dashboard para Solana Devnet",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      {/* A correção vai aqui: suppressHydrationWarning na tag body */}
      <body suppressHydrationWarning className="antialiased">
        {children}
      </body>
    </html>
  );
}
