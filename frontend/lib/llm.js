const EMERGENT_LLM_KEY = process.env.EMERGENT_LLM_KEY;
const BASE_URL = 'https://integrations.emergentagent.com/llm';

export async function callLLM({ systemPrompt, userPrompt, model = 'gpt-4o-mini', temperature = 0.7, max_tokens = 800, messages = null }) {
  const msgs = messages || [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];
  async function doCall(mt) {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${EMERGENT_LLM_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: msgs, temperature, max_tokens: mt }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      const err = new Error(`LLM call failed ${res.status}: ${text}`);
      err.status = res.status; err.body = text;
      throw err;
    }
    const json = await res.json();
    return json.choices?.[0]?.message?.content || '';
  }
  try {
    return await doCall(max_tokens);
  } catch (e) {
    // Retry with smaller tokens if budget exceeded
    if ((e.body || '').toLowerCase().includes('budget') && max_tokens > 400) {
      try { return await doCall(400); } catch (e2) { throw e2; }
    }
    throw e;
  }
}

const SYS_BASE = 'Você é um astrólogo e numerólogo brasileiro experiente. Escreve em português do Brasil com tom acolhedor, sofisticado, sem fatalismos. Use Markdown com ## para seções.';

export async function interpretNatalChart(chartData, userName) {
  const aspects = chartData.aspects.slice(0,6).map(a=>`${a.point1} ${a.aspect} ${a.point2}`).join(', ');
  const p = (k) => chartData.planets.find(pl=>pl.key===k)?.sign || '-';
  const user = `Interprete o mapa de ${userName}. Sol: ${p('sun')}, Lua: ${p('moon')}, Asc: ${chartData.ascendant.sign}, Mercúrio: ${p('mercury')}, Vênus: ${p('venus')}, Marte: ${p('mars')}, Júpiter: ${p('jupiter')}, Saturno: ${p('saturn')}, MC: ${chartData.midheaven.sign}. Aspectos: ${aspects}.

Produza com estas seções:
## Visão Geral
## Sua Essência (Sol)
## Mundo Emocional (Lua)
## Como o Mundo Te Vê (Ascendente)
## Comunicação (Mercúrio)
## Amor e Valores (Vênus)
## Ação e Desejo (Marte)
## Síntese e Crescimento`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function interpretNumerology(numbers, userName) {
  const user = `Análise numerológica de ${userName}: Caminho de Vida ${numbers.lifePath}, Expressão ${numbers.expression}, Motivação ${numbers.motivation}, Personalidade ${numbers.personality}, Dia ${numbers.birthDay}.

Seções:
## Visão Geral
## Caminho de Vida ${numbers.lifePath}
## Expressão ${numbers.expression}
## Motivação ${numbers.motivation}
## Personalidade ${numbers.personality}
## Dia ${numbers.birthDay}
## Desafios e Recomendações`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function interpretSynastry(chart1, chart2, name1, name2) {
  const p = (c,k) => c.planets.find(pl=>pl.key===k)?.sign || '-';
  const user = `Sinastria entre ${name1} e ${name2}.
${name1}: Sol ${p(chart1,'sun')}, Lua ${p(chart1,'moon')}, Asc ${chart1.ascendant.sign}, Vênus ${p(chart1,'venus')}, Marte ${p(chart1,'mars')}.
${name2}: Sol ${p(chart2,'sun')}, Lua ${p(chart2,'moon')}, Asc ${chart2.ascendant.sign}, Vênus ${p(chart2,'venus')}, Marte ${p(chart2,'mars')}.

Seções:
## Visão Geral da Conexão
## Afinidades e Pontos Fortes
## Comunicação
## Emoções e Afeto
## Atração e Sexualidade
## Desafios e Tensões
## Potencial de Longo Prazo
## Conselhos`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function dailyHoroscope(signName, date = new Date()) {
  const dateStr = date.toLocaleDateString('pt-BR');
  const user = `Faça o horóscopo do dia ${dateStr} para o signo ${signName}. Tom moderno, prático, em 4 seções breves:
## Energia do Dia
## Amor
## Trabalho e Dinheiro
## Dica do Dia`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 600 });
}

export async function interpretTransits(transits, userName) {
  const top = transits.slice(0,8).map(t=>`${t.transit} em ${t.transitSign} fazendo ${t.aspect} com seu ${t.natal} natal em ${t.natalSign}`).join('\n');
  const user = `Interprete os trânsitos atuais sobre o mapa de ${userName}:
${top}

Seções:
## O Clima Cósmico Agora
## Influências Principais
## Oportunidades
## Cuidados
## Conselho Geral`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function interpretMoonPhase(moonData) {
  const user = `Estamos na fase: ${moonData.name} (${moonData.illumination}% de iluminação). Faça uma interpretação inspiradora sobre esta fase:
## A Energia desta Lua
## O Que Fazer Agora
## O Que Evitar
## Ritual Sugerido`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 600 });
}

