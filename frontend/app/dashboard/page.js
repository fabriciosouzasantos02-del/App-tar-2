'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import SkyNow from '@/components/SkyNow';
import AstroLessons from '@/components/AstroLessons';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Hash, Heart, FileText, Plus, Sun, Moon, Sparkle, MessageCircle, Book, Users, ChevronRight, TrendingUp } from 'lucide-react';

const TOOLS = [
  { href:'/meu-mapa', icon: Star, title:'Meu Mapa', color:'bg-gradient-to-br from-indigo-600 to-blue-700' },
  { href:'/mapas-extras', icon: Plus, title:'Mapas Extras', color:'bg-gradient-to-br from-sky-500 to-indigo-600' },
  { href:'/numerologia', icon: Hash, title:'Numerologia', color:'bg-gradient-to-br from-orange-500 to-amber-600' },
  { href:'/sinastria', icon: Heart, title:'Sinastria', color:'bg-gradient-to-br from-rose-500 to-pink-600' },
  { href:'/horoscopo', icon: Sun, title:'Horóscopo', color:'bg-gradient-to-br from-amber-500 to-yellow-600' },
  { href:'/transitos', icon: TrendingUp, title:'Trânsitos', color:'bg-gradient-to-br from-violet-600 to-indigo-700' },
  { href:'/ciclo-lunar', icon: Moon, title:'Ciclo Lunar', color:'bg-gradient-to-br from-sky-500 to-cyan-600' },
  { href:'/tarot', icon: Sparkle, title:'Tarot', color:'bg-gradient-to-br from-purple-600 to-fuchsia-600' },
  { href:'/sonhos', icon: Moon, title:'Sonhos', color:'bg-gradient-to-br from-fuchsia-600 to-purple-700' },
  { href:'/cores-do-mes', icon: Sparkle, title:'Cores do Mês', color:'bg-gradient-to-br from-pink-500 to-rose-500' },
  { href:'/amuletos', icon: Star, title:'Amuletos', color:'bg-gradient-to-br from-emerald-500 to-teal-600' },
  { href:'/semana', icon: Book, title:'Semana', color:'bg-gradient-to-br from-slate-600 to-slate-800' },
  { href:'/tarot-semana', icon: Sparkle, title:'Tarô Semanal', color:'bg-gradient-to-br from-purple-700 to-indigo-700' },
  { href:'/astro-ia', icon: MessageCircle, title:'Estela IA', color:'bg-gradient-to-br from-emerald-500 to-teal-600' },
  { href:'/diario', icon: Book, title:'Diário', color:'bg-gradient-to-br from-slate-600 to-slate-800' },
];

