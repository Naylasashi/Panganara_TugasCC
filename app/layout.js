import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartProvider } from "@/components/cart/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "PANGANARA — Indonesian Heritage Luxury Cookies",
    template: "%s · PANGANARA",
  },
  description: site.description,
  keywords: [
    "Panganara",
    "kue kering",
    "cookies artisan",
    "Indonesian heritage",
    "kue kering premium",
    "hampers",
  ],
  authors: [{ name: site.student.name }],
  creator: site.student.name,
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: site.name,
    title: "PANGANARA — A Taste of Indonesian Heritage",
    description: site.description,
    images: [{ url: "/images/hero.jpg", width: 1200, height: 630, alt: "Panganara — Indonesian Heritage Cookies" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PANGANARA — A Taste of Indonesian Heritage",
    description: site.description,
    images: ["/images/hero.jpg"],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport = {
  themeColor: "#54242B",
  colorScheme: "light",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Panganara",
  url: site.url,
  description: site.description,
  slogan: site.tagline,
  knowsAbout: ["Indonesian heritage cookies", "artisan baking"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-ivory font-sans text-cocoa">
        <CartProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-burgundy focus:px-5 focus:py-3 focus:text-xs focus:uppercase focus:tracking-widest focus:text-ivory"
          >
            Lewati ke konten utama
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <CartDrawer />
        </CartProvider>
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
