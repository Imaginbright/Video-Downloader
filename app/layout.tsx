import type { Metadata } from "next";
import { Lekton } from "next/font/google";
import "./globals.css";

const lekton = Lekton({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-lekton",
  display: "swap",
});

export const metadata: Metadata = {
  title: "YT Grabber — YouTube Downloader",
  description: "Stream and download YouTube videos and audio.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={lekton.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
