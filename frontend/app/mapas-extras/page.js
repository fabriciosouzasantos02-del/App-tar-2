'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { PlusCircle, ArrowLeft, Trash2, Loader2, FileText, User } from 'lucide-react';
import { toast } from 'sonner';

export default function MapasExtras() {
  const router = useRouter();
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', photo:'', date:'', time:'12:00', city:'' });
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [saving, setSaving] = useState(false);

  function fetchCharts() {
    const token = localStorage.getItem('me_token');
    if (!token) { router.push('/login'); return; }
    fetch('/api/extra-charts', { headers: { Authorization: `Bearer ${token}` } })
      .then(r=>r.json()).then(d => { setCharts(d.charts||[]); setLoading(false); });
  }
  useEffect(fetchCharts, []);

  async function searchCity(q) {
    setForm({...form, city: q});
    if (q.length < 3) { setCities([]); return; }
    const r = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    const d = await r.json();
    setCities(d.results || []);
  }

  function onPhoto(e) {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 2 * 1024 * 1024) { toast.error('Imagem deve ter no máx 2MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setForm(p => ({...p, photo: ev.target.result}));
    reader.readAsDataURL(f);
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.name || !form.date) { toast.error('Preencha nome e data'); return; }
    setSaving(true);
    try {
      const [year, month, day] = form.date.split('-').map(Number);
      const [hour, minute] = form.time.split(':').map(Number);
      const payload = {
        name: form.name, photo: form.photo, year, month, day, hour, minute,
        latitude: selectedCity?.latitude || 0,
        longitude: selectedCity?.longitude || 0,
        city: selectedCity?.name || form.city,
      };
      const token = localStorage.getItem('me_token');
      const res = await fetch('/api/extra-charts', {
        method: 'POST',
        headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro');
      toast.success('Mapa extra criado!');
      setShowForm(false);
      setForm({ name:'', photo:'', date:'', time:'12:00', city:'' });
      setSelectedCity(null);
      fetchCharts();
    } catch (err) { toast.error(err.message); }
    setSaving(false);
  }

  async function remove(id) {
    if (!confirm('Remover este mapa extra?')) return;
    const token = localStorage.getItem('me_token');
    await fetch(`/api/extra-charts/${id}`, { method:'DELETE', headers: { Authorization:`Bearer ${token}` } });
    toast.success('Mapa removido');
    fetchCharts();
  }

  return (
    <div className="min-h-screen"><Navbar/>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <Link href="/meu-mapa"><Button data-testid="btn-back-meu-mapa" variant="outline" className="border-slate-300 text-slate-700"><ArrowLeft className="h-4 w-4 mr-1"/> Voltar para Meu Mapa</Button></Link>
        </div>
        <div className="text-center mb-6">
          <PlusCircle className="h-10 w-10 mx-auto brand-accent mb-2" />
          <h1 className="text-3xl font-bold brand-navy">Mapas Extras</h1>
          <p className="text-slate-500 mt-1">Crie mapas de outras pessoas — familiares, amigos, pessoas queridas. <strong>Máximo 2.</strong></p>
        </div>

        <div className="text-center mb-6">
          <Button
            data-testid="btn-open-form-extra"
            onClick={()=> charts.length >= 2 ? toast.error('Limite de 2 mapas extras atingido') : setShowForm(true)}
            className="bg-brand-navy hover:bg-slate-900 text-white">
            <PlusCircle className="h-4 w-4 mr-1"/> Criar novo mapa extra ({charts.length}/2)
          </Button>
        </div>

        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
          charts.length === 0 ? <Card className="elev-card p-12 text-center"><FileText className="h-10 w-10 text-slate-300 mx-auto mb-2"/><p className="text-slate-500">Você ainda não tem mapas extras.</p></Card> :
          <div className="grid md:grid-cols-2 gap-3">
            {charts.map(c => (
              <Card key={c.id} data-testid={`extra-chart-${c.id}`} className="elev-card p-4 flex items-center gap-3">
                {c.photo ? <img src={c.photo} alt="" className="h-12 w-12 rounded-full object-cover ring-2 ring-amber-200"/> :
                  <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center"><User className="h-6 w-6 text-amber-700"/></div>}
                <Link href={`/relatorio/${c.id}`} className="flex-1 min-w-0">
                  <h3 className="font-semibold brand-navy text-sm truncate">{c.name}</h3>
                  <p className="text-xs text-slate-500">{c.subject?.day}/{c.subject?.month}/{c.subject?.year} {c.subject?.city ? `• ${c.subject.city}`:''}</p>
                </Link>
                <button onClick={()=>remove(c.id)} data-testid={`btn-delete-${c.id}`} className="text-slate-400 hover:text-red-500"><Trash2 className="h-4 w-4"/></button>
              </Card>
            ))}
          </div>
        }
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent data-testid="dialog-create-extra" className="max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Mapa Extra</DialogTitle>
            <DialogDescription>Crie um mapa para alguém especial — familiar, amigo ou pessoa querida.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="flex items-center gap-3">
              {form.photo ? <img src={form.photo} className="h-14 w-14 rounded-full object-cover ring-2 ring-amber-200"/> :
                <div className="h-14 w-14 rounded-full bg-amber-50 flex items-center justify-center"><User className="h-7 w-7 text-amber-600"/></div>}
              <label className="text-sm cursor-pointer text-amber-700 underline">
                <input type="file" data-testid="input-photo" accept="image/*" onChange={onPhoto} className="hidden"/>
                {form.photo ? 'Trocar foto' : 'Adicionar foto (opcional)'}
              </label>
            </div>
            <div>
              <Label className="text-slate-700">Nome</Label>
              <Input data-testid="input-extra-name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="text-slate-900" required/>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-slate-700">Data</Label><Input data-testid="input-extra-date" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className="text-slate-900" required/></div>
              <div><Label className="text-slate-700">Hora</Label><Input data-testid="input-extra-time" type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} className="text-slate-900"/></div>
            </div>
            <div className="relative">
              <Label className="text-slate-700">Cidade</Label>
              <Input data-testid="input-extra-city" value={form.city} onChange={e=>{ searchCity(e.target.value); setSelectedCity(null); }} placeholder="Ex: São Paulo" className="text-slate-900"/>
              {cities.length > 0 && !selectedCity && (
                <div className="absolute z-10 w-full mt-1 bg-white border rounded-md max-h-40 overflow-auto shadow-lg">
                  {cities.map((c,i) => (
                    <button key={i} type="button" onClick={()=>{ setSelectedCity(c); setForm({...form, city: `${c.name}, ${c.admin1||''} ${c.country_code}`}); setCities([]); }} className="w-full text-left px-3 py-2 hover:bg-slate-50 text-sm text-slate-800">
                      {c.name}, {c.admin1 || ''} <span className="text-slate-500">{c.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button data-testid="btn-cancel-extra" type="button" variant="outline" onClick={()=>setShowForm(false)} className="border-slate-300 text-slate-700">Cancelar</Button>
              <Button data-testid="btn-submit-extra" type="submit" disabled={saving} className="bg-amber-500 hover:bg-amber-600 text-slate-900">{saving?<Loader2 className="h-4 w-4 animate-spin"/>:'Criar mapa'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
