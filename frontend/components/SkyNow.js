'use client';
import { useEffect, useState } from 'react';
import { Save, HelpCircle } from 'lucide-react';

const SIGN_MAP = {
  'Áries':{e:'fire',c:'#ef4444'}, 'Touro':{e:'earth',c:'#16a34a'},
  'Gêmeos':{e:'air',c:'#eab308'}, 'Câncer':{e:'water',c:'#06b6d4'},
  'Leão':{e:'fire',c:'#f97316'}, 'Virgem':{e:'earth',c:'#65a30d'},
  'Libra':{e:'air',c:'#f59e0b'}, 'Escorpião':{e:'water',c:'#0ea5e9'},
  'Sagitário':{e:'fire',c:'#dc2626'}, 'Capricórnio':{e:'earth',c:'#15803d'},
  'Aquário':{e:'air',c:'#ca8a04'}, 'Peixes':{e:'water',c:'#0891b2'},
};

const SIGN_SYMBOL = { 'Áries':'♈','Touro':'♉','Gêmeos':'♊','Câncer':'♋','Leão':'♌','Virgem':'♍','Libra':'♎','Escorpião':'♏','Sagitário':'♐','Capricórnio':'♑','Aquário':'♒','Peixes':'♓' };

const PLANET_SYMBOL = { sun:'☉', moon:'☽', mercury:'☿', venus:'♀', mars:'♂', jupiter:'♃', saturn:'♄', uranus:'♅', neptune:'♆', pluto:'♇' };

export default function SkyNow() {
  const [sky, setSky] = useState(null);
  useEffect(() => {
    fetch('/api/sky-now').then(r=>r.json()).then(d=>setSky(d));
  }, []);
  if (!sky) return null;
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' }).toUpperCase();
  const timeStr = now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
  return (
    <div className="elev-card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-bold brand-navy">O Céu no Momento</h3>
          <p className="text-xs text-slate-500 mt-0.5">{dateStr} • {timeStr}</p>
        </div>
        <button className="text-xs text-amber-600 hover:text-amber-700 flex items-center gap-1"><HelpCircle className="h-3.5 w-3.5"/> O que é isso?</button>
      </div>
      <div className="space-y-2">
        {sky.planets?.slice(0,7).map(p => {
          const m = SIGN_MAP[p.sign] || { e:'air', c:'#eab308' };
          const sym = SIGN_SYMBOL[p.sign] || '✧';
          const planetSym = PLANET_SYMBOL[p.key] || '·';
          const deg = Math.floor(p.degree % 30);
          const min = Math.floor(((p.degree % 30) - deg) * 60);
          return (
            <div key={p.key} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
              <div className="flex items-center gap-2">
                <span className="text-base text-slate-700 w-5">{planetSym}</span>
                <span className="text-sm font-medium text-slate-800">{p.name}</span>
                {p.retrograde && <span className="text-[9px] text-orange-500 font-bold">℞</span>}
              </div>
              <div className="flex items-center gap-2">
                <span className={`sign-badge sign-${m.e}`}>{sym}</span>
                <span className="text-sm text-slate-700 font-medium tabular-nums">{deg}° {String(min).padStart(2,'0')}′</span>
                <span className="text-sm font-semibold" style={{color:m.c}}>{p.sign}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
