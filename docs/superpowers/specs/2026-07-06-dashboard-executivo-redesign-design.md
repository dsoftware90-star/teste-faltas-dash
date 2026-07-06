# Dashboard Executivo Redesign Design

## Brief

Reformular o Dashboard Executivo de Faltas existente para conduzir a diretoria por um fluxo de analise mais claro: primeiro o tamanho do cenario, depois a evolucao, a concentracao, a composicao e, por fim, os registros auditaveis. O app continua sendo React/Vite com FastAPI e CSV mockado.

## Decisoes De Produto

- Ocorrencias/dias e horas/aulas continuam separados em todos os indicadores.
- Pendencia operacional continua separada de problema cadastral.
- A tela inicial deixa de ser uma grade exaustiva de cards e passa a ter hierarquia: KPIs primarios, alertas, tendencia, concentracao, composicao e proximas acoes.
- Graficos de pizza saem do dashboard. Composicao passa a usar barras e percentuais legiveis.
- Status de processamento vira alerta/acao, porque a base atual tem 203 aprovadas e nao processadas.
- A linha do tempo usa granularidade diaria, pois a base tem apenas dois meses e 26 dias com registros.

## Arquitetura Visual

- Layout executivo denso, com sidebar fixa, headers compactos, paineis mais polidos e cards com estados de hover.
- Paleta funcional: neutros para contexto, azul para horas/aulas, teal para ocorrencias/dias, amber para pendencia operacional e rose para problema cadastral.
- Componentes novos para banners de insight, barras de distribuicao e chips de filtros ativos.
- Mobile continua prioritario: KPIs em uma coluna, filtros compactos, tabelas com scroll horizontal e valores essenciais visiveis sem depender de hover.

## Fluxo De Telas

1. Visao Executiva: resumo, alertas, evolucao diaria, top colaboradores, mix de tipo/categoria e atalhos de acao.
2. Registros: consulta rastreavel com filtros, busca e tabela ordenavel.
3. Colaboradores: diagnostico de concentracao por registro, horas/aulas ou ocorrencias/dias.
4. Auditoria: trilhas separadas para problema cadastral e pendencia operacional.
5. Detalhe: status e alertas primeiro, seguido por colaborador, dados da falta, justificativa e auditoria tecnica.

## Validacao

- Testes de backend continuam garantindo as metricas de referencia.
- Testes de frontend validam renderizacao das telas principais e rastreabilidade.
- Build de producao deve passar.
- `npm run dev` na raiz deve continuar rodando FastAPI e Vite juntos.
