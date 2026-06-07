'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Sun, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SIGNS = [
  {slug:'aries',name:'Áries',symbol:'♈'},{slug:'touro',name:'Touro',symbol:'♉'},{slug:'gemeos',name:'Gêmeos',symbol:'♊'},
  {slug:'cancer',name:'Câncer',symbol:'♋'},{slug:'leao',name:'Leão',symbol:'♌'},{slug:'virgem',name:'Virgem',symbol:'♍'},
  {slug:'libra',name:'Libra',symbol:'♎'},{slug:'escorpiao',name:'Escorpião',symbol:'♏'},{slug:'sagitario',name:'Sagitário',symbol:'♐'},
  {slug:'capricornio',name:'Capricórnio',symbol:'♑'},{slug:'aquario',name:'Aquário',symbol:'♒'},{slug:'peixes',name:'Peixes',symbol:'♓'},
];

export default function Horoscopo() {
  const [active, setActive] = useState('aries');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/horoscope/${active}`).then(r=>r.json()).then(d=>{ setText(d.text||''); setDate(d.date||''); setLoading(false); });
  }, [active]);

  const current = SIGNS.find(s=>s.slug===active);

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10 max-w-4xl">
        <div className="text-center mb-8">
          <Sun className="h-12 w-12 text-amber-400 mx-auto mb-3" />
          <h1 className="text-4xl font-bold mb-2">Horóscopo <span className="gold-text">do Dia</span></h1>
          <p className="text-slate-400">Escolha seu signo para ler a previsão de hoje.</p>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-6 gap-2 mb-8">
          {SIGNS.map(s => (
            <button key={s.slug} onClick={()=>setActive(s.slug)} className={`p-3 rounded-lg border transition ${active===s.slug?'border-amber-400 bg-amber-500/10 text-amber-200':'border-amber-500/10 bg-slate-900/40 text-slate-300 hover:border-amber-500/30'}`}>
              <div className="text-2xl text-amber-400">{s.symbol}</div>
              <div className="text-xs mt-1">{s.name}</div>
            </button>
          ))}
        </div>
        <Card className="p-8 bg-slate-900/70 gold-border markdown-body">
          <div className="flex items-center justify-between mb-4 not-prose">
            <h2 className="text-2xl font-bold gold-text">{current?.symbol} {current?.name}</h2>
            <span className="text-sm text-slate-500">{date}</span>
          </div>
          {loading ? <div className="flex items-center gap-2 text-slate-400"><Loader2 className="h-4 w-4 animate-spin"/> Consultando os astros...</div> : <ReactMarkdown>{text}</ReactMarkdown>}
        </Card>
      </div>
    </div>
  );
}
