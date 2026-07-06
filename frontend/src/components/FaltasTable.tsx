import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import type { Falta } from "../types/falta";
import { formatDate, formatNumber } from "../utils/format";
import { categoriaJustificativaLabel, tipoQuantidadeLabel } from "../utils/labels";
import { DataQualityBadge } from "./DataQualityBadge";
import { StatusBadge } from "./StatusBadge";

function SortButton({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <ArrowUpDown className="h-3.5 w-3.5" />
    </span>
  );
}

export function FaltasTable({ data, compact = false }: { data: Falta[]; compact?: boolean }) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "data_falta", desc: true }]);
  const columns = useMemo<ColumnDef<Falta>[]>(
    () => [
      {
        accessorKey: "data_falta",
        header: () => <SortButton label="Data" />,
        cell: ({ row }) => formatDate(row.original.data_falta),
      },
      {
        accessorKey: "nome_colaborador",
        header: () => <SortButton label="Colaborador" />,
        cell: ({ row }) => <span className="font-semibold text-ink">{row.original.nome_colaborador ?? "-"}</span>,
      },
      {
        accessorKey: "matricula_colaborador",
        header: "Matrícula",
        cell: ({ row }) => row.original.matricula_colaborador ?? "-",
      },
      {
        accessorKey: "tipo_quantidade",
        header: "Tipo",
        cell: ({ row }) => (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {tipoQuantidadeLabel(row.original.tipo_quantidade)}
          </span>
        ),
      },
      {
        id: "quantidade",
        header: "Quantidade",
        cell: ({ row }) => {
          const falta = row.original;
          return falta.tipo_quantidade === "HORISTA_OU_AULA"
            ? `${formatNumber(falta.quantidade_horas_falta)} h/a`
            : `${formatNumber(falta.quantidade_ocorrencia_falta)} oc.`;
        },
      },
      {
        accessorKey: "categoria_justificativa",
        header: "Categoria",
        cell: ({ row }) => categoriaJustificativaLabel(row.original.categoria_justificativa),
      },
      {
        accessorKey: "codigo_motivo",
        header: "Motivo",
        cell: ({ row }) =>
          row.original.codigo_motivo ? (
            row.original.codigo_motivo
          ) : (
            <span className="font-semibold text-rose">Ausente</span>
          ),
      },
      {
        accessorKey: "aprovado",
        header: "Aprovado",
        cell: ({ row }) => (
          <StatusBadge active={row.original.aprovado} trueLabel="Aprovado" falseLabel="Não aprovado" intent="success" />
        ),
      },
      {
        accessorKey: "processado",
        header: "Processado",
        cell: ({ row }) => (
          <StatusBadge
            active={row.original.processado}
            trueLabel="Processado"
            falseLabel="Não processado"
            intent="success"
          />
        ),
      },
      {
        id: "alertas",
        header: "Alertas",
        cell: ({ row }) => (
          <DataQualityBadge
            cadastral={row.original.tem_problema_cadastral}
            pending={row.original.tem_pendencia_processamento}
          />
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Link
            to={`/faltas/${row.original.id_falta}`}
            className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-slate-50"
          >
            Ver detalhe
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: compact ? 8 : 12 },
    },
  });

  if (data.length === 0) {
    return <div className="rounded-lg border border-dashed border-line p-6 text-sm text-slate-600">Nenhuma falta encontrada.</div>;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line text-sm">
          <thead className="bg-slate-50/90">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="whitespace-nowrap px-3 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                    {header.column.getCanSort() ? (
                      <button type="button" onClick={header.column.getToggleSortingHandler()} className="hover:text-ink">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-line bg-white">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="transition hover:bg-blue-50/40">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="whitespace-nowrap px-3 py-3 align-middle text-slate-700">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-2 border-t border-line bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="rounded-md border border-line px-3 py-1.5 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="rounded-md border border-line px-3 py-1.5 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}
