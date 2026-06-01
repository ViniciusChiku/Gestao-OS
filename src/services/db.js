// Serviço de Banco de Dados Híbrido (LocalStorage / Firestore Fallback)
// Este serviço foi arquitetado especificamente para portfólio.
// Se as variáveis do Firebase não estiverem configuradas, o sistema
// faz o fallback automático para o LocalStorage e popula dados realistas.

const MOCK_CLIENTS = [
  { id: "c1", nome: "João Silva", documento: "123.456.789-00", whatsapp: "(11) 99999-9999", email: "joao.silva@email.com", endereco: "Av. Paulista, 1000 - São Paulo, SP" },
  { id: "c2", nome: "Maria Oliveira", documento: "987.654.321-11", whatsapp: "(21) 98888-8888", email: "maria.oliveira@email.com", endereco: "Av. Copacabana, 500 - Rio de Janeiro, RJ" },
  { id: "c3", nome: "Carlos Santos", documento: "456.789.123-22", whatsapp: "(31) 97777-7777", email: "carlos.santos@email.com", endereco: "Rua da Bahia, 200 - Belo Horizonte, MG" }
];

const MOCK_INVENTORY = [
  { id: "i1", nome: "Pastilha de Freio Bosch", tipo: "Peça", custo: 45.00, venda: 90.00, estoque: 15, estoqueMinimo: 5 },
  { id: "i2", nome: "Óleo Mobil 5W30 Synthetic", tipo: "Peça", custo: 25.00, venda: 50.00, estoque: 20, estoqueMinimo: 8 },
  { id: "i3", nome: "Filtro de Ar Fram", tipo: "Peça", custo: 15.00, venda: 35.00, estoque: 4, estoqueMinimo: 5 }, // Estoque baixo!
  { id: "i4", nome: "Amortecedor Monroe Traseiro", tipo: "Peça", custo: 120.00, venda: 240.00, estoque: 12, estoqueMinimo: 3 },
  { id: "i5", nome: "Mão de Obra: Troca de Pastilhas", tipo: "Serviço", custo: 0.00, venda: 60.00, estoque: -1, estoqueMinimo: 0 },
  { id: "i6", nome: "Mão de Obra: Troca de Óleo e Filtro", tipo: "Serviço", custo: 0.00, venda: 40.00, estoque: -1, estoqueMinimo: 0 },
  { id: "i7", nome: "Mão de Obra: Alinhamento 3D e Balanceamento", tipo: "Serviço", custo: 0.00, venda: 120.00, estoque: -1, estoqueMinimo: 0 }
];

