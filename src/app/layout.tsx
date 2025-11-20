import type { Metadata } from "next";
import { Inter, Roboto, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "./StoreProvider";
import ParticleBackground from "@/components/ui/ParticleBackground";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ["latin"],
  variable: "--font-roboto"
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono"
});

export const metadata: Metadata = {
  title: "GeoNLI - ISRO Image Chat",
  description: "AI-powered geospatial analysis chat interface",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${roboto.variable} ${jetbrainsMono.variable} font-sans antialiased bg-bg-primary text-text-primary overflow-hidden`}>
        <StoreProvider>
          <ParticleBackground />
          <div className="relative z-10 h-full">
            {children}
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
