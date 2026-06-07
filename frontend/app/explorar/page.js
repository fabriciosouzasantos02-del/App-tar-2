'use client';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Star, Hash, Heart, Sun, Moon, Sparkle, MessageCircle, Book, Users, Activity, GitBranch, Trophy, BookOpen, PlusCircle, TrendingUp } from 'lucide-react';

const SECTIONS = [
  {
    title: 'Ferramentas Astrológicas',
    items: [
      { href:'/mapa-astral', icon: Star, title:'Mapa Astral', desc:'Análise completa', color:'from-indigo-600 to-blue-700' },
      { href:'/sinastria', icon: Heart, title:'Sinastria', desc:'Compatibilidade', color:'from-rose-500 to-pink-600' },
      { href:'/transitos', icon: TrendingUp, title:'Trânsitos', desc:'Influências do céu', color:'from-violet-600 to-indigo-700' },
      { href:'/horoscopo/personalizado', icon: Sun, title:'Horóscopo Personalizado', desc:'Resumo do seu dia', color:'from-amber-500 to-orange-500' },
      { href:'/horoscopo', icon: Sun, title:'Horóscopo do Dia', desc:'Pelos 12 signos', color:'from-amber-400 to-yellow-500' },
      { href:'/ciclo-lunar', icon: Moon, title:'Ciclo Lunar', desc:'Fase da lua', color:'from-sky-500 to-cyan-600' },
      { href:'/nodos', icon: GitBranch, title:'Nodos Lunares', desc:'Sua missão de alma', color:'from-purple-600 to-violet-700' },
      { href:'/biorritmo', icon: Activity, title:'Biorritmo', desc:'Ciclos do dia', color:'from-emerald-500 to-teal-600' },
    ],
  },
  {
    title: 'Numerologia e Tarot',
    items: [
      { href:'/numerologia', icon: Hash, title:'Numerologia', desc:'Os números da sua vida', color:'from-orange-500 to-amber-600' },
      { href:'/tarot', icon: Sparkle, title:'Tarot', desc:'3 cartas + IA', color:'from-purple-600 to-fuchsia-600' },
    ],
  },
  {
    title: 'Conhecimento',
    items: [
      { href:'/signos', icon: Users, title:'12 Signos', desc:'Perfil de cada um', color:'from-blue-500 to-indigo-600' },
      { href:'/guias', icon: BookOpen, title:'Guias Astrológicos', desc:'Aprenda no seu tempo', color:'from-amber-600 to-orange-500' },
      { href:'/famosos', icon: Trophy, title:'Mapas dos Famosos', desc:'Veja os mapas das estrelas', color:'from-yellow-500 to-amber-600' },
    ],
  },
  {
    title: 'Pessoal e Social',
    items: [
      { href:'/astro-ia', icon: MessageCircle, title:'Estela IA', desc:'Sua astróloga digital', color:'from-emerald-500 to-teal-600' },
      { href:'/diario', icon: Book, title:'Diário', desc:'Suas anotações', color:'from-slate-600 to-slate-800' },
      { href:'/mapas-extras', icon: PlusCircle, title:'Mapas Extras', desc:'Mapas de outras pessoas', color:'from-cyan-500 to-blue-600' },
      { href:'/amigos', icon: Users, title:'Amigos', desc:'Sua rede cósmica', color:'from-pink-500 to-rose-600' },
      { href:'/encontrar', icon: Users, title:'Encontrar Pessoas', desc:'Busque por nome', color:'from-fuchsia-500 to-pink-600' },
    ],
  },
];

export default function Explorar() {
  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest brand-accent font-bold">Hub Principal</p>
          <h1 className="text-3xl font-bold brand-navy mt-1">Explorar o Mapa Estrelar</h1>
          <p className="text-slate-500 mt-1">Todas as ferramentas em um único lugar.</p>
        </div>
        {SECTIONS.map((sec, si) => (
          <div key={si} className="mb-8">
            <h2 className="text-base font-bold brand-navy mb-3">{sec.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {sec.items.map(it => (
                <Link key={it.href} href={it.href}>
                  <Card className="elev-card p-4 cursor-pointer hover:-translate-y-0.5 transition h-full">
                    <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${it.color} flex items-center justify-center text-white mb-2 shadow`}>
                      <it.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold text-sm brand-navy leading-tight">{it.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{it.desc}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
