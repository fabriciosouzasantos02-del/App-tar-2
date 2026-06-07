'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react';

export default function TarotSemana() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('me_token');
    fetch('/api/weekly-tarot', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d.error) setErr(d.error); else setData(d); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <Link href="/meu-mapa"><Button data-testid="btn-back" variant="outline" className="mb-4 border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Voltar para Meu Mapa</Button></Link>
        <div className="text-center mb-6">
          <div className="h-14 w-14 rounded-2xl mx-auto bg-gradient-to-br from-purple-700 to-indigo-700 text-white flex items-center justify-center mb-3"><Sparkles className="h-7 w-7"/></div>
          <h1 className="text-3xl font-bold brand-navy">Tarô da Semana</h1>
          <p className="text-slate-500 mt-1">Sua carta semanal — uma leitura por semana.</p>
        </div>

        {loading && <Card className="elev-card p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-amber-500"/></Card>}
        {err && <Card className="elev-card p-6 text-center text-slate-600">{err}</Card>}
        {data && (
          <div className="space-y-4">
            <Card data-testid="weekly-card" className="starry-card text-white p-8 text-center">
              <div className="relative z-10">
                <p className="text-xs uppercase tracking-widest text-amber-300 mb-3 font-bold">Sua Carta da Semana</p>
                <div className="h-48 w-32 mx-auto rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center mb-4 ring-4 ring-amber-300/30 shadow-2xl">
                  <Sparkles className="h-16 w-16 text-amber-50"/>
                </div>
                <h2 className="text-3xl font-bold gold-text">{data.card?.name}</h2>
                {data.card?.reversed && <p className="text-xs text-amber-300 mt-1">(invertida)</p>}
              </div>
            </Card>

            <Card data-testid="weekly-interpretation" className="elev-card p-6">
              <h3 className="text-lg font-bold brand-navy mb-3">Interpretação</h3>
              <p className="text-slate-700 leading-relaxed">{data.interpretacao}</p>
            </Card>

            {data.conselhos?.length > 0 && (
              <Card className="elev-card p-5" data-testid="weekly-tarot-advice">
                <h3 className="text-lg font-bold brand-navy mb-3">Conselhos</h3>
                <ul className="space-y-2">{data.conselhos.map((c,i)=><li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-amber-300">{c}</li>)}</ul>
              </Card>
            )}

            {data.reflexoes?.length > 0 && (
              <Card className="elev-card p-5" data-testid="weekly-tarot-reflections">
                <h3 className="text-lg font-bold brand-navy mb-3">Reflexões</h3>
                <ul className="space-y-2">{data.reflexoes.map((c,i)=><li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-purple-300">{c}</li>)}</ul>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
