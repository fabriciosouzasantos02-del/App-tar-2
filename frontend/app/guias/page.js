'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { BookOpen, Clock } from 'lucide-react';

export default function Guias() {
  const [guides, setGuides] = useState([]);
  useEffect(() => { fetch('/api/guides').then(r=>r.json()).then(d=>setGuides(d.guides||[])); }, []);
  const categories = [...new Set(guides.map(g=>g.category))];
  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="text-center mb-6">
          <BookOpen className="h-10 w-10 mx-auto brand-accent mb-2" />
          <h1 className="text-3xl font-bold brand-navy">Guias Astrológicos</h1>
          <p className="text-slate-500 mt-1">Aprenda no seu tempo, sem pressa.</p>
        </div>
        {categories.map(cat => (
          <div key={cat} className="mb-6">
            <h2 className="text-sm font-bold brand-accent uppercase tracking-wider mb-3">{cat}</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {guides.filter(g=>g.category===cat).map(g => (
                <Link key={g.slug} href={`/guias/${g.slug}`}>
                  <Card className="elev-card p-5 cursor-pointer hover:-translate-y-0.5 transition">
                    <div className="flex items-start gap-3">
                      <div className="text-3xl">{g.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-bold brand-navy text-base mb-1 leading-tight">{g.title}</h3>
                        <p className="text-xs text-slate-500 mb-2">{g.excerpt}</p>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1"><Clock className="h-3 w-3"/> {g.readTime} min de leitura</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
