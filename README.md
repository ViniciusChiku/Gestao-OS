# 💼 OSFLOW - Sistema SaaS de Gestão de Ordens de Serviço & Tarefas

> **Status do Projeto:** 🚀 Concluído / Portfólio & Estudo  
> Este é um projeto desenvolvido exclusivamente para fins de **aprendizado, treino de boas práticas de engenharia de software e fortalecimento de portfólio profissional**. Ele simula uma plataforma SaaS completa voltada para a gestão de oficinas mecânicas e técnicos de serviço.

O **OSFLOW** foi estruturado com foco em design premium (glassmorphism), reatividade de dados e responsividade impecável. Ele centraliza o cadastro de clientes, controle transacional de estoque de peças sobressalentes, precificação automatizada de serviços e gerenciamento ágil de tarefas operacionais.

---

## 🌟 Recursos Premium & Diferenciais

*   **☀️ Tema Claro & Escuro (Light & Dark Mode):**
    *   Um sistema de cores totalmente adaptável que inicia em **Modo Claro** por padrão e permite alternar para o **Modo Escuro** reativamente.
    *   Transições ultra-suaves de cores (fade de 500ms) integrando tabelas, formulários, gráficos SVG e barras de navegação sem quebras visuais.
    *   Botão de alternância posicionado ergonomicamente na barra lateral (desktop) e flutuante (mobile).
*   **📋 Quadro Kanban de Tarefas (Exclusivo):**
    *   Quadro de planejamento ágil integrado para o controle de tarefas administrativas da oficina (ex: verificar estoque, agendar reuniões, falar com mecânicos).
    *   **Drag & Drop Nativo (HTML5)** em computadores desktop para movimentação fluida de cartões entre as colunas *A Fazer*, *Em Execução* e *Concluído*.
    *   **Acessibilidade Móvel:** Botões de ação rápida com um clique (Play/Check) nos cartões para promover tarefas no fluxo de forma simplificada em celulares.
    *   Formulário de criação rápida inline com priorização visual (Tags coloridas de prioridade Alta 🔴, Média 🟡 e Baixa 🔵) e suporte a exclusão em tempo real.
*   **👥 Clientes & Máscaras Inteligentes:**
    *   Cadastro completo de clientes com máscaras reativas aplicadas dinamicamente na digitação de campos críticos como CPF (`000.000.000-00`) e Telefone/WhatsApp (`(11) 11111-1111`).
*   **🔧 Controle Transacional de Inventário:**
    *   Cadastro de peças e mão de obra com sistema de estoque transacional. Ao faturar e finalizar uma Ordem de Serviço, o sistema reduz o estoque das peças utilizadas automaticamente.
    *   **Estoque Inteligente:** Alerta dinâmico de segurança no Dashboard que muda para "Estável" 🟢 caso nenhuma peça esteja abaixo do estoque mínimo, ou exibe alertas em amarelo 🟡 apontando a escassez.
*   **⚙️ Lógica Dinâmica de Ordens de Serviço (O.S.):**
    *   Formulário de emissão inteligente que calcula subtotais, descontos aplicados e valor total da ordem instantaneamente à medida que itens são adicionados.
*   **📄 Geração Offline de PDF:**
    *   Geração instantânea e download local do recibo/fatura profissional da O.S. formatado em formato folha com jsPDF de forma 100% offline, reduzindo custos de infraestrutura backend.

---

## 🛠️ Stack Tecnológica

*   **Front-end:** React 19 (Moderna estruturação reativa baseada em Hooks) e React Router DOM.
*   **Orquestração de Build:** Vite (Build ultra rápido de última geração) e ESLint (Padrões de linting).
*   **Estilização:** TailwindCSS (Layout responsivo mobile-first para técnicos em campo), Vanilla CSS e Lucide React (Ícones modernos).
*   **Banco de Dados Local:** LocalStorage sincronizado de forma reativa para persistência de dados.
*   **Geração de Documentos:** jsPDF (Manipulação offline de PDF).

---

## 📦 Como Executar o Projeto Localmente

### Pré-requisitos
*   Node.js instalado em sua máquina.

### Passo 1: Instalar Dependências
No diretório do projeto, execute:
```bash
npm install
```

### Passo 2: Executar em Modo de Desenvolvimento
```bash
npm run dev
```
O projeto estará rodando localmente no endereço exibido no seu terminal (geralmente [http://localhost:5173](http://localhost:5173)).

### Passo 3: Build de Produção
```bash
npm run build
```

---

## 👨‍💻 Metodologia de Desenvolvimento
Este software foi desenvolvido aplicando **Engenharia de Software Assistida por IA**, utilizando o **Antigravity com Gemini** como parceiro de pareamento (Pair Programming). O desenvolvedor atuou como Tech Lead e arquiteto de soluções, especificando a lógica de negócios, design systems, fluxos UX e refinamentos operacionais das telas, enquanto a IA otimizou e estruturou o código-fonte de maneira performática e padronizada.
