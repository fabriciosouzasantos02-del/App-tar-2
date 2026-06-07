'use client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, UserPlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const SIGN_SYMBOL = {'Áries':'♈','Touro':'♉','Gêmeos':'♊','Câncer':'♋','Leão':'♌','Virgem':'♍','Libra':'♎','Escorpião':'♏','Sagitário':'♐','Capricórnio':'♑','Aquário':'♒','Peixes':'♓'};

export default function Encontrar() {
  const [q, setQ] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState({});

  useEffect(() => {
    if (q.length < 2) { setUsers([]); return; }
    const t = setTimeout(async () => {
      setLoading(true);
      const token = localStorage.getItem('me_token');
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await res.json();
      setUsers(d.users||[]); setLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, [q]);

  async function addFriend(id) {
    const token = localStorage.getItem('me_token');
    await fetch('/api/friends', { method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`}, body: JSON.stringify({ friendId: id }) });
    setAdded({...added, [id]: true});
    toast.success('Amigo adicionado!');
  }

  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="text-center mb-6">
          <Search className="h-10 w-10 mx-auto brand-accent mb-2" />
          <h1 className="text-3xl font-bold brand-navy">Encontrar Pessoas</h1>
          <p className="text-slate-500 mt-1">Conecte-se com outras pessoas da plataforma.</p>
        </div>
        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por nome ou e-mail..." className="pl-9 bg-white h-11" />
        </div>
        {loading ? <Card className="elev-card p-6 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
          q.length < 2 ? <Card className="elev-card p-12 text-center"><Search className="h-10 w-10 text-slate-300 mx-auto mb-2"/><p className="text-slate-500">Digite pelo menos 2 caracteres</p></Card> :
          users.length === 0 ? <Card className="elev-card p-12 text-center"><p className="text-slate-500">Nenhuma pessoa encontrada</p></Card> :
          <div className="space-y-2">
            {users.map(u => (
              <Card key={u.id} className="elev-card p-4 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold">{u.name?.[0]?.toUpperCase()}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold brand-navy text-sm truncate">{u.name}</h3>
                  <p className="text-xs text-slate-500">{u.sunSign ? `${SIGN_SYMBOL[u.sunSign]||''} ${u.sunSign}` : 'Mapa não criado'}</p>
                </div>
                <Button size="sm" disabled={added[u.id]} onClick={()=>addFriend(u.id)} className={added[u.id]?'bg-emerald-500 text-white':'bg-brand-navy text-white'}>
                  {added[u.id] ? 'Adicionado' : <><UserPlus className="h-3.5 w-3.5 mr-1"/> Adicionar</>}
                </Button>
              </Card>
            ))}
          </div>
        }
      </div>
    </div>
  );
}
