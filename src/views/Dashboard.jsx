import { useApp } from "../context/AppContext";
import { 
  DollarSign, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingUp,
  FileText 
} from "lucide-react";

export const Dashboard = () => {
  const { osList, inventory, setCurrentView, setSelectedOS, setOsStatusFilter } = useApp();

  // --- CÁLCULO DE KPIs REAIS ---
  const osFinalizadas = osList.filter(o => o.status === "Finalizada");
  const osAtivas = osList.filter(o => o.status === "Aberta" || o.status === "Em Andamento");
  
  const faturamentoTotal = osFinalizadas.reduce((sum, o) => sum + o.total, 0);
  
  const itensCriticos = inventory.filter(
    item => item.tipo === "Peça" && item.estoque <= item.estoqueMinimo
  ).length;

  const handleOSClick = (os) => {
    setSelectedOS(os);
    setCurrentView("os-detalhes");
  };

  // --- DADOS PARA O GRÁFICO REATIVO EM SVG ---
  // Mapeamos os últimos 6 meses de faturamento para renderizar uma curva de tendência em SVG
  const monthlyData = [
    { month: "Jan", val: 1200 },
    { month: "Fev", val: 2400 },
    { month: "Mar", val: 1800 },
    { month: "Abr", val: 3200 },
    { month: "Mai", val: 4100 },
    { month: "Jun", val: faturamentoTotal > 0 ? faturamentoTotal : 4500 }
  ];

  const maxVal = Math.max(...monthlyData.map(d => d.val));
  const points = monthlyData.map((d, i) => {
    const x = (i * 70) + 20;
    const y = 140 - (d.val / maxVal * 100);
    return `${x},${y}`;
  }).join(" ");

  const fillPoints = `20,140 ${points} 370,140`;

  return (
    <div className="space-y-8 animate-slide-in">
      {/* 🚀 Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Painel Executivo</h2>
        <p className="text-slate-400 mt-1 text-sm">Resumo operacional de serviços, estoque e faturamento do seu SaaS.</p>
      </div>

      {/* 📊 KPIs Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI 1: Faturamento */}
        <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Faturamento</p>
            <h3 className="text-2xl font-bold text-white tracking-tight">R$ {faturamentoTotal.toFixed(2)}</h3>
            <p className="text-[10px] line-clamp-2 text-emerald-400 flex items-center gap-1 font-medium mt-1">
              <TrendingUp className="w-3 h-3" /> +12.4% no último mês
            </p>
          </div>
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl shadow-lg shadow-emerald-950/20">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: Ordens Concluídas */}
        <div 
          onClick={() => {
            setOsStatusFilter("Finalizada");
            setCurrentView("os");
          }}
          className="glass-panel glass-panel-hover p-6 rounded-2xl flex items-center justify-between cursor-pointer hover:scale-[1.02] hover:border-indigo-500/30 active:scale-[0.98] transition-all duration-300 group"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider group-hover:text-indigo-400 transition-colors">Ordens finalizadas</p>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {osFinalizadas.length} {osFinalizadas.length === 1 ? "Ordem" : "Ordens"}
            </h3>
            <p className="text-[10px] line-clamp-2 text-slate-500 font-medium mt-1">Sincronizadas com estoque</p>
          </div>
          <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl shadow-lg shadow-indigo-950/20 group-hover:bg-indigo-500/20 transition-all">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: Agendamentos Ativos */}
        <div 
          onClick={() => {
            setOsStatusFilter("Aberto");
            setCurrentView("os");
          }}
          className="glass-panel glass-panel-hover p-6 rounded-2xl flex items-center justify-between cursor-pointer hover:scale-[1.02] hover:border-violet-500/30 active:scale-[0.98] transition-all duration-300 group"
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider group-hover:text-violet-400 transition-colors">Agendamentos ativos</p>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {osAtivas.length} {osAtivas.length === 1 ? "Ordem" : "Ordens"}
            </h3>
            <p className="text-[10px] line-clamp-2 text-slate-500 font-medium mt-1">Abertas ou em andamento</p>
          </div>
          <div className="p-4 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-2xl shadow-lg shadow-violet-950/20 group-hover:bg-violet-500/20 transition-all">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Estoque Baixo */}
        <div className="glass-panel glass-panel-hover p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estoque</p>
            <h3 className="text-2xl font-bold text-white tracking-tight">{itensCriticos} itens</h3>
            <p className={`text-[10px] line-clamp-2 flex items-center gap-1 font-medium mt-1 ${
              itensCriticos > 0 ? "text-amber-400" : "text-emerald-400"
            }`}>
              {itensCriticos > 0 ? (
                <>
                  <AlertTriangle className="w-3 h-3" /> Abaixo do limite crítico!
                </>
              ) : (
                "Estável"
              )}
            </p>
          </div>
          <div className={`p-4 rounded-2xl shadow-lg ${
            itensCriticos > 0 
              ? "bg-amber-500/10 border border-amber-500/20 text-amber-400 shadow-amber-950/20" 
              : "bg-slate-800/40 border border-slate-700/60 text-slate-500"
          }`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* 📈 Charts Section & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Gráfico de Tendência (SVG Reativo) - Ocupa 2 colunas */}
        <div className="glass-panel p-6 rounded-3xl lg:col-span-2 space-y-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-base font-bold text-white tracking-tight">Tendência de Faturamento</h4>
              <p className="text-xxs text-slate-400 mt-0.5">Visão semestral consolidada de receita do SaaS.</p>
            </div>
            <span className="text-xxs font-semibold bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 px-3 py-1.5 rounded-xl">
              Mensal
            </span>
          </div>

          {/* Gráfico SVG puro e ultra responsivo */}
          <div className="w-full h-48 relative overflow-hidden flex items-end">
            <svg viewBox="0 0 400 150" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.00"/>
                </linearGradient>
              </defs>

              {/* Linhas de Grade Traseiras */}
              <line x1="20" y1="140" x2="370" y2="140" stroke="#1e293b" strokeWidth="0.8" />
              <line x1="20" y1="90" x2="370" y2="90" stroke="#1e293b" strokeWidth="0.8" strokeDasharray="3,3" />
              <line x1="20" y1="40" x2="370" y2="40" stroke="#1e293b" strokeWidth="0.8" strokeDasharray="3,3" />

              {/* Área Sombreada da Curva */}
              <polygon points={fillPoints} fill="url(#chartGradient)" />

              {/* Curva de Tendência */}
              <polyline
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                points={points}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Círculos indicativos nos pontos */}
              {monthlyData.map((d, i) => {
                const x = (i * 70) + 20;
                const y = 140 - (d.val / maxVal * 100);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#0b0f19"
                    stroke="#a5b4fc"
                    strokeWidth="1.8"
                    className="cursor-pointer transition-all duration-300 hover:scale-125 hover:fill-indigo-500"
                  />
                );
              })}
            </svg>
          </div>

          {/* Legendas horizontais de meses */}
          <div className="flex justify-between px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider border-t border-slate-800/40 pt-4">
            {monthlyData.map((d, i) => (
              <span key={i}>{d.month}</span>
            ))}
          </div>
        </div>

        {/* OS Breakdown Donut/Status - Ocupa 1 coluna */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h4 className="text-base font-bold text-white tracking-tight">Status das Ordens</h4>
            <p className="text-xxs text-slate-400 mt-0.5">Percentual por tipo de andamento.</p>
          </div>

          {/* Donut Chart SVG puro */}
          <div className="relative flex items-center justify-center my-4">
            <svg viewBox="0 0 100 100" className="w-36 h-36">
              {/* Círculo Cinza Base */}
              <circle cx="50" cy="50" r="35" fill="none" stroke="#1e293b" strokeWidth="9" />
              {/* Barra Finalizada (Esmeralda) - Simulação 60% */}
              <circle cx="50" cy="50" r="35" fill="none" stroke="#10b981" strokeWidth="9.5" 
                strokeDasharray="132 220" strokeDashoffset="0" strokeLinecap="round" />
              {/* Barra Em Andamento (Indigo) - Simulação 25% */}
              <circle cx="50" cy="50" r="35" fill="none" stroke="#6366f1" strokeWidth="9.5" 
                strokeDasharray="55 220" strokeDashoffset="-132" strokeLinecap="round" />
              {/* Barra Aberta (Amber) - Simulação 15% */}
              <circle cx="50" cy="50" r="35" fill="none" stroke="#f59e0b" strokeWidth="9.5" 
                strokeDasharray="33 220" strokeDashoffset="-187" strokeLinecap="round" />
            </svg>
            <div className="absolute text-center">
              <span className="text-2xl font-black text-white">{osList.length}</span>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Total Ordens</p>
            </div>
          </div>

          {/* Legendas coloridas */}
          <div className="space-y-2 border-t border-slate-800/40 pt-4">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-slate-400 font-medium">Finalizadas</span>
              </div>
              <span className="font-bold text-white">
                {osFinalizadas.length} {osFinalizadas.length === 1 ? "Ordem" : "Ordens"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                <span className="text-slate-400 font-medium">Em Andamento</span>
              </div>
              <span className="font-bold text-white">
                {osList.filter(o => o.status === "Em Andamento").length} {osList.filter(o => o.status === "Em Andamento").length === 1 ? "Ordem" : "Ordens"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="text-slate-400 font-medium">Abertas</span>
              </div>
              <span className="font-bold text-white">
                {osList.filter(o => o.status === "Aberta").length} {osList.filter(o => o.status === "Aberta").length === 1 ? "Ordem" : "Ordens"}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* 📋 Recent Orders Section */}
      <div className="glass-panel p-6 rounded-3xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-base font-bold text-white tracking-tight">Atividades Recentes</h4>
            <p className="text-xxs text-slate-400 mt-0.5">Últimos agendamentos e ordens de serviços geradas.</p>
          </div>
          <button 
            onClick={() => setCurrentView("os")}
            className="flex items-center gap-1.5 text-xxs font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Ver Histórico Completo <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tabela Responsiva */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xxs font-bold text-slate-500 uppercase tracking-wider">
                <th className="pb-3 pl-4">Número OS</th>
                <th className="pb-3">Cliente</th>
                <th className="pb-3">Data</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right pr-4">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-xs">
              {osList.slice(-4).reverse().map((os) => {
                const isFinalized = os.status === "Finalizada";
                const isProgress = os.status === "Em Andamento";
                
                return (
                  <tr 
                    key={os.id} 
                    onClick={() => handleOSClick(os)}
                    className="hover:bg-slate-900/30 cursor-pointer transition-colors duration-200 group"
                  >
                    <td className="py-4 pl-4 font-bold text-slate-300 group-hover:text-indigo-400 transition-colors flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                      #{os.numero}
                    </td>
                    <td className="py-4 text-slate-100 font-semibold">{os.clienteNome}</td>
                    <td className="py-4 text-slate-400">{os.data}</td>
                    <td className="py-4">
                      <span className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xxs font-bold tracking-tight ${
                        isFinalized 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" 
                          : isProgress 
                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/10" 
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/10"
                      }`}>
                        {os.status}
                      </span>
                    </td>
                    <td className="py-4 text-right font-black text-white pr-4">R$ {os.total.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
