'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, ArrowLeft, Loader2 } from 'lucide-react';

const LABELS = { principal:'Cor Principal do Mês', secundaria:'Cor Secundária', trabalho:'Cor para Trabalho', relacionamentos:'Cor para Relacionamentos', bem_estar:'Cor para Bem-Estar' };

export default function CoresDoMes() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('me_token');
    fetch('/api/monthly-colors', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d.error) setErr(d.error); else setData(d); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <Link href="/meu-mapa"><Button data-testid="btn-back" variant="outline" className="mb-4 border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Voltar para Meu Mapa</Button></Link>
        <div className="text-center mb-6">
          <div className="h-14 w-14 rounded-2xl mx-auto bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center mb-3"><Palette className="h-7 w-7"/></div>
          <h1 className="text-3xl font-bold brand-navy">Cores Favoráveis do Mês</h1>
          <p className="text-slate-500 mt-1">Baseado no seu perfil astral, descubra as cores que potencializam suas energias.</p>
        </div>

        {loading && <Card className="elev-card p-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-amber-500"/><p className="text-sm text-slate-500 mt-2">Buscando suas cores...</p></Card>}
        {err && <Card className="elev-card p-6 text-center text-slate-600">{err}</Card>}
        {data && (
          <div className="grid md:grid-cols-2 gap-4">
            {Object.entries(LABELS).map(([k, label]) => data[k] && (
              <Card key={k} data-testid={`color-${k}`} className="elev-card overflow-hidden">
                <div style={{background: data[k].hex || '#999'}} className="h-24"/>
                <div className="p-4">
                  <p className="text-xs uppercase tracking-widest text-amber-700 font-bold mb-1">{label}</p>
                  <h3 className="text-lg font-bold brand-navy mb-1">{data[k].nome}</h3>
                  <p className="text-xs text-slate-500 mb-2">{data[k].hex}</p>
                  <p className="text-sm text-slate-700">{data[k].motivo}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
