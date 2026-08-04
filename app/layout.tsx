import type { Metadata } from 'next'; import './globals.css';
export const metadata: Metadata = { title: 'Attune | Emotional Intelligence OS', description: 'A privacy-first emotional wellness reflection space.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
