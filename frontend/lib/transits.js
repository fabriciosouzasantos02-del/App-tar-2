import { calculateNatalChart } from './astrology';

// Velocidades aproximadas (graus por dia)
const PLANET_SPEED = {
  sun: 0.985, moon: 13.18, mercury: 1.38, venus: 1.2, mars: 0.524,
  jupiter: 0.083, saturn: 0.034, uranus: 0.012, neptune: 0.006, pluto: 0.0041,
  northnode: -0.053, southnode: -0.053, chiron: 0.05, lilith: 0.11,
};

export function getCurrentSky() {
  const now = new Date();
  return calculateNatalChart({
    year: now.getUTCFullYear(), month: now.getUTCMonth() + 1, date: now.getUTCDate ? now.getUTCDate() : now.getDate(),
    day: now.getUTCDate(), hour: now.getUTCHours(), minute: now.getUTCMinutes(),
    latitude: -23.5505, longitude: -46.6333,
  });
}

function findNatalHouse(transitDegree, houses) {
  if (!houses || houses.length < 12) return null;
  for (let i = 0; i < 12; i++) {
    const start = houses[i].degree;
    const end = houses[(i+1) % 12].degree;
    if (start < end) {
      if (transitDegree >= start && transitDegree < end) return i + 1;
    } else {
      if (transitDegree >= start || transitDegree < end) return i + 1;
    }
  }
  return null;
}

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2,'0');
  const mm = String(d.getMonth()+1).padStart(2,'0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function degSign(degree) {
  const deg = Math.floor(degree % 30);
  const min = Math.floor(((degree % 30) - deg) * 60);
  return `${deg}° ${String(min).padStart(2,'0')}′`;
}

export function getTransitsToNatal(natalChart) {
  const sky = getCurrentSky();
  const transits = [];
  const aspectTypes = [
    { name: 'conjunção', angle: 0, orb: 6, kind: 'neutro' },
    { name: 'oposição', angle: 180, orb: 6, kind: 'tenso' },
    { name: 'trígono', angle: 120, orb: 5, kind: 'harmonico' },
    { name: 'quadratura', angle: 90, orb: 5, kind: 'tenso' },
    { name: 'sextil', angle: 60, orb: 4, kind: 'harmonico' },
  ];
  const now = new Date();

  for (const transit of sky.planets) {
    if (!['mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','sun'].includes(transit.key)) continue;
    for (const natal of natalChart.planets) {
      let diff = Math.abs(transit.degree - natal.degree) % 360;
      if (diff > 180) diff = 360 - diff;
      for (const aspect of aspectTypes) {
        const orb = Math.abs(diff - aspect.angle);
        if (orb <= aspect.orb) {
          const speed = PLANET_SPEED[transit.key] || 0.5;
          const totalDays = aspect.orb * 2 / speed;
          const remainingOrb = aspect.orb - orb;
          const daysToExact = orb / speed;
          const startDate = new Date(now.getTime() - (aspect.orb - orb) / speed * 86400000);
          const endDate = new Date(now.getTime() + remainingOrb / speed * 86400000);
          const house = findNatalHouse(transit.degree, natalChart.houses);

          transits.push({
            transit: transit.name,
            transitKey: transit.key,
            transitSign: transit.sign,
            transitDegFormatted: degSign(transit.degree),
            transitDegRaw: transit.degree,
            aspect: aspect.name,
            aspectKind: aspect.kind,
            natal: natal.name,
            natalKey: natal.key,
            natalSign: natal.sign,
            natalDegFormatted: degSign(natal.degree),
            natalDegRaw: natal.degree,
            orb: Math.round(orb * 10) / 10,
            house,
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
            totalDays: Math.round(totalDays),
          });
          break;
        }
      }
    }
  }
  // ordenar: outer planets primeiro (mais relevantes)
  const order = ['pluto','neptune','uranus','saturn','jupiter','mars','venus','mercury','sun'];
  transits.sort((a,b) => order.indexOf(a.transitKey) - order.indexOf(b.transitKey));
  return { sky, transits: transits.slice(0, 12) };
}
