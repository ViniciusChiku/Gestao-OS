import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { 
  Plus, 
  Search, 
  UserPlus, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard,
  Edit2, 
  Trash2,
  X 
} from "lucide-react";

const formatCPFOrCNPJ = (value) => {
  const digits = value.replace(/\D/g, "");
  
  if (digits.length <= 11) {
    // CPF: 000.000.000-00
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  } else {
    // CNPJ: 00.000.000/0001-00
    return digits
      .slice(0, 14)
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1/$2")
      .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
  }
};

const formatPhone = (value) => {
  const digits = value.replace(/\D/g, "");
  
  if (digits.length <= 10) {
    // Fixo: (00) 0000-0000
    return digits
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  } else {
    // Celular: (00) 00000-0000
    return digits
      .slice(0, 11)
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
  }
};

export const Clientes = () => {
  const { clients, saveClient, deleteClient } = useApp();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  // Form State
  const [nome, setNome] = useState("");
  const [documento, setDocumento] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [endereco, setEndereco] = useState("");

  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state && e.state.modal !== "cliente") {
        setIsModalOpen(false);
        setEditingClient(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openRegisterModal = (client = null) => {
    if (client) {
      setEditingClient(client);
      setNome(client.nome);
      setDocumento(client.documento);
      setWhatsapp(client.whatsapp);
      setEmail(client.email);
      setEndereco(client.endereco);
    } else {
      setEditingClient(null);
      setNome("");
      setDocumento("");
      setWhatsapp("");
      setEmail("");
      setEndereco("");
    }
    window.history.pushState({ view: "clientes", modal: "cliente" }, "", "");
    setIsModalOpen(true);
  };

  const closeRegisterModal = () => {
    if (isModalOpen) {
      if (window.history.state?.modal === "cliente") {
        window.history.back();
      }
    }
    setIsModalOpen(false);
    setEditingClient(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return;

    const clientData = {
      id: editingClient?.id || null,
      nome,
      documento,
      whatsapp,
      email,
      endereco
    };

    const success = await saveClient(clientData);
    if (success) {
      closeRegisterModal();
    }
  };

  const handleDelete = (id) => {
    if (confirm("Tem certeza que deseja remover este cliente? Todas as OSs deste cliente perderão o vínculo.")) {
      deleteClient(id);
    }
  };

  // Filtro de Busca Reativo em Tempo Real
  const filteredClients = clients.filter(client => 
    client.nome.toLowerCase().includes(search.toLowerCase()) ||
    client.documento.includes(search) ||
    client.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-slide-in">
      {/* 🚀 Header com Botão de Cadastro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Cadastro de Clientes</h2>
          <p className="text-slate-400 mt-1 text-sm">Gerencie o portfólio de contatos, endereços e históricos dos clientes.</p>
        </div>
        <button
          onClick={() => openRegisterModal()}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-indigo-950/20 transition-transform duration-200 active:scale-95 hover:brightness-110"
        >
          <Plus className="w-5 h-5" /> Cadastrar Cliente
        </button>
      </div>

      {/* 🔍 Barra de Busca */}
      <div className="glass-panel p-4 rounded-2xl flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar por nome, documento ou e-mail..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* 📇 Grid de Contatos */}
      {filteredClients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => {
            // Pega as iniciais do nome
            const initials = client.nome.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
            
            return (
              <div 
                key={client.id}
                onClick={() => openRegisterModal(client)}
                className="glass-panel glass-panel-hover p-6 rounded-3xl flex flex-col justify-between space-y-6 relative overflow-hidden group cursor-pointer hover:border-indigo-500/30 transition-all duration-300 hover:scale-[1.01]"
              >
                {/* Header do Card (Iniciais + Nome + Ações) */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 text-indigo-400 font-black flex items-center justify-center text-base shadow-inner">
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-white tracking-tight truncate">{client.nome}</h4>
                    <span className="text-xxs text-slate-500 flex items-center gap-1 mt-0.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-500" /> {client.documento || "CPF/CNPJ pendente"}
                    </span>
                  </div>
                </div>

                {/* Info do Card */}
                <div className="space-y-3 text-xs text-slate-400 border-t border-b border-slate-800/40 py-4">
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-slate-500" />
                    <span>{client.whatsapp || "Sem telefone"}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-slate-500" />
                    <span className="truncate">{client.email || "Sem e-mail"}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4.5 h-4.5 text-slate-500 mt-0.5" />
                    <span className="line-clamp-2">{client.endereco || "Sem endereço cadastrado"}</span>
                  </div>
                </div>

                {/* Footer do Card (Botoões de Ação) */}
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openRegisterModal(client);
                    }}
                    className="p-2.5 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 hover:bg-indigo-500/10 rounded-xl transition-all duration-200"
                    title="Editar Cliente"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(client.id);
                    }}
                    className="p-2.5 bg-slate-800/30 border border-slate-700/60 text-slate-400 hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/10 rounded-xl transition-all duration-200"
                    title="Excluir Cliente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 📭 Empty State */
        <div className="glass-panel p-16 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 bg-slate-800/40 border border-slate-700/60 rounded-2xl flex items-center justify-center text-slate-500 mx-auto">
            <UserPlus className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-bold text-white tracking-tight">Nenhum cliente cadastrado</h4>
            <p className="text-xs text-slate-500">Comece adicionando seu primeiro cliente ao banco de dados do SaaS.</p>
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
                {editingClient ? "Editar Cadastro do Cliente" : "Cadastrar Novo Cliente"}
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
              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João Silva de Souza"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">CPF / CNPJ</label>
                  <input
                    type="text"
                    placeholder="Ex: 123.456.789-00"
                    value={documento}
                    maxLength={18}
                    onChange={(e) => setDocumento(formatCPFOrCNPJ(e.target.value))}
                    className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">WhatsApp</label>
                  <input
                    type="text"
                    placeholder="Ex: (11) 99999-9999"
                    value={whatsapp}
                    maxLength={15}
                    onChange={(e) => setWhatsapp(formatPhone(e.target.value))}
                    className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">E-mail</label>
                <input
                  type="email"
                  placeholder="Ex: joao.silva@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Endereço Completo</label>
                <textarea
                  placeholder="Rua, Número, Bairro, Cidade, Estado"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  rows="3"
                  className="w-full bg-[#0d1321]/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>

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
                  {editingClient ? "Salvar Alterações" : "Cadastrar Cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
