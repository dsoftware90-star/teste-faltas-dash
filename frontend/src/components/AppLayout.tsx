import {
  BarChart3,
  ClipboardCheck,
  LayoutDashboard,
  ListChecks,
  Menu,
  UsersRound,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Visão", icon: LayoutDashboard },
  { to: "/faltas", label: "Registros", icon: ListChecks },
  { to: "/colaboradores", label: "Colaboradores", icon: UsersRound },
  { to: "/auditoria", label: "Auditoria", icon: ClipboardCheck },
];

export function AppLayout() {
  return (
    <div className="executive-bg min-h-screen text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-white/95 px-4 py-5 shadow-sm backdrop-blur lg:block">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white shadow-card">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Dashboard Executivo</p>
            <p className="text-xs text-slate-500">Faltas e absenteísmo</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? "bg-ink text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-ink"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute inset-x-4 bottom-5 rounded-lg border border-blue-100 bg-blue-50 p-3">
          <p className="text-xs font-semibold uppercase text-royal">MVP mockado</p>
          <p className="mt-1 text-xs leading-5 text-slate-600">Dados do CSV limpo para validar a leitura executiva antes da integração real.</p>
        </div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-white">
                <Menu className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Dashboard Executivo</p>
                <p className="text-xs text-slate-500">Faltas</p>
              </div>
            </div>
          </div>
          <nav className="mt-3 grid grid-cols-4 gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 rounded-md px-2 py-2 text-[11px] font-semibold ${
                    isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
