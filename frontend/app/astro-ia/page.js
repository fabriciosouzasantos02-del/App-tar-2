'use client';
import { useState, useRef, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageCircle, Send, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SUGGESTIONS = [
  'Como é meu signo solar?',
  'O que minha Lua diz sobre minhas emoções?',
  'Qual meu maior dom astrológico?',
  'O que devo trabalhar este ano?',
];

export default function AstroAI() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Oi! Eu sou a Estela ✨ sua astróloga digital. Posso conversar sobre seu mapa astral, signos, momentos da vida, escolhas... Me conta, o que está trazendo você aqui hoje?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({behavior:'smooth'}); }, [messages, loading]);

  async function send(e, prompt) {
    e?.preventDefault();
    const text = (prompt || input || '').trim();
    if (!text || loading) return;
    const newMessages = [...messages, { role:'user', content: text }];
    setMessages(newMessages); setInput(''); setLoading(true);
    try {
      const token = localStorage.getItem('me_token');
      const res = await fetch('/api/astro-ai', { method:'POST', headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})}, body: JSON.stringify({ messages: newMessages.map(m=>({role:m.role,content:m.content})) }) });
      const data = await res.json();
      setMessages([...newMessages, { role:'assistant', content: data.reply || 'Desculpa, não consegui responder agora.' }]);
    } catch (err) {
      setMessages([...newMessages, { role:'assistant', content: 'Tive um problema agora. Tenta de novo? 🌙' }]);
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen cosmic-bg flex flex-col">
      <Navbar />
      <div className="container mx-auto px-6 py-6 max-w-3xl flex-1 flex flex-col">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full gold-border bg-amber-500/5 mb-3">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span className="text-xs text-amber-200 tracking-widest uppercase">Astróloga IA</span>
          </div>
          <h1 className="text-3xl font-bold gold-text">Estela</h1>
        </div>

        <Card className="flex-1 p-5 bg-slate-900/60 gold-border flex flex-col min-h-[60vh]">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role==='user'?'justify-end':'justify-start'}`}>
                <div className={`max-w-[85%] px-4 py-3 rounded-2xl ${m.role==='user'?'bg-amber-500/20 text-amber-50':'bg-slate-800/60 text-slate-200'}`}>
                  <div className="markdown-body text-sm">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            {loading && <div className="flex justify-start"><div className="bg-slate-800/60 px-4 py-3 rounded-2xl text-slate-400 text-sm flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin"/> Estela está pensando...</div></div>}
            <div ref={endRef} />
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {SUGGESTIONS.map((s,i)=>(
                <button key={i} onClick={(e)=>send(e,s)} className="text-xs px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 border border-amber-500/20">{s}</button>
              ))}
            </div>
          )}

          <form onSubmit={send} className="flex gap-2 mt-4 pt-4 border-t border-amber-500/10">
            <Input value={input} onChange={e=>setInput(e.target.value)} placeholder="Pergunte algo à Estela..." disabled={loading} />
            <Button type="submit" disabled={loading || !input.trim()} className="bg-amber-500 hover:bg-amber-400 text-slate-900"><Send className="h-4 w-4"/></Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
