import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StockAI Assistant",
  description: "AI-powered stock analysis and insights",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
