'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Moon, ArrowLeft, Loader2, Sparkle, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';

export default function Sonhos() {
  const [description, setDescription] = useState('');
  const [interpretation, setInterpretation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  function load() {
    const token = localStorage.getItem('me_token');
    if (!token) return;
    fetch('/api/dreams', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(d => setHistory(d.dreams||[]));
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    if (description.trim().length < 10) { toast.error('Descreva o sonho com mais detalhes (mínimo 10 caracteres)'); return; }
    setLoading(true); setInterpretation(null);
    const token = localStorage.getItem('me_token');
    const res = await fetch('/api/dreams', {
      method: 'POST',
      headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
      body: JSON.stringify({ description }),
    });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error||'Erro'); setLoading(false); return; }
    setInterpretation(data.interpretation);
    setLoading(false);
    load();
  }

  async function removeOne(id) {
    if (!confirm('Remover este sonho?')) return;
    const token = localStorage.getItem('me_token');
    await fetch(`/api/dreams/${id}`, { method:'DELETE', headers:{Authorization:`Bearer ${token}`} });
    load();
  }

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <Link href="/meu-mapa"><Button data-testid="btn-back" variant="outline" className="mb-4 border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Voltar para Meu Mapa</Button></Link>
        <div className="text-center mb-6">
          <div className="h-14 w-14 rounded-2xl mx-auto bg-gradient-to-br from-fuchsia-600 to-purple-700 text-white flex items-center justify-center mb-3"><Moon className="h-7 w-7"/></div>
          <h1 className="text-3xl font-bold brand-navy">Interpretador de Sonhos</h1>
          <p className="text-slate-500 mt-1">Descreva seu sonho em detalhes — pessoas, lugares, objetos, animais, emoções, cores, situações.</p>
        </div>

        <Card className="elev-card p-6 mb-6">
          <form onSubmit={submit} className="space-y-4">
            <Textarea data-testid="input-dream" value={description} onChange={e=>setDescription(e.target.value)} rows={8} placeholder="Sonhei que estava em uma floresta, com um lobo branco que me olhava nos olhos..." className="text-slate-800 bg-white"/>
            <Button data-testid="btn-interpret" type="submit" disabled={loading} className="w-full bg-gradient-to-r from-fuchsia-600 to-purple-700 hover:from-fuchsia-700 hover:to-purple-800 text-white h-12 font-bold">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2"/> Interpretando...</> : <><Sparkle className="h-4 w-4 mr-2"/> Interpretar Sonho</>}
            </Button>
          </form>
        </Card>

        {interpretation && (
          <Card data-testid="dream-result" className="elev-card p-6 mb-6">
            <div className="markdown-body"><ReactMarkdown>{interpretation}</ReactMarkdown></div>
          </Card>
        )}

        {history.length > 0 && (
          <div>
            <h2 className="text-xl font-bold brand-navy mb-3">Histórico</h2>
            <div className="space-y-2">
              {history.map(h => (
                <Card key={h.id} className="elev-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-slate-400">{new Date(h.createdAt).toLocaleString('pt-BR')}</p>
                      <p className="text-sm text-slate-700 truncate mt-1">{h.description}</p>
                    </div>
                    <button onClick={()=>removeOne(h.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="h-4 w-4"/></button>
                  </div>
                  <details className="mt-2">
                    <summary className="text-xs text-amber-700 cursor-pointer">Ver interpretação</summary>
                    <div className="markdown-body mt-3"><ReactMarkdown>{h.interpretation}</ReactMarkdown></div>
                  </details>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
