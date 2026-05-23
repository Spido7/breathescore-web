import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BreatheScore — Spatial Telemetry & Real Estate Valuation',
  description: 'BreatheScore uses Sentinel-5P satellite NO₂ telemetry to quantify urban air quality and model its impact on property valuations at building-level granularity across Mumbai.',
  keywords: ['air quality', 'real estate', 'Sentinel-5P', 'NO2', 'spatial intelligence', 'Mumbai', 'property valuation'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="text-slate-50" style={{ background: '#050505' }}>
        {children}
      </body>
    </html>
  );
}