const MOCK_OS = [
  {
    id: "os-1001",
    numero: 1001,
    clienteId: "c1",
    clienteNome: "João Silva",
    data: "2026-05-25",
    status: "Finalizada",
    itens: [
      { id: "i2", nome: "Óleo Mobil 5W30 Synthetic", tipo: "Peça", quantidade: 4, venda: 50.00 },
      { id: "i6", nome: "Mão de Obra: Troca de Óleo e Filtro", tipo: "Serviço", quantidade: 1, venda: 40.00 }
    ],
    subtotal: 240.00,
    descontoPercent: 10,
    total: 216.00,
    observacoes: "Troca preventiva de óleo de motor realizada com sucesso."
  },
  {
    id: "os-1002",
    numero: 1002,
    clienteId: "c2",
    clienteNome: "Maria Oliveira",
    data: "2026-05-29",
    status: "Em Andamento",
    itens: [
      { id: "i1", nome: "Pastilha de Freio Bosch", tipo: "Peça", quantidade: 2, venda: 90.00 },
      { id: "i5", nome: "Mão de Obra: Troca de Pastilhas", tipo: "Serviço", quantidade: 1, venda: 60.00 }
    ],
    subtotal: 240.00,
    descontoPercent: 0,
    total: 240.00,
    observacoes: "Pastilhas traseiras trocadas. Aguardando lavagem do veículo para entrega."
  },
  {
    id: "os-1003",
    numero: 1003,
    clienteId: "c3",
    clienteNome: "Carlos Santos",
    data: "2026-05-31",
    status: "Aberta",
    itens: [
      { id: "i7", nome: "Mão de Obra: Alinhamento 3D e Balanceamento", tipo: "Serviço", quantidade: 1, venda: 120.00 }
    ],
    subtotal: 120.00,
    descontoPercent: 0,
    total: 120.00,
    observacoes: "Alinhamento 3D solicitado devido a desgaste irregular dos pneus dianteiros."
  },
  {
    id: "os-1004",
    numero: 1004,
    clienteId: "c2",
    clienteNome: "Maria Oliveira",
    data: "2026-05-30",
    status: "Finalizada",
    itens: [
      { id: "i3", nome: "Filtro de Ar Fram", tipo: "Peça", quantidade: 1, venda: 35.00 },
      { id: "i6", nome: "Mão de Obra: Troca de Óleo e Filtro", tipo: "Serviço", quantidade: 1, venda: 40.00 }
    ],
    subtotal: 75.00,
    descontoPercent: 0,
    total: 75.00,
    observacoes: "Troca do filtro de ar realizada rápida e com sucesso."
  },
  {
    id: "os-1005",
    numero: 1005,
    clienteId: "c3",
    clienteNome: "Carlos Santos",
    data: "2026-06-01",
    status: "Em Andamento",
    itens: [
      { id: "i4", nome: "Amortecedor Monroe Traseiro", tipo: "Peça", quantidade: 2, venda: 240.00 },
      { id: "i7", nome: "Mão de Obra: Alinhamento 3D e Balanceamento", tipo: "Serviço", quantidade: 1, venda: 120.00 }
    ],
    subtotal: 600.00,
    descontoPercent: 5,
    total: 570.00,
    observacoes: "Substituição dos amortecedores traseiros iniciada. Alinhamento 3D agendado para o encerramento."
  },
  {
    id: "os-1006",
    numero: 1006,
    clienteId: "c1",
    clienteNome: "João Silva",
    data: "2026-06-01",
    status: "Aberta",
    itens: [
      { id: "i1", nome: "Pastilha de Freio Bosch", tipo: "Peça", quantidade: 2, venda: 90.00 },
      { id: "i5", nome: "Mão de Obra: Troca de Pastilhas", tipo: "Serviço", quantidade: 1, venda: 60.00 }
    ],
    subtotal: 240.00,
    descontoPercent: 10,
    total: 216.00,
    observacoes: "Orçamento de pastilhas de freio enviado para aprovação do cliente."
  },
  {
    id: "os-1007",
    numero: 1007,
    clienteId: "c1",
    clienteNome: "João Silva",
    data: "2026-06-01",
    status: "Finalizada",
    itens: [
      { id: "i2", nome: "Óleo Mobil 5W30 Synthetic", tipo: "Peça", quantidade: 4, venda: 50.00 },
      { id: "i3", nome: "Filtro de Ar Fram", tipo: "Peça", quantidade: 1, venda: 35.00 },
      { id: "i6", nome: "Mão de Obra: Troca de Óleo e Filtro", tipo: "Serviço", quantidade: 1, venda: 40.00 }
    ],
    subtotal: 275.00,
    descontoPercent: 0,
    total: 275.00,
    observacoes: "Revisão geral do sistema de lubrificação concluída."
  },
  {
    id: "os-1008",
    numero: 1008,
    clienteId: "c2",
    clienteNome: "Maria Oliveira",
    data: "2026-06-02",
    status: "Finalizada",
    itens: [
      { id: "i1", nome: "Pastilha de Freio Bosch", tipo: "Peça", quantidade: 2, venda: 90.00 },
      { id: "i5", nome: "Mão de Obra: Troca de Pastilhas", tipo: "Serviço", quantidade: 1, venda: 60.00 }
    ],
    subtotal: 240.00,
    descontoPercent: 10,
    total: 216.00,
    observacoes: "Pastilhas dianteiras substituídas e testadas em pista."
  },
  {
    id: "os-1009",
    numero: 1009,
    clienteId: "c3",
    clienteNome: "Carlos Santos",
    data: "2026-06-02",
    status: "Aberta",
    itens: [
      { id: "i2", nome: "Óleo Mobil 5W30 Synthetic", tipo: "Peça", quantidade: 4, venda: 50.00 }
    ],
    subtotal: 200.00,
    descontoPercent: 0,
    total: 200.00,
    observacoes: "Aguardando aprovação de orçamento completo de troca de óleo."
  },
  {
    id: "os-1010",
    numero: 1010,
    clienteId: "c1",
    clienteNome: "João Silva",
    data: "2026-06-03",
    status: "Em Andamento",
    itens: [
      { id: "i3", nome: "Filtro de Ar Fram", tipo: "Peça", quantidade: 1, venda: 35.00 }
    ],
    subtotal: 35.00,
    descontoPercent: 0,
    total: 35.00,
    observacoes: "Higienização e substituição do filtro de cabine em execução."
  },
  {
    id: "os-1011",
    numero: 1011,
    clienteId: "c2",
    clienteNome: "Maria Oliveira",
    data: "2026-06-03",
    status: "Finalizada",
    itens: [
      { id: "i7", nome: "Mão de Obra: Alinhamento 3D e Balanceamento", tipo: "Serviço", quantidade: 1, venda: 120.00 }
    ],
    subtotal: 120.00,
    descontoPercent: 5,
    total: 114.00,
    observacoes: "Alinhamento e balanceamento finalizados com perfeito ajuste."
  },
  {
    id: "os-1012",
    numero: 1012,
    clienteId: "c1",
    clienteNome: "João Silva",
    data: "2026-06-03",
    status: "Aberta",
    itens: [
      { id: "i4", nome: "Amortecedor Monroe Traseiro", tipo: "Peça", quantidade: 4, venda: 240.00 },
      { id: "i7", nome: "Mão de Obra: Alinhamento 3D e Balanceamento", tipo: "Serviço", quantidade: 1, venda: 120.00 }
    ],
    subtotal: 1080.00,
    descontoPercent: 10,
    total: 972.00,
    observacoes: "Orçamento de suspensão traseira enviado para seguradora autorizar."
  }
];

