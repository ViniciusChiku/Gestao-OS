import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { 
  Plus, 
  Search, 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  Layers,
  Wrench,
  Edit2, 
  Trash2,
  X,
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

export const Inventario = () => {
  const { inventory, saveInventoryItem, deleteInventoryItem } = useApp();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("todos"); // todos, peca, servico
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form State
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState("Peça"); // Peça ou Serviço
  const [custo, setCusto] = useState(0);
  const [venda, setVenda] = useState(0);
  const [estoque, setEstoque] = useState(0);
  const [estoqueMinimo, setEstoqueMinimo] = useState(0);
  const [sortColumn, setSortColumn] = useState("nome"); // nome, tipo, custo, venda, markup, estoque
  const [sortDirection, setSortDirection] = useState("asc"); // asc, desc

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state && e.state.modal !== "inventario") {
        setIsModalOpen(false);
        setEditingItem(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openRegisterModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setNome(item.nome);
      setTipo(item.tipo);
      setCusto(item.custo);
      setVenda(item.venda);
      setEstoque(item.estoque);
      setEstoqueMinimo(item.estoqueMinimo);
    } else {
      setEditingItem(null);
      setNome("");
      setTipo("Peça");
      setCusto(0);
      setVenda(0);
      setEstoque(0);
      setEstoqueMinimo(0);
    }
    window.history.pushState({ view: "inventario", modal: "inventario" }, "", "");
    setIsModalOpen(true);
  };

  const closeRegisterModal = () => {
    if (isModalOpen) {
      if (window.history.state?.modal === "inventario") {
        window.history.back();
      }
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return;

    const itemData = {
      id: editingItem?.id || null,
      nome,
      tipo,
      custo: tipo === "Serviço" ? 0 : parseFloat(custo),
      venda: parseFloat(venda),
      estoque: tipo === "Serviço" ? -1 : parseInt(estoque),
      estoqueMinimo: tipo === "Serviço" ? 0 : parseInt(estoqueMinimo)
    };

    const success = await saveInventoryItem(itemData);
    if (success) {
      closeRegisterModal();
    }
  };

  const handleDelete = (id) => {
    if (confirm("Tem certeza que deseja remover este item? Ele não poderá ser adicionado em novas OSs.")) {
      deleteInventoryItem(id);
    }
  };

  // --- FILTRAGEM E BUSCA REATIVA ---
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.nome.toLowerCase().includes(search.toLowerCase());
    const matchesTab = 
      activeTab === "todos" || 
      (activeTab === "peca" && item.tipo === "Peça") ||
      (activeTab === "servico" && item.tipo === "Serviço");
    
    return matchesSearch && matchesTab;
  });

  const sortedInventory = [...filteredInventory].sort((a, b) => {
    let aVal = a[sortColumn];
    let bVal = b[sortColumn];

    // Special cases
    if (sortColumn === "markup") {
      const aProfit = a.venda - a.custo;
      aVal = a.custo > 0 ? (aProfit / a.custo) : 0;
      const bProfit = b.venda - b.custo;
      bVal = b.custo > 0 ? (bProfit / b.custo) : 0;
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

  return (
    <div className="space-y-8 animate-slide-in">
      {/* 🚀 Header com Botão de Cadastro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Estoque & Serviços</h2>
          <p className="text-slate-400 mt-1 text-sm">Controle peças de reposição e precifique mão de obra de serviços.</p>
        </div>
        <button
          onClick={() => openRegisterModal()}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-indigo-950/20 transition-transform duration-200 active:scale-95 hover:brightness-110"
        >
          <Plus className="w-5 h-5" /> Cadastrar Item
        </button>
      </div>

      {/* 🛠️ Filtros de Categorias (Tabs) & Busca */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Barra de Busca (Ocupa 2 colunas no desktop) */}
        <div className="md:col-span-2 glass-panel p-3.5 rounded-2xl flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar peças ou serviços pelo nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
        </div>

        {/* Abas Alternadoras */}
        <div className="glass-panel p-1.5 rounded-2xl flex items-center justify-between gap-1">
          <button
            onClick={() => setActiveTab("todos")}
            className={`flex-1 py-2 text-xxs font-bold uppercase tracking-wider rounded-xl transition-all ${
              activeTab === "todos" ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20" : "text-slate-500 hover:text-slate-200"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setActiveTab("peca")}
            className={`flex-1 py-2 text-xxs font-bold uppercase tracking-wider rounded-xl transition-all ${
              activeTab === "peca" ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20" : "text-slate-500 hover:text-slate-200"
            }`}
          >
            Peças
          </button>
          <button
            onClick={() => setActiveTab("servico")}
            className={`flex-1 py-2 text-xxs font-bold uppercase tracking-wider rounded-xl transition-all ${
              activeTab === "servico" ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20" : "text-slate-500 hover:text-slate-200"
            }`}
          >
            Serviços
          </button>
        </div>
      </div>

      {/* 📋 Tabela de Dados */}
      {sortedInventory.length > 0 ? (
        <div className="glass-panel rounded-3xl overflow-hidden shadow-xl border border-slate-800/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900/10">
                  <th onClick={() => handleSort("nome")} className="py-4 pl-6 cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center gap-1.5">
                      Descrição do Item <SortIcon column="nome" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("tipo")} className="py-4 cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center gap-1.5">
                      Tipo <SortIcon column="tipo" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("custo")} className="py-4 text-right cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center justify-end gap-1.5">
                      Preço Custo <SortIcon column="custo" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("venda")} className="py-4 text-right cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center justify-end gap-1.5">
                      Preço Venda <SortIcon column="venda" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("markup")} className="py-4 text-right cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center justify-end gap-1.5">
                      Lucro/Markup <SortIcon column="markup" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th onClick={() => handleSort("estoque")} className="py-4 text-center cursor-pointer hover:text-slate-300 transition-colors select-none">
                    <div className="flex items-center justify-center gap-1.5">
                      Qtd. Estoque <SortIcon column="estoque" activeColumn={sortColumn} direction={sortDirection} />
                    </div>
                  </th>
                  <th className="py-4 text-center pr-6 select-none">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs">
                {sortedInventory.map((item) => {
                  const isService = item.tipo === "Serviço";
                  const isLowStock = !isService && item.estoque <= item.estoqueMinimo;
                  
                  // Lucro Reativo / Markup
                  const profit = item.venda - item.custo;
                  const markup = item.custo > 0 ? ((profit / item.custo) * 100) : 0;

                  return (
                    <tr key={item.id} onClick={() => openRegisterModal(item)} className="hover:bg-slate-900/30 cursor-pointer transition-colors duration-200 group">
                      {/* Descrição */}
                      <td className="py-4 pl-6 font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${
                            isService ? "bg-violet-500/10 text-violet-400 border border-violet-500/10" : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/10"
                          }`}>
                            {isService ? <Wrench className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                          </div>
                          <span>{item.nome}</span>
                        </div>
                      </td>

                      {/* Tipo */}
                      <td className="py-4">
                        <span className={`inline-flex px-2 py-1 rounded-lg text-[10px] font-bold tracking-tight ${
                          isService ? "bg-violet-500/10 text-violet-400 border border-violet-500/10" : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/10"
                        }`}>
                          {item.tipo}
                        </span>
                      </td>

                      {/* Preço Custo */}
                      <td className="py-4 text-right text-slate-400 font-medium">
                        {isService ? "-" : `R$ ${item.custo.toFixed(2)}`}
                      </td>

                      {/* Preço Venda */}
                      <td className="py-4 text-right text-white font-semibold">
                        R$ {item.venda.toFixed(2)}
                      </td>

                      {/* Markup */}
                      <td className="py-4 text-right">
                        {isService ? (
                          <span className="text-slate-500">100% Margem</span>
                        ) : (
                          <span className="text-emerald-400 flex items-center justify-end gap-1 font-bold">
                            <TrendingUp className="w-3.5 h-3.5" /> {markup.toFixed(0)}%
                          </span>
                        )}
                      </td>

                      {/* Estoque */}
                      <td className="py-4 text-center">
                        {isService ? (
                          <span className="inline-flex px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-slate-800/30 text-slate-500 border border-transparent">
                            Ilimitado
                          </span>
                        ) : (
                          <div className="flex items-center justify-center gap-2">
                            <span className={`font-bold text-sm ${isLowStock ? "text-amber-400 font-extrabold" : "text-slate-300"}`}>
                              {item.estoque} u.
                            </span>
                            {isLowStock && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/10 shadow-lg shadow-amber-950/20 animate-pulse">
                                <AlertTriangle className="w-3.5 h-3.5" /> Crítico
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Ações */}
                      <td className="py-4 text-center pr-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openRegisterModal(item);
                            }}
                            className="p-2 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 hover:bg-indigo-500/10 rounded-lg transition-all"
                            title="Editar Item"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(item.id);
                            }}
                            className="p-2 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/10 rounded-lg transition-all"
                            title="Excluir Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
        <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 bg-slate-800/40 border border-slate-700/60 rounded-2xl flex items-center justify-center text-slate-500 mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-white tracking-tight">Nenhum item em estoque</h4>
            <p className="text-xs text-slate-500">Cadastre suas primeiras peças sobressalentes ou precifique serviços de mão de obra.</p>
          </div>
          <button
            onClick={() => openRegisterModal()}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            <Plus className="w-4.5 h-4.5" /> Adicionar Agora
          </button>
        </div>
      )}

      {/* 🎨 Modal de Cadastro / Edição com Animações */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-slide-in relative border border-slate-700/80">
            {/* Header Modal */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/60">
              <h3 className="text-base font-bold text-white tracking-tight">
                {editingItem ? "Editar Cadastro do Item" : "Cadastrar Peça / Serviço"}
              </h3>
              <button 
                onClick={closeRegisterModal}
                className="p-1.5 hover:bg-slate-800/60 rounded-xl text-slate-500 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Modal */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Nome */}
              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Descrição / Nome do Item</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Pastilha de Freio Cobreq Traseira"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Tipo (Alternador Visual) */}
              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Tipo do Item</label>
                <div className="bg-[#0d1321]/80 border border-slate-800 p-1 rounded-xl flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTipo("Peça")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      tipo === "Peça" ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20" : "text-slate-500 hover:text-slate-200"
                    }`}
                  >
                    Peça (Física)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipo("Serviço")}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                      tipo === "Serviço" ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20" : "text-slate-500 hover:text-slate-200"
                    }`}
                  >
                    Serviço (Mão de Obra)
                  </button>
                </div>
              </div>

              {/* Preços (Custo e Venda) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Preço de Custo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    disabled={tipo === "Serviço"}
                    placeholder={tipo === "Serviço" ? "Não aplicável" : "Ex: 45.00"}
                    value={tipo === "Serviço" ? "" : custo}
                    onChange={(e) => setCusto(e.target.value)}
                    className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Preço de Venda (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="Ex: 90.00"
                    value={venda}
                    onChange={(e) => setVenda(e.target.value)}
                    className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Estoques (Atual e Mínimo) */}
              {tipo === "Peça" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slide-in">
                  <div className="space-y-1.5">
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Quantidade em Estoque</label>
                    <input
                      type="number"
                      min="0"
                      required
                      placeholder="Ex: 15"
                      value={estoque}
                      onChange={(e) => setEstoque(e.target.value)}
                      className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Estoque Mínimo (Alerta)</label>
                    <input
                      type="number"
                      min="0"
                      required
                      placeholder="Ex: 5"
                      value={estoqueMinimo}
                      onChange={(e) => setEstoqueMinimo(e.target.value)}
                      className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* Botões do Modal */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/60 mt-6">
                <button
                  type="button"
                  onClick={closeRegisterModal}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/40 rounded-xl transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-950/20 hover:brightness-110 transition-all active:scale-95"
                >
                  {editingItem ? "Salvar Alterações" : "Cadastrar Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
