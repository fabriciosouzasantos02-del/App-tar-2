'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ArrowLeft, Loader2, Lightbulb, AlertCircle } from 'lucide-react';

export default function Semana() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('me_token');
    fetch('/api/weekly-message', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d.error) setErr(d.error); else setData(d); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <Link href="/meu-mapa"><Button data-testid="btn-back" variant="outline" className="mb-4 border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Voltar para Meu Mapa</Button></Link>
        <div className="text-center mb-6">
          <div className="h-14 w-14 rounded-2xl mx-auto bg-gradient-to-br from-slate-600 to-slate-800 text-white flex items-center justify-center mb-3"><Calendar className="h-7 w-7"/></div>
          <h1 className="text-3xl font-bold brand-navy">Mensagem da Semana</h1>
          <p className="text-slate-500 mt-1">Sua orientação cósmica para os próximos 7 dias.</p>
        </div>

        {loading && <Card className="elev-card p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-amber-500"/></Card>}
        {err && <Card className="elev-card p-6 text-center text-slate-600">{err}</Card>}
        {data && (
          <div className="space-y-4">
            <Card data-testid="weekly-theme" className="starry-card text-white p-6">
              <div className="relative z-10">
                <p className="text-xs uppercase tracking-widest text-amber-300 mb-2 font-bold">Tema da Semana</p>
                <h2 className="text-2xl font-bold gold-text mb-3">{data.tema}</h2>
                <p className="text-slate-200 leading-relaxed">{data.reflexao}</p>
              </div>
            </Card>

            {data.conselhos?.length > 0 && (
              <Card data-testid="weekly-advice" className="elev-card p-5">
                <h3 className="text-lg font-bold brand-navy mb-3 flex items-center gap-2"><Lightbulb className="h-5 w-5 text-amber-500"/> Conselhos</h3>
                <ul className="space-y-2">
                  {data.conselhos.map((c,i) => <li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-amber-300">{c}</li>)}
                </ul>
              </Card>
            )}

            {data.atencao?.length > 0 && (
              <Card data-testid="weekly-attention" className="elev-card p-5">
                <h3 className="text-lg font-bold brand-navy mb-3 flex items-center gap-2"><AlertCircle className="h-5 w-5 text-rose-500"/> Áreas de Atenção</h3>
                <ul className="space-y-2">
                  {data.atencao.map((c,i) => <li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-rose-300">{c}</li>)}
                </ul>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