const MOCK_TASKS = [
  { id: "t1", titulo: "Verificar estoque de pastilhas e óleo", descricao: "Checar se o filtro de ar Fram e outros itens de baixo estoque precisam de novos pedidos de compra no fornecedor.", status: "A Fazer", prioridade: "Alta", data: "2026-06-01" },
  { id: "t2", titulo: "Agendar reunião com cliente Sr. João Silva", descricao: "Ligar para apresentar o orçamento completo da suspensão traseira da OS #1012.", status: "A Fazer", prioridade: "Média", data: "2026-06-02" },
  { id: "t3", titulo: "Verificar com mecânico ferramenta de serviço", descricao: "Falar com o mecânico chefe para validar se a rampa de alinhamento 3D precisa de calibração.", status: "Em Andamento", prioridade: "Alta", data: "2026-06-01" },
  { id: "t4", titulo: "Falar com funcionário Marcos sobre produtividade", descricao: "Revisar as metas de conclusão de Ordens de Serviço do mês anterior e alinhar o bônus.", status: "Concluído", prioridade: "Baixa", data: "2026-05-30" }
];

// Inicialização de Dados Locais (Seeding)
const initLocalStorage = () => {
  if (!localStorage.getItem("osflow_clients")) {
    localStorage.setItem("osflow_clients", JSON.stringify(MOCK_CLIENTS));
  }
  if (!localStorage.getItem("osflow_inventory")) {
    localStorage.setItem("osflow_inventory", JSON.stringify(MOCK_INVENTORY));
  }
  const currentOS = localStorage.getItem("osflow_os");
  if (!currentOS || JSON.parse(currentOS).length <= 7) {
    localStorage.setItem("osflow_os", JSON.stringify(MOCK_OS));
  }
  if (!localStorage.getItem("osflow_tasks")) {
    localStorage.setItem("osflow_tasks", JSON.stringify(MOCK_TASKS));
  }
};

// Executa a inicialização de LocalStorage imediatamente
initLocalStorage();

