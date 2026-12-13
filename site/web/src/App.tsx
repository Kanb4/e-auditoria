import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute, PublicRoute } from "./auth/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Drive from "./pages/Drive";
import Auditor from "./pages/Auditor";
import Recuperador from "./pages/Recuperador";
import Calculador from "./pages/Calculador";
import Monitoramento from "./pages/Monitoramento";
import Tarefas from "./pages/Tarefas";
import Tarefa from "./pages/Tarefa";
import Login from "./pages/Login";
import Configuracoes from "./pages/Configuracoes";
import Ajuda from "./pages/Ajuda";
import Resultados from "./pages/Resultados";
import ChatWidget from "./components/ChatWidget";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

export default function App() {
  useKeyboardShortcuts();
  return (
    <>
      <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/drive"
          element={
            <ProtectedRoute>
              <Drive />
            </ProtectedRoute>
          }
        />
        <Route
          path="/auditor"
          element={
            <ProtectedRoute>
              <Auditor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recuperador"
          element={
            <ProtectedRoute>
              <Recuperador />
            </ProtectedRoute>
          }
        />
        <Route
          path="/calculador"
          element={
            <ProtectedRoute>
              <Calculador />
            </ProtectedRoute>
          }
        />
        <Route
          path="/monitoramento"
          element={
            <ProtectedRoute>
              <Monitoramento />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tarefas"
          element={
            <ProtectedRoute>
              <Tarefas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tarefas/:slug"
          element={
            <ProtectedRoute>
              <Tarefa />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resultados"
          element={
            <ProtectedRoute>
              <Resultados />
            </ProtectedRoute>
          }
        />
        <Route
          path="/configuracoes"
          element={
            <ProtectedRoute>
              <Configuracoes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ajuda"
          element={
            <ProtectedRoute>
              <Ajuda />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ChatWidget />
    </>
  );
}