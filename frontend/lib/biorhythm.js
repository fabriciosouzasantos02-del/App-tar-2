// Biorritmo: ciclos físico (23 dias), emocional (28 dias), intelectual (33 dias)
export function calculateBiorhythm(birthDate, targetDate = new Date()) {
  const birth = new Date(birthDate);
  const days = Math.floor((targetDate - birth) / 86400000);
  const physical = Math.sin(2 * Math.PI * days / 23);
  const emotional = Math.sin(2 * Math.PI * days / 28);
  const intellectual = Math.sin(2 * Math.PI * days / 33);
  return {
    days,
    physical: Math.round(physical * 100),
    emotional: Math.round(emotional * 100),
    intellectual: Math.round(intellectual * 100),
    physicalPhase: phasePhase(physical),
    emotionalPhase: phasePhase(emotional),
    intellectualPhase: phasePhase(intellectual),
  };
}

function phasePhase(v) {
  if (v > 0.85) return 'pico';
  if (v > 0.3) return 'alta';
  if (v > -0.3) return 'neutra';
  if (v > -0.85) return 'baixa';
  return 'vale';
}

export function biorhythmSeries(birthDate, daysAround = 14) {
  const series = [];
  const today = new Date();
  for (let i = -daysAround; i <= daysAround; i++) {
    const d = new Date(today.getTime() + i * 86400000);
    const b = calculateBiorhythm(birthDate, d);
    series.push({
      date: d.toISOString().split('T')[0],
      day: d.getDate(),
      physical: b.physical,
      emotional: b.emotional,
      intellectual: b.intellectual,
      isToday: i === 0,
    });
  }
  return series;
}
