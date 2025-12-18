import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Invoice Live Feed',
  description: 'Real-time invoice webhook feed with PDF preview',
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

