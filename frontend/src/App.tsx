import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { AppLayout } from "./components/AppLayout";
import { AuditoriaPage } from "./pages/AuditoriaPage";
import { ColaboradoresPage } from "./pages/ColaboradoresPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FaltaDetailPage } from "./pages/FaltaDetailPage";
import { FaltasTablePage } from "./pages/FaltasTablePage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "faltas", element: <FaltasTablePage /> },
      { path: "faltas/:id_falta", element: <FaltaDetailPage /> },
      { path: "colaboradores", element: <ColaboradoresPage /> },
      { path: "auditoria", element: <AuditoriaPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
