# Dashboard Executivo Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reestruturar o dashboard e as telas do MVP para uma leitura executiva mais clara, bonita e rastreavel.

**Architecture:** Manter FastAPI e endpoints atuais. No frontend, criar componentes visuais reutilizaveis para insights, barras, filtros ativos e metricas; reorganizar as paginas em fluxo de analise geral para especifico.

**Tech Stack:** React, Vite, TypeScript, TailwindCSS, TanStack Query, TanStack Table, Recharts, FastAPI.

---

### Task 1: Componentes Base De Design

**Files:**
- Modify: `frontend/tailwind.config.js`
- Modify: `frontend/src/styles.css`
- Modify: `frontend/src/components/AppLayout.tsx`
- Modify: `frontend/src/components/PageHeader.tsx`
- Modify: `frontend/src/components/Panel.tsx`
- Modify: `frontend/src/components/MetricCard.tsx`
- Modify: `frontend/src/components/DataQualityBadge.tsx`
- Create: `frontend/src/components/InsightBanner.tsx`
- Create: `frontend/src/components/DistributionBar.tsx`
- Create: `frontend/src/components/ActiveFilterChips.tsx`
- Create: `frontend/src/utils/labels.ts`

- [ ] Atualizar tokens visuais, superficies, sombras e estados de foco.
- [ ] Adicionar labels humanos para tipo, status, booleanos e categorias.
- [ ] Garantir que badges possam exibir problema cadastral e pendencia operacional ao mesmo tempo.
- [ ] Criar componentes compactos para insight, composicao e filtros ativos.

### Task 2: Visao Executiva

**Files:**
- Modify: `frontend/src/pages/DashboardPage.tsx`
- Modify: `frontend/src/pages/DashboardPage.test.tsx`

- [ ] Trocar linha do tempo mensal por diaria.
- [ ] Reorganizar a pagina em KPIs primarios, alertas, evolucao, concentracao, composicao e acoes.
- [ ] Substituir pizzas por barras e percentuais.
- [ ] Transformar status de processamento em alerta rastreavel.
- [ ] Atualizar testes para os novos titulos e mock de Recharts.

### Task 3: Registros, Ranking, Auditoria E Detalhe

**Files:**
- Modify: `frontend/src/pages/FaltasTablePage.tsx`
- Modify: `frontend/src/components/FaltasTable.tsx`
- Modify: `frontend/src/pages/ColaboradoresPage.tsx`
- Modify: `frontend/src/pages/AuditoriaPage.tsx`
- Modify: `frontend/src/pages/FaltaDetailPage.tsx`
- Modify: `frontend/src/pages/FaltasTablePage.test.tsx`
- Modify: `frontend/src/pages/AuditoriaPage.test.tsx`

- [ ] Melhorar a tabela com labels humanos, resumo e rastreabilidade.
- [ ] Adicionar diagnostico de concentracao na pagina de colaboradores.
- [ ] Separar visualmente trilhas de auditoria cadastral e operacional.
- [ ] Reordenar detalhe para status e alertas primeiro.
- [ ] Atualizar testes das telas.

### Task 4: Verificacao

**Files:**
- Modify: `README.md` if commands or behavior change.

- [ ] Rodar `npm run test:backend`.
- [ ] Rodar `npm run test:frontend`.
- [ ] Rodar `npm run build`.
- [ ] Rodar `npm run dev` e informar URLs locais.
