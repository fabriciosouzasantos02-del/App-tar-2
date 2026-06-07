'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Loader2, Plus, ArrowLeft, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SIGN_SYMBOL = { 'Áries':'♈','Touro':'♉','Gêmeos':'♊','Câncer':'♋','Leão':'♌','Virgem':'♍','Libra':'♎','Escorpião':'♏','Sagitário':'♐','Capricórnio':'♑','Aquário':'♒','Peixes':'♓' };
const ELEMENTS = { 'Áries':'fogo','Leão':'fogo','Sagitário':'fogo','Touro':'terra','Virgem':'terra','Capricórnio':'terra','Gêmeos':'ar','Libra':'ar','Aquário':'ar','Câncer':'agua','Escorpião':'agua','Peixes':'agua' };
const QUALITIES = { 'Áries':'cardinal','Câncer':'cardinal','Libra':'cardinal','Capricórnio':'cardinal','Touro':'fixo','Leão':'fixo','Escorpião':'fixo','Aquário':'fixo','Gêmeos':'mutavel','Virgem':'mutavel','Sagitário':'mutavel','Peixes':'mutavel' };
const POLARITY = { fogo:'yang', ar:'yang', terra:'yin', agua:'yin' };
const COLOR = { fogo:'#ef4444', terra:'#f59e0b', ar:'#a5b4fc', agua:'#38bdf8', cardinal:'#3b82f6', fixo:'#1d4ed8', mutavel:'#60a5fa' };

