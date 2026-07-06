import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { FaltasTablePage } from "./FaltasTablePage";
import { sampleFalta } from "../test/sampleData";
import { renderWithProviders } from "../test/render";

vi.mock("../services/api", () => ({
  listFaltas: vi.fn(),
}));

import * as api from "../services/api";

describe("FaltasTablePage", () => {
  beforeEach(() => {
    vi.mocked(api.listFaltas).mockResolvedValue({ total: 1, items: [sampleFalta] });
  });

  test("renders absence rows with traceable detail action", async () => {
    renderWithProviders(<FaltasTablePage />, ["/faltas"]);

    expect(await screen.findByText("THAYS ESTEFHANY LIMA ARRUDA")).toBeInTheDocument();
    expect(screen.getByText("Horas/aulas")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver detalhe/i })).toHaveAttribute("href", "/faltas/2066667");
  });
});
