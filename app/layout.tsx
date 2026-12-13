import type { Metadata } from 'next';
import './globals.css';
import { SiteNav } from '@/components/site-nav';
export const metadata: Metadata = { title: 'Stream Mafia — Stories worth staying in for', description: 'Discover movies, shows and anime. Watch titles available in the Stream Mafia library.', icons: { icon: '/favicon.svg' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><SiteNav/>{children}<footer className="border-t border-white/10 mt-20 py-8 text-sm text-zinc-500"><div className="wrap flex flex-col gap-3 sm:flex-row sm:justify-between"><span>© {new Date().getFullYear()} Stream Mafia</span><span>Metadata provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</span></div></footer></body></html> }
