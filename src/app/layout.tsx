import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'
import LenisProvider from '../components/LenisProvider'
import ConversionTracker from '../components/ConversionTracker'
import { SpeedInsights } from '@vercel/speed-insights/next'

export const metadata: Metadata = {
  title: {
    default: 'Solar Panel Installation in Kerala | Echonix Technology',
    template: '%s | Echonix Technology',
  },
  description:
    'Professional solar installation across Kerala. Up to ₹78,000 government subsidy. MNRE empanelled EPC company. Free site survey. Call +91 9539 22 08 88',
  keywords: [
    'solar installation Kerala',
    'on-grid solar',
    'off-grid solar',
    'hybrid solar',
    'solar inverter',
    'MNRE',
    'Mahindra Solarize',
    'Echonix',
  ],
  openGraph: {
    title: 'Solar Panel Installation in Kerala | Echonix Technology',
    description:
      'Professional solar installation across Kerala. Up to ₹78,000 government subsidy. MNRE empanelled EPC company.',
    url: 'https://www.echonix.in',
    siteName: 'Echonix Technology',
    locale: 'en_IN',
    type: 'website',
  },
  metadataBase: new URL('https://www.echonix.in'),
  verification: {
    google: 'y0DGWeL2Ij-4IoHp4WgdBKg546tY3spR2kdA5qqC2uU',
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      '@id': 'https://www.echonix.in/#organization',
      name: 'Echonix Technology Pvt. Ltd.',
      url: 'https://www.echonix.in',
      logo: 'https://www.echonix.in/logo.png',
      image: 'https://www.echonix.in/about-team.png',
      telephone: '+919539220888',
      email: 'info@echonix.in',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Tirur Rd, near OLD VISWAS THEATER, North BP Angadi, Tirur',
        addressLocality: 'Malappuram',
        addressRegion: 'Kerala',
        postalCode: '676102',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: '10.9029',
        longitude: '75.9238',
      },
      sameAs: [
        'https://www.instagram.com/echonixtechnology/',
        'https://in.linkedin.com/company/echonix-technology-pvt-ltd',
        'https://www.facebook.com/p/Echonix-100083322813630/',
      ],
    },
    {
      '@type': 'Service',
      serviceType: 'Solar Panel Installation',
      provider: {
        '@type': 'LocalBusiness',
        '@id': 'https://www.echonix.in/#organization',
      },
      areaServed: {
        '@type': 'State',
        name: 'Kerala',
      },
      description:
        'Premium on-grid, off-grid, and hybrid solar system design, grid approvals, and installation for residential and commercial spaces across Kerala.',
    },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){if(document.getElementById('echonix-gfonts'))return;var l=document.createElement('link');l.id='echonix-gfonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap';document.head.appendChild(l);})();",
          }}
        />
        <noscript>
          {/* eslint-disable-next-line @next/next/no-page-custom-font */}
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
            rel="stylesheet"
          />
        </noscript>
        {/* Google tag (gtag.js) — lazyOnload so GA4 does not compete with LCP;
            ConversionTracker queues early taps into dataLayer immediately. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-10W2YPK7PW"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-10W2YPK7PW');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <LenisProvider>{children}</LenisProvider>
        <ConversionTracker />
        <SpeedInsights />
      </body>
    </html>
  )
}
