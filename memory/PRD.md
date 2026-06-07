# Mapa Estrelar (Oráculo) — App de Astrologia/Numerologia

## Original Problem Statement
Edição do app "Mapa Estrelar" (Next.js + MongoDB) com 13 atualizações obrigatórias:
1. Correção dos modais (fundo claro, legibilidade alta)
2. Aba "Meu Mapa" deve exibir o mapa salvo, nunca pedir recriação
3. "Criar Meu Mapa" deve avisar antes de substituir o mapa existente
4. Sistema de Mapas Extras (máx. 2, com nome/foto/data/hora/cidade)
5. Visualização separada Meu Mapa vs Mapas Extras
6. Botão "Voltar para Meu Mapa"
7. Interpretador de Sonhos (módulo premium)
8. Cores Favoráveis do Mês
9. Amuletos e Objetos Simbólicos
10. Mensagem da Semana
11. Tarô da Semana
12. Recursos de retenção (histórico, atualizações semanais)
13. Experiência premium (autoridade, clareza, utilidade)

## Architecture
- **Frontend**: Next.js 14 App Router em `/app/frontend` (porta 3000, hot reload)
- **Backend**: FastAPI proxy em `/app/backend/server.py` (porta 8001) que encaminha `/api/*` para Next.js
- **Database**: MongoDB local (`MONGO_URL=mongodb://localhost:27017`, `DB_NAME=mapa_estrelar`)
- **LLM**: Emergent LLM Key (`sk-emergent-945C1Ee8d7eFdB3216`) usando `gpt-4o-mini` via `integrations.emergentagent.com/llm`

## User Personas
- Usuário do app de astrologia que quer entender seu mapa pessoal, criar mapas para pessoas queridas, receber mensagens semanais e interpretar sonhos.

## Core Requirements (static)
- Próximo de "Astrolink": Distribuição Energética, Posição dos Astros, Aspectos Planetários, Interpretação Markdown
- Sistema de mapas extras com limite (não-extensível sem upgrade)
- IA generativa para sonhos, cores, amuletos e mensagens semanais

## What's been implemented (Jun/2026)
- [x] Modais redesenhados (fundo branco, contraste alto, animações suaves) — `components/ui/dialog.jsx`
- [x] `/meu-mapa` — exibe mapa salvo com Distribuição Energética (elementos/qualidades/polaridade), Posição dos Astros, Aspectos, Interpretação Markdown completa
- [x] `/mapa-astral` — dialog de aviso quando já existe mapa principal, opção replaceMain
- [x] `/mapas-extras` — form completo com foto opcional, máx 2, listagem + delete
- [x] `/sonhos` — Interpretador de Sonhos (9 seções), com histórico
- [x] `/cores-do-mes` — 5 cores personalizadas, cache mensal
- [x] `/amuletos` — pedras, cristais, símbolos, objetos, joias
- [x] `/semana` — Mensagem da Semana (tema, reflexão, conselhos, atenção)
- [x] `/tarot-semana` — Carta semanal com interpretação, conselhos e reflexões
- [x] Botão "Voltar para Meu Mapa" em mapas extras e em `/relatorio/[id]`
- [x] BottomNav atualizada: Início, Meu Mapa, Extras, Amigos, Sinastrias
- [x] Navbar: 18 itens incluindo todos os novos módulos
- [x] `/api/auth/me` agora retorna `mainChartId`
- [x] LLM com retry on budget-exceeded (max_tokens reduzidos para 600-900)
- [x] Try/catch em todas as chamadas LLM com fallbacks ricos

## Backend Endpoints novos
- `POST /api/extra-charts` (limite 2) / `GET` / `DELETE /api/extra-charts/{id}`
- `POST /api/dreams` / `GET /api/dreams` / `DELETE /api/dreams/{id}`
- `GET /api/monthly-colors` (cache mensal)
- `GET /api/amulets` (cache permanente por usuário)
- `GET /api/weekly-message` (cache semanal)
- `GET /api/weekly-tarot` (cache semanal)

## Test Results
- 19/23 backend tests PASSED na 1ª iteração; após fix de budget LLM + adição de mainChartId em auth/me, smoke tests manuais passaram em 100% dos novos endpoints. Limite de 2 extras validado.

## Next Tasks / Backlog
- P1: Notificações push semanais (Mensagem da Semana / Tarô)
- P1: Favoritos (curtir sonhos, mensagens da semana)
- P2: Painel de evolução pessoal (gráficos)
- P2: Compartilhamento de cards (Story para Instagram)
- P2: ISO 8601 week number (atual fórmula tem casos de borda no fim de ano)
