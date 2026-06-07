'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Star, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function MapaAstral() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', date: '', time: '12:00', city: '' });
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMainChart, setHasMainChart] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const token = typeof window !== 'undefined' && localStorage.getItem('me_token');
    if (!token) return;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { if (d?.user?.birthData) setHasMainChart(true); });
  }, []);

  async function searchCity(q) {
    setForm({...form, city: q});
    if (q.length < 3) { setCities([]); return; }
    const r = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    const d = await r.json();
    setCities(d.results || []);
  }

  function startSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.date) { toast.error('Preencha nome e data'); return; }
    if (hasMainChart) { setShowWarning(true); return; }
    doSubmit(false);
  }

  async function doSubmit(replaceMain) {
    setShowWarning(false);
    setLoading(true);
    try {
      const [year, month, day] = form.date.split('-').map(Number);
      const [hour, minute] = form.time.split(':').map(Number);
      const payload = {
        name: form.name, year, month, day, hour, minute,
        latitude: selectedCity?.latitude || 0,
        longitude: selectedCity?.longitude || 0,
        city: selectedCity?.name || form.city,
        replaceMain,
      };
      const token = localStorage.getItem('me_token');
      const res = await fetch('/api/natal-chart', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {}) },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro');
      router.push(`/meu-mapa`);
    } catch (err) { toast.error(err.message); setLoading(false); }
  }

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-12 max-w-2xl">
        <div className="text-center mb-10">
          <Star className="h-12 w-12 text-amber-400 mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-2">Criar <span className="gold-text">Meu Mapa</span></h1>
          <p className="text-slate-400">Preencha seus dados de nascimento para gerar uma análise completa.</p>
        </div>

        <Card className="p-8 bg-slate-900/70 gold-border">
          <form onSubmit={startSubmit} className="space-y-5">
            <div>
              <Label data-testid="label-name">Nome completo</Label>
              <Input data-testid="input-name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data de nascimento</Label>
                <Input data-testid="input-date" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required />
              </div>
              <div>
                <Label>Hora (se souber)</Label>
                <Input data-testid="input-time" type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} />
              </div>
            </div>
            <div className="relative">
              <Label>Cidade de nascimento</Label>
              <Input data-testid="input-city" value={form.city} onChange={e=>{ searchCity(e.target.value); setSelectedCity(null); }} placeholder="Ex: São Paulo" />
              {cities.length > 0 && !selectedCity && (
                <div className="absolute z-10 w-full mt-1 bg-slate-900 gold-border rounded-md max-h-48 overflow-auto">
                  {cities.map((c,i) => (
                    <button key={i} type="button" onClick={()=>{ setSelectedCity(c); setForm({...form, city: `${c.name}, ${c.admin1||''} ${c.country_code}`}); setCities([]); }} className="w-full text-left px-3 py-2 hover:bg-slate-800 text-sm">
                      {c.name}, {c.admin1 || ''} <span className="text-slate-500">{c.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button data-testid="btn-generate-chart" type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold h-12">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2"/> Gerando seu mapa...</> : 'Gerar meu Mapa Astral'}
            </Button>
            {loading && <p className="text-xs text-center text-slate-500">Isso pode levar 20–40 segundos. Vale a pena. ✨</p>}
          </form>
        </Card>
      </div>

      <Dialog open={showWarning} onOpenChange={setShowWarning}>
        <DialogContent data-testid="dialog-replace-warning">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-6 w-6 text-amber-600" />
              </div>
              <DialogTitle>Atenção</DialogTitle>
            </div>
            <DialogDescription className="pt-3 space-y-2">
              <p>Você já possui um mapa pessoal cadastrado.</p>
              <p>Ao criar um novo mapa, <strong className="text-slate-900">todas as informações do seu mapa pessoal atual serão substituídas</strong>.</p>
              <p>O novo mapa será salvo como seu mapa principal.</p>
              <p className="text-sm text-amber-700">Se deseja criar um mapa para outra pessoa, utilize a opção <strong>Mapas Extras</strong>.</p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button data-testid="btn-cancel-replace" variant="outline" onClick={()=>setShowWarning(false)} className="border-slate-300 text-slate-700">Cancelar</Button>
            <Button data-testid="btn-confirm-replace" onClick={()=>doSubmit(true)} className="bg-amber-500 hover:bg-amber-600 text-slate-900">Continuar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
