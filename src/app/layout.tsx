import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LumensProvider } from "@/components/lumens-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lumens",
  description: "Portfolio tracker focused on clarity and flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LumensProvider>{children}</LumensProvider>
      </body>
    </html>
  );
}
