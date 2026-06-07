'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function FamosoDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch(`/api/famous/${id}`).then(r=>r.json()).then(d=>{ setData(d); setLoading(false); }); }, [id]);

  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Link href="/famosos" className="inline-flex items-center gap-2 brand-accent hover:text-amber-700 mb-4 text-sm font-medium"><ArrowLeft className="h-4 w-4"/> Todos os famosos</Link>
        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
          !data?.chart ? <Card className="elev-card p-8">Não encontrado.</Card> :
          <>
            <Card className="starry-card text-white p-8 mb-5 text-center rounded-2xl">
              <div className="relative z-10">
                <div className="text-6xl mb-3">{data.person.emoji}</div>
                <h1 className="text-3xl font-bold mb-1 gold-text">{data.person.name}</h1>
                <p className="text-slate-300 text-sm">{data.person.area} • {data.person.city}</p>
              </div>
            </Card>
            <Card className="elev-card p-5 mb-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {l:'Sol',v:data.chart.planets.find(p=>p.key==='sun')?.sign},
                  {l:'Lua',v:data.chart.planets.find(p=>p.key==='moon')?.sign},
                  {l:'Ascendente',v:data.chart.ascendant?.sign},
                  {l:'Mercúrio',v:data.chart.planets.find(p=>p.key==='mercury')?.sign},
                  {l:'Vênus',v:data.chart.planets.find(p=>p.key==='venus')?.sign},
                  {l:'Marte',v:data.chart.planets.find(p=>p.key==='mars')?.sign},
                  {l:'Júpiter',v:data.chart.planets.find(p=>p.key==='jupiter')?.sign},
                  {l:'Saturno',v:data.chart.planets.find(p=>p.key==='saturn')?.sign},
                ].map((it,i)=>(
                  <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <p className="text-[10px] uppercase tracking-widest brand-accent font-semibold">{it.l}</p>
                    <p className="text-sm font-bold brand-navy mt-1">{it.v || '—'}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="elev-card p-8 markdown-body">
              <ReactMarkdown>{data.interpretation}</ReactMarkdown>
            </Card>
          </>
        }
      </div>
    </div>
  );
}
