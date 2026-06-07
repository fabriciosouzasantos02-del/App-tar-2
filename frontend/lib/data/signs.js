export const SIGNS = {
  aries: { name: 'Áries', symbol: '♈', element: 'Fogo', quality: 'Cardinal', ruler: 'Marte', dates: '21/03 - 19/04', keywords: ['Pioneirismo','Coragem','Iniciativa','Impulsividade'], color: 'from-red-600 to-orange-500' },
  touro: { name: 'Touro', symbol: '♉', element: 'Terra', quality: 'Fixo', ruler: 'Vênus', dates: '20/04 - 20/05', keywords: ['Estabilidade','Prazer','Persistência','Teimosia'], color: 'from-green-700 to-emerald-500' },
  gemeos: { name: 'Gêmeos', symbol: '♊', element: 'Ar', quality: 'Mutável', ruler: 'Mercúrio', dates: '21/05 - 20/06', keywords: ['Comunicação','Curiosidade','Versatilidade','Dispersão'], color: 'from-yellow-500 to-amber-400' },
  cancer: { name: 'Câncer', symbol: '♋', element: 'Água', quality: 'Cardinal', ruler: 'Lua', dates: '21/06 - 22/07', keywords: ['Sensibilidade','Acolhimento','Memória','Apego'], color: 'from-blue-400 to-cyan-300' },
  leao: { name: 'Leão', symbol: '♌', element: 'Fogo', quality: 'Fixo', ruler: 'Sol', dates: '23/07 - 22/08', keywords: ['Criatividade','Liderança','Brilho','Orgulho'], color: 'from-amber-500 to-yellow-400' },
  virgem: { name: 'Virgem', symbol: '♍', element: 'Terra', quality: 'Mutável', ruler: 'Mercúrio', dates: '23/08 - 22/09', keywords: ['Análise','Serviço','Detalhe','Autocrítica'], color: 'from-emerald-600 to-green-400' },
  libra: { name: 'Libra', symbol: '♎', element: 'Ar', quality: 'Cardinal', ruler: 'Vênus', dates: '23/09 - 22/10', keywords: ['Harmonia','Diplomacia','Estética','Indecisão'], color: 'from-pink-400 to-rose-300' },
  escorpiao: { name: 'Escorpião', symbol: '♏', element: 'Água', quality: 'Fixo', ruler: 'Plutão', dates: '23/10 - 21/11', keywords: ['Intensidade','Transformação','Mistério','Controle'], color: 'from-red-900 to-purple-800' },
  sagitario: { name: 'Sagitário', symbol: '♐', element: 'Fogo', quality: 'Mutável', ruler: 'Júpiter', dates: '22/11 - 21/12', keywords: ['Expansão','Aventura','Filosofia','Exagero'], color: 'from-purple-600 to-indigo-500' },
  capricornio: { name: 'Capricórnio', symbol: '♑', element: 'Terra', quality: 'Cardinal', ruler: 'Saturno', dates: '22/12 - 19/01', keywords: ['Ambição','Disciplina','Estrutura','Rigidez'], color: 'from-slate-700 to-gray-500' },
  aquario: { name: 'Aquário', symbol: '♒', element: 'Ar', quality: 'Fixo', ruler: 'Urano', dates: '20/01 - 18/02', keywords: ['Inovação','Liberdade','Coletivo','Distanciamento'], color: 'from-cyan-500 to-blue-400' },
  peixes: { name: 'Peixes', symbol: '♓', element: 'Água', quality: 'Mutável', ruler: 'Netuno', dates: '19/02 - 20/03', keywords: ['Intuição','Compaixão','Sonho','Fuga'], color: 'from-indigo-500 to-purple-400' },
};

export const SIGN_LIST = Object.entries(SIGNS).map(([slug, data]) => ({ slug, ...data }));
