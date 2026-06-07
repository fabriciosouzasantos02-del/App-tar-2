'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Clock } from 'lucide-react';

export default function GuiaDetail() {
  const { slug } = useParams();
  const [g, setG] = useState(null);
  useEffect(() => { fetch(`/api/guides/${slug}`).then(r=>r.json()).then(d=>setG(d.guide)); }, [slug]);
  if (!g) return <div className="min-h-screen"><Navbar/><div className="text-center py-20 text-slate-400">Carregando...</div></div>;
  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <Link href="/guias" className="inline-flex items-center gap-2 brand-accent hover:text-amber-700 mb-4 text-sm font-medium"><ArrowLeft className="h-4 w-4"/> Todos os guias</Link>
        <Card className="elev-card p-8">
          <div className="text-5xl mb-3">{g.icon}</div>
          <p className="text-xs uppercase tracking-widest brand-accent font-bold mb-1">{g.category}</p>
          <h1 className="text-3xl font-bold brand-navy mb-2">{g.title}</h1>
          <p className="text-xs text-slate-400 mb-6 flex items-center gap-1"><Clock className="h-3 w-3"/> {g.readTime} min de leitura</p>
          <div className="text-slate-700 leading-relaxed text-base whitespace-pre-wrap">{g.body}</div>
        </Card>
      </div>
    </div>
  );
}