const SIGN_SYMBOL = { 'Áries':'♈','Touro':'♉','Gêmeos':'♊','Câncer':'♋','Leão':'♌','Virgem':'♍','Libra':'♎','Escorpião':'♏','Sagitário':'♐','Capricórnio':'♑','Aquário':'♒','Peixes':'♓' };

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [mainChart, setMainChart] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' && localStorage.getItem('me_token');
    if (!token) { router.push('/login'); return; }
    const u = JSON.parse(localStorage.getItem('me_user') || 'null');
    setUser(u);
    Promise.all([
      fetch('/api/reports', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()),
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()),
    ]).then(async ([reportsData, meData]) => {
      setReports(reportsData.reports || []);
      if (meData.user?.mainChartId) {
        const r = await fetch(`/api/reports/${meData.user.mainChartId}`).then(r=>r.json());
        setMainChart(r.report);
      }
      setLoading(false);
    });
  }, []);

  if (!user) return null;

  const sunSign = mainChart?.chart?.planets?.find(p=>p.key==='sun')?.sign;
  const moonSign = mainChart?.chart?.planets?.find(p=>p.key==='moon')?.sign;
  const ascSign = mainChart?.chart?.ascendant?.sign;

  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-5xl">

        {/* HERO PERSONALIZADO */}
        <div className="mb-6">
          <p className="text-xs text-amber-600 uppercase tracking-widest font-semibold">Área pessoal</p>
          <h1 className="text-3xl md:text-4xl font-bold brand-navy mt-1">Olá, <span className="gold-text">{user.name?.split(' ')[0]}</span></h1>
          <p className="text-slate-500 mt-1">{new Date().toLocaleDateString('pt-BR',{weekday:'long', day:'numeric', month:'long'})}</p>
        </div>

        {/* RESUMO DO MAPA */}
        {mainChart && (
          <div className="starry-card text-white p-6 rounded-2xl mb-6 relative">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Resumo do seu Mapa</h2>
                <Link href={`/relatorio/${mainChart.id}`} className="text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1">Ver completo <ChevronRight className="h-3 w-3" /></Link>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[{label:'Sol',sign:sunSign},{label:'Lua',sign:moonSign},{label:'Ascendente',sign:ascSign}].map((it,i)=>(
                  <div key={i} className="text-center">
                    <p className="text-[10px] uppercase tracking-widest text-amber-300/80 mb-1">{it.label}</p>
                    <p className="text-2xl mb-0.5">{SIGN_SYMBOL[it.sign] || '✨'}</p>
                    <p className="text-sm font-semibold">{it.sign || '—'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!mainChart && !loading && (
          <Card className="elev-card p-6 mb-6 text-center">
            <Star className="h-12 w-12 text-amber-500 mx-auto mb-2" />
            <h3 className="font-bold brand-navy text-lg mb-1">Crie seu primeiro Mapa Astral</h3>
            <p className="text-sm text-slate-500 mb-4">Comece sua jornada de autoconhecimento agora</p>
            <Link href="/mapa-astral"><Button className="bg-brand-navy hover:bg-slate-900 text-white"><Plus className="h-4 w-4 mr-1"/> Criar meu mapa</Button></Link>
          </Card>
        )}

        {/* HORÓSCOPO PERSONALIZADO CTA */}
        {mainChart && (
          <Link href="/horoscopo/personalizado" className="block mb-6">
            <Card className="elev-card p-5 flex items-center gap-4 hover:border-amber-400 transition">
              <div className="h-14 w-14 rounded-xl orange-gradient flex items-center justify-center text-white shrink-0">
                <Sun className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold brand-navy">Horóscopo Personalizado</h3>
                <p className="text-sm text-slate-500">Veja as influências diárias sobre seu mapa</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </Card>
          </Link>
        )}

        {/* CÉU AGORA */}
        <div className="mb-6">
          <SkyNow />
        </div>

        {/* FERRAMENTAS */}
        <h2 className="text-xl font-bold brand-navy mb-3">Explore o Mapa Estrelar</h2>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-6">
          {TOOLS.map(t => (
            <Link key={t.href} href={t.href}>
              <div className="elev-card p-4 text-center cursor-pointer hover:-translate-y-0.5 transition">
                <div className={`h-12 w-12 mx-auto rounded-xl ${t.color} flex items-center justify-center text-white mb-2 shadow-md`}>
                  <t.icon className="h-6 w-6" />
                </div>
                <p className="text-xs font-semibold brand-navy leading-tight">{t.title}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* LIÇÕES */}
        <div className="mb-6">
          <AstroLessons />
        </div>

        {/* RELATÓRIOS */}
        <h2 className="text-xl font-bold brand-navy mb-3">Meus Relatórios</h2>
        {loading ? <p className="text-slate-400">Carregando...</p> : reports.length === 0 ? (
          <Card className="elev-card p-8 text-center">
            <FileText className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">Nenhum relatório ainda</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-3 mb-6">
            {reports.slice(0,6).map(r => {
              const Ic = { natal: Star, numerology: Hash, synastry: Heart, tarot: Sparkle }[r.type] || FileText;
              return (
                <Link key={r.id} href={`/relatorio/${r.id}`}>
                  <Card className="elev-card p-4 flex items-center gap-3 cursor-pointer">
                    <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center"><Ic className="h-5 w-5 text-amber-600" /></div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold brand-navy text-sm truncate">{r.title}</h3>
                      <p className="text-xs text-slate-500">{new Date(r.createdAt).toLocaleString('pt-BR')}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
