import { Origin, Horoscope } from 'circular-natal-horoscope-js';

const SIGNS_PT = {
  Aries: 'Áries', Taurus: 'Touro', Gemini: 'Gêmeos', Cancer: 'Câncer',
  Leo: 'Leão', Virgo: 'Virgem', Libra: 'Libra', Scorpio: 'Escorpião',
  Sagittarius: 'Sagitário', Capricorn: 'Capricórnio', Aquarius: 'Aquário', Pisces: 'Peixes'
};

const PLANETS_PT = {
  sun: 'Sol', moon: 'Lua', mercury: 'Mercúrio', venus: 'Vênus', mars: 'Marte',
  jupiter: 'Júpiter', saturn: 'Saturno', uranus: 'Urano', neptune: 'Netuno', pluto: 'Plutão',
  chiron: 'Quíron', northnode: 'Nodo Norte', southnode: 'Nodo Sul', lilith: 'Lilith'
};

export function calculateNatalChart({ year, month, day, hour, minute, latitude, longitude, tzOffset }) {
  const origin = new Origin({
    year: parseInt(year),
    month: parseInt(month) - 1, // 0-indexed
    date: parseInt(day),
    hour: parseInt(hour),
    minute: parseInt(minute),
    latitude: parseFloat(latitude),
    longitude: parseFloat(longitude),
  });

  const horoscope = new Horoscope({
    origin,
    houseSystem: 'placidus',
    zodiac: 'tropical',
    aspectPoints: ['bodies', 'points', 'angles'],
    aspectWithPoints: ['bodies', 'points', 'angles'],
    aspectTypes: ['major'],
    customOrbs: {},
    language: 'en',
  });

  const planets = horoscope.CelestialBodies.all.map(b => ({
    key: b.key,
    name: PLANETS_PT[b.key] || b.label,
    sign: SIGNS_PT[b.Sign.label] || b.Sign.label,
    signEn: b.Sign.label,
    degree: b.ChartPosition.Ecliptic.DecimalDegrees,
    house: b.House?.id || null,
    retrograde: b.isRetrograde || false,
  }));

  const ascendant = horoscope.Ascendant;
  const midheaven = horoscope.Midheaven;

  const houses = horoscope.Houses.map((h, i) => ({
    number: i + 1,
    sign: SIGNS_PT[h.Sign.label] || h.Sign.label,
    degree: h.ChartPosition.StartPosition.Ecliptic.DecimalDegrees,
  }));

  const aspects = horoscope.Aspects.all.map(a => ({
    point1: PLANETS_PT[a.point1Key] || a.point1Label,
    point2: PLANETS_PT[a.point2Key] || a.point2Label,
    aspect: a.aspectKey,
    orb: a.orb,
  }));

  return {
    planets,
    ascendant: {
      sign: SIGNS_PT[ascendant.Sign.label] || ascendant.Sign.label,
      degree: ascendant.ChartPosition.Horizon.DecimalDegrees,
    },
    midheaven: {
      sign: SIGNS_PT[midheaven.Sign.label] || midheaven.Sign.label,
      degree: midheaven.ChartPosition.Horizon.DecimalDegrees,
    },
    houses,
    aspects,
  };
}
