import Navbar from "@/components/layout/navbar";
import { GeistSans } from "geist/font/sans";
import { ReactNode } from "react";
import "./globals.css";
import { baseUrl } from "@/lib/utils";
import { WelcomeToast } from "@/components/welcome-toast";
import Analytics from "@/components/analytics";
import { Toaster } from "sonner";
import type { Metadata, Viewport } from "next";

const SITE_NAME = process.env.SITE_NAME ?? "Fashion Commerce";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "A modern, high-performance fashion commerce application built with Next.js.",
  robots: {
    follow: true,
    index: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#171717" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="bg-neutral-50 font-sans text-neutral-900 antialiased selection:bg-teal-300 dark:bg-neutral-900 dark:text-neutral-100 dark:selection:bg-pink-500 dark:selection:text-white">
        <Navbar />
        <main>{children}</main>
        <Toaster closeButton />
        <WelcomeToast />
        <Analytics />
      </body>
    </html>
  );
}
