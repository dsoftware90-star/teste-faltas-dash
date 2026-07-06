from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_check_returns_ok():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_resumo_matches_clean_csv_validation_numbers():
    response = client.get("/metricas/resumo")

    assert response.status_code == 200
    assert response.json() == {
        "total_registros": 203,
        "total_colaboradores": 52,
        "total_ocorrencias_dias": 74.0,
        "total_horas_aulas": 461.0,
        "total_aprovadas": 203,
        "total_processadas": 0,
        "total_aprovadas_nao_processadas": 203,
        "total_problemas_cadastrais": 62,
        "total_motivo_ausente": 60,
        "total_datas_invalidas": 2,
    }


def test_faltas_list_is_sorted_and_exposes_derived_flags():
    response = client.get("/faltas")

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 203
    assert body["items"][0]["data_falta"] >= body["items"][-1]["data_falta"]
    assert "tem_problema_cadastral" in body["items"][0]
    assert "tem_pendencia_processamento" in body["items"][0]


def test_filters_are_combined_and_date_range_is_inclusive():
    response = client.get(
        "/faltas",
        params={
            "data_inicio": "2026-05-13",
            "data_fim": "2026-05-13",
            "tipo_quantidade": "HORISTA_OU_AULA",
            "categoria_justificativa": "ATESTADO_MEDICO",
            "tem_pendencia_processamento": "true",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["total"] > 0
    assert {
        item["data_falta"]
        for item in body["items"]
    } == {"2026-05-13"}
    assert all(item["tipo_quantidade"] == "HORISTA_OU_AULA" for item in body["items"])
    assert all(item["categoria_justificativa"] == "ATESTADO_MEDICO" for item in body["items"])
    assert all(item["tem_pendencia_processamento"] is True for item in body["items"])


def test_falta_detail_success_and_not_found():
    list_response = client.get("/faltas", params={"matricula_colaborador": "1084"})
    item = list_response.json()["items"][0]

    detail_response = client.get(f"/faltas/{item['id_falta']}")
    missing_response = client.get("/faltas/999999999")

    assert detail_response.status_code == 200
    assert detail_response.json()["id_falta"] == item["id_falta"]
    assert detail_response.json()["nome_colaborador"]
    assert missing_response.status_code == 404


def test_linha_tempo_supports_day_and_month_granularity():
    day_response = client.get("/metricas/linha-tempo", params={"granularidade": "dia"})
    month_response = client.get("/metricas/linha-tempo", params={"granularidade": "mes"})

    assert day_response.status_code == 200
    assert month_response.status_code == 200
    assert day_response.json()[0]["periodo"] == "2026-04-16"
    assert month_response.json() == [
        {
            "periodo": "2026-04",
            "total_registros": 88,
            "total_ocorrencias_dias": 34.0,
            "total_horas_aulas": 221.0,
        },
        {
            "periodo": "2026-05",
            "total_registros": 115,
            "total_ocorrencias_dias": 40.0,
            "total_horas_aulas": 240.0,
        },
    ]


def test_colaborador_ranking_and_category_distribution():
    ranking_response = client.get("/metricas/colaboradores")
    categories_response = client.get("/metricas/categorias")

    assert ranking_response.status_code == 200
    assert categories_response.status_code == 200
    first = ranking_response.json()[0]
    assert first["nome_colaborador"] == "CRISTIANE MARIA CHAVES ALMEIDA"
    assert first["total_registros"] == 39
    assert first["total_horas_aulas"] == 156.0
    assert first["total_pendencias_processamento"] == 39
    assert first["total_problemas_cadastrais"] == 1
    assert categories_response.json()[0] == {
        "categoria": "ATESTADO_MEDICO",
        "total_registros": 190,
    }


def test_qualidade_separates_cadastral_problems_from_processing_pendencies():
    response = client.get("/metricas/qualidade")

    assert response.status_code == 200
    assert response.json() == {
        "tem_periodo_datas_invalido": 2,
        "tem_motivo_ausente": 60,
        "tem_justificativa_ausente": 0,
        "tem_colaborador_ausente": 0,
        "tem_matricula_ausente": 0,
        "tem_quantidade_zero": 0,
        "tem_falta_horas_sem_salario_hora": 0,
        "tem_problema_cadastral": 62,
        "tem_pendencia_processamento": 203,
    }
