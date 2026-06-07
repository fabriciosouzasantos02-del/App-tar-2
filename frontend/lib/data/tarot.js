// Deck completo de Tarot (Arcanos Maiores e Menores) - nomes tradicionais de domínio público
export const TAROT_DECK = [
  // Arcanos Maiores (22)
  { id:0, name:'O Louco', arcana:'maior', upright:'novos começos, liberdade, espontaneidade', reversed:'imprudência, hesitação, riscos desnecessários' },
  { id:1, name:'O Mago', arcana:'maior', upright:'manifestação, habilidade, ação consciente', reversed:'manipulação, talentos não usados, ilusão' },
  { id:2, name:'A Sacerdotisa', arcana:'maior', upright:'intuição, sabedoria interior, mistério', reversed:'segredos, desconexão da intuição' },
  { id:3, name:'A Imperatriz', arcana:'maior', upright:'abundância, fertilidade, criatividade, nutrição', reversed:'bloqueio criativo, dependência' },
  { id:4, name:'O Imperador', arcana:'maior', upright:'autoridade, estrutura, estabilidade', reversed:'controle excessivo, rigidez' },
  { id:5, name:'O Hierofante', arcana:'maior', upright:'tradição, ensinamento, espiritualidade', reversed:'rebeldia, dogmas, ruptura' },
  { id:6, name:'Os Enamorados', arcana:'maior', upright:'amor, união, escolhas importantes', reversed:'desarmonia, decisões mal tomadas' },
  { id:7, name:'O Carro', arcana:'maior', upright:'vitória, determinação, controle', reversed:'descontrole, falta de direção' },
  { id:8, name:'A Força', arcana:'maior', upright:'coragem, compaixão, autocontrole', reversed:'insegurança, dúvida própria' },
  { id:9, name:'O Eremita', arcana:'maior', upright:'introspecção, busca interior, sabedoria', reversed:'isolamento, solidão excessiva' },
  { id:10, name:'A Roda da Fortuna', arcana:'maior', upright:'ciclos, sorte, mudanças', reversed:'reveses, resistência à mudança' },
  { id:11, name:'A Justiça', arcana:'maior', upright:'verdade, equilíbrio, lei de causa e efeito', reversed:'injustiça, desonestidade' },
  { id:12, name:'O Enforcado', arcana:'maior', upright:'rendição, nova perspectiva, pausa', reversed:'estagnação, resistência inútil' },
  { id:13, name:'A Morte', arcana:'maior', upright:'transformação, fim de ciclo, renascimento', reversed:'medo da mudança, apego' },
  { id:14, name:'A Temperança', arcana:'maior', upright:'equilíbrio, paciência, moderação', reversed:'excessos, desequilíbrio' },
  { id:15, name:'O Diabo', arcana:'maior', upright:'apegos, vícios, materialismo, sombra', reversed:'libertação, consciência da sombra' },
  { id:16, name:'A Torre', arcana:'maior', upright:'ruptura súbita, revelação, despertar', reversed:'evitar mudança, medo do colapso' },
  { id:17, name:'A Estrela', arcana:'maior', upright:'esperança, inspiração, renovação', reversed:'desânimo, falta de fé' },
  { id:18, name:'A Lua', arcana:'maior', upright:'ilusão, intuição, sonhos, inconsciente', reversed:'confusão, medo, ansiedade' },
  { id:19, name:'O Sol', arcana:'maior', upright:'alegria, sucesso, vitalidade, clareza', reversed:'tristeza temporária, ego' },
  { id:20, name:'O Julgamento', arcana:'maior', upright:'renascimento, despertar, perdão', reversed:'autocrítica, julgamento severo' },
  { id:21, name:'O Mundo', arcana:'maior', upright:'realização, plenitude, conclusão', reversed:'falta de fechamento, atraso' },
  // Arcanos Menores (paus, copas, espadas, ouros) - resumo essencial
  { id:22, name:'Ás de Paus', arcana:'menor', upright:'inspiração, novo projeto criativo', reversed:'atraso, falta de motivação' },
  { id:23, name:'Ás de Copas', arcana:'menor', upright:'novo amor, emoção, abertura espiritual', reversed:'bloqueio emocional, desencanto' },
  { id:24, name:'Ás de Espadas', arcana:'menor', upright:'clareza mental, verdade, breakthrough', reversed:'confusão, ideias hostis' },
  { id:25, name:'Ás de Ouros', arcana:'menor', upright:'nova oportunidade material, prosperidade', reversed:'oportunidade perdida, ganância' },
  { id:26, name:'Dois de Copas', arcana:'menor', upright:'parceria, conexão amorosa, harmonia', reversed:'desentendimento, ruptura' },
  { id:27, name:'Três de Copas', arcana:'menor', upright:'celebração, amizade, comunidade', reversed:'excessos sociais, fofocas' },
  { id:28, name:'Cinco de Copas', arcana:'menor', upright:'luto, decepção, foco no que se perdeu', reversed:'aceitação, recuperação emocional' },
  { id:29, name:'Dez de Copas', arcana:'menor', upright:'família feliz, plenitude emocional', reversed:'desarmonia familiar' },
  { id:30, name:'Dois de Paus', arcana:'menor', upright:'planejamento, escolha de caminho', reversed:'medo do desconhecido, indecisão' },
  { id:31, name:'Três de Paus', arcana:'menor', upright:'expansão, visão de longo prazo', reversed:'atrasos, planos frustrados' },
  { id:32, name:'Sete de Paus', arcana:'menor', upright:'defesa, perseverança, coragem', reversed:'rendição, sobrecarga' },
  { id:33, name:'Dez de Paus', arcana:'menor', upright:'sobrecarga, responsabilidade pesada', reversed:'alívio, delegar tarefas' },
  { id:34, name:'Dois de Espadas', arcana:'menor', upright:'impasse, decisão difícil', reversed:'confusão se dissolvendo' },
  { id:35, name:'Três de Espadas', arcana:'menor', upright:'dor emocional, traição, tristeza', reversed:'cura emocional, perdão' },
  { id:36, name:'Seis de Espadas', arcana:'menor', upright:'transição, deixar para trás', reversed:'resistência à mudança' },
  { id:37, name:'Nove de Espadas', arcana:'menor', upright:'ansiedade, pesadelos, preocupação', reversed:'liberação de medos' },
  { id:38, name:'Dois de Ouros', arcana:'menor', upright:'equilíbrio, multitarefa, adaptação', reversed:'desorganização, perda de equilíbrio' },
  { id:39, name:'Quatro de Ouros', arcana:'menor', upright:'segurança, apego material', reversed:'generosidade, deixar fluir' },
  { id:40, name:'Seis de Ouros', arcana:'menor', upright:'generosidade, partilha, justiça material', reversed:'dívidas, desequilíbrio nas trocas' },
  { id:41, name:'Dez de Ouros', arcana:'menor', upright:'riqueza, família, legado', reversed:'perdas materiais, conflito familiar' },
];

export function drawTarotCards(count = 3) {
  const shuffled = [...TAROT_DECK].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(c => ({
    ...c,
    reversed: Math.random() < 0.3, // 30% chance of reversed
  }));
}
