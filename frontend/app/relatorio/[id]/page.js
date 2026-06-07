'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2, Star, Hash, Heart, Sparkle, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { toast } from 'sonner';

export default function Relatorio() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const ref = useRef(null);

  useEffect(() => { fetch(`/api/reports/${id}`).then(r=>r.json()).then(d => setReport(d.report)); }, [id]);

  async function downloadPdf() {
    const { default: jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;
    if (!ref.current) return;
    toast.info('Gerando PDF...');
    const canvas = await html2canvas(ref.current, { backgroundColor: '#0a0e27', scale: 2 });
    const img = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });
    const w = pdf.internal.pageSize.getWidth();
    const h = (canvas.height * w) / canvas.width;
    let position = 0, heightLeft = h;
    const pageH = pdf.internal.pageSize.getHeight();
    pdf.addImage(img, 'PNG', 0, position, w, h);
    heightLeft -= pageH;
    while (heightLeft > 0) { position = heightLeft - h; pdf.addPage(); pdf.addImage(img,'PNG',0,position,w,h); heightLeft -= pageH; }
    pdf.save(`${report?.title || 'relatorio'}.pdf`);
  }

  function share() {
    if (navigator.share) navigator.share({ title: report.title, url: window.location.href });
    else { navigator.clipboard.writeText(window.location.href); toast.success('Link copiado!'); }
  }

  if (!report) return (<div className="min-h-screen cosmic-bg"><Navbar/><div className="text-center py-20 text-slate-400">Carregando...</div></div>);

  const icon = { natal: Star, numerology: Hash, synastry: Heart, tarot: Sparkle }[report.type] || Star;
  const Ic = icon;

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Ic className="h-7 w-7 text-amber-400" />
            <h1 className="text-2xl md:text-3xl font-bold gold-text">{report.title}</h1>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link href="/meu-mapa"><Button data-testid="btn-back-meu-mapa" variant="outline" className="border-amber-500/30 text-amber-200"><ArrowLeft className="h-4 w-4 mr-1"/>Voltar para Meu Mapa</Button></Link>
            <Button variant="outline" onClick={share} className="border-amber-500/30 text-amber-200"><Share2 className="h-4 w-4 mr-1"/>Compartilhar</Button>
            <Button onClick={downloadPdf} className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold"><Download className="h-4 w-4 mr-1"/>PDF</Button>
          </div>
        </div>

        <Card ref={ref} className="p-8 md:p-12 bg-slate-900/70 gold-border markdown-body">
          {report.type === 'natal' && report.chart && (
            <div className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-3 not-prose">
              {[
                {l:'Sol',v:report.chart.planets.find(p=>p.key==='sun')?.sign},
                {l:'Lua',v:report.chart.planets.find(p=>p.key==='moon')?.sign},
                {l:'Ascendente',v:report.chart.ascendant?.sign},
                {l:'Mercúrio',v:report.chart.planets.find(p=>p.key==='mercury')?.sign},
                {l:'Vênus',v:report.chart.planets.find(p=>p.key==='venus')?.sign},
                {l:'Marte',v:report.chart.planets.find(p=>p.key==='mars')?.sign},
                {l:'Júpiter',v:report.chart.planets.find(p=>p.key==='jupiter')?.sign},
                {l:'Saturno',v:report.chart.planets.find(p=>p.key==='saturn')?.sign},
              ].map((it,i)=>(
                <div key={i} className="p-3 rounded-lg bg-slate-800/50 gold-border text-center">
                  <p className="text-[10px] uppercase tracking-widest text-amber-400/70">{it.l}</p>
                  <p className="text-sm font-semibold text-amber-100 mt-1">{it.v || '—'}</p>
                </div>
              ))}
            </div>
          )}
          {report.type === 'numerology' && report.numbers && (
            <div className="mb-8 grid grid-cols-2 md:grid-cols-5 gap-3 not-prose">
              {[
                {l:'Caminho de Vida',v:report.numbers.lifePath},{l:'Expressão',v:report.numbers.expression},
                {l:'Motivação',v:report.numbers.motivation},{l:'Personalidade',v:report.numbers.personality},
                {l:'Dia Natalício',v:report.numbers.birthDay},
              ].map((it,i)=>(
                <div key={i} className="p-4 rounded-lg bg-slate-800/50 gold-border text-center">
                  <p className="text-[10px] uppercase tracking-widest text-amber-400/70">{it.l}</p>
                  <p className="text-3xl font-bold gold-text mt-1">{it.v}</p>
                </div>
              ))}
            </div>
          )}
          {report.type === 'tarot' && report.cards && (
            <div className="mb-8 grid grid-cols-3 gap-3 not-prose">
              {report.cards.map((c,i)=>(
                <div key={i} className="p-4 rounded-lg bg-gradient-to-br from-purple-900/40 to-slate-900 gold-border text-center">
                  <p className="text-[10px] uppercase tracking-widest text-amber-400/70">{['Passado','Presente','Futuro'][i]}</p>
                  <p className="text-base font-semibold text-amber-100 mt-2">{c.name}</p>
                  {c.reversed && <p className="text-[10px] text-orange-300 mt-1">(invertida)</p>}
                </div>
              ))}
            </div>
          )}
          {report.type === 'synastry' && report.chart1 && report.chart2 && (
            <div className="mb-8 grid grid-cols-2 gap-3 not-prose">
              {[report.chart1, report.chart2].map((ch,i)=>(
                <div key={i} className="p-4 rounded-lg bg-slate-800/50 gold-border">
                  <p className="text-xs uppercase tracking-widest text-amber-400/70 mb-2">Pessoa {i+1}</p>
                  <div className="text-sm space-y-1 text-slate-300">
                    <p>Sol: <span className="text-amber-200">{ch.planets.find(p=>p.key==='sun')?.sign}</span></p>
                    <p>Lua: <span className="text-amber-200">{ch.planets.find(p=>p.key==='moon')?.sign}</span></p>
                    <p>Asc: <span className="text-amber-200">{ch.ascendant.sign}</span></p>
                    <p>Vênus: <span className="text-amber-200">{ch.planets.find(p=>p.key==='venus')?.sign}</span></p>
                    <p>Marte: <span className="text-amber-200">{ch.planets.find(p=>p.key==='mars')?.sign}</span></p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <ReactMarkdown>{report.interpretation}</ReactMarkdown>
        </Card>
      </div>
    </div>
  );
}
