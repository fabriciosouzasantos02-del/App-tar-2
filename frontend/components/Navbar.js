'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Menu, X, Star, Hash, Heart, Sun, Moon, Sparkle, MessageCircle, Book, Users, LayoutGrid, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MENU = [
  { href: '/dashboard', label: 'Início', icon: LayoutGrid },
  { href: '/meu-mapa', label: 'Meu Mapa', icon: Star },
  { href: '/mapas-extras', label: 'Mapas Extras', icon: Star },
  { href: '/sonhos', label: 'Interpretador de Sonhos', icon: Moon },
  { href: '/cores-do-mes', label: 'Cores do Mês', icon: Sparkle },
  { href: '/amuletos', label: 'Amuletos', icon: Sparkle },
  { href: '/semana', label: 'Mensagem da Semana', icon: Book },
  { href: '/tarot-semana', label: 'Tarô da Semana', icon: Sparkle },
  { href: '/numerologia', label: 'Numerologia', icon: Hash },
  { href: '/sinastria', label: 'Sinastria', icon: Heart },
  { href: '/horoscopo/personalizado', label: 'Horóscopo Personalizado', icon: Sun },
  { href: '/horoscopo', label: 'Horóscopo do Dia', icon: Sun },
  { href: '/transitos', label: 'Trânsitos', icon: Sparkle },
  { href: '/ciclo-lunar', label: 'Ciclo Lunar', icon: Moon },
  { href: '/tarot', label: 'Tarot', icon: Sparkle },
  { href: '/astro-ia', label: 'Estela IA', icon: MessageCircle },
  { href: '/signos', label: 'Signos', icon: Users },
  { href: '/diario', label: 'Diário', icon: Book },
];

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = typeof window !== 'undefined' && localStorage.getItem('me_user');
    if (t) setUser(JSON.parse(t));
  }, []);
  function logout() { localStorage.removeItem('me_token'); localStorage.removeItem('me_user'); router.push('/'); }

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-3">
            {user && (
              <button onClick={()=>setOpen(true)} className="p-2 -ml-2 text-slate-700 hover:text-amber-600">
                <Menu className="h-6 w-6" />
              </button>
            )}
            <Link href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full gold-gradient flex items-center justify-center shadow-sm">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold brand-navy tracking-tight">Mapa <span className="gold-text">Estrelar</span></span>
            </Link>
          </div>
          {!user && (
            <nav className="hidden md:flex items-center gap-7 text-sm text-slate-700 font-medium">
              <Link href="/#servicos" className="hover:text-amber-600">Serviços</Link>
              <Link href="/#beneficios" className="hover:text-amber-600">Benefícios</Link>
              <Link href="/#faq" className="hover:text-amber-600">FAQ</Link>
            </nav>
          )}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
            ) : (
              <>
                <Link href="/login" className="hidden sm:block text-sm text-slate-700 hover:text-amber-600 font-medium">Entrar</Link>
                <Link href="/cadastro"><Button className="bg-brand-navy hover:bg-slate-900 text-white font-semibold">Cadastrar</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>

      {open && user && (
        <div className="fixed inset-0 z-[60] flex">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={()=>setOpen(false)} />
          <aside className="relative w-80 max-w-[85vw] h-full bg-white border-r border-slate-200 overflow-y-auto shadow-2xl">
            <div className="p-5 border-b border-slate-200 navy-gradient text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-xl">{user.name?.[0]?.toUpperCase()}</div>
                  <div>
                    <p className="text-xs text-amber-300 uppercase tracking-widest">Olá,</p>
                    <p className="font-bold">{user.name?.split(' ')[0]}</p>
                  </div>
                </div>
                <button onClick={()=>setOpen(false)} className="text-white/80 hover:text-white"><X className="h-5 w-5" /></button>
              </div>
            </div>
            <nav className="p-3">
              {MENU.map(m => (
                <Link key={m.href} href={m.href} onClick={()=>setOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-amber-50 text-slate-700 hover:text-amber-700 transition group">
                  <m.icon className="h-5 w-5 text-amber-600 group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">{m.label}</span>
                </Link>
              ))}
              <div className="my-3 border-t border-slate-200" />
              <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition">
                <LogOut className="h-5 w-5" /><span className="text-sm font-medium">Sair</span>
              </button>
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