export async function interpretTarot(cards, question) {
  const cardsDesc = cards.map((c,i) => {
    const pos = ['Passado','Presente','Futuro'][i] || `Carta ${i+1}`;
    return `${pos}: ${c.name}${c.reversed?' (invertida)':''} — ${c.reversed?c.reversed_meaning:c.upright}`.replace('reversed_meaning', c.reversed);
  }).join('\n');
  const q = question ? `Pergunta: ${question}` : 'Leitura aberta.';
  const user = `Faça uma leitura de Tarot acolhedora e profunda.
${q}

Cartas:
${cards.map((c,i)=>{
  const pos=['Passado','Presente','Futuro'][i]||`Posição ${i+1}`;
  return `${pos}: ${c.name}${c.reversed?' (invertida)':''} — ${c.reversed?c.reversed:c.upright}`;
}).join('\n')}

Seções:
## A Mensagem das Cartas
## Passado
## Presente
## Futuro
## Síntese e Conselho`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function astroAiChat(messages, chartContext) {
  const sys = `Você é Estela, uma astróloga digital amigável e profunda. Responda em português do Brasil de forma direta, conversacional (não use markdown longo, fale como amiga sábia). ${chartContext ? `Contexto do mapa do usuário: ${chartContext}` : 'O usuário ainda não gerou um mapa — sugira que ele gere um mapa astral primeiro para análises personalizadas.'}`;
  return callLLM({ messages: [{role:'system',content:sys}, ...messages], max_tokens: 600, temperature: 0.8 });
}

export async function generateSignProfile(signName, signData) {
  const user = `Crie um perfil completo do signo ${signName} (${signData.element}, ${signData.quality}, regente ${signData.ruler}). Palavras-chave: ${signData.keywords.join(', ')}.

Seções:
## Essência de ${signName}
## Personalidade
## Amor e Relacionamentos
## Carreira e Vocação
## Pontos Fortes
## Sombras a Trabalhar
## Compatibilidades`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function interpretTransitsBatch(enrichedTransits, userName) {
  const sys = 'Você é astrólogo brasileiro. Responda APENAS em JSON válido (array). Em português do Brasil. Conteúdo ORIGINAL, direto, acolhedor.';
  const list = enrichedTransits.slice(0, 10).map((t, i) =>
    `${i}. ${t.transit} ${t.transitDegFormatted} ${t.transitSign} (passando casa ${t.house||'?'}) em ${t.aspect} ao ${t.natal} natal ${t.natalDegFormatted} ${t.natalSign} - ${t.aspectKind}`
  ).join('\n');
  const user = `Para ${userName}, gere para cada um destes trânsitos um título e texto de interpretação ORIGINAL:
${list}

Responda APENAS este JSON (array com ${enrichedTransits.slice(0,10).length} objetos na mesma ordem):
[{"title":"título curto e cativante (max 7 palavras)","body":"3-4 frases de interpretação prática"}]`;
  const raw = await callLLM({ systemPrompt: sys, userPrompt: user, max_tokens: 700, temperature: 0.75 });
  try {
    const clean = raw.replace(/```json|```/g,'').trim();
    return JSON.parse(clean);
  } catch (e) {
    return enrichedTransits.slice(0,10).map(t => ({ title: `${t.transit} ${t.aspect} ${t.natal}`, body: 'Interpretação em processamento.' }));
  }
}

export async function interpretBiorhythm(bio, name) {
  const user = `Analise o biorritmo de ${name}: Físico ${bio.physical}% (${bio.physicalPhase}), Emocional ${bio.emotional}% (${bio.emotionalPhase}), Intelectual ${bio.intellectual}% (${bio.intellectualPhase}).

Seções:
## Visão Geral do Dia
## Ciclo Físico
## Ciclo Emocional
## Ciclo Intelectual
## Dica Prática`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}

export async function interpretNodes(northNodeSign, southNodeSign, name) {
  const user = `Analise o eixo dos Nodos Lunares de ${name}: Nodo Norte em ${northNodeSign}, Nodo Sul em ${southNodeSign}.

Seções:
## Sua Missão de Alma
## Nodo Sul ${southNodeSign} — O que você já traz
## Nodo Norte ${northNodeSign} — Onde você cresce
## Como integrar
## Conselhos práticos`;
  return callLLM({ systemPrompt: SYS_BASE, userPrompt: user, max_tokens: 700 });
}
