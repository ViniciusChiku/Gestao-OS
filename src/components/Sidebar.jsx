import { useApp } from "../context/AppContext";
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  FileText, 
  PlusCircle, 
  Settings, 
  Wrench,
  Sun,
  Moon,
  Columns 
} from "lucide-react";

export const Sidebar = () => {
  const { currentView, setCurrentView, setSelectedOS, theme, setTheme } = useApp();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "inventario", label: "Inventário", icon: Package },
    { id: "os", label: "Ordens de Serviço", icon: FileText },
    { id: "kanban", label: "Tarefas", icon: Columns }
  ];

  const handleNav = (viewId) => {
    setSelectedOS(null); // Reseta a OS selecionada para voltar para a lista limpa
    setCurrentView(viewId);
  };

  return (
    <>
      {/* 💻 Siderbar para Desktop - Fixa na Esquerda */}
      <aside className={`hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r backdrop-blur-md z-40 transition-colors duration-500 ${
        theme === "light" 
          ? "bg-white/80 border-slate-200/80 text-slate-600 shadow-xl shadow-slate-100/10" 
          : "bg-[#0d1321]/90 border-slate-800/80 text-slate-300"
      }`}>
        {/* Logo Section */}
        <div className="flex items-center gap-3 px-6 py-8 border-b border-slate-800/60">
          <div className="p-2 bg-indigo-600/10 border border-indigo-500/20 rounded-lg text-indigo-400">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              OSFLOW
            </h1>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider">SaaS de Gestão</p>
          </div>
        </div>

        {/* Links de Navegação */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id || (item.id === "os" && (currentView === "os-detalhes" || currentView === "nova-os"));
            
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-3 w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                  isActive 
                    ? "bg-gradient-to-r from-indigo-600/15 to-violet-600/5 text-indigo-400 border border-indigo-500/10 shadow-lg shadow-indigo-950/20" 
                    : theme === "light"
                      ? "hover:bg-slate-100 hover:text-slate-900 border border-transparent"
                      : "hover:bg-slate-800/40 hover:text-slate-100 border border-transparent"
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? "scale-110" : ""}`} />
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-6 rounded-full bg-gradient-to-b from-indigo-500 to-violet-500"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Configurações / Status do Usuário no rodapé */}
        <div className={`p-4 border-t transition-colors duration-500 ${theme === "light" ? "border-slate-200/60" : "border-slate-800/60"}`}>
          <div className={`flex items-center gap-3 px-2 py-3 rounded-xl transition-all duration-300 ${
            theme === "light" ? "hover:bg-slate-100" : "hover:bg-slate-800/20"
          }`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-indigo-950/40">
              VC
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-semibold truncate ${theme === "light" ? "text-slate-800" : "text-white"}`}>Vinicius Chiku</p>
              <p className="text-xxs text-slate-500 truncate">Administrador</p>
            </div>
            {/* Botão de Alternância de Tema (Sol/Lua) */}
            <button 
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="text-slate-500 hover:text-indigo-400 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer mr-1"
              title={theme === "light" ? "Ativar Modo Escuro" : "Ativar Modo Claro"}
            >
              {theme === "light" ? <Moon className="w-4.5 h-4.5 text-slate-500" /> : <Sun className="w-4.5 h-4.5 text-amber-500 animate-pulse" />}
            </button>
            <button className="text-slate-500 hover:text-indigo-400 hover:scale-110 transition-all cursor-pointer">
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 📱 Bottom Navigation Bar para Mobile - Focado em UX de polegar no campo */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 h-16 border-t backdrop-blur-md z-40 flex items-center justify-around px-2 pb-safe shadow-2xl transition-all duration-500 ${
        theme === "light"
          ? "bg-white/95 border-slate-200/80 text-slate-500 shadow-slate-200/40"
          : "bg-[#0d1321]/95 border-slate-800/80 text-slate-400 shadow-indigo-950/40"
      }`}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id || (item.id === "os" && (currentView === "os-detalhes" || currentView === "nova-os"));
          
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all duration-300 ${
                isActive 
                  ? "text-indigo-400 scale-105" 
                  : theme === "light"
                    ? "hover:text-slate-800"
                    : "hover:text-slate-100"
              }`}
            >
              <Icon className="w-5.5 h-5.5" />
              <span className="text-[10px] font-medium tracking-tight truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
