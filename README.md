# Dashboard Executivo de Faltas

MVP web para análise executiva de faltas usando dados mockados do CSV limpo `clean_absences.csv`.

## Estrutura

- `backend/`: API FastAPI que carrega `backend/data/faltas_mock.csv`.
- `frontend/`: React + Vite + TypeScript com TailwindCSS, TanStack Query, TanStack Table e Recharts.
- `clean_absences.csv`: base limpa original usada para semear o mock do backend.

## Rodar com npm na raiz

Instale as dependências uma vez:

```bash
npm install
npm run setup
```

Depois rode backend e frontend juntos:

```bash
npm run dev
```

URLs locais:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Health check: `http://localhost:8000/health`

Se o comando `python3 -m pip` não existir na máquina, instale o `pip`/`venv` do Python antes de rodar `npm run setup`.

## Rodar Backend manualmente

```bash
python3 -m pip install --user --break-system-packages -r backend/requirements.txt
PYTHONPATH=backend python3 -m uvicorn app.main:app --reload --app-dir backend
```

API local: `http://localhost:8000`

## Rodar Frontend manualmente

```bash
cd frontend
npm install
npm run dev
```

App local: `http://localhost:5173`

## Testes

```bash
npm run check
```

## Métricas Validadas

Com a base atual, o resumo principal deve retornar:

- 203 registros de falta.
- 52 colaboradores.
- 74 ocorrências/dias.
- 461 horas/aulas.
- 203 aprovadas.
- 0 processadas.
- 203 aprovadas e não processadas.
- 62 problemas cadastrais.
- 60 motivos ausentes.
- 2 datas inconsistentes.
