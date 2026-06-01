import { useState } from "react";
import { useApp } from "../context/AppContext";
import { 
  Play, 
  Check, 
  Calendar, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Trash2, 
  Plus, 
  ShieldAlert 
} from "lucide-react";

export const Kanban = () => {
  const { tasks, saveTask, deleteTask, theme } = useApp();
  
  // Estados para o Formulário de Nova Tarefa
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPriority, setNewPriority] = useState("Média");

  // Mapeamento das Colunas do Kanban do Chefe
  const columns = [
    { id: "A Fazer", label: "A Fazer", bg: "bg-amber-500/5", border: "border-amber-500/20", text: "text-amber-400 font-bold", icon: AlertTriangle },
    { id: "Em Andamento", label: "Em Execução", bg: "bg-indigo-500/5", border: "border-indigo-500/20", text: "text-indigo-400 font-bold", icon: Clock },
    { id: "Concluído", label: "Concluído", bg: "bg-emerald-500/5", border: "border-emerald-500/20", text: "text-emerald-400 font-bold", icon: CheckCircle2 }
  ];

  // --- SUBMISSÃO DE NOVA TAREFA ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');

    const newTask = {
      titulo: newTitle,
      descricao: newDesc,
      prioridade: newPriority,
      status: "A Fazer",
      data: `${yyyy}-${mm}-${dd}`
    };

    await saveTask(newTask);

    // Limpa o Formulário e fecha
    setNewTitle("");
    setNewDesc("");
    setNewPriority("Média");
    setIsFormOpen(false);
  };

  // --- EXCLUSÃO DE TAREFA ---
  const handleDelete = async (taskId) => {
    if (window.confirm("Deseja realmente excluir esta tarefa gerencial?")) {
      await deleteTask(taskId);
    }
  };

  // --- LÓGICA DRAG & DROP HTML5 ---
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    if (task.status === targetStatus) return;

    const updatedTask = {
      ...task,
      status: targetStatus
    };

    await saveTask(updatedTask);
  };

  // --- ATALHOS DE CLIQUE RÁPIDO (TOUCH/MOBILE ACCESSIBILITY) ---
  const moveTask = async (task, targetStatus) => {
    if (task.status === targetStatus) return;
    const updatedTask = {
      ...task,
      status: targetStatus
    };
    await saveTask(updatedTask);
  };

  // --- ESTILOS DE COR DO BADGE DE PRIORIDADE ---
  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case "Alta":
        return "bg-rose-500/10 text-rose-500 border border-rose-500/20 light:bg-rose-100 light:text-rose-700 light:border-rose-200";
      case "Média":
        return "bg-amber-500/10 text-amber-500 border border-amber-500/20 light:bg-amber-100 light:text-amber-700 light:border-amber-200";
      case "Baixa":
      default:
        return "bg-sky-500/10 text-sky-500 border border-sky-500/20 light:bg-sky-100 light:text-sky-700 light:border-sky-200";
    }
  };

  return (
    <div className="space-y-8 animate-slide-in pb-16">
      {/* 🚀 Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-8 h-8 text-indigo-500 shrink-0" />
            Tarefas
          </h2>
          <p className="text-slate-400 mt-1 text-sm">Quadro estratégico exclusivo para o controle gerencial da oficina mecânica.</p>
        </div>
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-md shadow-indigo-950/20 cursor-pointer w-full sm:w-auto self-start"
        >
          <Plus className="w-4.5 h-4.5" />
          {isFormOpen ? "Fechar Painel" : "Nova Tarefa"}
        </button>
      </div>

      {/* 📝 Formulário de Criação Rápida */}
      {isFormOpen && (
        <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-3xl border border-slate-800/80 bg-[#0d1321]/45 space-y-4 animate-slide-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-850">
            <h3 className="text-sm font-black text-white tracking-tight">Criar Nova Tarefa</h3>
            <span className="text-xxs text-slate-500 font-medium">Preencha os dados e posicione no fluxo</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Título da Tarefa</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Verificar estoque de pastilhas Bosch"
                required
                className="w-full text-xs px-4 py-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-white focus:outline-none focus:border-indigo-500/80 transition-all placeholder-slate-500"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Prioridade</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="w-full text-xs px-4 py-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-white focus:outline-none focus:border-indigo-500/80 transition-all cursor-pointer"
              >
                <option value="Alta">🔴 Alta</option>
                <option value="Média">🟡 Média</option>
                <option value="Baixa">🔵 Baixa</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Descrição / Notas Detalhadas</label>
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Ex: Falar com fornecedor para cotar pastilhas ou checar ferramentas de serviço..."
              rows={2}
              className="w-full text-xs px-4 py-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl text-white focus:outline-none focus:border-indigo-500/80 transition-all placeholder-slate-500 resize-none"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-md shadow-indigo-950/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Adicionar ao Quadro
            </button>
          </div>
        </form>
      )}

      {/* 📋 Colunas do Kanban */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {columns.map(col => {
          const colTaskList = tasks.filter(task => task.status === col.id);
          const ColIcon = col.icon;
          
          return (
            <div 
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`glass-panel p-5 rounded-3xl min-h-[550px] flex flex-col space-y-4 border ${col.border} ${col.bg} transition-colors duration-500`}
            >
              {/* Cabeçalho da Coluna */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-850">
                <div className="flex items-center gap-2">
                  <ColIcon className={`w-4.5 h-4.5 ${col.text.split(" ")[0]}`} />
                  <h3 className={`text-sm font-black tracking-tight ${col.text}`}>{col.label}</h3>
                </div>
                <span className="text-xxs px-2.5 py-0.5 rounded-full bg-slate-800/60 text-slate-400 font-bold border border-slate-700/10">
                  {colTaskList.length} {colTaskList.length === 1 ? "tarefa" : "tarefas"}
                </span>
              </div>

              {/* Cartões da Coluna */}
              <div className="flex-1 space-y-3 overflow-y-auto max-h-[600px] pr-1 scrollbar-thin">
                {colTaskList.map(task => {
                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      className="glass-panel p-4 rounded-2xl border border-slate-800/60 bg-[#0d1321]/30 hover:border-indigo-500/20 active:scale-[0.98] hover:scale-[1.02] cursor-grab transition-all duration-300 space-y-3 shadow-md hover:shadow-lg relative group"
                    >
                      {/* Cartão Cabeçalho */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full self-start ${getPriorityBadgeClass(task.prioridade)}`}>
                            {task.prioridade}
                          </span>
                          <h4 className="text-xs font-black text-white group-hover:text-indigo-400 transition-colors leading-snug break-words">
                            {task.titulo}
                          </h4>
                        </div>
                        {/* Botão de Excluir (Lixeira) */}
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="p-1.5 bg-slate-800/50 hover:bg-rose-600/15 text-slate-400 hover:text-rose-500 border border-slate-750 hover:border-rose-500/20 rounded-xl transition-all cursor-pointer shrink-0"
                          title="Excluir Tarefa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Descrição da Tarefa */}
                      {task.descricao && (
                        <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                          {task.descricao}
                        </p>
                      )}

                      {/* Rodapé e Botões de Atalho */}
                      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-850">
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-bold shrink-0">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{task.data}</span>
                        </div>

                        {/* Botões de Ação Rápida para Mobile/Fácil Clique */}
                        <div className="flex gap-1 shrink-0">
                          {task.status === "A Fazer" && (
                            <button
                              onClick={() => moveTask(task, "Em Andamento")}
                              className="p-1.5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 rounded-lg transition-all cursor-pointer shadow-sm hover:shadow"
                              title="Iniciar Execução"
                            >
                              <Play className="w-3 h-3" />
                            </button>
                          )}
                          {(task.status === "A Fazer" || task.status === "Em Andamento") && (
                            <button
                              onClick={() => moveTask(task, "Concluído")}
                              className="p-1.5 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/20 rounded-lg transition-all cursor-pointer shadow-sm hover:shadow"
                              title="Concluir Tarefa"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {colTaskList.length === 0 && (
                  <div className="border border-dashed border-slate-800/60 rounded-2xl p-6 text-center text-slate-500 text-[10px] leading-relaxed select-none">
                    Nenhuma tarefa {col.label.toLowerCase()}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
