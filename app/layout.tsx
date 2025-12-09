import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Jarkom Quiz - 240 Questions',
  description: 'Interactive quiz application for computer networking practice',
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
