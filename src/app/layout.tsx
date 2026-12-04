import './globals.css';
import './auth-design-system.css';
import { Inter, Manrope } from 'next/font/google';
import AuthShell from '@/components/auth/shell';
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });
export const metadata = { title: 'HR Nepal | Manpower ERP', description: 'Recruitment operations workspace', robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
 return <html lang="en" className={`${inter.variable} ${manrope.variable}`}><body><AuthShell>{children}</AuthShell></body></html>;
}
