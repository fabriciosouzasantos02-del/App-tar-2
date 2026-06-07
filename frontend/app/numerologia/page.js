'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Hash, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Numerologia() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', birthDate: '' });
  const [loading, setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault(); setLoading(true);
    try {
      const token = localStorage.getItem('me_token');
      const res = await fetch('/api/numerology', { method:'POST', headers:{'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{})}, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro');
      router.push(`/relatorio/${data.id}`);
    } catch (err) { toast.error(err.message); setLoading(false); }
  }
  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-12 max-w-2xl">
        <div className="text-center mb-10">
          <Hash className="h-12 w-12 text-amber-400 mx-auto mb-4" />
          <h1 className="text-4xl font-bold mb-2">Sua <span className="gold-text">Numerologia</span></h1>
          <p className="text-slate-400">Use seu nome completo de nascimento para resultados precisos.</p>
        </div>
        <Card className="p-8 bg-slate-900/70 gold-border">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <Label>Nome completo de nascimento</Label>
              <Input value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} required placeholder="Como aparece na sua certidão" />
            </div>
            <div>
              <Label>Data de nascimento</Label>
              <Input type="date" value={form.birthDate} onChange={e=>setForm({...form,birthDate:e.target.value})} required />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold h-12 gold-glow">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2"/> Calculando...</> : 'Gerar minha Numerologia'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
