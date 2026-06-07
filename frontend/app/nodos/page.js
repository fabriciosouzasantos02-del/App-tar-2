'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GitBranch, Loader2, Compass } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Nodos() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('me_token');
    if (!token) { setError('login'); setLoading(false); return; }
    fetch('/api/nodes', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(d => { if (d.error) setError(d.error); else setData(d); setLoading(false); });
  }, []);
  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="text-center mb-6">
          <Compass className="h-10 w-10 mx-auto brand-accent mb-2" />
          <h1 className="text-3xl font-bold brand-navy">Nodos Lunares</h1>
          <p className="text-slate-500 mt-1">O eixo da sua evolução nesta vida.</p>
        </div>
        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
          error === 'login' ? <Card className="elev-card p-8 text-center"><p className="text-slate-700 mb-4">Você precisa estar logado.</p><Link href="/login"><Button className="bg-brand-navy text-white">Entrar</Button></Link></Card> :
          error ? <Card className="elev-card p-8 text-center"><p className="text-slate-700 mb-4">{error}</p><Link href="/mapa-astral"><Button className="bg-brand-navy text-white">Criar meu mapa</Button></Link></Card> :
          <>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <Card className="elev-card p-5 text-center bg-gradient-to-br from-amber-50 to-white">
                <p className="text-[10px] uppercase tracking-widest brand-accent font-bold mb-1">Nodo Norte</p>
                <p className="text-2xl mb-1">🌟</p>
                <p className="font-bold brand-navy text-lg">{data.northSign}</p>
                <p className="text-xs text-slate-500">Onde você cresce</p>
              </Card>
              <Card className="elev-card p-5 text-center bg-gradient-to-br from-slate-50 to-white">
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Nodo Sul</p>
                <p className="text-2xl mb-1">🌘</p>
                <p className="font-bold brand-navy text-lg">{data.southSign}</p>
                <p className="text-xs text-slate-500">O que você já traz</p>
              </Card>
            </div>
            <Card className="elev-card p-8 markdown-body">
              <ReactMarkdown>{data.interpretation}</ReactMarkdown>
            </Card>
          </>
        }
      </div>
    </div>
  );
}
