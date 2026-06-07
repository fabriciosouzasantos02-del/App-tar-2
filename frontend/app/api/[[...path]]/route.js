import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/mongodb';
import { hashPassword, verifyPassword, signToken, getUserFromRequest } from '@/lib/auth';
import { calculateNatalChart } from '@/lib/astrology';
import { calculateNumerology } from '@/lib/numerology';
import { getMoonPhase } from '@/lib/lunar';
import { getCurrentSky, getTransitsToNatal } from '@/lib/transits';
import { drawTarotCards } from '@/lib/data/tarot';
import { SIGNS } from '@/lib/data/signs';
import {
  interpretNatalChart, interpretNumerology, interpretSynastry,
  dailyHoroscope, interpretTransits, interpretMoonPhase,
  interpretTarot, astroAiChat, generateSignProfile, callLLM,
} from '@/lib/llm';

function json(data, status = 200) { return NextResponse.json(data, { status }); }

async function handle(request, { params }) {
  const pathArr = params?.path || [];
  const route = pathArr.join('/');
  const method = request.method;

  try {
    const db = await getDb();

    // -------- AUTH --------
    if (route === 'auth/signup' && method === 'POST') {
      const { name, email, password } = await request.json();
      if (!name || !email || !password) return json({ error: 'Campos obrigatórios' }, 400);
      const existing = await db.collection('users').findOne({ email: email.toLowerCase() });
      if (existing) return json({ error: 'E-mail já cadastrado' }, 400);
      const user = { id: uuidv4(), name, email: email.toLowerCase(), passwordHash: await hashPassword(password), createdAt: new Date(), birthData: null, photo: null };
      await db.collection('users').insertOne(user);
      const token = signToken({ id: user.id, email: user.email, name: user.name });
      return json({ token, user: { id: user.id, name: user.name, email: user.email } });
    }
    if (route === 'auth/login' && method === 'POST') {
      const { email, password } = await request.json();
      const user = await db.collection('users').findOne({ email: (email||'').toLowerCase() });
      if (!user) return json({ error: 'Credenciais inválidas' }, 401);
      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) return json({ error: 'Credenciais inválidas' }, 401);
      const token = signToken({ id: user.id, email: user.email, name: user.name });
      return json({ token, user: { id: user.id, name: user.name, email: user.email, birthData: user.birthData, photo: user.photo } });
    }
    if (route === 'auth/me' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user) return json({ error: 'Não encontrado' }, 404);
      return json({ user: { id: user.id, name: user.name, email: user.email, birthData: user.birthData, photo: user.photo, mainChartId: user.mainChartId || null } });
    }
    if (route === 'auth/profile' && method === 'PUT') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const body = await request.json();
      const upd = {};
      if (body.name) upd.name = body.name;
      if (body.birthData) upd.birthData = body.birthData;
      if (body.photo) upd.photo = body.photo;
      await db.collection('users').updateOne({ id: u.id }, { $set: upd });
      const user = await db.collection('users').findOne({ id: u.id });
      return json({ user: { id: user.id, name: user.name, email: user.email, birthData: user.birthData, photo: user.photo, mainChartId: user.mainChartId || null } });
    }

    // -------- NATAL CHART --------
    if (route === 'natal-chart' && method === 'POST') {
      const u = getUserFromRequest(request);
      const body = await request.json();
      const { name, year, month, day, hour, minute, latitude, longitude, city, replaceMain } = body;
      if (!name || !year || !month || !day) return json({ error: 'Dados incompletos' }, 400);
      const chart = calculateNatalChart({ year, month, day, hour: hour||12, minute: minute||0, latitude: latitude||0, longitude: longitude||0 });
      let interpretation = '';
      try { interpretation = await interpretNatalChart(chart, name); } catch (e) { interpretation = '_Interpretação será gerada em breve. (Limite temporário da IA excedido.)_'; }
      const report = { id: uuidv4(), userId: u?.id || null, type:'natal', title:`Mapa Astral de ${name}`, subject:{name,year,month,day,hour,minute,latitude,longitude,city}, chart, interpretation, createdAt: new Date() };
      await db.collection('reports').insertOne(report);
      if (u?.id) {
        const user = await db.collection('users').findOne({ id: u.id });
        if (user && (!user.birthData || replaceMain)) {
          // delete old main chart report when replacing
          if (replaceMain && user.mainChartId) {
            await db.collection('reports').deleteOne({ id: user.mainChartId });
          }
          await db.collection('users').updateOne({ id: u.id }, { $set: { birthData: { year, month, day, hour, minute, latitude, longitude, city }, mainChartId: report.id, photo: body.photo || user.photo || null } });
        }
      }
      return json({ id: report.id, chart, interpretation, title: report.title });
    }

    // -------- NUMEROLOGY --------
    if (route === 'numerology' && method === 'POST') {
      const u = getUserFromRequest(request);
      const { fullName, birthDate } = await request.json();
      if (!fullName || !birthDate) return json({ error: 'Dados incompletos' }, 400);
      const numbers = calculateNumerology(fullName, birthDate);
      const interpretation = await interpretNumerology(numbers, fullName);
      const report = { id: uuidv4(), userId: u?.id || null, type:'numerology', title:`Numerologia de ${fullName}`, subject:{fullName,birthDate}, numbers, interpretation, createdAt: new Date() };
      await db.collection('reports').insertOne(report);
      return json({ id: report.id, numbers, interpretation, title: report.title });
    }

    // -------- SINASTRIA --------
    if (route === 'synastry' && method === 'POST') {
      const u = getUserFromRequest(request);
      const { person1, person2 } = await request.json();
      if (!person1?.name || !person2?.name) return json({ error: 'Dados incompletos' }, 400);
      const chart1 = calculateNatalChart(person1);
      const chart2 = calculateNatalChart(person2);
      const interpretation = await interpretSynastry(chart1, chart2, person1.name, person2.name);
      const report = { id: uuidv4(), userId: u?.id || null, type:'synastry', title:`Sinastria: ${person1.name} ❤ ${person2.name}`, subject:{person1, person2}, chart1, chart2, interpretation, createdAt: new Date() };
      await db.collection('reports').insertOne(report);
      return json({ id: report.id, chart1, chart2, interpretation, title: report.title });
    }

    // -------- HORÓSCOPO --------
    if (route.startsWith('horoscope/') && method === 'GET') {
      const slug = pathArr[1];
      const sign = SIGNS[slug];
      if (!sign) return json({ error: 'Signo inválido' }, 404);
      // Cache por dia
      const today = new Date().toISOString().split('T')[0];
      const cached = await db.collection('horoscope_cache').findOne({ sign: slug, date: today });
      if (cached) return json({ sign: slug, name: sign.name, text: cached.text, date: today });
      const text = await dailyHoroscope(sign.name);
      await db.collection('horoscope_cache').insertOne({ sign: slug, date: today, text, createdAt: new Date() });
      return json({ sign: slug, name: sign.name, text, date: today });
    }

    // -------- CÉU AGORA --------
    if (route === 'sky-now' && method === 'GET') {
      const sky = getCurrentSky();
      return json({ planets: sky.planets });
    }

    // -------- RESUMO DO DIA (HORÓSCOPO PERSONALIZADO) --------
    if (route === 'horoscope-summary' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'login' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user?.mainChartId) return json({ error: 'Crie seu mapa astral primeiro' }, 400);
      const today = new Date().toISOString().split('T')[0];
      const cached = await db.collection('summary_cache').findOne({ userId: u.id, date: today });
      if (cached) return json(cached.data);
      const mainReport = await db.collection('reports').findOne({ id: user.mainChartId });
      if (!mainReport) return json({ error: 'Mapa não encontrado' }, 404);
      const { transits } = getTransitsToNatal(mainReport.chart);
      const p = (k) => mainReport.chart.planets.find(pl=>pl.key===k)?.sign;
      const transitsBrief = transits.slice(0,6).map(t=>`${t.transit} ${t.aspect} ${t.natal}`).join(', ');
      const sys = 'Você é astrólogo brasileiro. Responda APENAS em JSON válido, sem markdown. Em português do Brasil.';
      const userPrompt = `Para alguém com Sol ${p('sun')}, Lua ${p('moon')}, Ascendente ${mainReport.chart.ascendant.sign}, com trânsitos ativos: ${transitsBrief||'nenhum marcante'}. Gere o resumo do dia em JSON:
{
  "positives": ["3 pontos curtos positivos do dia"],
  "cautions": ["3 pontos curtos de atenção"],
  "categories": {
    "amor": "1-2 frases sobre amor hoje",
    "dinheiro": "1-2 frases sobre carreira/dinheiro hoje",
    "familia": "1-2 frases sobre família/amigos hoje",
    "saude": "1-2 frases sobre saúde hoje",
    "espirit": "1-2 frases sobre espiritualidade hoje",
    "periodo": "1-2 frases sobre o período atual"
  }
}`;
      const { callLLM } = await import('@/lib/llm');
      const raw = await callLLM({ systemPrompt: sys, userPrompt, max_tokens: 800, temperature: 0.7 });
      let data;
      try {
        const clean = raw.replace(/```json|```/g, '').trim();
        data = JSON.parse(clean);
      } catch { data = { positives: ['Energia em movimento','Boa hora para reflexão','Conexões importantes'], cautions: ['Cuidado com pressa','Evite decisões impulsivas'], categories: {} }; }
      await db.collection('summary_cache').insertOne({ userId: u.id, date: today, data, createdAt: new Date() });
      return json(data);
    }

    // -------- TRÂNSITOS --------
    if (route === 'transits' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user?.mainChartId) return json({ error: 'Crie seu mapa astral primeiro' }, 400);
      const mainReport = await db.collection('reports').findOne({ id: user.mainChartId });
      if (!mainReport) return json({ error: 'Mapa não encontrado' }, 404);
      const { sky, transits } = getTransitsToNatal(mainReport.chart);
      const today = new Date().toISOString().split('T')[0];
      const cacheKey = `${u.id}-${today}`;
      let interps = await db.collection('transit_interps').findOne({ key: cacheKey });
      if (!interps) {
        const { interpretTransitsBatch } = await import('@/lib/llm');
        const list = await interpretTransitsBatch(transits, user.name);
        interps = { key: cacheKey, list, createdAt: new Date() };
        await db.collection('transit_interps').insertOne(interps);
      }
      const enriched = transits.map((t, i) => ({
        ...t,
        title: interps.list?.[i]?.title || `${t.transit} ${t.aspect} ${t.natal}`,
        body: interps.list?.[i]?.body || '',
      }));
      return json({ sky: sky.planets, transits: enriched });
    }

    // -------- FAMOSOS --------
    if (route === 'famous' && method === 'GET') {
      const { FAMOUS_PEOPLE } = await import('@/lib/data/famous');
      return json({ people: FAMOUS_PEOPLE.map(p=>({id:p.id,name:p.name,area:p.area,country:p.country,emoji:p.emoji,city:p.city,year:p.year})) });
    }
    if (route.startsWith('famous/') && method === 'GET') {
      const id = pathArr[1];
      const { FAMOUS_PEOPLE } = await import('@/lib/data/famous');
      const person = FAMOUS_PEOPLE.find(p=>p.id===id);
      if (!person) return json({ error: 'Não encontrado' }, 404);
      const cached = await db.collection('famous_charts').findOne({ id });
      if (cached) return json({ person, chart: cached.chart, interpretation: cached.interpretation });
      const chart = calculateNatalChart(person);
      const interpretation = await interpretNatalChart(chart, person.name);
      await db.collection('famous_charts').insertOne({ id, chart, interpretation, createdAt: new Date() });
      return json({ person, chart, interpretation });
    }

    // -------- BIORRITMO --------
    if (route === 'biorhythm' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user?.birthData) return json({ error: 'Crie seu mapa astral primeiro' }, 400);
      const { calculateBiorhythm, biorhythmSeries } = await import('@/lib/biorhythm');
      const birth = new Date(user.birthData.year, user.birthData.month - 1, user.birthData.day);
      const today_bio = calculateBiorhythm(birth);
      const series = biorhythmSeries(birth, 14);
      const today_key = new Date().toISOString().split('T')[0];
      let interpretation = '';
      const cached = await db.collection('bio_cache').findOne({ userId: u.id, date: today_key });
      if (cached) interpretation = cached.text;
      else {
        const { interpretBiorhythm } = await import('@/lib/llm');
        interpretation = await interpretBiorhythm(today_bio, user.name);
        await db.collection('bio_cache').insertOne({ userId: u.id, date: today_key, text: interpretation, createdAt: new Date() });
      }
      return json({ today: today_bio, series, interpretation });
    }

    // -------- NODOS LUNARES --------
    if (route === 'nodes' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user?.mainChartId) return json({ error: 'Crie seu mapa primeiro' }, 400);
      const mainReport = await db.collection('reports').findOne({ id: user.mainChartId });
      if (!mainReport) return json({ error: 'Mapa não encontrado' }, 404);
      const north = mainReport.chart.planets.find(p=>p.key==='northnode');
      const opposites = {'Áries':'Libra','Touro':'Escorpião','Gêmeos':'Sagitário','Câncer':'Capricórnio','Leão':'Aquário','Virgem':'Peixes','Libra':'Áries','Escorpião':'Touro','Sagitário':'Gêmeos','Capricórnio':'Câncer','Aquário':'Leão','Peixes':'Virgem'};
      const southSign = north ? opposites[north.sign] : null;
      const cached = await db.collection('nodes_cache').findOne({ userId: u.id });
      if (cached) return json({ northSign: north?.sign, southSign, interpretation: cached.text });
      const { interpretNodes } = await import('@/lib/llm');
      const interpretation = north ? await interpretNodes(north.sign, southSign, user.name) : 'Nodos não disponíveis.';
      await db.collection('nodes_cache').insertOne({ userId: u.id, text: interpretation, createdAt: new Date() });
      return json({ northSign: north?.sign, southSign, interpretation });
    }

    // -------- GUIAS --------
    if (route === 'guides' && method === 'GET') {
      const { GUIDES } = await import('@/lib/data/guides');
      return json({ guides: GUIDES.map(g => ({ slug:g.slug, title:g.title, category:g.category, icon:g.icon, excerpt:g.excerpt, readTime:g.readTime })) });
    }
    if (route.startsWith('guides/') && method === 'GET') {
      const { GUIDES } = await import('@/lib/data/guides');
      const g = GUIDES.find(x=>x.slug===pathArr[1]);
      if (!g) return json({ error: 'Não encontrado' }, 404);
      return json({ guide: g });
    }

    // -------- USUÁRIOS / AMIGOS --------
    if (route === 'users/search' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const url = new URL(request.url);
      const q = (url.searchParams.get('q') || '').trim();
      if (q.length < 2) return json({ users: [] });
      const users = await db.collection('users').find({
        $and: [{ id: { $ne: u.id } }, { $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }] }]
      }).limit(20).toArray();
      const enriched = await Promise.all(users.map(async usr => {
        let sunSign = null;
        if (usr.mainChartId) {
          const r = await db.collection('reports').findOne({ id: usr.mainChartId });
          sunSign = r?.chart?.planets?.find(p=>p.key==='sun')?.sign;
        }
        return { id: usr.id, name: usr.name, sunSign };
      }));
      return json({ users: enriched });
    }
    if (route === 'friends' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const fs = await db.collection('friendships').find({ userId: u.id }).toArray();
      const friendIds = fs.map(f=>f.friendId);
      const friends = await db.collection('users').find({ id: { $in: friendIds } }).toArray();
      const enriched = await Promise.all(friends.map(async usr => {
        let sunSign = null;
        if (usr.mainChartId) {
          const r = await db.collection('reports').findOne({ id: usr.mainChartId });
          sunSign = r?.chart?.planets?.find(p=>p.key==='sun')?.sign;
        }
        return { id: usr.id, name: usr.name, sunSign };
      }));
      return json({ friends: enriched });
    }
    if (route === 'friends' && method === 'POST') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const { friendId } = await request.json();
      const exists = await db.collection('friendships').findOne({ userId: u.id, friendId });
      if (!exists) await db.collection('friendships').insertOne({ id: uuidv4(), userId: u.id, friendId, createdAt: new Date() });
      return json({ ok: true });
    }
    if (route.startsWith('friends/') && method === 'DELETE') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      await db.collection('friendships').deleteOne({ userId: u.id, friendId: pathArr[1] });
      return json({ ok: true });
    }

    // -------- MAPAS EXTRAS --------
    if (route === 'extra-charts' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      const extras = await db.collection('extra_charts').find({ userId: u.id }).sort({ createdAt: -1 }).toArray();
      return json({ charts: extras.map(r=>({ id:r.id, name:r.name, photo:r.photo, subject:r.subject, createdAt:r.createdAt })) });
    }
    if (route === 'extra-charts' && method === 'POST') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const body = await request.json();
      const { name, photo, year, month, day, hour, minute, latitude, longitude, city } = body;
      if (!name || !year || !month || !day) return json({ error: 'Dados incompletos' }, 400);
      const count = await db.collection('extra_charts').countDocuments({ userId: u.id });
      if (count >= 2) return json({ error: 'Limite de 2 mapas extras atingido. Remova um para criar outro.' }, 400);
      const chart = calculateNatalChart({ year, month, day, hour: hour||12, minute: minute||0, latitude: latitude||0, longitude: longitude||0 });
      let interpretation = '';
      try { interpretation = await interpretNatalChart(chart, name); } catch (e) { interpretation = '_Interpretação será gerada em breve. (Limite temporário da IA excedido.)_'; }
      const extra = { id: uuidv4(), userId: u.id, name, photo: photo||null, subject:{name,year,month,day,hour,minute,latitude,longitude,city}, chart, interpretation, createdAt: new Date() };
      await db.collection('extra_charts').insertOne(extra);
      // also save as a "report" so /relatorio/[id] works
      await db.collection('reports').insertOne({ id: extra.id, userId: u.id, type:'natal', title:`Mapa de ${name}`, subject: extra.subject, chart, interpretation, createdAt: extra.createdAt, isExtra: true });
      return json({ id: extra.id, name, chart, interpretation });
    }
    if (route.startsWith('extra-charts/') && method === 'DELETE') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      await db.collection('extra_charts').deleteOne({ id: pathArr[1], userId: u.id });
      await db.collection('reports').deleteOne({ id: pathArr[1], userId: u.id });
      return json({ ok: true });
    }

    // -------- INTERPRETADOR DE SONHOS --------
    if (route === 'dreams' && method === 'POST') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const { description } = await request.json();
      if (!description || description.trim().length < 10) return json({ error: 'Descreva o sonho com mais detalhes' }, 400);
      const sys = 'Você é um intérprete de sonhos experiente, profundo e acolhedor. Escreve em português do Brasil com sensibilidade, jamais fatalista, sempre construtivo. Use Markdown com seções ##.';
      const userPrompt = `Interprete este sonho de forma EXTREMAMENTE detalhada e rica, com simbolismos profundos e conselhos práticos:\n\n"${description}"\n\nEstruture a resposta EXATAMENTE com estas seções (use ##):\n## Resumo do Sonho\n## Significados Principais\n## Simbolismos\n## Aspectos Emocionais\n## Possíveis Reflexões Pessoais\n## Pontos Positivos Observados\n## Pontos de Atenção Observados\n## Conselhos Práticos\n## Mensagem Final`;
      let interpretation;
      try { interpretation = await callLLM({ systemPrompt: sys, userPrompt, max_tokens: 700, temperature: 0.75 }); }
      catch (e) { interpretation = `## Resumo do Sonho\n${description}\n\n## Mensagem Final\nNossa IA está temporariamente sobrecarregada. Tente novamente em alguns minutos para receber uma análise completa e personalizada.`; }
      const entry = { id: uuidv4(), userId: u.id, description, interpretation, createdAt: new Date() };
      await db.collection('dreams').insertOne(entry);
      return json({ id: entry.id, interpretation });
    }
    if (route === 'dreams' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const list = await db.collection('dreams').find({ userId: u.id }).sort({ createdAt: -1 }).limit(50).toArray();
      return json({ dreams: list.map(d=>({ id:d.id, description:d.description, interpretation:d.interpretation, createdAt:d.createdAt })) });
    }
    if (route.startsWith('dreams/') && method === 'DELETE') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      await db.collection('dreams').deleteOne({ id: pathArr[1], userId: u.id });
      return json({ ok: true });
    }

    // -------- CORES DO MÊS --------
    if (route === 'monthly-colors' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user?.mainChartId) return json({ error: 'Crie seu mapa astral primeiro' }, 400);
      const ym = new Date().toISOString().slice(0,7);
      const cached = await db.collection('color_cache').findOne({ userId: u.id, month: ym });
      if (cached) return json(cached.data);
      const mainReport = await db.collection('reports').findOne({ id: user.mainChartId });
      const p = (k) => mainReport?.chart?.planets?.find(pl=>pl.key===k)?.sign;
      const sys = 'Você é astrólogo brasileiro. Responda APENAS em JSON válido, sem markdown.';
      const prompt = `Para alguém com Sol ${p('sun')}, Lua ${p('moon')}, Ascendente ${mainReport?.chart?.ascendant?.sign}, no mês ${ym}, sugira cores favoráveis. Responda JSON:\n{"principal":{"nome":"","hex":"#","motivo":""},"secundaria":{"nome":"","hex":"#","motivo":""},"trabalho":{"nome":"","hex":"#","motivo":""},"relacionamentos":{"nome":"","hex":"#","motivo":""},"bem_estar":{"nome":"","hex":"#","motivo":""}}`;
      let raw;
      try { raw = await callLLM({ systemPrompt: sys, userPrompt: prompt, max_tokens: 700, temperature: 0.7 }); } catch { raw = ''; }
      let data; try { data = JSON.parse(raw.replace(/```json|```/g,'').trim()); } catch { data = { principal:{nome:'Dourado',hex:'#d4af37',motivo:'Energia solar e vitalidade.'}, secundaria:{nome:'Azul Profundo',hex:'#1e3a8a',motivo:'Calma e introspecção.'}, trabalho:{nome:'Verde Esmeralda',hex:'#16a34a',motivo:'Crescimento e prosperidade.'}, relacionamentos:{nome:'Rosa Suave',hex:'#ec4899',motivo:'Afeto e harmonia.'}, bem_estar:{nome:'Lilás',hex:'#a78bfa',motivo:'Equilíbrio espiritual.'} }; }
      await db.collection('color_cache').insertOne({ userId: u.id, month: ym, data, createdAt: new Date() });
      return json(data);
    }

    // -------- AMULETOS / SÍMBOLOS --------
    if (route === 'amulets' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      if (!user?.mainChartId) return json({ error: 'Crie seu mapa astral primeiro' }, 400);
      const cached = await db.collection('amulets_cache').findOne({ userId: u.id });
      if (cached) return json(cached.data);
      const mainReport = await db.collection('reports').findOne({ id: user.mainChartId });
      const p = (k) => mainReport?.chart?.planets?.find(pl=>pl.key===k)?.sign;
      const sys = 'Você é astrólogo e especialista em simbolismo. Responda APENAS em JSON válido.';
      const prompt = `Para alguém com Sol ${p('sun')}, Lua ${p('moon')}, Ascendente ${mainReport?.chart?.ascendant?.sign}, sugira amuletos e símbolos favoráveis. JSON:\n{"pedras":[{"nome":"","simbolismo":""}],"cristais":[{"nome":"","simbolismo":""}],"simbolos":[{"nome":"","simbolismo":""}],"objetos":[{"nome":"","simbolismo":""}],"joias":[{"nome":"","simbolismo":""}]}\nMínimo 2 itens em cada categoria.`;
      let raw;
      try { raw = await callLLM({ systemPrompt: sys, userPrompt: prompt, max_tokens: 700, temperature: 0.7 }); } catch { raw = ''; }
      let data; try { data = JSON.parse(raw.replace(/```json|```/g,'').trim()); } catch { data = { pedras:[{nome:'Ágata',simbolismo:'Proteção e estabilidade.'},{nome:'Ônix',simbolismo:'Foco e força.'}], cristais:[{nome:'Quartzo Rosa',simbolismo:'Amor próprio.'},{nome:'Ametista',simbolismo:'Intuição.'}], simbolos:[{nome:'Mandala',simbolismo:'Centro e equilíbrio.'},{nome:'Lua Crescente',simbolismo:'Renovação.'}], objetos:[{nome:'Vela dourada',simbolismo:'Iluminação interior.'},{nome:'Incensário',simbolismo:'Limpeza energética.'}], joias:[{nome:'Anel de prata',simbolismo:'Conexão lunar.'},{nome:'Colar com pingente solar',simbolismo:'Confiança.'}] }; }
      await db.collection('amulets_cache').insertOne({ userId: u.id, data, createdAt: new Date() });
      return json(data);
    }

    // -------- MENSAGEM DA SEMANA --------
    if (route === 'weekly-message' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const user = await db.collection('users').findOne({ id: u.id });
      const now = new Date(); const week = `${now.getFullYear()}-W${Math.ceil((((now - new Date(now.getFullYear(),0,1)) / 86400000) + new Date(now.getFullYear(),0,1).getDay()+1)/7)}`;
      const cached = await db.collection('weekly_msg').findOne({ userId: u.id, week });
      if (cached) return json(cached.data);
      let context = '';
      if (user?.mainChartId) {
        const r = await db.collection('reports').findOne({ id: user.mainChartId });
        const p = (k) => r?.chart?.planets?.find(pl=>pl.key===k)?.sign;
        context = `Sol ${p('sun')}, Lua ${p('moon')}, Ascendente ${r?.chart?.ascendant?.sign}.`;
      }
      const sys = 'Você é astrólogo brasileiro. Responda APENAS em JSON válido.';
      const prompt = `Mensagem para a semana ${week}. Contexto: ${context}\nJSON:\n{"tema":"tema principal em 3-5 palavras","reflexao":"reflexão da semana 3-4 frases","conselhos":["3 conselhos práticos curtos"],"atencao":["2 áreas de atenção"]}`;
      let raw;
      try { raw = await callLLM({ systemPrompt: sys, userPrompt: prompt, max_tokens: 700, temperature: 0.75 }); } catch { raw = ''; }
      let data; try { data = JSON.parse(raw.replace(/```json|```/g,'').trim()); } catch { data = { tema:'Renovação', reflexao:'Esta semana convida você a olhar para dentro e identificar o que precisa ser cultivado e o que precisa ser deixado para trás.', conselhos:['Reserve tempo para o silêncio','Conecte-se com quem te eleva','Pratique pequenos atos de gentileza'], atencao:['Cuidado com decisões impulsivas','Evite cobranças excessivas'] }; }
      await db.collection('weekly_msg').insertOne({ userId: u.id, week, data, createdAt: new Date() });
      return json(data);
    }

    // -------- TARÔ DA SEMANA --------
    if (route === 'weekly-tarot' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const now = new Date(); const week = `${now.getFullYear()}-W${Math.ceil((((now - new Date(now.getFullYear(),0,1)) / 86400000) + new Date(now.getFullYear(),0,1).getDay()+1)/7)}`;
      const cached = await db.collection('weekly_tarot').findOne({ userId: u.id, week });
      if (cached) return json(cached.data);
      const cards = drawTarotCards(1);
      const card = cards[0];
      const sys = 'Você é taróloga acolhedora. Responda APENAS em JSON válido.';
      const prompt = `Carta da semana: ${card.name}${card.reversed?' (invertida)':''}. Significado base: ${card.reversed?card.reversed:card.upright}.\nJSON:\n{"card":{"name":"${card.name}","reversed":${!!card.reversed},"image":""},"interpretacao":"3-4 frases ricas","conselhos":["3 conselhos"],"reflexoes":["2 reflexões"]}`;
      let raw;
      try { raw = await callLLM({ systemPrompt: sys, userPrompt: prompt, max_tokens: 700, temperature: 0.8 }); } catch { raw = ''; }
      let data; try { data = JSON.parse(raw.replace(/```json|```/g,'').trim()); } catch { data = { card:{name:card.name,reversed:card.reversed}, interpretacao: card.reversed ? card.reversed : card.upright, conselhos:['Confie no processo','Mantenha-se atento aos sinais','Cuide de si com gentileza'], reflexoes:['O que você está pronto para acolher esta semana?','Onde está pedindo coragem?'] }; }
      await db.collection('weekly_tarot').insertOne({ userId: u.id, week, data, createdAt: new Date() });
      return json(data);
    }

    // -------- CICLO LUNAR --------
    if (route === 'moon' && method === 'GET') {
      const moon = getMoonPhase();
      const today = new Date().toISOString().split('T')[0];
      const cached = await db.collection('moon_cache').findOne({ date: today });
      if (cached) return json({ moon, interpretation: cached.text });
      const interpretation = await interpretMoonPhase(moon);
      await db.collection('moon_cache').insertOne({ date: today, text: interpretation, createdAt: new Date() });
      return json({ moon, interpretation });
    }

    // -------- TAROT --------
    if (route === 'tarot' && method === 'POST') {
      const u = getUserFromRequest(request);
      const { question } = await request.json();
      const cards = drawTarotCards(3);
      const interpretation = await interpretTarot(cards, question);
      const report = { id: uuidv4(), userId: u?.id || null, type:'tarot', title:`Leitura de Tarot${question?` - ${question.slice(0,40)}`:''}`, subject:{question}, cards, interpretation, createdAt: new Date() };
      await db.collection('reports').insertOne(report);
      return json({ id: report.id, cards, interpretation, title: report.title });
    }

    // -------- ASTRO IA CHAT --------
    if (route === 'astro-ai' && method === 'POST') {
      const u = getUserFromRequest(request);
      const { messages } = await request.json();
      let chartContext = null;
      if (u?.id) {
        const user = await db.collection('users').findOne({ id: u.id });
        if (user?.mainChartId) {
          const r = await db.collection('reports').findOne({ id: user.mainChartId });
          if (r?.chart) {
            const p = (k) => r.chart.planets.find(pl=>pl.key===k)?.sign;
            chartContext = `${user.name}: Sol ${p('sun')}, Lua ${p('moon')}, Ascendente ${r.chart.ascendant.sign}, Vênus ${p('venus')}, Marte ${p('mars')}, Mercúrio ${p('mercury')}.`;
          }
        }
      }
      const reply = await astroAiChat(messages, chartContext);
      return json({ reply });
    }

    // -------- SIGNOS --------
    if (route === 'signs' && method === 'GET') {
      return json({ signs: Object.entries(SIGNS).map(([slug,s])=>({slug,...s})) });
    }
    if (route.startsWith('signs/') && method === 'GET') {
      const slug = pathArr[1];
      const sign = SIGNS[slug];
      if (!sign) return json({ error: 'Signo inválido' }, 404);
      const cached = await db.collection('sign_profiles').findOne({ slug });
      if (cached) return json({ slug, ...sign, profile: cached.text });
      const profile = await generateSignProfile(sign.name, sign);
      await db.collection('sign_profiles').insertOne({ slug, text: profile, createdAt: new Date() });
      return json({ slug, ...sign, profile });
    }

    // -------- DIÁRIO PESSOAL --------
    if (route === 'diary' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const entries = await db.collection('diary').find({ userId: u.id }).sort({ createdAt: -1 }).limit(100).toArray();
      return json({ entries: entries.map(e=>({id:e.id,title:e.title,content:e.content,mood:e.mood,createdAt:e.createdAt})) });
    }
    if (route === 'diary' && method === 'POST') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const { title, content, mood } = await request.json();
      const moon = getMoonPhase();
      const entry = { id: uuidv4(), userId: u.id, title: title||'Sem título', content: content||'', mood: mood||null, moonPhase: moon.name, createdAt: new Date() };
      await db.collection('diary').insertOne(entry);
      return json({ entry });
    }
    if (route.startsWith('diary/') && method === 'DELETE') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      await db.collection('diary').deleteOne({ id: pathArr[1], userId: u.id });
      return json({ ok: true });
    }

    // -------- RELATÓRIOS --------
    if (route === 'reports' && method === 'GET') {
      const u = getUserFromRequest(request);
      if (!u) return json({ error: 'Não autenticado' }, 401);
      const reports = await db.collection('reports').find({ userId: u.id }).sort({ createdAt: -1 }).limit(50).toArray();
      return json({ reports: reports.map(r => ({ id: r.id, type: r.type, title: r.title, createdAt: r.createdAt })) });
    }
    if (route.startsWith('reports/') && method === 'GET') {
      const id = pathArr[1];
      const report = await db.collection('reports').findOne({ id });
      if (!report) return json({ error: 'Não encontrado' }, 404);
      delete report._id;
      return json({ report });
    }

    // -------- GEOCODING --------
    if (route === 'geocode' && method === 'GET') {
      const url = new URL(request.url);
      const q = url.searchParams.get('q');
      if (!q) return json({ results: [] });
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=pt&format=json`);
      const data = await res.json();
      return json({ results: data.results || [] });
    }

    if (route === '' || route === 'health') return json({ ok: true, app: 'Mapa Estrelar' });
    return json({ error: 'Rota não encontrada', route }, 404);
  } catch (err) {
    console.error('API error:', err);
    return json({ error: err.message || 'Erro interno' }, 500);
  }
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
