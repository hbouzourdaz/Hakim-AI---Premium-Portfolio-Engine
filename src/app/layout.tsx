import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import NextTopLoader from 'nextjs-toploader';
import { LanguageProvider } from "./context/LanguageContext";
import Script from "next/script";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "hakim.resume | Premium AI Portfolio",
  description: "The fastest way to turn your GitHub or CV into a world-class professional personal website.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${outfit.className} h-full antialiased`}
      suppressHydrationWarning
    >
      <body 
        className="min-h-full flex flex-col bg-white dark:bg-black text-black dark:text-white transition-colors duration-300"
        suppressHydrationWarning
      >
        <NextTopLoader color="var(--m3-primary)" height={4} showSpinner={false} />
        <Script src="/theme-init.js" strategy="afterInteractive" />
        <LanguageProvider>
          <ClerkProvider>
            {children}
          </ClerkProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
