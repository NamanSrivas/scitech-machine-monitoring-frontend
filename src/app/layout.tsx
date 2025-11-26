import type { Metadata } from 'next';
import './globals.css';  // Make sure it says 'globals' not 'global'

export const metadata: Metadata = {
  title: 'Machine Monitoring Dashboard',
  description: 'Industrial IoT monitoring system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
