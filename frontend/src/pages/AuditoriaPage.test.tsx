import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { AuditoriaPage } from "./AuditoriaPage";
import { sampleFalta } from "../test/sampleData";
import { renderWithProviders } from "../test/render";

vi.mock("../services/api", () => ({
  getQualidade: vi.fn(),
  listFaltas: vi.fn(),
}));

import * as api from "../services/api";

describe("AuditoriaPage", () => {
  beforeEach(() => {
    vi.mocked(api.getQualidade).mockResolvedValue({
      tem_periodo_datas_invalido: 2,
      tem_motivo_ausente: 60,
      tem_justificativa_ausente: 0,
      tem_colaborador_ausente: 0,
      tem_matricula_ausente: 0,
      tem_quantidade_zero: 0,
      tem_falta_horas_sem_salario_hora: 0,
      tem_problema_cadastral: 62,
      tem_pendencia_processamento: 203,
    });
    vi.mocked(api.listFaltas).mockResolvedValue({
      total: 1,
      items: [{ ...sampleFalta, tem_problema_cadastral: true, tem_motivo_ausente: true }],
    });
  });

  test("separates cadastral problems from operational pendencies", async () => {
    renderWithProviders(<AuditoriaPage />, ["/auditoria"]);

    expect((await screen.findAllByText("Problemas cadastrais")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Pendências operacionais").length).toBeGreaterThan(0);
    expect(screen.getByText("62")).toBeInTheDocument();
    expect(screen.getByText("203")).toBeInTheDocument();
    expect(screen.getByText(/Motivo ausente/)).toBeInTheDocument();
  });
});
