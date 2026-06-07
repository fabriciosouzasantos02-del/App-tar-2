'use client';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Sparkles, Star, Moon, Sun, Heart, Hash, FileText, Shield, Zap, Globe, ChevronRight } from 'lucide-react';

const HERO_BG = 'https://images.unsplash.com/photo-1519810755548-39cd217da494?crop=entropy&cs=srgb&fm=jpg&w=2400&q=85';

const services = [
  { icon: Star, title: 'Mapa Astral Completo', desc: 'Sol, Lua, Ascendente, planetas, casas e aspectos com interpretação por IA.' },
  { icon: Hash, title: 'Numerologia Pessoal', desc: 'Caminho de Vida, Expressão, Motivação e Personalidade.' },
  { icon: Heart, title: 'Sinastria Amorosa', desc: 'Compare dois mapas e revele a dinâmica do relacionamento.' },
  { icon: Sun, title: 'Horóscopo Personalizado', desc: 'Previsões diárias baseadas no seu mapa, não só no signo solar.' },
  { icon: Moon, title: 'Ciclo Lunar & Trânsitos', desc: 'Acompanhe a fase atual da Lua e influências do céu.' },
  { icon: Sparkles, title: 'Tarot com IA', desc: 'Leitura de 3 cartas com interpretação profunda e contextualizada.' },
];

const benefits = [
  { icon: Sun, title: 'Cálculos Precisos', desc: 'Efemérides astronômicas reais e sistema Plácidus.' },
  { icon: Moon, title: 'IA Premium', desc: 'Interpretações dos modelos mais avançados do mercado.' },
  { icon: FileText, title: 'Histórico Salvo', desc: 'Todos os seus relatórios sempre disponíveis.' },
  { icon: Shield, title: 'Privacidade Total', desc: 'Seus dados criptografados, nunca compartilhados.' },
  { icon: Zap, title: 'Resultado Instantâneo', desc: 'Em segundos você tem seu mapa completo.' },
  { icon: Globe, title: '100% em Português', desc: 'Linguagem acolhedora, moderna e sofisticada.' },
];

const testimonials = [
  { name: 'Carolina M.', text: 'Nunca vi uma interpretação tão profunda e bonita. Parece que alguém me conhece de verdade.' },
  { name: 'Rafael S.', text: 'O design é deslumbrante e a precisão impressiona. Recomendíssimo.' },
  { name: 'Juliana T.', text: 'A numerologia me ajudou a entender padrões da minha vida. Transformador!' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden starry-card text-white">
        <div className="absolute inset-0 opacity-25">
          <img src={HERO_BG} alt="cosmos" className="w-full h-full object-cover" />
        </div>
        <div className="relative container mx-auto px-6 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 mb-6">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span className="text-xs text-amber-200 tracking-widest uppercase font-semibold">Astrologia • Numerologia • Tarot</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-5">
            Sua jornada <span className="gold-text">cósmica</span><br /> começa aqui
          </h1>
          <p className="text-base md:text-lg text-slate-300 max-w-2xl mx-auto mb-8">
            Descubra os segredos do seu mapa astral, decifre os números da sua vida e entenda profundamente quem você é.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/cadastro">
              <Button size="lg" className="gold-gradient text-slate-900 font-bold px-8 h-12 shadow-xl">
                Criar meu mapa agora <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
            <Link href="/#servicos">
              <Button size="lg" variant="outline" className="bg-white/5 border-white/30 text-white hover:bg-white/10 h-12">
                Conhecer serviços
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICOS */}
      <section id="servicos" className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold brand-navy mb-3">Nossos <span className="gold-text">Serviços</span></h2>
          <p className="text-slate-500 max-w-2xl mx-auto">Cada análise é uma porta para o autoconhecimento.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {services.map((s, i) => (
            <Card key={i} className="elev-card p-6 group">
              <div className="h-12 w-12 rounded-xl gold-gradient flex items-center justify-center mb-3 shadow group-hover:scale-105 transition">
                <s.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold brand-navy mb-1">{s.title}</h3>
              <p className="text-sm text-slate-500">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* BENEFICIOS */}
      <section id="beneficios" className="bg-slate-50 py-20 border-y border-slate-200">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold brand-navy mb-3">Por que o <span className="gold-text">Mapa Estrelar</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {benefits.map((b, i) => (
              <div key={i} className="p-5 rounded-xl bg-white border border-slate-200 hover:shadow-md transition">
                <b.icon className="h-7 w-7 text-amber-600 mb-2" />
                <h3 className="font-bold brand-navy mb-1">{b.title}</h3>
                <p className="text-sm text-slate-500">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEPOIMENTOS */}
      <section className="container mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold brand-navy mb-3">Quem usa, <span className="gold-text">recomenda</span></h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <Card key={i} className="elev-card p-6">
              <div className="flex gap-1 mb-3">{[...Array(5)].map((_,j) => <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />)}</div>
              <p className="text-slate-700 italic mb-3 text-sm">“{t.text}”</p>
              <p className="text-sm font-semibold brand-navy">— {t.name}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container mx-auto px-6 py-20 max-w-3xl">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold brand-navy mb-3">Perguntas <span className="gold-text">Frequentes</span></h2>
        </div>
        <Accordion type="single" collapsible className="space-y-3">
          {[
            { q: 'Os cálculos são precisos?', a: 'Sim! Usamos efemérides astronômicas reais e o sistema de casas Plácidus, padrão da astrologia moderna.' },
            { q: 'Preciso saber a hora exata do nascimento?', a: 'A hora ajuda muito (Ascendente e Casas), mas se você não souber, ainda assim recebe uma análise rica baseada nos planetas.' },
            { q: 'Posso salvar e baixar meus relatórios?', a: 'Sim! Todos ficam salvos na sua área pessoal e podem ser baixados em PDF ou compartilhados.' },
            { q: 'Tudo é gratuito?', a: 'Por enquanto sim! Estamos em fase de testes. Em breve teremos planos premium com recursos avançados.' },
          ].map((f, i) => (
            <AccordionItem key={i} value={`q${i}`} className="elev-card px-5">
              <AccordionTrigger className="brand-navy hover:text-amber-600 text-left font-semibold">{f.q}</AccordionTrigger>
              <AccordionContent className="text-slate-600">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-20">
        <div className="starry-card text-white p-12 md:p-16 text-center rounded-3xl">
          <div className="relative z-10">
            <Sparkles className="h-12 w-12 text-amber-300 mx-auto mb-5" />
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Pronto para se descobrir?</h2>
            <p className="text-slate-300 mb-7 max-w-xl mx-auto">Crie sua conta gratuita e gere seu primeiro mapa em menos de 2 minutos.</p>
            <Link href="/cadastro">
              <Button size="lg" className="gold-gradient text-slate-900 font-bold px-10 h-12 shadow-xl">Começar agora</Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 bg-white">
        © {new Date().getFullYear()} Mapa Estrelar • Sua jornada cósmica
      </footer>
    </div>
  );
}
