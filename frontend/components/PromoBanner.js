'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Sparkles } from 'lucide-react';

const BANNERS = [
  { id:'sinastria', title:'Descubra agora sua Compatibilidade Astral', cta:'Saiba Mais', href:'/sinastria', gradient:'from-orange-500 via-amber-500 to-yellow-500' },
  { id:'tarot', title:'Tire suas cartas de Tarot agora', cta:'Consultar', href:'/tarot', gradient:'from-indigo-700 via-blue-800 to-slate-900' },
  { id:'ia', title:'Converse com Estela, sua astróloga IA', cta:'Conversar', href:'/astro-ia', gradient:'from-amber-600 via-orange-500 to-rose-500' },
];

export default function PromoBanner() {
  const [idx, setIdx] = useState(0);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('promo_closed_day') === new Date().toDateString()) setClosed(true);
    const t = setInterval(() => setIdx(i => (i+1) % BANNERS.length), 5500);
    return () => clearInterval(t);
  }, []);
  function close() { setClosed(true); if (typeof window !== 'undefined') localStorage.setItem('promo_closed_day', new Date().toDateString()); }
  if (closed) return null;
  const b = BANNERS[idx];
  return (
    <div className={`relative w-full bg-gradient-to-r ${b.gradient} text-white py-2.5 px-4 flex items-center justify-between gap-3 shadow-sm`}>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Sparkles className="h-4 w-4 shrink-0" />
        <p className="text-sm font-medium truncate">{b.title}</p>
      </div>
      <Link href={b.href} className="text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm whitespace-nowrap">{b.cta}</Link>
      <button onClick={close} className="text-white/80 hover:text-white shrink-0"><X className="h-4 w-4" /></button>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-1">
        {BANNERS.map((_,i)=>(<div key={i} className={`h-0.5 w-4 ${i===idx?'bg-white':'bg-white/40'}`} />))}
      </div>
    </div>
  );
}
