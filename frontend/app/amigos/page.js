'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import PromoBanner from '@/components/PromoBanner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, UserPlus, UserMinus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const SIGN_SYMBOL = {'Áries':'♈','Touro':'♉','Gêmeos':'♊','Câncer':'♋','Leão':'♌','Virgem':'♍','Libra':'♎','Escorpião':'♏','Sagitário':'♐','Capricórnio':'♑','Aquário':'♒','Peixes':'♓'};

export default function Amigos() {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  function load() {
    const token = localStorage.getItem('me_token');
    if (!token) { setLoading(false); return; }
    fetch('/api/friends', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(d => { setFriends(d.friends||[]); setLoading(false); });
  }
  useEffect(load, []);
  async function remove(id) {
    const token = localStorage.getItem('me_token');
    await fetch(`/api/friends/${id}`, { method:'DELETE', headers:{Authorization:`Bearer ${token}`} });
    toast.success('Removido');
    load();
  }
  return (
    <div className="min-h-screen">
      <PromoBanner />
      <Navbar />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        <div className="flex items-start justify-between mb-6">
          <div>
            <Users className="h-10 w-10 brand-accent mb-2" />
            <h1 className="text-3xl font-bold brand-navy">Meus Amigos</h1>
            <p className="text-slate-500 mt-1">Sua rede cósmica.</p>
          </div>
          <Link href="/encontrar"><Button className="bg-brand-navy text-white"><UserPlus className="h-4 w-4 mr-1"/> Adicionar</Button></Link>
        </div>
        {loading ? <Card className="elev-card p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-amber-500"/></Card> :
          friends.length === 0 ? <Card className="elev-card p-12 text-center"><Users className="h-10 w-10 text-slate-300 mx-auto mb-2"/><p className="text-slate-500 mb-4">Você ainda não adicionou amigos.</p><Link href="/encontrar"><Button className="bg-brand-navy text-white">Encontrar pessoas</Button></Link></Card> :
          <div className="grid md:grid-cols-2 gap-3">
            {friends.map(f => (
              <Card key={f.id} className="elev-card p-4 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold">{f.name?.[0]?.toUpperCase()}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold brand-navy text-sm truncate">{f.name}</h3>
                  <p className="text-xs text-slate-500">{f.sunSign ? `${SIGN_SYMBOL[f.sunSign]||''} ${f.sunSign}` : 'Mapa não criado'}</p>
                </div>
                <button onClick={()=>remove(f.id)} className="text-slate-400 hover:text-red-500" title="Remover"><UserMinus className="h-4 w-4"/></button>
              </Card>
            ))}
          </div>
        }
      </div>
    </div>
  );
}
