'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Activity, Loader2, Heart, Brain, Zap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Biorritmo() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('me_token');
    if (!token) { setError('login'); setLoading(false); return; }
    fetch('/api/biorhythm', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(d => { if (d.error) setError(d.error); else setData(d); setLoading(false); });
  }, []);

  function bar(val, color) {
    const pos = ((val + 100) / 2); // 0 to 100
    return (
      <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300" />
        <div className={`absolute top-0 bottom-0 ${color}`} style={{ left: val >= 0 ? '50%' : `${pos}%`, width: `${Math.abs(val)/2}%` }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="text-center mb-6">
          <Activity className="h-10 w-10 mx-auto brand-accent mb-2" />
          <h1 className="text-3xl font-bold brand-navy">Biorritmo</h1>
          <p className="text-slate-500 mt-1">Seus ciclos físico, emocional e intelectual de hoje.</p>
        </div>
        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
          error === 'login' ? <Card className="elev-card p-8 text-center"><p className="text-slate-700 mb-4">Você precisa estar logado.</p><Link href="/login"><Button className="bg-brand-navy text-white">Entrar</Button></Link></Card> :
          error ? <Card className="elev-card p-8 text-center"><p className="text-slate-700 mb-4">{error}</p><Link href="/mapa-astral"><Button className="bg-brand-navy text-white">Criar meu mapa</Button></Link></Card> :
          <>
            <Card className="elev-card p-6 mb-5">
              <p className="text-xs text-slate-500 uppercase tracking-widest mb-4 text-center">{data.today.days} dias de vida</p>
              {[
                { label: 'Físico', val: data.today.physical, phase: data.today.physicalPhase, icon: Zap, color: 'bg-red-500', desc:'Energia, vitalidade, força' },
                { label: 'Emocional', val: data.today.emotional, phase: data.today.emotionalPhase, icon: Heart, color: 'bg-pink-500', desc:'Humor, sensibilidade, afeto' },
                { label: 'Intelectual', val: data.today.intellectual, phase: data.today.intellectualPhase, icon: Brain, color: 'bg-blue-500', desc:'Mente, foco, raciocínio' },
              ].map((c,i) => (
                <div key={i} className="mb-5 last:mb-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <c.icon className="h-4 w-4 brand-navy"/>
                      <span className="font-semibold brand-navy text-sm">{c.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-wider brand-accent font-semibold">{c.phase}</span>
                      <span className="text-lg font-bold brand-navy tabular-nums">{c.val > 0 ? '+' : ''}{c.val}%</span>
                    </div>
                  </div>
                  {bar(c.val, c.color)}
                  <p className="text-xs text-slate-500 mt-1">{c.desc}</p>
                </div>
              ))}
            </Card>

            <Card className="elev-card p-5 mb-5">
              <h3 className="font-semibold brand-navy mb-3">Próximos 14 dias</h3>
              <div className="flex gap-0.5 h-24 items-center">
                {data.series.map((d,i)=>(
                  <div key={i} className="flex-1 flex flex-col gap-px h-full justify-center" title={d.date}>
                    <div className={`flex-1 rounded-sm ${d.isToday?'bg-red-500':'bg-red-300'}`} style={{ height: `${Math.abs(d.physical)/3+5}%`, transform: d.physical<0?'scaleY(-1)':''}}/>
                    <div className={`flex-1 rounded-sm ${d.isToday?'bg-pink-500':'bg-pink-300'}`} style={{ height: `${Math.abs(d.emotional)/3+5}%`, transform: d.emotional<0?'scaleY(-1)':''}}/>
                    <div className={`flex-1 rounded-sm ${d.isToday?'bg-blue-500':'bg-blue-300'}`} style={{ height: `${Math.abs(d.intellectual)/3+5}%`, transform: d.intellectual<0?'scaleY(-1)':''}}/>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-slate-400">
                <span>-14d</span><span className="text-amber-600 font-bold">HOJE</span><span>+14d</span>
              </div>
            </Card>

            <Card className="elev-card p-6 markdown-body">
              <ReactMarkdown>{data.interpretation}</ReactMarkdown>
            </Card>
          </>
        }
      </div>
    </div>
  );
}
