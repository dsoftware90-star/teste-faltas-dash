from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.faltas import router as faltas_router
from app.routes.metricas import router as metricas_router


app = FastAPI(title="Dashboard Executivo de Faltas API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(faltas_router)
app.include_router(metricas_router)
