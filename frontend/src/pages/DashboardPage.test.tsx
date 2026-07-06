import { screen } from "@testing-library/react";
import type React from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { DashboardPage } from "./DashboardPage";
import { renderWithProviders } from "../test/render";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Line: () => <div />,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => <div />,
  CartesianGrid: () => <div />,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Cell: () => <div />,
  Legend: () => <div />,
  Tooltip: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
}));

vi.mock("../services/api", () => ({
  getResumo: vi.fn(),
  getLinhaTempo: vi.fn(),
  getColaboradores: vi.fn(),
  getCategorias: vi.fn(),
  listFaltas: vi.fn(),
}));

import * as api from "../services/api";

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.mocked(api.getResumo).mockResolvedValue({
      total_registros: 203,
      total_colaboradores: 52,
      total_ocorrencias_dias: 74,
      total_horas_aulas: 461,
      total_aprovadas: 203,
      total_processadas: 0,
      total_aprovadas_nao_processadas: 203,
      total_problemas_cadastrais: 62,
      total_motivo_ausente: 60,
      total_datas_invalidas: 2,
    });
    vi.mocked(api.getLinhaTempo).mockResolvedValue([
      { periodo: "2026-04-16", total_registros: 88, total_ocorrencias_dias: 34, total_horas_aulas: 221 },
    ]);
    vi.mocked(api.getColaboradores).mockResolvedValue([
      {
        id_colaborador: 2002864,
        nome_colaborador: "CRISTIANE MARIA CHAVES ALMEIDA",
        matricula_colaborador: "1233",
        total_registros: 39,
        total_ocorrencias_dias: 0,
        total_horas_aulas: 156,
        total_pendencias_processamento: 39,
        total_problemas_cadastrais: 1,
        categoria_mais_comum: "ATESTADO_MEDICO",
      },
    ]);
    vi.mocked(api.getCategorias).mockResolvedValue([{ categoria: "ATESTADO_MEDICO", total_registros: 190 }]);
    vi.mocked(api.listFaltas).mockResolvedValue({ total: 0, items: [] });
  });

  test("renders executive metrics and sections", async () => {
    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText("Total de faltas")).toBeInTheDocument();
    expect(screen.getAllByText("203").length).toBeGreaterThan(0);
    expect(screen.getByText("Problemas cadastrais")).toBeInTheDocument();
    expect(screen.getByText("Evolução diária")).toBeInTheDocument();
    expect(screen.getByText("Concentração por colaborador")).toBeInTheDocument();
  });
});
