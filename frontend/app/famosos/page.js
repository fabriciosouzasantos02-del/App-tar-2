'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Trophy, Search } from 'lucide-react';

export default function Famosos() {
  const [people, setPeople] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { fetch('/api/famous').then(r=>r.json()).then(d=>setPeople(d.people||[])); }, []);
  const filtered = people.filter(p => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.area.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="text-center mb-6">
          <Trophy className="h-10 w-10 mx-auto brand-accent mb-2" />
          <h1 className="text-3xl font-bold brand-navy">Mapas dos Famosos</h1>
          <p className="text-slate-500 mt-1">Explore os mapas astrais de personalidades inspiradoras.</p>
        </div>
        <div className="relative mb-5 max-w-md mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por nome ou área..." className="pl-9 bg-white" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map(p => (
            <Link key={p.id} href={`/famosos/${p.id}`}>
              <Card className="elev-card p-5 cursor-pointer hover:-translate-y-0.5 transition text-center">
                <div className="text-5xl mb-2">{p.emoji}</div>
                <h3 className="font-bold brand-navy text-sm leading-tight">{p.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{p.area} • {p.country}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{p.year}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
