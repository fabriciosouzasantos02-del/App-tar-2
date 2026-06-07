// Cálculo da fase lunar baseado no ciclo sinódico
const SYNODIC_MONTH = 29.530588853;
const REFERENCE_NEW_MOON = new Date('2000-01-06T18:14:00Z').getTime();

export function getMoonPhase(date = new Date()) {
  const diff = (date.getTime() - REFERENCE_NEW_MOON) / 86400000; // dias
  const age = ((diff % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const illumination = 0.5 * (1 - Math.cos(2 * Math.PI * age / SYNODIC_MONTH));

  let phase, emoji, name;
  if (age < 1.84566) { phase='nova'; emoji='🌑'; name='Lua Nova'; }
  else if (age < 5.53699) { phase='crescente_inicial'; emoji='🌒'; name='Crescente'; }
  else if (age < 9.22831) { phase='quarto_crescente'; emoji='🌓'; name='Quarto Crescente'; }
  else if (age < 12.91963) { phase='gibosa_crescente'; emoji='🌔'; name='Gibosa Crescente'; }
  else if (age < 16.61096) { phase='cheia'; emoji='🌕'; name='Lua Cheia'; }
  else if (age < 20.30228) { phase='gibosa_minguante'; emoji='🌖'; name='Gibosa Minguante'; }
  else if (age < 23.99361) { phase='quarto_minguante'; emoji='🌗'; name='Quarto Minguante'; }
  else if (age < 27.68493) { phase='minguante_final'; emoji='🌘'; name='Minguante'; }
  else { phase='nova'; emoji='🌑'; name='Lua Nova'; }

  return {
    phase,
    name,
    emoji,
    age: Math.round(age * 10) / 10,
    illumination: Math.round(illumination * 100),
    daysToNew: Math.round((SYNODIC_MONTH - age) * 10) / 10,
    daysToFull: Math.round((age < 14.77 ? 14.77 - age : SYNODIC_MONTH + 14.77 - age) * 10) / 10,
  };
}
