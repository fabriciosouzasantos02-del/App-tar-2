'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

export default function Cadastro() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault(); setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro');
      localStorage.setItem('me_token', data.token);
      localStorage.setItem('me_user', JSON.stringify(data.user));
      toast.success('Conta criada com sucesso!');
      router.push('/dashboard');
    } catch (err) { toast.error(err.message); } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen cosmic-bg flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-8 bg-slate-900/70 gold-border">
        <Link href="/" className="flex items-center justify-center gap-2 mb-6">
          <Sparkles className="h-6 w-6 text-amber-400" />
          <span className="text-xl font-bold gold-text">Mapa Estrelar</span>
        </Link>
        <h1 className="text-2xl font-bold text-center mb-2">Criar conta</h1>
        <p className="text-sm text-slate-400 text-center mb-6">Comece sua jornada cósmica</p>
        <form onSubmit={submit} className="space-y-4">
          <div><Label>Nome completo</Label><Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
          <div><Label>E-mail</Label><Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
          <div><Label>Senha</Label><Input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} minLength={6} required /></div>
          <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold h-11">
            {loading ? 'Criando...' : 'Criar conta'}
          </Button>
        </form>
        <p className="text-sm text-center text-slate-400 mt-6">Já tem conta? <Link href="/login" className="text-amber-300 hover:underline">Entrar</Link></p>
      </Card>
    </div>
  );
}
