import type { Metadata } from 'next';
import { Amiri } from 'next/font/google';
import './globals.css';

const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-amiri',
});

export const metadata: Metadata = {
  title: 'القرآن الكريم',
  description: 'استمع إلى القرآن الكريم بأصوات قرّاء متعددين مع تزامن تلقائي للآيات',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${amiri.variable} font-amiri min-h-full flex flex-col bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-200`}>
        {children}
      </body>
    </html>
  );
}
