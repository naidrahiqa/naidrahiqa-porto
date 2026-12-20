import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CursorGlow } from "@/components/CursorGlow";
import { ScrollProgress } from "@/components/ScrollProgress";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://naidrahiqa.vercel.app"
  ),
  title: {
    default: "Naidrahiqa",
    template: "%s - Naidrahiqa",
  },
  description:
    "Faqih Ardian Syah - Networking student, kernel developer, IoT builder, and cybersecurity enthusiast.",
  keywords: [
    "Faqih Ardian Syah",
    "Naidrahiqa",
    "kernel developer",
    "IoT",
    "cybersecurity",
    "CTF",
    "TKJ",
  ],
  openGraph: {
    title: "Naidrahiqa - Faqih Ardian Syah",
    description:
      "Networking student, kernel developer, IoT builder, and cybersecurity enthusiast. School portfolio and open-source work.",
    type: "website",
    siteName: "Naidrahiqa",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Faqih Ardian Syah - Naidrahiqa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Naidrahiqa - Faqih Ardian Syah",
    description:
      "Networking student, kernel developer, IoT builder, and cybersecurity enthusiast.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInit = `
try {
  var t = localStorage.getItem("theme");
  if (t === "dark" || (!t && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="noise flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background"
        >
          Skip to content
        </a>
        <CursorGlow />
        <ScrollProgress />
        <div className="grid-bg pointer-events-none fixed inset-0 -z-10" />
        <Navbar />
        <main
          id="main"
          className="page-enter mx-auto w-full max-w-[1088px] flex-1 px-5 pb-16 sm:px-8 sm:pb-20"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
