import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ 
  subsets: ['latin', 'cyrillic'],
  weight: ['100', '200', '300', '400', '500', '600', '700']
});

export const metadata: Metadata = {
  title: 'София Шолохова - Психолог, Гипнотерапевт, КПТ-практик',
  description: 'Профессиональные психологические консультации. 10+ лет практики, 5000+ довольных клиентов. Индивидуальная, парная и групповая терапия.',
  keywords: 'психолог, психотерапия, консультации, гипнотерапия, КПТ, Москва',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className={inter.className}>{children}</body>
    </html>
  );
}