// Auxiliares de LocalStorage
const getFromLocal = (key) => JSON.parse(localStorage.getItem(key)) || [];
const saveToLocal = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const db = {
  // --- CLIENTES CRUD ---
  getClients: async () => {
    return getFromLocal("osflow_clients");
  },
  saveClient: async (client) => {
    const clients = getFromLocal("osflow_clients");
    if (client.id) {
      // Editar
      const idx = clients.findIndex(c => c.id === client.id);
      if (idx !== -1) clients[idx] = client;
    } else {
      // Criar novo
      client.id = "c-" + Date.now();
      clients.push(client);
    }
    saveToLocal("osflow_clients", clients);
    return client;
  },
  deleteClient: async (id) => {
    const clients = getFromLocal("osflow_clients");
    const filtered = clients.filter(c => c.id !== id);
    saveToLocal("osflow_clients", filtered);
    return true;
  },

  // --- INVENTÁRIO CRUD ---
  getInventory: async () => {
    return getFromLocal("osflow_inventory");
  },
  saveInventoryItem: async (item) => {
    const inventory = getFromLocal("osflow_inventory");
    if (item.id) {
      const idx = inventory.findIndex(i => i.id === item.id);
      if (idx !== -1) inventory[idx] = item;
    } else {
      item.id = "i-" + Date.now();
      inventory.push(item);
    }
    saveToLocal("osflow_inventory", inventory);
    return item;
  },
  deleteInventoryItem: async (id) => {
    const inventory = getFromLocal("osflow_inventory");
    const filtered = inventory.filter(i => i.id !== id);
    saveToLocal("osflow_inventory", filtered);
    return true;
  },

  // --- ORDENS DE SERVIÇO CRUD ---
  getOSList: async () => {
    return getFromLocal("osflow_os");
  },
  saveOS: async (os) => {
    const osList = getFromLocal("osflow_os");
    const inventory = getFromLocal("osflow_inventory");

    if (os.id) {
      // Atualização
      const idx = osList.findIndex(o => o.id === os.id);
      if (idx !== -1) {
        // Se a OS antiga estava Aberta/Em Andamento e agora foi Finalizada, 
        // e se for uma nova OS criada que está finalizando agora, faz a baixa de estoque
        const oldOS = osList[idx];
        if (oldOS.status !== "Finalizada" && os.status === "Finalizada") {
          // Decrementa do estoque
          os.itens.forEach(item => {
            if (item.tipo === "Peça") {
              const invIdx = inventory.findIndex(i => i.id === item.id);
              if (invIdx !== -1 && inventory[invIdx].estoque !== -1) {
                inventory[invIdx].estoque = Math.max(0, inventory[invIdx].estoque - item.quantidade);
              }
            }
          });
          saveToLocal("osflow_inventory", inventory);
        }
        osList[idx] = os;
      }
    } else {
      // Nova OS
      os.id = "os-" + Date.now();
      os.numero = osList.length > 0 ? Math.max(...osList.map(o => o.numero)) + 1 : 1001;
      
      // Se a OS nova já for criada como "Finalizada", faz a baixa de estoque direta
      if (os.status === "Finalizada") {
        os.itens.forEach(item => {
          if (item.tipo === "Peça") {
            const invIdx = inventory.findIndex(i => i.id === item.id);
            if (invIdx !== -1 && inventory[invIdx].estoque !== -1) {
              inventory[invIdx].estoque = Math.max(0, inventory[invIdx].estoque - item.quantidade);
            }
          }
        });
        saveToLocal("osflow_inventory", inventory);
      }
      
      osList.push(os);
    }
    
    saveToLocal("osflow_os", osList);
    return os;
  },
  deleteOS: async (id) => {
    const osList = getFromLocal("osflow_os");
    const filtered = osList.filter(o => o.id !== id);
    saveToLocal("osflow_os", filtered);
    return true;
  },

  // --- TAREFAS DO CHEFE CRUD ---
  getTasks: async () => {
    return getFromLocal("osflow_tasks");
  },
  saveTask: async (task) => {
    const tasks = getFromLocal("osflow_tasks");
    if (task.id) {
      const idx = tasks.findIndex(t => t.id === task.id);
      if (idx !== -1) tasks[idx] = task;
    } else {
      task.id = "t-" + Date.now();
      tasks.push(task);
    }
    saveToLocal("osflow_tasks", tasks);
    return task;
  },
  deleteTask: async (id) => {
    const tasks = getFromLocal("osflow_tasks");
    const filtered = tasks.filter(t => t.id !== id);
    saveToLocal("osflow_tasks", filtered);
    return true;
  }
};
