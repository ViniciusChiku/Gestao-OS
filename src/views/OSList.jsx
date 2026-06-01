import { useState } from "react";
import { useApp } from "../context/AppContext";
import { generateOSPDF } from "../services/pdf";
import { 
  Search, 
  Eye, 
  Trash2, 
  Download, 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  FileText, 
  ChevronRight, 
  User, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Briefcase,
  Play,
  Check,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";

const SortIcon = ({ column, activeColumn, direction }) => {
  if (column !== activeColumn) return <ArrowUpDown className="w-3 h-3 text-slate-600 opacity-60 shrink-0" />;
  return direction === "asc" 
    ? <ArrowUp className="w-3 h-3 text-indigo-400 shrink-0" /> 
    : <ArrowDown className="w-3 h-3 text-indigo-400 shrink-0" />;
};

export const OSList = () => {
  const { 
    osList, 
    clients, 
    currentView, 
    setCurrentView, 
    selectedOS, 
    setSelectedOS, 
    deleteOS, 
    saveOS, 
    showToast,
    osStatusFilter: statusFilter,
    setOsStatusFilter: setStatusFilter
  } = useApp();

  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState("numero"); // numero, clienteNome, data, itemCount, total, status
  const [sortDirection, setSortDirection] = useState("desc"); // asc, desc

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  // --- FILTRAGEM DE ORDENS DE SERVIÇO ---
  const filteredOSList = osList.filter(os => {
    const matchesSearch = 
      os.clienteNome.toLowerCase().includes(search.toLowerCase()) ||
      os.numero.toString().includes(search);
    
    const matchesStatus = 
      statusFilter === "Todos" || 
      (statusFilter === "Aberto" && (os.status === "Aberta" || os.status === "Em Andamento")) ||
      (statusFilter === "Finalizada" && os.status === "Finalizada");

    return matchesSearch && matchesStatus;
  });

  const sortedOSList = [...filteredOSList].sort((a, b) => {
    let aVal = a[sortColumn];
    let bVal = b[sortColumn];

    // Special cases
    if (sortColumn === "itemCount") {
      aVal = a.itens.reduce((sum, item) => sum + item.quantidade, 0);
      bVal = b.itens.reduce((sum, item) => sum + item.quantidade, 0);
    }

    if (typeof aVal === "string") {
      return sortDirection === "asc" 
        ? aVal.localeCompare(bVal, "pt-BR") 
        : bVal.localeCompare(aVal, "pt-BR");
    } else {
      return sortDirection === "asc" 
        ? (aVal > bVal ? 1 : -1) 
        : (aVal < bVal ? 1 : -1);
    }
  });

  // --- EXCLUSÃO DE ORDEM DE SERVIÇO ---
  const handleDelete = async (id, numero) => {
    if (confirm(`Tem certeza de que deseja excluir a O.S. #${numero}?`)) {
      const success = await deleteOS(id);
      if (success) {
        if (selectedOS && selectedOS.id === id) {
          setSelectedOS(null);
          setCurrentView("os");
        }
      }
    }
  };

  // --- DETALHES DO CLIENTE DA OS ATUAL ---
  const getClientForOS = (os) => {
    return clients.find(c => c.id === os.clienteId);
  };

  // --- FAZER O DOWNLOAD DO PDF COMPILADO OFFLINE ---
  const handleDownloadPDF = (os) => {
    const client = getClientForOS(os);
    try {
      generateOSPDF(os, client);
      showToast(`PDF da O.S. #${os.numero} gerado e baixado!`, "success");
    } catch (error) {
      console.error(error);
      showToast("Erro ao compilar o PDF.", "error");
    }
  };

  // --- ALTERAR STATUS DA OS EM DETALHES ---
  const handleUpdateStatus = async (os, newStatus) => {
    try {
      const updatedOS = {
        ...os,
        status: newStatus
      };
      const saved = await saveOS(updatedOS);
      if (saved) {
        setSelectedOS(saved); // Atualiza visualizador de detalhes em tempo real
      }
    } catch (error) {
      console.error(error);
      showToast("Não foi possível atualizar o status da O.S.", "error");
    }
  };

  // ==========================================
  // VIEW: DETALHES DA ORDEM DE SERVIÇO (os-detalhes)
  // ==========================================
  if (currentView === "os-detalhes" && selectedOS) {
    const client = getClientForOS(selectedOS);
    const os = selectedOS;

    // Cores e ícones específicos para cada status
    const statusConfig = {
      "Aberta": {
        bg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
        label: "Orçamento em Aberto",
        icon: AlertTriangle,
        desc: "A ordem de serviço está aberta para orçamento e alterações. Estoque não alterado."
      },
      "Em Andamento": {
        bg: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
        label: "Serviço em Execução",
        icon: Clock,
        desc: "O veículo/equipamento está em manutenção pelo técnico autorizado."
      },
      "Finalizada": {
        bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
        label: "Serviço Finalizado & Faturado",
        icon: CheckCircle2,
        desc: "A manutenção foi concluída. Peças foram deduzidas do estoque com sucesso."
      }
    };

    const config = statusConfig[os.status] || statusConfig["Aberta"];
    const StatusIcon = config.icon;

    return (
      <div className="space-y-6 animate-slide-in pb-16">
        {/* Header de Detalhes */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            onClick={() => {
              window.history.back();
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors py-1 group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Voltar
          </button>

          <div className="flex items-center gap-2">
            {/* Ação rápida para mudar status se não estiver Finalizada */}
            {os.status !== "Finalizada" && (
              <>
                {os.status === "Aberta" && (
                  <button
                    onClick={() => handleUpdateStatus(os, "Em Andamento")}
                    className="flex items-center gap-1.5 bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600 text-indigo-300 hover:text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
                  >
                    <Play className="w-3.5 h-3.5" /> Iniciar Serviço
                  </button>
                )}
                <button
                  onClick={() => handleUpdateStatus(os, "Finalizada")}
                  className="flex items-center gap-1.5 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600 text-emerald-300 hover:text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
                >
                  <Check className="w-3.5 h-3.5" /> Finalizar O.S. (Baixar Estoque)
                </button>
              </>
            )}

            <button
              onClick={() => handleDownloadPDF(os)}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-950/20 hover:brightness-110 active:scale-95 transition-all"
            >
              <Download className="w-4 h-4" /> Baixar PDF
            </button>
          </div>
        </div>

        {/* Grid de layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Coluna Esquerda: Mockup da OS / Invoice (2 Colunas) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* O Cartão de OS Mockup Visual no Navegador */}
            <div className="bg-[#0b0f19] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
              {/* Top Banner de Marca */}
              <div className="bg-slate-900 px-6 py-6 border-b border-slate-800 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 text-indigo-400 font-extrabold text-lg tracking-tight">
                    <span className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-md">OS</span>
                    OSFLOW
                  </div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Recibo de Prestação de Serviços</p>
                </div>
                <div className="text-right">
                  <h4 className="text-sm font-black text-white">ORDEM DE SERVIÇO</h4>
                  <span className="text-xs font-black text-indigo-400">NÚMERO: #{os.numero}</span>
                  <p className="text-[10px] text-slate-500 mt-1">Emissão: {os.data}</p>
                </div>
              </div>

              {/* Informações da Empresa & Cliente */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-slate-800/60 bg-slate-900/10">
                {/* Prestador */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Prestador</span>
                  <h5 className="text-xs font-bold text-slate-200">OSFLOW SAAS LTDA</h5>
                  <p className="text-[11px] text-slate-400">CNPJ: 00.000.000/0001-00</p>
                  <p className="text-[11px] text-slate-400">Suporte Técnico Especializado</p>
                  <p className="text-[11px] text-slate-400">Contato: contato@osflow.com.br</p>
                </div>

                {/* Cliente */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Tomador / Cliente</span>
                  <h5 className="text-xs font-bold text-indigo-400">{client?.nome || os.clienteNome}</h5>
                  <p className="text-[11px] text-slate-400">CPF/CNPJ: {client?.documento || "Não informado"}</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    WhatsApp: {client?.whatsapp || "Não informado"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 inline shrink-0" />
                    <span>{client?.endereco || "Sem endereço cadastrado"}</span>
                  </p>
                </div>
              </div>

              {/* Tabela de Itens Adicionados */}
              <div className="p-6">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-3">Discriminação das Peças e Serviços Utilizados</span>
                
                <div className="border border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900/30">
                        <th className="py-3 pl-4">Item Descrição</th>
                        <th className="py-3">Tipo</th>
                        <th className="py-3 text-center">Qtd.</th>
                        <th className="py-3 text-right">Unitário</th>
                        <th className="py-3 text-right pr-4">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-slate-300">
                      {os.itens.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/10">
                          <td className="py-3 pl-4 font-semibold text-slate-200">{item.nome}</td>
                          <td className="py-3">
                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-tight ${
                              item.tipo === "Serviço" ? "bg-violet-500/10 text-violet-400" : "bg-indigo-500/10 text-indigo-400"
                            }`}>
                              {item.tipo}
                            </span>
                          </td>
                          <td className="py-3 text-center font-semibold">{item.quantidade} u.</td>
                          <td className="py-3 text-right text-slate-400">R$ {item.venda.toFixed(2)}</td>
                          <td className="py-3 text-right font-bold text-white pr-4">R$ {(item.quantidade * item.venda).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Subtotal, Desconto e Total Geral no rodapé do mockup */}
                <div className="mt-6 flex flex-col md:flex-row justify-between items-start gap-4">
                  {/* Observações da OS */}
                  <div className="flex-1 space-y-1 max-w-sm">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Observações do Técnico</span>
                    <p className="text-xs text-slate-400 bg-slate-900/40 border border-slate-800 rounded-xl p-3 leading-relaxed">
                      {os.observacoes || "Sem observações adicionais para esta Ordem de Serviço."}
                    </p>
                  </div>

                  {/* Resumo Financeiro */}
                  <div className="w-full md:w-64 space-y-2.5 text-xs">
                    <div className="flex justify-between items-center text-slate-400">
                      <span>Subtotal bruto</span>
                      <span className="font-semibold text-slate-200">R$ {os.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-indigo-400 font-bold">
                      <span>Desconto ({os.descontoPercent}%)</span>
                      <span>- R$ {((os.subtotal * os.descontoPercent) / 100).toFixed(2)}</span>
                    </div>
                    <div className="border-t border-slate-800 pt-2 flex justify-between items-center text-sm font-black text-white">
                      <span>VALOR TOTAL</span>
                      <span className="text-base text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-white">
                        R$ {os.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informações Finais / Rodapé do Mockup */}
              <div className="bg-slate-900/20 px-6 py-4 border-t border-slate-800 text-[10px] text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
                <span>OSFLOW SaaS Portfolio Piece</span>
                <span>Faturamento compilado localmente via jsPDF</span>
              </div>
            </div>

            {/* Ações Inferiores */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => handleDelete(os.id, os.numero)}
                className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 px-3 py-2 rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4" /> Excluir esta O.S. permanentemente
              </button>

              <span className="text-[10px] text-slate-500 font-medium">Ordem emitida em: {os.data}</span>
            </div>

          </div>

          {/* Coluna Direita: Painel de Informações Operacionais (1 Coluna) */}
          <div className="space-y-6">
            
            {/* Card de Status da O.S. */}
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <div>
                <h4 className="text-sm font-bold text-white tracking-tight">Situação da O.S.</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Visão operacional sobre o faturamento.</p>
              </div>

              {/* Badge Dinâmico */}
              <div className={`p-4 border rounded-2xl flex flex-col items-center justify-center text-center gap-2 ${config.bg}`}>
                <StatusIcon className="w-8 h-8" />
                <span className="text-sm font-black tracking-tight">{config.label}</span>
              </div>

              {/* Explicação de Status */}
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/20 border border-slate-800 p-3 rounded-xl">
                {config.desc}
              </p>
            </div>

            {/* Timeline da O.S. */}
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h4 className="text-sm font-bold text-white tracking-tight">Fluxo de Trabalho</h4>
              
              <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-slate-800">
                {/* Timeline Node 1: Aberta */}
                <div className="relative">
                  <span className={`absolute -left-[21px] top-0.5 w-3 h-3 rounded-full border-2 ${
                    os.status === "Aberta" || os.status === "Em Andamento" || os.status === "Finalizada"
                      ? "bg-amber-400 border-[#0d1321]"
                      : "bg-slate-900 border-slate-800"
                  }`}></span>
                  <h5 className={`text-xs font-bold ${
                    os.status === "Aberta" || os.status === "Em Andamento" || os.status === "Finalizada"
                      ? "text-slate-200"
                      : "text-slate-500"
                  }`}>Orçamento Aberto</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">O agendamento inicial foi registrado com os itens preliminares.</p>
                </div>

                {/* Timeline Node 2: Em Andamento */}
                <div className="relative">
                  <span className={`absolute -left-[21px] top-0.5 w-3 h-3 rounded-full border-2 ${
                    os.status === "Em Andamento" || os.status === "Finalizada"
                      ? "bg-indigo-500 border-[#0d1321]"
                      : "bg-slate-900 border-slate-800"
                  }`}></span>
                  <h5 className={`text-xs font-bold ${
                    os.status === "Em Andamento" || os.status === "Finalizada"
                      ? "text-slate-200"
                      : "text-slate-500"
                  }`}>Em Execução</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">O técnico autorizado está executando o reparo e utilizando os itens.</p>
                </div>

                {/* Timeline Node 3: Finalizada */}
                <div className="relative">
                  <span className={`absolute -left-[21px] top-0.5 w-3 h-3 rounded-full border-2 ${
                    os.status === "Finalizada"
                      ? "bg-emerald-500 border-[#0d1321]"
                      : "bg-slate-900 border-slate-800"
                  }`}></span>
                  <h5 className={`text-xs font-bold ${
                    os.status === "Finalizada" ? "text-slate-200" : "text-slate-500"
                  }`}>Finalizado & Faturado</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">A manutenção foi encerrada e o estoque de peças foi baixado.</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: LISTA HISTÓRICA DE O.S. (os)
  // ==========================================
  return (
    <div className="space-y-8 animate-slide-in pb-16">
      {/* 🚀 Header com Botão de Cadastro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Ordens de Serviço</h2>
          <p className="text-slate-400 mt-1 text-sm">Monitore agendamentos, precifique peças/serviços e emita relatórios em PDF.</p>
        </div>
        <button
          onClick={() => setCurrentView("nova-os")}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-indigo-950/20 transition-transform duration-200 active:scale-95 hover:brightness-110"
        >
          <FileText className="w-5 h-5" /> Nova Ordem
        </button>
      </div>

      {/* 🔍 Controles de Busca e Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Barra de Busca */}
        <div className="md:col-span-2 glass-panel p-4 rounded-2xl flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por cliente ou número de O.S..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </div>

        {/* Filtro de Status */}
        <div className="glass-panel p-2 rounded-2xl flex gap-1 bg-[#0d1321]/40 border border-slate-800/60">
          {["Todos", "Aberto", "Finalizada"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`flex-1 py-2 text-xxs font-bold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                statusFilter === status
                  ? "bg-slate-800 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {status === "Finalizada" ? "Concluído" : status}
            </button>
          ))}
        </div>
      </div>

      {/* 📋 Tabela/Lista Elegante de Ordens de Serviço */}
      {filteredOSList.length > 0 ? (
        <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900/30">
                  <th onClick={() => handleSort("numero")} className="py-4 pl-6 cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center gap-1.5">
                      Número <SortIcon column="numero" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("clienteNome")} className="py-4 cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center gap-1.5">
                      Cliente / Tomador <SortIcon column="clienteNome" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("data")} className="py-4 cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center gap-1.5">
                      Data Emissão <SortIcon column="data" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("itemCount")} className="py-4 cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center gap-1.5">
                      Itens <SortIcon column="itemCount" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("total")} className="py-4 text-right cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center justify-end gap-1.5">
                      Faturamento Total <SortIcon column="total" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("status")} className="py-4 text-center cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center justify-center gap-1.5">
                      Status <SortIcon column="status" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th className="py-4 text-center pr-6 select-none">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                {sortedOSList.map((os) => {
                  const itemCount = os.itens.reduce((sum, item) => sum + item.quantidade, 0);
                  
                  // Detalhes visuais dos badges de status na tabela
                  const statusStyles = {
                    "Aberta": "bg-amber-500/10 text-amber-400 border-amber-500/20",
                    "Em Andamento": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
                    "Finalizada": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  };

                  return (
                    <tr key={os.id} className="hover:bg-slate-900/10 transition-colors group">
                      {/* Número da OS */}
                      <td className="py-4 pl-6 font-bold text-indigo-400">
                        #{os.numero}
                      </td>

                      {/* Cliente */}
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-[10px]">
                            {os.clienteNome.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-200 block truncate max-w-[160px]">{os.clienteNome}</span>
                            <span className="text-[10px] text-slate-500">ID: {os.clienteId}</span>
                          </div>
                        </div>
                      </td>

                      {/* Data Emissão */}
                      <td className="py-4 text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          <span>{os.data}</span>
                        </div>
                      </td>

                      {/* Quantidade de Itens */}
                      <td className="py-4 text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                          <span>{itemCount} {itemCount === 1 ? "item" : "itens"}</span>
                        </div>
                      </td>

                      {/* Total Geral de OS */}
                      <td className="py-4 text-right font-black text-white pr-4">
                        <div className="flex items-center justify-end gap-0.5 text-slate-200">
                          <DollarSign className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="text-xs font-bold text-white">R$ {os.total.toFixed(2)}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 text-center">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                          statusStyles[os.status] || "bg-slate-500/10 text-slate-400 border-slate-500/20"
                        }`}>
                          {os.status}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="py-4 text-center pr-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedOS(os);
                              setCurrentView("os-detalhes");
                            }}
                            className="p-2 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 hover:bg-indigo-500/10 rounded-xl transition-all"
                            title="Visualizar OS"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDownloadPDF(os)}
                            className="p-2 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 hover:bg-indigo-500/10 rounded-xl transition-all"
                            title="Baixar PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(os.id, os.numero)}
                            className="p-2 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/10 rounded-xl transition-all"
                            title="Excluir OS"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* 📭 Empty State */
        <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-lg mx-auto border border-slate-800/80">
          <div className="w-16 h-16 bg-slate-800/40 border border-slate-700/60 rounded-2xl flex items-center justify-center text-slate-500 mx-auto">
            <FileText className="w-8 h-8 text-slate-500" />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-white tracking-tight">Nenhuma O.S. encontrada</h4>
            <p className="text-xs text-slate-500">Ajuste seus filtros de pesquisa ou emita uma nova Ordem de Serviço.</p>
          </div>
          <button
            onClick={() => setCurrentView("nova-os")}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors"
          >
            Emitir Primeiro Serviço
          </button>
        </div>
      )}
    </div>
  );
};
