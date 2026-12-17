import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteShell } from "@/components/site-shell";
import { Topbar } from "@/components/topbar";
import { COLOR_SCHEME_KEY } from "@/lib/color-scheme";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Naya - Syntesa Knowledge Base System",
  description: "Syntesa Knowledge Base System",
};

export const viewport: Viewport = {
  themeColor: "#0e0e0f",
};

const restoreColorScheme = `try{var s=localStorage.getItem("${COLOR_SCHEME_KEY}");if(s==="light")document.documentElement.setAttribute("data-color-scheme","light")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="restore-color-scheme" strategy="beforeInteractive">
          {restoreColorScheme}
        </Script>
        <SiteShell topbar={<Topbar />}>{children}</SiteShell>
      </body>
    </html>
  );
}
