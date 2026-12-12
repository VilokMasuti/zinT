import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// inter cause thats what the figma uses
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Manage team | Zintlr",
  description: "Manage your team and share credits between members.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
