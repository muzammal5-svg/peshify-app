import { FOUNDER_PROFILE, SITE_URL } from "@/lib/siteConfig";
import { QG_MARKETING_ENABLED } from "@/lib/featureFlags";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider }  from "@/providers/ThemeProvider";
import { QueryProvider }  from "@/providers/QueryProvider";
import { I18nProvider }   from "@/providers/I18nProvider";
import { AuthProvider }   from "@/providers/AuthProvider";
import { SubscriptionProvider } from "@/providers/SubscriptionProvider";
import { LangProvider }   from "@/providers/LangProvider";
import { ToastProvider }  from "@/components/ui/Toast";
import { ErrorBoundary }  from "@/components/shared/ErrorBoundary";
import { OfflineBanner }  from "@/components/shared/OfflineBanner";
import { ScrollAnimationProvider } from "@/components/shared/ScrollAnimationProvider";
import { BRAND }          from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL("/")),
  title: {
    template: `%s | ${BRAND.name}`,
    default: "Court Hearing Diary & Case Management Software | DiaryLex",
  },
  description:
    "Legal case management software & court hearing diary for lawyers: track court dates, limitation countdowns, client WhatsApp alerts, and chamber accounts.",
  keywords: [
    "court hearing diary software",
    "legal case management software",
    "lawyer case diary app",
    "law firm litigation software",
    "limitation period tracker for lawyers",
    "chamber ledger software",
    "advocate case management app",
    "court cause list tracker",
    "client WhatsApp alerts for lawyers",
    "litigation management platform",
    "court date reminder app for lawyers",
    "DiaryLex",
  ],
  alternates: {
    canonical: SITE_URL("/"),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "google-site-verification-diarylex",
  },
  openGraph: {
    title: "Court Hearing Diary & Case Management Software | DiaryLex",
    description:
      "Legal case management software & court hearing diary for lawyers: track court dates, limitation countdowns, client WhatsApp alerts, and chamber accounts.",
    url: SITE_URL("/"),
    siteName: "DiaryLex",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "DiaryLex Legal Case Management Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Court Hearing Diary & Case Management Software | DiaryLex",
    description:
      "Legal case management software & court hearing diary for lawyers: track court dates, limitation countdowns, client WhatsApp alerts, and chamber accounts.",
    images: ["/og.png"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: BRAND.shortName,
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/icons/icon-180.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
  },
};

export const viewport: Viewport = {
  themeColor:   "#0B1B3A",
  width:        "device-width",
  initialScale: 1,
  viewportFit:  "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": SITE_URL("/#website"),
      "url": SITE_URL("/"),
      "name": "DiaryLex",
      "alternateName": ["DiaryLex Legal", "DiaryLex Case Management"],
      "description": "Intelligent Legal Case Management & Court Hearing Diary for Modern Law Practices",
      "publisher": {
        "@id": SITE_URL("/#organization"),
      },
    },
    {
      "@type": "Organization",
      "@id": SITE_URL("/#organization"),
      "name": "DiaryLex",
      "legalName": "DiaryLex Technologies Ltd.",
      "url": SITE_URL("/"),
      "logo": {
        "@type": "ImageObject",
        "url": SITE_URL("/logo/diarylex-logo.webp"),
        "caption": "DiaryLex Logo",
      },
      "sameAs": [
        "https://twitter.com/diarylex",
        "https://linkedin.com/company/diarylex",
      ],
      "founder": { "@id": SITE_URL("/#founder") },
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+92-341-7359571",
        "contactType": "customer support",
        "email": "supportdiarylex@gmail.com",
        "availableLanguage": ["en"],
      },
    },
    {
      "@type": "Person",
      "@id": SITE_URL("/#founder"),
      "name": FOUNDER_PROFILE.name,
      "jobTitle": FOUNDER_PROFILE.jobTitle,
      "worksFor": { "@id": SITE_URL("/#organization") },
      ...(FOUNDER_PROFILE.bio ? { "description": FOUNDER_PROFILE.bio } : {}),
      ...(FOUNDER_PROFILE.sameAs.length ? { "sameAs": FOUNDER_PROFILE.sameAs } : {}),
    },
    {
      "@type": "SoftwareApplication",
      "@id": SITE_URL("/#application"),
      "name": "DiaryLex",
      "url": SITE_URL("/"),
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "description":
        "Intelligent case management platform for litigation counsel, advocates, and law practices worldwide: automated daily cause lists, hearing diary, limitation tracking, and chamber ledger.",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "description": "Free during early access",
        "availability": "https://schema.org/InStock",
      },
      "featureList": [
        "Automated Morning Cause List Docketing",
        "Hearing Timeline & Court Action Diary",
        "10-Day Limitation & Appeal Due Reminders",
        "1-Click Client Progress Updates via WhatsApp",
        "Chamber File & Pleadings Vault",
        "Chamber Financial Ledger & Fee Tracking",
        "Role-Based Multi-Associate Access",
      ],
    },
    ...(QG_MARKETING_ENABLED ? [{
      "@type": "SoftwareApplication",
      "@id": SITE_URL("/features/qanoon-guide/#application"),
      "name": "Qanoon Guide",
      "url": SITE_URL("/features/qanoon-guide/"),
      "applicationCategory": "LegalResearchApplication",
      "operatingSystem": "Web",
      "description": "A beta legal research assistant for Pakistani federal laws, with section text and source links.",
      "additionalProperty": { "@type": "PropertyValue", "name": "Availability", "value": "Beta" },
    }] : []),
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // lang + dir are set dynamically by LangProvider on the client via useEffect
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var mode = localStorage.getItem('peshify_theme_mode') || 'dark';
                  var resolved = mode;
                  if (mode === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  var html = document.documentElement;
                  html.classList.remove('light', 'dark');
                  html.classList.add(resolved);
                  html.setAttribute('data-theme', resolved);

                  var accent = localStorage.getItem('peshify_theme_accent') || 'indigo';
                  html.setAttribute('data-accent', accent);
                  html.style.colorScheme = resolved;
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-body bg-background text-foreground antialiased" suppressHydrationWarning>
        <ErrorBoundary>
          <ThemeProvider>
            <I18nProvider>
              <QueryProvider>
                <AuthProvider>
                  <SubscriptionProvider>
                    <LangProvider>
                      <ToastProvider>
                        <ScrollAnimationProvider>
                          {children}
                        </ScrollAnimationProvider>
                        <OfflineBanner />
                      </ToastProvider>
                    </LangProvider>
                  </SubscriptionProvider>
                </AuthProvider>
              </QueryProvider>
            </I18nProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
