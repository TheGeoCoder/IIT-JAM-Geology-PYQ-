import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Suspense } from "react";
import { Usage } from "@/components/usage";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: { default: "Strata — IIT JAM Geology Mock Tests", template: "%s | Strata" },
  description: "Explore the IIT JAM Geology exam pattern and practice with verified previous-year questions."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: `try{document.documentElement.dataset.theme=localStorage.getItem("strata-theme")||"light";document.documentElement.dataset.motion=localStorage.getItem("strata-motion")||"system"}catch{}`}} />
      </head>
      <body id="top">
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <Suspense fallback={null}><Usage /></Suspense>
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
