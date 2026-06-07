// Numerologia Pitagórica
const LETTER_MAP = {
  A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,I:9,
  J:1,K:2,L:3,M:4,N:5,O:6,P:7,Q:8,R:9,
  S:1,T:2,U:3,V:4,W:5,X:6,Y:7,Z:8
};
const VOWELS = ['A','E','I','O','U'];

function normalize(s) {
  return (s || '').toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '');
}

function reduce(n) {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
    n = String(n).split('').reduce((a,c) => a + parseInt(c), 0);
  }
  return n;
}

export function calculateNumerology(fullName, birthDate) {
  const name = normalize(fullName);
  const [year, month, day] = birthDate.split('-').map(Number);

  // Caminho de Vida
  const lifePath = reduce(reduce(day) + reduce(month) + reduce(year));

  // Expressão (todas as letras)
  const expression = reduce(name.split('').reduce((a,l) => a + (LETTER_MAP[l]||0), 0));

  // Motivação (vogais)
  const motivation = reduce(
    name.split('').filter(l => VOWELS.includes(l)).reduce((a,l) => a + (LETTER_MAP[l]||0), 0)
  );

  // Personalidade (consoantes)
  const personality = reduce(
    name.split('').filter(l => !VOWELS.includes(l)).reduce((a,l) => a + (LETTER_MAP[l]||0), 0)
  );

  // Dia natalício
  const birthDay = reduce(day);

  return { lifePath, expression, motivation, personality, birthDay };
}
