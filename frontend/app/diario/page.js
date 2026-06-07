'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Book, Plus, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const MOODS = ['😊','😌','😔','😢','😠','😤','🤔','✨','🔥','🌙'];

export default function Diario() {
  const router = useRouter();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title:'', content:'', mood: '✨' });

  function load() {
    const token = localStorage.getItem('me_token');
    if (!token) { router.push('/login'); return; }
    fetch('/api/diary', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(d=>{ setEntries(d.entries||[]); setLoading(false); });
  }
  useEffect(load, []);

  async function save(e) {
    e.preventDefault();
    if (!form.content.trim()) { toast.error('Escreva algo'); return; }
    const token = localStorage.getItem('me_token');
    const res = await fetch('/api/diary', { method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`}, body: JSON.stringify(form) });
    if (res.ok) { setForm({title:'',content:'',mood:'✨'}); setAdding(false); load(); toast.success('Salvo!'); }
  }

  async function remove(id) {
    if (!confirm('Apagar esta anotação?')) return;
    const token = localStorage.getItem('me_token');
    await fetch(`/api/diary/${id}`, { method:'DELETE', headers:{Authorization:`Bearer ${token}`} });
    load();
  }

  return (
    <div className="min-h-screen cosmic-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-10 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3"><Book className="h-8 w-8 text-amber-400"/><h1 className="text-3xl font-bold gold-text">Diário</h1></div>
          {!adding && <Button onClick={()=>setAdding(true)} className="bg-amber-500 hover:bg-amber-400 text-slate-900"><Plus className="h-4 w-4 mr-1"/> Nova anotação</Button>}
        </div>

        {adding && (
          <Card className="p-6 mb-6 bg-slate-900/70 gold-border">
            <form onSubmit={save} className="space-y-4">
              <div><Label>Título</Label><Input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Como foi seu dia?" /></div>
              <div><Label>Anotação</Label><Textarea value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={6} placeholder="Escreva livremente..." required /></div>
              <div>
                <Label>Humor</Label>
                <div className="flex gap-2 flex-wrap mt-1">
                  {MOODS.map(m=>(
                    <button type="button" key={m} onClick={()=>setForm({...form,mood:m})} className={`text-2xl p-2 rounded-lg ${form.mood===m?'bg-amber-500/20 ring-2 ring-amber-400':'bg-slate-800/50'}`}>{m}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold">Salvar</Button>
                <Button type="button" variant="outline" onClick={()=>setAdding(false)} className="border-amber-500/30 text-amber-200">Cancelar</Button>
              </div>
            </form>
          </Card>
        )}

        {loading ? <p className="text-slate-400">Carregando...</p> : entries.length === 0 ? (
          <Card className="p-12 text-center bg-slate-900/40 border-amber-500/10">
            <Book className="h-12 w-12 text-slate-600 mx-auto mb-3"/>
            <p className="text-slate-400">Nenhuma anotação ainda. Que tal começar agora?</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map(e => (
              <Card key={e.id} className="p-5 bg-slate-900/50 gold-border">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{e.mood||'✨'}</span>
                    <div>
                      <h3 className="font-semibold text-amber-100">{e.title || 'Sem título'}</h3>
                      <p className="text-xs text-slate-500">{new Date(e.createdAt).toLocaleString('pt-BR')}</p>
                    </div>
                  </div>
                  <button onClick={()=>remove(e.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="h-4 w-4"/></button>
                </div>
                <p className="text-slate-300 text-sm whitespace-pre-wrap">{e.content}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
