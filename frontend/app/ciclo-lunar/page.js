'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Moon, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function CicloLunar() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch('/api/moon').then(r=>r.json()).then(d=>{ setData(d); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10 max-w-3xl">
        <div className="text-center mb-8">
          <Moon className="h-12 w-12 text-amber-400 mx-auto mb-3" />
          <h1 className="text-4xl font-bold mb-2">Ciclo <span className="gold-text">Lunar</span></h1>
        </div>

        {loading ? <Card className="p-8 bg-slate-900/60 gold-border"><div className="flex items-center gap-2 text-slate-400"><Loader2 className="h-4 w-4 animate-spin"/> Consultando a Lua...</div></Card> : <>
          <Card className="p-10 mb-6 text-center bg-gradient-to-br from-blue-950 to-slate-900 gold-border">
            <div className="text-8xl mb-4">{data.moon.emoji}</div>
            <h2 className="text-3xl font-bold gold-text mb-2">{data.moon.name}</h2>
            <p className="text-slate-300">{data.moon.illumination}% iluminada • {data.moon.age} dias do ciclo</p>
            <div className="flex justify-center gap-6 mt-6 text-sm text-slate-400">
              <div><span className="text-amber-300">{data.moon.daysToFull}d</span> p/ Cheia</div>
              <div><span className="text-amber-300">{data.moon.daysToNew}d</span> p/ Nova</div>
            </div>
          </Card>
          <Card className="p-8 bg-slate-900/70 gold-border markdown-body">
            <ReactMarkdown>{data.interpretation}</ReactMarkdown>
          </Card>
        </>}
      </div>
    </div>
  );
}
