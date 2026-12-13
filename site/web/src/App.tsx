import { Navigate, Route, Routes } from "react-router-dom";
import Portal from "./pages/Portal";
import Drive from "./pages/Drive";
import Auditor from "./pages/Auditor";
import Recuperador from "./pages/Recuperador";
import Calculador from "./pages/Calculador";
import Monitoramento from "./pages/Monitoramento";
import Tarefas from "./pages/Tarefas";
import Tarefa from "./pages/Tarefa";
import ChatWidget from "./components/ChatWidget";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Portal />} />
        <Route path="/drive" element={<Drive />} />
        <Route path="/auditor" element={<Auditor />} />
        <Route path="/recuperador" element={<Recuperador />} />
        <Route path="/calculador" element={<Calculador />} />
        <Route path="/monitoramento" element={<Monitoramento />} />
        <Route path="/tarefas" element={<Tarefas />} />
        <Route path="/tarefas/:slug" element={<Tarefa />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ChatWidget />
    </>
  );
}
