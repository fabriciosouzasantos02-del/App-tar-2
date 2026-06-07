'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sun, ChevronDown, Loader2, Heart, Briefcase, Home, HeartPulse, Sparkles, Calendar } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const CATEGORIES = [
  { id:'amor', label:'Amor e Relacionamentos', icon: Heart, color:'from-rose-100 to-pink-50' },
  { id:'dinheiro', label:'Dinheiro e Carreira', icon: Briefcase, color:'from-emerald-100 to-green-50' },
  { id:'familia', label:'Família e Amigos', icon: Home, color:'from-amber-100 to-yellow-50' },
  { id:'saude', label:'Saúde e Bem-estar', icon: HeartPulse, color:'from-sky-100 to-cyan-50' },
  { id:'espirit', label:'Espiritualidade', icon: Sparkles, color:'from-violet-100 to-purple-50' },
  { id:'periodo', label:'O seu período atual', icon: Calendar, color:'from-orange-100 to-amber-50' },
];

function aspectStyle(aspect) {
  const t = (aspect||'').toLowerCase();
  if (t.includes('trígono') || t.includes('trigono') || t.includes('sextil')) return { color: 'bg-emerald-500', icon: '△', label: 'Harmônico' };
  if (t.includes('quadratura') || t.includes('oposição') || t.includes('oposicao')) return { color: 'bg-rose-500', icon: '◻', label: 'Tenso' };
  return { color: 'bg-amber-500', icon: '✱', label: 'Neutro' };
}

export default function HoroscopoPersonalizado() {
  const [tab, setTab] = useState('resumo');
  const [summary, setSummary] = useState(null);
  const [transits, setTransits] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [needsChart, setNeedsChart] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('me_token');
    if (!token) { setNeedsChart('login'); setLoading(false); return; }
    fetch('/api/horoscope-summary', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d.error) setNeedsChart(d.error); else setSummary(d); setLoading(false); });
  }, []);

  function loadTransits() {
    if (transits) return;
    const token = localStorage.getItem('me_token');
    fetch('/api/transits', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (!d.error) setTransits(d); });
  }

  const today = new Date().toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-full orange-gradient text-white shadow-lg mb-3"><Sun className="h-6 w-6" /></div>
          <h1 className="text-2xl md:text-3xl font-bold brand-navy">Horóscopo Personalizado</h1>
          <p className="text-sm text-slate-500 capitalize mt-1">{today}</p>
        </div>

        {/* TABS */}
        <div className="flex bg-slate-100 rounded-full p-1 mb-6">
          {[{id:'resumo',l:'Resumo'},{id:'transitos',l:'Trânsitos'},{id:'futuro',l:'Futuro'}].map(t => (
            <button key={t.id} onClick={()=>{ setTab(t.id); if(t.id==='transitos') loadTransits(); }} className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition ${tab===t.id?'bg-white text-amber-700 shadow':'text-slate-500 hover:text-slate-700'}`}>
              {t.l}
            </button>
          ))}
        </div>

        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
         needsChart === 'login' ? <Card className="elev-card p-8 text-center"><p className="text-slate-600 mb-4">Entre na sua conta para ver seu horóscopo personalizado.</p><Link href="/login"><Button className="bg-brand-navy text-white">Entrar</Button></Link></Card> :
         needsChart ? <Card className="elev-card p-8 text-center"><p className="text-slate-600 mb-4">Crie seu mapa astral para receber análises personalizadas.</p><Link href="/mapa-astral"><Button className="bg-brand-navy text-white">Criar mapa astral</Button></Link></Card> :
         <>
          {tab === 'resumo' && summary && (
            <div className="space-y-4">
              {/* CARDS RAPIDOS PRO/ATENÇÃO */}
              <div className="grid grid-cols-1 gap-3">
                {summary.positives?.length > 0 && (
                  <div className="flex gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <div className="text-2xl shrink-0">👍</div>
                    <ul className="text-sm text-emerald-900 space-y-1 flex-1">{summary.positives.map((p,i)=>(<li key={i}>{p}</li>))}</ul>
                  </div>
                )}
                {summary.cautions?.length > 0 && (
                  <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <div className="text-2xl shrink-0">⚠️</div>
                    <ul className="text-sm text-amber-900 space-y-1 flex-1">{summary.cautions.map((p,i)=>(<li key={i}>{p}</li>))}</ul>
                  </div>
                )}
              </div>

              {/* CATEGORIAS */}
              <div className="space-y-2">
                {CATEGORIES.map(cat => (
                  <div key={cat.id} className={`bg-gradient-to-r ${cat.color} border border-white/60 rounded-xl overflow-hidden`}>
                    <button onClick={()=>setExpanded({...expanded, [cat.id]: !expanded[cat.id]})} className="w-full p-4 flex items-center justify-between text-left">
                      <div className="flex items-center gap-3">
                        <cat.icon className="h-5 w-5 brand-navy" />
                        <span className="font-semibold brand-navy">{cat.label}</span>
                      </div>
                      <ChevronDown className={`h-5 w-5 text-slate-600 transition ${expanded[cat.id]?'rotate-180':''}`} />
                    </button>
                    {expanded[cat.id] && (
                      <div className="px-4 pb-4 text-sm text-slate-700 leading-relaxed">
                        {summary.categories?.[cat.id] || 'Carregando...'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'transitos' && (
            <>
              {!transits ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/><p className="text-slate-500 text-sm mt-2">Calculando trânsitos...</p></Card> :
               transits.transits?.length === 0 ? <Card className="elev-card p-8 text-center text-slate-500">Nenhum trânsito exato no momento.</Card> :
               <>
                <p className="text-sm text-slate-500 mb-3"><span className="font-bold text-amber-700">{transits.transits.length}</span> influências ativas</p>
                <div className="relative pl-12">
                  <div className="timeline-line" />
                  {transits.transits.map((t, i) => {
                    const s = aspectStyle(t.aspect);
                    return (
                      <div key={i} className="relative mb-5">
                        <div className={`absolute -left-12 top-1 h-8 w-8 ${s.color} rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md`}>{s.icon}</div>
                        <Card className="elev-card p-4">
                          <h3 className="font-bold brand-navy text-sm mb-1">{t.transit} em {t.transitSign} • {t.aspect} • {t.natal} natal</h3>
                          <p className="text-xs text-slate-500 mb-2">Aspecto entre o {t.transit} atual e seu {t.natal} natal em {t.natalSign} (orbe {t.orb}°)</p>
                          <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full text-white ${s.color}`}>{s.label}</span>
                        </Card>
                      </div>
                    );
                  })}
                </div>
                {transits.interpretation && (
                  <Card className="elev-card p-6 mt-6 markdown-body">
                    <ReactMarkdown>{transits.interpretation}</ReactMarkdown>
                  </Card>
                )}
               </>
              }
            </>
          )}

          {tab === 'futuro' && (
            <Card className="elev-card p-8 text-center">
              <Calendar className="h-10 w-10 text-amber-500 mx-auto mb-3" />
              <h3 className="font-bold brand-navy mb-2">Previsões Futuras</h3>
              <p className="text-sm text-slate-500 mb-4">Em breve você poderá ver as influências dos próximos dias e semanas.</p>
              <p className="text-xs text-slate-400">✨ Em desenvolvimento</p>
            </Card>
          )}
         </>
        }
      </div>
    </div>
  );
}
