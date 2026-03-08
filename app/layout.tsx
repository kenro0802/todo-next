import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TODO App',
  description: 'TodoFlow - Task Manager',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
