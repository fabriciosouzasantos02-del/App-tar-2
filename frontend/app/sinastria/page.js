'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

function PersonForm({ prefix, data, setData, search, cities, selected, setSelected, label }) {
  return (
    <div className="space-y-4 p-5 rounded-xl bg-slate-900/40 gold-border">
      <h3 className="font-semibold text-amber-200">{label}</h3>
      <div><Label>Nome</Label><Input value={data.name} onChange={e=>setData({...data,name:e.target.value})} required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Data</Label><Input type="date" value={data.date} onChange={e=>setData({...data,date:e.target.value})} required /></div>
        <div><Label>Hora</Label><Input type="time" value={data.time} onChange={e=>setData({...data,time:e.target.value})} /></div>
      </div>
      <div className="relative">
        <Label>Cidade</Label>
        <Input value={data.city} onChange={e=>{ search(e.target.value); setSelected(null); }} placeholder="Ex: São Paulo" />
        {cities.length > 0 && !selected && (
          <div className="absolute z-10 w-full mt-1 bg-slate-900 gold-border rounded-md max-h-40 overflow-auto">
            {cities.map((c,i)=>(
              <button key={i} type="button" onClick={()=>{ setSelected(c); setData({...data, city: `${c.name}, ${c.admin1||''} ${c.country_code}`});}} className="w-full text-left px-3 py-2 hover:bg-slate-800 text-sm">{c.name}, {c.admin1||''} <span className="text-slate-500">{c.country}</span></button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Sinastria() {
  const router = useRouter();
  const [p1, setP1] = useState({ name:'', date:'', time:'12:00', city:'' });
  const [p2, setP2] = useState({ name:'', date:'', time:'12:00', city:'' });
  const [c1, setC1] = useState([]); const [c2, setC2] = useState([]);
  const [s1, setS1] = useState(null); const [s2, setS2] = useState(null);
  const [loading, setLoading] = useState(false);

  async function searchCity(q, setter) { if (q.length<3){setter([]);return;} const r=await fetch(`/api/geocode?q=${encodeURIComponent(q)}`); const d=await r.json(); setter(d.results||[]); }

  async function submit(e) {
    e.preventDefault(); if (!p1.name||!p1.date||!p2.name||!p2.date) { toast.error('Preencha nome e data dos dois'); return; }
    setLoading(true);
    try {
      const build = (p,s) => {
        const [y,m,d] = p.date.split('-').map(Number);
        const [h,mi] = p.time.split(':').map(Number);
        return { name:p.name, year:y, month:m, day:d, hour:h, minute:mi, latitude:s?.latitude||0, longitude:s?.longitude||0, city: s?.name||p.city };
      };
      const token = localStorage.getItem('me_token');
      const res = await fetch('/api/synastry', { method:'POST', headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})}, body: JSON.stringify({ person1: build(p1,s1), person2: build(p2,s2) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error||'Erro');
      router.push(`/relatorio/${data.id}`);
    } catch (err) { toast.error(err.message); setLoading(false); }
  }

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10 max-w-4xl">
        <div className="text-center mb-8">
          <Heart className="h-12 w-12 text-amber-400 mx-auto mb-3" />
          <h1 className="text-4xl font-bold mb-2">Análise de <span className="gold-text">Sinastria</span></h1>
          <p className="text-slate-400">Compare dois mapas e descubra a dinâmica entre vocês.</p>
        </div>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <PersonForm label="Pessoa 1" data={p1} setData={setP1} search={(q)=>searchCity(q,setC1)} cities={c1} selected={s1} setSelected={setS1} />
            <PersonForm label="Pessoa 2" data={p2} setData={setP2} search={(q)=>searchCity(q,setC2)} cities={c2} selected={s2} setSelected={setS2} />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold h-12 gold-glow">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2"/> Calculando compatibilidade...</> : 'Gerar Sinastria'}
          </Button>
        </form>
      </div>
    </div>
  );
}
