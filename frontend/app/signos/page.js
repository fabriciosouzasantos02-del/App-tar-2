'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';

export default function Signos() {
  const [signs, setSigns] = useState([]);
  useEffect(() => { fetch('/api/signs').then(r=>r.json()).then(d=>setSigns(d.signs||[])); }, []);
  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-2">Os <span className="gold-text">12 Signos</span></h1>
          <p className="text-slate-400">Conheça a essência de cada um.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {signs.map(s => (
            <Link key={s.slug} href={`/signos/${s.slug}`}>
              <Card className={`p-6 bg-gradient-to-br ${s.color} gold-border hover:gold-glow transition cursor-pointer h-full`}>
                <div className="text-5xl text-amber-300 mb-3">{s.symbol}</div>
                <h3 className="text-xl font-bold text-amber-100">{s.name}</h3>
                <p className="text-xs text-slate-300 mt-1">{s.dates}</p>
                <p className="text-xs text-slate-400 mt-2">{s.element} • {s.quality}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
