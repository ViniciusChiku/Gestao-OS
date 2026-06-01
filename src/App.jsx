import { AppProvider, useApp } from "./context/AppContext";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./views/Dashboard";
import { Clientes } from "./views/Clientes";
import { Inventario } from "./views/Inventario";
import { NovaOS } from "./views/NovaOS";
import { OSList } from "./views/OSList";
import { Kanban } from "./views/Kanban";
import { CheckCircle2, AlertTriangle, Sun, Moon } from "lucide-react";

function AppContent() {
  const { currentView, toast, theme, setTheme } = useApp();

  const renderActiveView = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard />;
      case "clientes":
        return <Clientes />;
      case "inventario":
        return <Inventario />;
      case "nova-os":
        return <NovaOS />;
      case "os":
      case "os-detalhes":
        return <OSList />;
      case "kanban":
        return <Kanban />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-500 relative ${
      theme === "light" 
        ? "light bg-[#f8fafc] text-slate-900" 
        : "bg-[#0b0f19] text-slate-100"
    }`}>
      {/* Botão Flutuante de Tema para Dispositivos Móveis (Escondido em Desktop) */}
      <div className="fixed top-4 right-4 z-50 md:hidden">
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="p-2.5 bg-slate-800/30 border border-slate-700/60 hover:border-indigo-500/20 text-slate-400 hover:text-indigo-400 rounded-xl glass-panel shadow-lg active:scale-95 transition-all duration-300 cursor-pointer"
          title={theme === "light" ? "Ativar Modo Escuro" : "Ativar Modo Claro"}
        >
          {theme === "light" ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-amber-400 animate-pulse" />}
        </button>
      </div>
      {/* Sidebar de Navegação Lateral / Tab bar Inferior para Mobile */}
      <Sidebar />

      {/* Conteúdo Principal da Tela Ativa */}
      <main className="flex-1 px-4 py-8 md:px-8 md:py-10 md:pl-72 pb-24 md:pb-10 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">
          {renderActiveView()}
        </div>
      </main>

      {/* Toast Alert Flutuante com Micro-Animações e Cores do Design System */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl glass-panel border border-slate-700/80 shadow-2xl animate-slide-in max-w-xs md:max-w-sm">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shadow-inner shrink-0 ${
            toast.type === "success" 
              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" 
              : "bg-rose-500/10 border border-rose-500/20 text-rose-400"
          }`}>
            {toast.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white tracking-tight leading-snug">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
