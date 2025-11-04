import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Driver Helper',
  description: 'Offline-first app for Indian drivers',
  manifest: '/manifest.json',
  themeColor: '#FF6B35',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Driver Helper',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="safe-area">{children}</body>
    </html>
  );
}
