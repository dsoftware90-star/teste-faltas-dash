from fastapi import APIRouter, Depends, HTTPException

from app.mock_data import load_faltas
from app.models import Falta, FaltasResponse
from app.routes.dependencies import get_filters
from app.services.filter_service import FaltaFilters, apply_filters, sort_faltas


router = APIRouter(prefix="/faltas", tags=["faltas"])


@router.get("", response_model=FaltasResponse)
def list_faltas(filters: FaltaFilters = Depends(get_filters)) -> FaltasResponse:
    filtered = sort_faltas(apply_filters(load_faltas(), filters))
    return FaltasResponse(total=len(filtered), items=filtered)


@router.get("/{id_falta}", response_model=Falta)
def get_falta(id_falta: int) -> Falta:
    for item in load_faltas():
        if item.id_falta == id_falta:
            return item
    raise HTTPException(status_code=404, detail="Falta não encontrada")
