from fastapi import APIRouter, Depends, Query

from app.mock_data import load_faltas
from app.models import (
    CategoriaMetricas,
    ColaboradorMetricas,
    DiaSemanaMetricas,
    Granularidade,
    LinhaTempoItem,
    QualidadeMetricas,
    ResumoMetricas,
)
from app.routes.dependencies import get_filters
from app.services.filter_service import FaltaFilters, apply_filters
from app.services.metrics_service import (
    build_categorias,
    build_colaboradores,
    build_dia_semana,
    build_linha_tempo,
    build_qualidade,
    build_resumo,
)


router = APIRouter(prefix="/metricas", tags=["metricas"])


def _filtered_records(filters: FaltaFilters):
    return apply_filters(load_faltas(), filters)


@router.get("/resumo", response_model=ResumoMetricas)
def resumo(filters: FaltaFilters = Depends(get_filters)) -> ResumoMetricas:
    return build_resumo(_filtered_records(filters))


@router.get("/linha-tempo", response_model=list[LinhaTempoItem])
def linha_tempo(
    granularidade: Granularidade = Query("dia"),
    filters: FaltaFilters = Depends(get_filters),
) -> list[LinhaTempoItem]:
    return build_linha_tempo(_filtered_records(filters), granularidade)


@router.get("/colaboradores", response_model=list[ColaboradorMetricas])
def colaboradores(filters: FaltaFilters = Depends(get_filters)) -> list[ColaboradorMetricas]:
    return build_colaboradores(_filtered_records(filters))


@router.get("/categorias", response_model=list[CategoriaMetricas])
def categorias(filters: FaltaFilters = Depends(get_filters)) -> list[CategoriaMetricas]:
    return build_categorias(_filtered_records(filters))


@router.get("/qualidade", response_model=QualidadeMetricas)
def qualidade(filters: FaltaFilters = Depends(get_filters)) -> QualidadeMetricas:
    return build_qualidade(_filtered_records(filters))


@router.get("/dia-semana", response_model=list[DiaSemanaMetricas])
def dia_semana(filters: FaltaFilters = Depends(get_filters)) -> list[DiaSemanaMetricas]:
    return build_dia_semana(_filtered_records(filters))
