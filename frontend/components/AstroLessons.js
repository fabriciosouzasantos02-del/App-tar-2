'use client';
import { useEffect, useState } from 'react';
import { RotateCw, BookOpen } from 'lucide-react';

const LESSONS = [
  { title: 'Os Quatro Elementos', body: 'Cada signo pertence a um dos quatro elementos — Fogo, Terra, Ar e Água. O Fogo é ação e inspiração. A Terra é estabilidade e materialidade. O Ar é mente e comunicação. A Água é sentimento e intuição. Conhecer os elementos do seu mapa ajuda a entender suas tendências naturais.' },
  { title: 'As Três Qualidades', body: 'Os signos também se dividem em Cardinais (iniciadores), Fixos (mantenedores) e Mutáveis (adaptadores). Cardinais começam ciclos. Fixos consolidam. Mutáveis transformam. Essa dinâmica revela como você lida com mudanças e responsabilidades.' },
  { title: 'Casas Astrológicas', body: 'O mapa se divide em 12 casas, cada uma representando uma área da vida — da autoimagem (Casa 1) à espiritualidade (Casa 12). Os planetas distribuídos nessas casas mostram onde você coloca mais energia em diferentes momentos.' },
  { title: 'Aspectos Planetários', body: 'Aspectos são ângulos entre planetas. Trígonos e sextis trazem facilidade. Quadraturas e oposições trazem tensão criativa. Conjunções intensificam. Cada aspecto é uma conversa entre arquétipos no seu céu interior.' },
  { title: 'Sol, Lua e Ascendente', body: 'O Sol mostra sua essência consciente. A Lua revela seu mundo emocional e necessidades íntimas. O Ascendente é a máscara social, como o mundo te vê à primeira vista. Esses três formam a base do autoconhecimento astrológico.' },
  { title: 'Marte sob tensão', body: 'Quando Marte está em aspecto tenso no mapa, a impulsividade e a raiva podem aparecer com mais força. A posição por signo revela o estilo: em Cardeáis é explosivo, em Fixos é teimoso, em Mutáveis é disperso.' },
  { title: 'Mercurio Retrógrado', body: 'Três a quatro vezes por ano, Mercúrio parece andar para trás. É um período clássico para revisar, refazer, reconectar com o passado — mas não ideal para iniciar contratos ou viagens importantes.' },
  { title: 'Nodos Lunares', body: 'O Nodo Sul representa habilidades inatas que você já traz com facilidade. O Nodo Norte aponta a direção do crescimento da alma nesta vida. Trabalhar essa polaridade é um dos caminhos mais transformadores da astrologia.' },
];

export default function AstroLessons() {
  const [idx, setIdx] = useState(0);
  useEffect(() => { setIdx(Math.floor(Math.random() * LESSONS.length)); }, []);
  const lesson = LESSONS[idx];
  return (
    <div className="elev-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-amber-600" />
          <h3 className="text-lg font-bold brand-navy">Lições Astrológicas</h3>
        </div>
        <button onClick={()=>setIdx(i=>(i+1)%LESSONS.length)} className="text-xs text-amber-600 hover:text-amber-700 flex items-center gap-1 font-medium"><RotateCw className="h-3.5 w-3.5"/> Próxima</button>
      </div>
      <p className="text-xs text-slate-500 mb-3">Aprenda um pouco mais sobre Astrologia.</p>
      <div className="p-4 bg-gradient-to-br from-amber-50 to-white rounded-lg border border-amber-100">
        <h4 className="font-semibold brand-navy mb-2">{lesson.title}</h4>
        <p className="text-sm text-slate-700 leading-relaxed">{lesson.body}</p>
      </div>
    </div>
  );
}
