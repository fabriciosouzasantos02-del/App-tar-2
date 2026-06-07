'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkle, ChevronDown, ChevronUp, Loader2, Triangle, Square, Circle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

function aspectStyle(kind) {
  if (kind === 'harmonico') return { bg: 'bg-emerald-500', icon: '△', label: 'Harmônico', badge: 'bg-emerald-100 text-emerald-700' };
  if (kind === 'tenso') return { bg: 'bg-rose-500', icon: '◻', label: 'Tenso', badge: 'bg-rose-100 text-rose-700' };
  return { bg: 'bg-amber-500', icon: '✱', label: 'Neutro', badge: 'bg-amber-100 text-amber-700' };
}

export default function Transitos() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('me_token');
    if (!token) { setError('login'); setLoading(false); return; }
    fetch('/api/transits', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d.error) setError(d.error); else setData(d); setLoading(false); });
  }, []);

  const today = new Date().toLocaleDateString('pt-BR', { day:'2-digit', month:'2-digit' });

  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-full navy-gradient text-amber-300 shadow-lg mb-3"><Sparkle className="h-6 w-6"/></div>
          <h1 className="text-2xl md:text-3xl font-bold brand-navy">Trânsitos Ativos</h1>
          <p className="text-sm text-slate-500">Como o céu de hoje está conversando com o seu mapa.</p>
        </div>

        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/><p className="text-sm text-slate-500 mt-2">Analisando o céu...</p></Card> :
          error === 'login' ? <Card className="elev-card p-8 text-center"><p className="text-slate-700 mb-4">Você precisa estar logado.</p><Link href="/login"><Button className="bg-brand-navy text-white">Entrar</Button></Link></Card> :
          error ? <Card className="elev-card p-8 text-center"><p className="brand-navy mb-4">{error}</p><Link href="/mapa-astral"><Button className="bg-brand-navy text-white">Criar meu mapa</Button></Link></Card> :
          <>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-bold bg-brand-navy text-white px-2.5 py-1 rounded">{today}</span>
              <p className="text-sm text-slate-600"><span className="font-bold brand-navy">{data.transits.length}</span> influências ativas</p>
            </div>

            <div className="relative pl-12">
              <div className="timeline-line" />
              {data.transits.map((t, i) => {
                const s = aspectStyle(t.aspectKind);
                const isOpen = !!open[i];
                return (
                  <div key={i} className="relative mb-4">
                    <div className={`absolute -left-12 top-3 h-8 w-8 ${s.bg} rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md ring-4 ring-white`}>{s.icon}</div>
                    <Card className="elev-card p-4">
                      <h3 className="font-bold brand-navy text-base leading-tight mb-1">{t.title}</h3>
                      <p className="text-xs text-slate-500 mb-2">De {t.startDate} a {t.endDate}</p>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {t.transit} está aos <span className="font-semibold">{t.transitDegFormatted}</span> de <span className="font-semibold brand-navy">{t.transitSign}</span>
                        {t.house ? <span> (passando pela sua <span className="font-semibold">Casa {t.house}</span>)</span> : null},
                        em <span className="font-semibold brand-accent">{t.aspect}</span> a seu <span className="font-semibold">{t.natal}</span> natal aos <span className="font-semibold">{t.natalDegFormatted}</span> de <span className="font-semibold brand-navy">{t.natalSign}</span>.
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded ${s.badge}`}>{s.label}</span>
                        <button onClick={()=>setOpen({...open, [i]: !isOpen})} className="text-xs font-semibold brand-accent hover:underline flex items-center gap-1">
                          {isOpen ? 'Recolher' : 'Ler mais'} {isOpen ? <ChevronUp className="h-3 w-3"/> : <ChevronDown className="h-3 w-3"/>}
                        </button>
                      </div>
                      {isOpen && t.body && (
                        <div className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {t.body}
                        </div>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
          </>
        }
      </div>
    </div>
  );
}
