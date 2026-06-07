'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Gem, ArrowLeft, Loader2 } from 'lucide-react';

const SECTIONS = [
  { key:'pedras', label:'Pedras', icon:'🪨' },
  { key:'cristais', label:'Cristais', icon:'💎' },
  { key:'simbolos', label:'Símbolos', icon:'☯️' },
  { key:'objetos', label:'Objetos Decorativos', icon:'🕯️' },
  { key:'joias', label:'Joias', icon:'💍' },
];

export default function Amuletos() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('me_token');
    fetch('/api/amulets', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d.error) setErr(d.error); else setData(d); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Link href="/meu-mapa"><Button data-testid="btn-back" variant="outline" className="mb-4 border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Voltar para Meu Mapa</Button></Link>
        <div className="text-center mb-6">
          <div className="h-14 w-14 rounded-2xl mx-auto bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mb-3"><Gem className="h-7 w-7"/></div>
          <h1 className="text-3xl font-bold brand-navy">Amuletos e Símbolos Favoráveis</h1>
          <p className="text-slate-500 mt-1">Objetos que ressoam com seu mapa astral e ampliam suas potências.</p>
        </div>

        {loading && <Card className="elev-card p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-amber-500"/></Card>}
        {err && <Card className="elev-card p-6 text-center text-slate-600">{err}</Card>}
        {data && (
          <div className="space-y-4">
            {SECTIONS.map(sec => (data[sec.key]?.length > 0) && (
              <Card key={sec.key} data-testid={`amulet-${sec.key}`} className="elev-card p-5">
                <h2 className="text-lg font-bold brand-navy mb-3 flex items-center gap-2"><span>{sec.icon}</span> {sec.label}</h2>
                <div className="grid md:grid-cols-2 gap-3">
                  {data[sec.key].map((it,i) => (
                    <div key={i} className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100">
                      <p className="font-semibold text-slate-800 text-sm mb-1">{it.nome}</p>
                      <p className="text-xs text-slate-600">{it.simbolismo}</p>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
