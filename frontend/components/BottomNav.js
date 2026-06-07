'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Home, Star, LayoutGrid, Users, Heart } from 'lucide-react';

const TABS = [
  { href: '/dashboard', label: 'Início', icon: Home },
  { href: '/meu-mapa', label: 'Meu Mapa', icon: Star },
  { href: '/mapas-extras', label: 'Extras', icon: LayoutGrid },
  { href: '/amigos', label: 'Amigos', icon: Users },
  { href: '/sinastria', label: 'Sinastrias', icon: Heart },
];

export default function BottomNav() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(typeof window !== 'undefined' && !!localStorage.getItem('me_token')); }, [path]);
  if (!show) return null;
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-2px_8px_rgba(11,20,55,0.05)] md:hidden">
      <div className="grid grid-cols-5">
        {TABS.map(t => {
          const active = path === t.href || (t.href !== '/dashboard' && path?.startsWith(t.href));
          return (
            <Link key={t.href} href={t.href} className={`flex flex-col items-center justify-center py-2.5 ${active?'text-amber-600':'text-slate-500'}`}>
              <t.icon className={`h-5 w-5 ${active?'text-amber-600':''}`} />
              <span className="text-[10px] mt-1 font-medium uppercase tracking-wider">{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