export default function MeuMapa() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = typeof window !== 'undefined' && localStorage.getItem('me_token');
    if (!token) { router.push('/login'); return; }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(async d => {
        setUser(d.user);
        if (d.user?.mainChartId) {
          const r = await fetch(`/api/reports/${d.user.mainChartId}`).then(r=>r.json());
          setReport(r.report);
        }
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="min-h-screen"><Navbar/><div className="text-center py-20 text-slate-400"><Loader2 className="h-6 w-6 animate-spin mx-auto"/></div></div>;

  if (!user?.mainChartId || !report) {
    return (
      <div className="min-h-screen"><Navbar/>
        <div className="container mx-auto px-4 py-12 max-w-2xl text-center">
          <Star className="h-12 w-12 text-amber-500 mx-auto mb-3" />
          <h1 className="text-3xl font-bold brand-navy mb-2">Meu Mapa</h1>
          <p className="text-slate-500 mb-6">Você ainda não criou seu mapa pessoal. Crie agora para acessar todas as análises.</p>
          <Link href="/mapa-astral"><Button data-testid="btn-create-first-chart" className="bg-brand-navy hover:bg-slate-900 text-white"><Plus className="h-4 w-4 mr-1"/> Criar meu mapa</Button></Link>
        </div>
      </div>
    );
  }

  const chart = report.chart;
  const planets = chart?.planets || [];
  const p = (k) => planets.find(pl=>pl.key===k);
  const sun = p('sun'), moon = p('moon');
  const asc = chart?.ascendant?.sign;
  const subject = report.subject || {};

  // distribuição energética
  const counts = { fogo:0, terra:0, ar:0, agua:0, cardinal:0, fixo:0, mutavel:0, yang:0, yin:0 };
  planets.forEach(pl => { const el = ELEMENTS[pl.sign]; const q = QUALITIES[pl.sign]; if (el){ counts[el]++; counts[POLARITY[el]]++; } if (q) counts[q]++; });
  const totalEl = counts.fogo+counts.terra+counts.ar+counts.agua || 1;
  const totalQ = counts.cardinal+counts.fixo+counts.mutavel || 1;
  const totalP = counts.yang+counts.yin || 1;
  const pct = (n,t) => Math.round((n/t)*100);

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* CABEÇALHO */}
        <Card className="elev-card p-6 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            {user.photo && <img src={user.photo} alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-amber-300"/>}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold brand-navy">{user.name}</h1>
              <p className="text-sm text-slate-500">{subject.day}/{subject.month}/{subject.year} {subject.hour!=null?`• ${String(subject.hour).padStart(2,'0')}:${String(subject.minute||0).padStart(2,'0')}`:''} {subject.city?`• ${subject.city}`:''}</p>
            </div>
            <Link href="/mapa-astral"><Button data-testid="btn-edit-chart" variant="outline" className="border-slate-300 text-slate-700">Editar mapa</Button></Link>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-5">
            {[{label:'Sol',d:sun},{label:'Lua',d:moon},{label:'Ascendente',d:{sign:asc}}].map((it,i)=>(
              <div key={i} className="text-center p-3 rounded-xl bg-gradient-to-br from-indigo-50 to-amber-50">
                <p className="text-[10px] uppercase tracking-widest text-amber-700 mb-1 font-bold">{it.label}</p>
                <p className="text-2xl mb-0.5">{SIGN_SYMBOL[it.d?.sign] || '✨'}</p>
                <p className="text-sm font-semibold brand-navy">{it.d?.sign || '—'}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* DISTRIBUIÇÃO ENERGÉTICA */}
        <Card className="elev-card p-6 mb-6" data-testid="distribuicao-energetica">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-brand-navy text-white font-bold flex items-center justify-center text-sm">1</div>
            <h2 className="text-xl font-bold brand-navy">SUA DISTRIBUIÇÃO ENERGÉTICA</h2>
          </div>
          <p className="text-sm text-slate-600 mb-4">Veja o equilíbrio entre as diferentes energias do seu mapa astral — elementos, qualidades e polaridade.</p>

          <h3 className="text-sm font-bold text-slate-700 mt-4 mb-2">Elementos</h3>
          {['fogo','terra','ar','agua'].map(el => (
            <div key={el} className="flex items-center gap-3 mb-2">
              <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden"><div style={{width:`${pct(counts[el],totalEl)}%`, background:COLOR[el]}} className="h-full rounded-full"/></div>
              <span className="text-sm font-bold text-slate-700 w-28 capitalize">{pct(counts[el],totalEl)}% {el}</span>
            </div>
          ))}

          <h3 className="text-sm font-bold text-slate-700 mt-5 mb-2">Qualidades</h3>
          {['cardinal','fixo','mutavel'].map(q => (
            <div key={q} className="flex items-center gap-3 mb-2">
              <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden"><div style={{width:`${pct(counts[q],totalQ)}%`, background:COLOR[q]}} className="h-full rounded-full"/></div>
              <span className="text-sm font-bold text-slate-700 w-28 capitalize">{pct(counts[q],totalQ)}% {q}</span>
            </div>
          ))}

          <h3 className="text-sm font-bold text-slate-700 mt-5 mb-2">Polarização Energética</h3>
          {['yang','yin'].map(po => (
            <div key={po} className="flex items-center gap-3 mb-2">
              <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden"><div style={{width:`${pct(counts[po],totalP)}%`, background:po==='yang'?'#1d4ed8':'#3b82f6'}} className="h-full rounded-full"/></div>
              <span className="text-sm font-bold text-slate-700 w-32">{pct(counts[po],totalP)}% {po==='yang'?'YANG / ATIVO':'YIN / REATIVO'}</span>
            </div>
          ))}
        </Card>

        {/* POSIÇÃO DOS ASTROS */}
        <Card className="elev-card p-6 mb-6" data-testid="posicao-astros">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-brand-navy text-white font-bold flex items-center justify-center text-sm">2</div>
            <h2 className="text-xl font-bold brand-navy">POSIÇÃO DOS ASTROS</h2>
          </div>
          <p className="text-sm text-slate-600 mb-4">Cada planeta está alinhado a um signo que carrega uma forma singular de operar.</p>
          <div className="space-y-2">
            {planets.map((pl, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-indigo-50/50 hover:bg-indigo-50">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{SIGN_SYMBOL[pl.sign] || '✨'}</span>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{pl.name || pl.key}</p>
                    <p className="text-xs text-slate-500">aos {Math.floor(pl.degree||0)}° de {pl.sign}</p>
                  </div>
                </div>
                {pl.house && <span className="text-xs text-slate-500">Casa {pl.house}</span>}
              </div>
            ))}
            {asc && <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50/70">
              <div className="flex items-center gap-3"><span className="text-xl">↑</span><div><p className="font-semibold text-slate-800 text-sm">Ascendente</p><p className="text-xs text-slate-500">aos {Math.floor(chart.ascendant.degree||0)}° de {asc}</p></div></div>
            </div>}
            {chart?.midheaven?.sign && <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50/70">
              <div className="flex items-center gap-3"><span className="text-xl">Mc</span><div><p className="font-semibold text-slate-800 text-sm">Meio do Céu</p><p className="text-xs text-slate-500">aos {Math.floor(chart.midheaven.degree||0)}° de {chart.midheaven.sign}</p></div></div>
            </div>}
          </div>
        </Card>

        {/* ASPECTOS PLANETÁRIOS */}
        {chart?.aspects?.length > 0 && (
          <Card className="elev-card p-6 mb-6" data-testid="aspectos-planetarios">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-8 w-8 rounded-full bg-brand-navy text-white font-bold flex items-center justify-center text-sm">3</div>
              <h2 className="text-xl font-bold brand-navy">ASPECTOS PLANETÁRIOS</h2>
            </div>
            <p className="text-sm text-slate-600 mb-4">Os aspectos mostram como os planetas interagem entre si — comunicações fluidas ou tensas.</p>
            <div className="grid md:grid-cols-2 gap-2">
              {chart.aspects.slice(0,20).map((a,i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-50 text-sm">
                  <p className="font-semibold text-slate-800">{a.point1} <span className="text-amber-700">{a.aspect}</span> {a.point2}</p>
                  {a.orb!=null && <p className="text-xs text-slate-500">ORB {Number(a.orb).toFixed(2)}°</p>}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* INTERPRETAÇÃO */}
        <Card className="elev-card p-6 mb-6" data-testid="interpretacao">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-brand-navy text-white font-bold flex items-center justify-center text-sm">4</div>
            <h2 className="text-xl font-bold brand-navy">INTERPRETAÇÃO COMPLETA</h2>
          </div>
          <div className="markdown-body">
            <ReactMarkdown>{report.interpretation || ''}</ReactMarkdown>
          </div>
        </Card>

        <div className="flex gap-3 flex-wrap">
          <Link href="/dashboard"><Button data-testid="btn-back-dashboard" variant="outline" className="border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Início</Button></Link>
          <Link href="/mapas-extras"><Button data-testid="btn-go-extras" className="bg-brand-navy hover:bg-slate-900 text-white">Mapas Extras</Button></Link>
        </div>
      </div>
    </div>
  );
}
