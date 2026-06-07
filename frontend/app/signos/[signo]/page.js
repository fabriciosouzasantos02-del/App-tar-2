'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function SignoPage() {
  const { signo } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`/api/signs/${signo}`).then(r=>r.json()).then(d=>{ setData(d); setLoading(false); });
  }, [signo]);

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10 max-w-4xl">
        <Link href="/signos" className="inline-flex items-center gap-2 text-amber-300 hover:text-amber-400 mb-6 text-sm"><ArrowLeft className="h-4 w-4"/> Todos os signos</Link>
        {loading ? <Card className="p-8 bg-slate-900/60 gold-border"><div className="flex items-center gap-2 text-slate-400"><Loader2 className="h-4 w-4 animate-spin"/> Carregando perfil...</div></Card> :
          !data?.profile ? <Card className="p-8 text-center text-slate-400">Signo não encontrado</Card> :
          <>
            <Card className={`p-10 mb-6 text-center bg-gradient-to-br ${data.color} gold-border`}>
              <div className="text-8xl text-amber-200 mb-3">{data.symbol}</div>
              <h1 className="text-4xl font-bold gold-text mb-2">{data.name}</h1>
              <p className="text-slate-300">{data.dates} • {data.element} • {data.quality} • Regente: {data.ruler}</p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {data.keywords.map((k,i)=>(<span key={i} className="text-xs px-3 py-1 rounded-full bg-amber-500/20 text-amber-200">{k}</span>))}
              </div>
            </Card>
            <Card className="p-8 bg-slate-900/70 gold-border markdown-body">
              <ReactMarkdown>{data.profile}</ReactMarkdown>
            </Card>
          </>
        }
      </div>
    </div>
  );
}
