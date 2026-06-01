import { createContext, useState, useEffect, useContext } from "react";
import { db } from "../services/db";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [clients, setClients] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [osList, setOsList] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [currentView, _setCurrentView] = useState("dashboard"); // dashboard, clientes, inventario, os, nova-os
  const [selectedOS, setSelectedOS] = useState(null); // OS em foco para visualização de detalhes
  const [osStatusFilter, setOsStatusFilter] = useState("Todos");
  const [theme, setTheme] = useState("light"); // dark, light
  
  // Custom wrapper to change view and push to browser history
  const setCurrentView = (view, isPopState = false) => {
    if (!isPopState) {
      window.history.pushState({ view }, "", "");
    }
    _setCurrentView(view);
  };

  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state && event.state.view) {
        if (event.state.view === "os") {
          setSelectedOS(null);
        }
        _setCurrentView(event.state.view);
      } else {
        _setCurrentView("dashboard");
      }
    };

    window.addEventListener("popstate", handlePopState);
    
    // Initialize standard browser history entry
    window.history.replaceState({ view: "dashboard" }, "", "");

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  
  // Sistema de Toasts Nativos
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Carregamento Inicial de Dados
  const loadData = async () => {
    try {
      const fetchedClients = await db.getClients();
      const fetchedInventory = await db.getInventory();
      const fetchedOS = await db.getOSList();
      const fetchedTasks = await db.getTasks();
      
      setClients(fetchedClients);
      setInventory(fetchedInventory);
      setOsList(fetchedOS);
      setTasks(fetchedTasks);
    } catch (error) {
      showToast("Erro ao carregar dados do banco.", "error");
      console.error(error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- CRUD CLIENTES ---
  const saveClient = async (client) => {
    try {
      const saved = await db.saveClient(client);
      await loadData();
      showToast(client.id ? "Cliente atualizado com sucesso!" : "Cliente cadastrado com sucesso!", "success");
      return saved;
    } catch (error) {
      showToast("Falha ao salvar dados do cliente.", "error");
      return null;
    }
  };

  const deleteClient = async (id) => {
    try {
      await db.deleteClient(id);
      await loadData();
      showToast("Cliente removido com sucesso!", "success");
      return true;
    } catch (error) {
      showToast("Erro ao excluir cliente.", "error");
      return false;
    }
  };

  // --- CRUD INVENTÁRIO ---
  const saveInventoryItem = async (item) => {
    try {
      const saved = await db.saveInventoryItem(item);
      await loadData();
      showToast(item.id ? "Item de inventário atualizado!" : "Item de inventário cadastrado!", "success");
      return saved;
    } catch (error) {
      showToast("Falha ao salvar item de inventário.", "error");
      return null;
    }
  };

  const deleteInventoryItem = async (id) => {
    try {
      await db.deleteInventoryItem(id);
      await loadData();
      showToast("Item removido do inventário!", "success");
      return true;
    } catch (error) {
      showToast("Erro ao excluir item do inventário.", "error");
      return false;
    }
  };

  // --- CRUD ORDENS DE SERVIÇO ---
  const saveOS = async (os) => {
    try {
      const saved = await db.saveOS(os);
      await loadData();
      showToast(os.id ? "Ordem de Serviço atualizada!" : "Ordem de Serviço emitida com sucesso!", "success");
      return saved;
    } catch (error) {
      showToast("Falha ao emitir Ordem de Serviço.", "error");
      return null;
    }
  };

  const deleteOS = async (id) => {
    try {
      await db.deleteOS(id);
      await loadData();
      showToast("Ordem de Serviço excluída!", "success");
      return true;
    } catch (error) {
      showToast("Erro ao excluir Ordem de Serviço.", "error");
      return false;
    }
  };

  // --- CRUD TAREFAS DO CHEFE ---
  const saveTask = async (task) => {
    try {
      const saved = await db.saveTask(task);
      await loadData();
      showToast(task.id ? "Tarefa atualizada!" : "Tarefa criada com sucesso!", "success");
      return saved;
    } catch (error) {
      showToast("Falha ao salvar tarefa.", "error");
      return null;
    }
  };

  const deleteTask = async (id) => {
    try {
      await db.deleteTask(id);
      await loadData();
      showToast("Tarefa excluída com sucesso!", "success");
      return true;
    } catch (error) {
      showToast("Erro ao excluir tarefa.", "error");
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        clients,
        inventory,
        osList,
        tasks,
        currentView,
        setCurrentView,
        selectedOS,
        setSelectedOS,
        osStatusFilter,
        setOsStatusFilter,
        theme,
        setTheme,
        toast,
        showToast,
        saveClient,
        deleteClient,
        saveInventoryItem,
        deleteInventoryItem,
        saveOS,
        deleteOS,
        saveTask,
        deleteTask,
        refreshData: loadData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
