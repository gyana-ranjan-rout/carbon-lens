import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { CarbonProvider } from "@/context/CarbonContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | CarbonLens",
    default: "CarbonLens — Track Your Carbon Footprint",
  },
  description:
    "Understand, track, and reduce your personal carbon footprint with personalized insights, eco challenges, and actionable recommendations.",
  keywords: [
    "carbon footprint",
    "sustainability",
    "eco tracker",
    "climate action",
    "emissions",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <CarbonProvider>
          {children}
        </CarbonProvider>
      </body>
    </html>
  );
}
