import { useState } from "react";
import { useApp } from "../context/AppContext";
import { 
  Plus, 
  Trash2, 
  FileText, 
  User, 
  Tag, 
  ShoppingBag, 
  Wrench,
  ChevronRight,
  Sparkles
} from "lucide-react";

export const NovaOS = () => {
  const { clients, inventory, saveOS, setCurrentView, setSelectedOS, showToast } = useApp();

  // OS State
  const [clienteId, setClienteId] = useState("");
  const [status, setStatus] = useState("Aberta"); // Aberta, Em Andamento, Finalizada
  const [observacoes, setObservacoes] = useState("");
  
  // Itens Selecionados na OS Atual
  const [selectedItems, setSelectedItems] = useState([]);
  
  // States Auxiliares de Inserção de Item
  const [currentSelectedItemId, setCurrentSelectedItemId] = useState("");
  const [currentQty, setCurrentQty] = useState(1);
  const [descontoPercent, setDescontoPercent] = useState(0);

  // Filtra itens do estoque que já não foram adicionados na OS
  const availableItems = inventory.filter(invItem => 
    !selectedItems.some(selItem => selItem.id === invItem.id)
  );

  // Item selecionado atualmente para inserção
  const activeItem = inventory.find(i => i.id === currentSelectedItemId);

  // --- LÓGICA DE INSERÇÃO DE ITEM ---
  const handleAddItem = () => {
    if (!currentSelectedItemId) return;
    
    const item = inventory.find(i => i.id === currentSelectedItemId);
    if (!item) return;

    // Validação de estoque para Peças
    if (item.tipo === "Peça" && item.estoque < currentQty) {
      showToast(`Estoque insuficiente! Temos apenas ${item.estoque} unidades disponíveis.`, "error");
      return;
    }

    const newItem = {
      id: item.id,
      nome: item.nome,
      tipo: item.tipo,
      quantidade: parseInt(currentQty),
      venda: item.venda
    };

    setSelectedItems([...selectedItems, newItem]);
    
    // Reseta states auxiliares
    setCurrentSelectedItemId("");
    setCurrentQty(1);
  };

  const handleRemoveItem = (itemId) => {
    setSelectedItems(selectedItems.filter(item => item.id !== itemId));
  };

  // --- CÁLCULOS MATEMÁTICOS REATIVOS ---
  const subtotal = selectedItems.reduce((sum, item) => sum + (item.quantidade * item.venda), 0);
  const descontoVal = (subtotal * descontoPercent) / 100;
  const total = Math.max(0, subtotal - descontoVal);

  // --- SUBMISSÃO E PERSISTÊNCIA ---
  const handleSave = async (e) => {
    e.preventDefault();

    if (!clienteId) {
      showToast("Por favor, selecione um cliente para esta Ordem de Serviço.", "error");
      return;
    }
    if (selectedItems.length === 0) {
      showToast("Adicione pelo menos 1 peça ou serviço à Ordem de Serviço.", "error");
      return;
    }

    const client = clients.find(c => c.id === clienteId);
    
    const osData = {
      clienteId,
      clienteNome: client?.nome || "Cliente Desconhecido",
      data: new Date().toISOString().split("T")[0], // Data de hoje
      status,
      itens: selectedItems,
      subtotal,
      descontoPercent: parseInt(descontoPercent),
      total,
      observacoes
    };

    const savedOS = await saveOS(osData);
    if (savedOS) {
      // Loop de UX Avançado: Abre os detalhes da OS salva para permitir o download imediato do PDF!
      setSelectedOS(savedOS);
      setCurrentView("os-detalhes");
    }
  };

  return (
    <div className="space-y-8 animate-slide-in pb-16">
      {/* 🚀 Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Nova Ordem de Serviço</h2>
        <p className="text-slate-400 mt-1 text-sm">Gere novos agendamentos, precifique orçamentos e emita comprovantes em tempo real.</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Painel Esquerdo: Formulário Principal (2 Colunas) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bloco 1: Informações Gerais (Cliente e Status) */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" /> Identificação e Andamento
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Seleção do Cliente */}
              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Cliente Responsável</label>
                <select
                  required
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="">-- Selecione o Cliente --</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>{client.nome} ({client.documento})</option>
                  ))}
                </select>
              </div>

              {/* Status Inicial da OS */}
              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Situação Operacional</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer font-semibold"
                >
                  <option value="Aberta" className="text-amber-400">Aberta (Orçamento)</option>
                  <option value="Em Andamento" className="text-indigo-400">Em Andamento</option>
                  <option value="Finalizada" className="text-emerald-400">Finalizada (Baixar Estoque)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bloco 2: Seção de Adicionar Itens Reativa */}
          <div className="glass-panel p-6 rounded-3xl space-y-5">
            <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-indigo-400" /> Adicionar Peças & Serviços
            </h4>

            {/* Campos de Inserção */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end bg-slate-900/10 p-4 border border-slate-800/40 rounded-2xl">
              
              {/* Dropdown de Itens */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Item Disponível</label>
                <select
                  value={currentSelectedItemId}
                  onChange={(e) => setCurrentSelectedItemId(e.target.value)}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="">-- Escolha do Estoque --</option>
                  {availableItems.map(item => {
                    const isServ = item.tipo === "Serviço";
                    return (
                      <option key={item.id} value={item.id} disabled={!isServ && item.estoque <= 0}>
                        [{item.tipo}] {item.nome} - R$ {item.venda.toFixed(2)} {!isServ ? `(Estoque: ${item.estoque})` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Quantidade Reativa */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Qtd.</label>
                  {activeItem && activeItem.tipo === "Peça" && (
                    <span className="text-[10px] text-slate-500 font-bold">Máx: {activeItem.estoque}</span>
                  )}
                </div>
                <input
                  type="number"
                  min="1"
                  max={activeItem && activeItem.tipo === "Peça" ? activeItem.estoque : undefined}
                  value={currentQty}
                  onChange={(e) => setCurrentQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Botão de Adicionar à Tabela */}
              <button
                type="button"
                onClick={handleAddItem}
                disabled={!currentSelectedItemId}
                className="flex items-center justify-center gap-1.5 w-full bg-slate-800/40 border border-slate-700/60 hover:border-indigo-500/20 hover:bg-indigo-500/10 text-indigo-400 font-bold text-xs py-3 rounded-xl transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" /> Adicionar
              </button>
            </div>

            {/* Lista/Tabela de Itens Adicionados na OS */}
            {selectedItems.length > 0 ? (
              <div className="border border-slate-800/60 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900/10">
                        <th className="py-3.5 pl-4">Item Descrição</th>
                        <th className="py-3.5">Tipo</th>
                        <th className="py-3.5 text-center">Quantidade</th>
                        <th className="py-3.5 text-right">Unitário</th>
                        <th className="py-3.5 text-right">Total</th>
                        <th className="py-3.5 text-center pr-4">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                      {selectedItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-900/10">
                          <td className="py-3.5 pl-4 font-semibold text-slate-200">{item.nome}</td>
                          <td className="py-3.5">
                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-tight ${
                              item.tipo === "Serviço" ? "bg-violet-500/10 text-violet-400" : "bg-indigo-500/10 text-indigo-400"
                            }`}>
                              {item.tipo}
                            </span>
                          </td>
                          <td className="py-3.5 text-center font-bold">{item.quantidade} u.</td>
                          <td className="py-3.5 text-right text-slate-400">R$ {item.venda.toFixed(2)}</td>
                          <td className="py-3.5 text-right font-bold text-white">R$ {(item.quantidade * item.venda).toFixed(2)}</td>
                          <td className="py-3.5 text-center pr-4">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="p-2 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Informação de Tabela Vazia */
              <div className="border border-dashed border-slate-800/80 rounded-2xl p-8 text-center text-slate-500 text-xs">
                Nenhuma peça ou serviço foi adicionado a esta ordem ainda.
              </div>
            )}
          </div>

          {/* Observações da OS */}
          <div className="glass-panel p-6 rounded-3xl space-y-3">
            <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Observações / Detalhes Adicionais</label>
            <textarea
              placeholder="Descreva problemas relatados pelo cliente, diagnósticos iniciais ou detalhes técnicos específicos do serviço..."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows="3"
              className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>

        </div>

        {/* Painel Direito: Caixa de Fechamento e Preços (1 Coluna) */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 lg:sticky lg:top-6 border border-slate-800/80">
          <div>
            <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Resumo do Faturamento
            </h4>
            <p className="text-xxs text-slate-500 mt-0.5">Valores fiscais calculados reativamente na tela.</p>
          </div>

          <div className="space-y-4 text-xs border-b border-slate-800/50 pb-5">
            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Subtotal Peças/Serviços</span>
              <span className="font-semibold text-slate-200">R$ {subtotal.toFixed(2)}</span>
            </div>

            {/* Slider de Desconto Reativo */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-slate-500" /> Desconto Aplicado
                </span>
                <span className="font-bold text-indigo-400">{descontoPercent}% (- R$ {descontoVal.toFixed(2)})</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="5"
                value={descontoPercent}
                onChange={(e) => setDescontoPercent(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[9px] font-bold text-slate-600 uppercase tracking-wider">
                <span>0%</span>
                <span>10%</span>
                <span>20%</span>
                <span>30% Máx</span>
              </div>
            </div>
          </div>

          {/* Total Geral de Impacto */}
          <div className="space-y-1 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-4 text-center">
            <span className="text-xxs font-bold text-indigo-400 uppercase tracking-wider">VALOR TOTAL DA O.S.</span>
            <h3 className="text-3xl font-black text-white bg-gradient-to-r from-indigo-200 to-white bg-clip-text text-transparent">
              R$ {total.toFixed(2)}
            </h3>
          </div>

          {/* Botões de Ação do Emissor */}
          <div className="space-y-2">
            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm py-4 rounded-2xl shadow-lg shadow-indigo-950/30 hover:brightness-110 active:scale-98 transition-all"
            >
              <FileText className="w-5 h-5" /> Emitir Ordem de Serviço
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-slate-500 hover:text-slate-300 py-2.5 transition-colors"
            >
              Cancelar e Voltar
            </button>
          </div>
        </div>

      </form>
    </div>
  );
};
