'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Tarot() {
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault(); setLoading(true);
    try {
      const token = localStorage.getItem('me_token');
      const res = await fetch('/api/tarot', { method:'POST', headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})}, body: JSON.stringify({ question }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error||'Erro');
      router.push(`/relatorio/${data.id}`);
    } catch (err) { toast.error(err.message); setLoading(false); }
  }

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10 max-w-2xl">
        <div className="text-center mb-8">
          <Sparkle className="h-12 w-12 text-amber-400 mx-auto mb-3" />
          <h1 className="text-4xl font-bold mb-2">Leitura de <span className="gold-text">Tarot</span></h1>
          <p className="text-slate-400">3 cartas: Passado, Presente, Futuro. Respire fundo antes de começar.</p>
        </div>
        <Card className="p-8 bg-slate-900/70 gold-border">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <Label>Sua pergunta (opcional)</Label>
              <Input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ex: O que preciso saber sobre meu trabalho?" />
              <p className="text-xs text-slate-500 mt-1">Você pode deixar em branco para uma leitura aberta.</p>
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold h-12 gold-glow">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2"/> Embaralhando as cartas...</> : 'Tirar as cartas'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
