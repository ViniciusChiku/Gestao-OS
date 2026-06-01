# 💼 gestao-os-app - Sistema SaaS de Gestão de Ordens de Serviço
### 🛠️ Solução Completa para Prestadores de Serviços & Assistências

O **gestao-os-app** é uma plataforma SaaS (Software as a Service) desenvolvida para simplificar e automatizar a rotina operacional de pequenos prestadores de serviços, oficinas e técnicos autônomos. 

O sistema centraliza o cadastro de clientes, gerencia o estoque de peças sobressalentes e a precificação de mão de obra, automatiza cálculos de descontos e faturamento, e permite a geração instantânea de orçamentos e comprovantes em PDF de forma 100% offline diretamente no navegador.

---

## 🚀 Principais Módulos & Funcionalidades

*   **👥 Cadastro e Histórico de Clientes (Clientes):**
    *   Módulo completo para registrar informações de contato e endereço de clientes, mantendo um histórico claro de todas as ordens de serviço associadas.
*   **🔧 Controle de Estoque de Peças & Serviços (Inventário):**
    *   Cadastro de materiais (peças) e serviços (mão de obra) com preços de custo e preços de venda. 
    *   **Lógica Transacional:** O sistema reduz a quantidade em estoque automaticamente ao finalizar uma ordem de serviço.
*   **⚙️ Lógica Dinâmica de Ordens de Serviço (O.S.):**
    *   Formulário inteligente que permite associar clientes e peças em tempo real.
    *   **Cálculo Matemático Reativo:** Valores de subtotal, descontos, mão de obra e total geral calculados instantaneamente na tela à medida que novos itens são adicionados.
*   **📄 Faturamento Offline em PDF (jsPDF):**
    *   Geração instantânea e download local de orçamentos e ordens de serviço formatados de forma profissional, sem a necessidade de processamento em servidores backend (economia de custos de infraestrutura).
*   **🔐 Segurança e Controle de Acesso (RBAC):**
    *   Autenticação via Firebase Auth com níveis de acesso diferenciados para administradores e técnicos.
    *   Regras de segurança do banco de dados (`firestore.rules`) garantindo que apenas usuários autorizados acessem os dados comerciais dos clientes.

---

## 🛠️ Stack Tecnológica

*   **Front-end:** React 19 (Moderna estruturação reativa baseada em Hooks) e React Router DOM.
*   **Orquestração de Build:** Vite (Build ultra rápido de última geração) e ESLint (Padrões de linting).
*   **Estilização:** TailwindCSS (Layout responsivo mobile-first para técnicos em campo) e Lucide React (Ícones modernos).
*   **Banco de Dados & Nuvem:** Firebase Firestore (Banco de dados NoSQL NoSQL em tempo real).
*   **Geração de Documentos:** jsPDF (Manipulação offline de PDF).
*   **Segurança de Configuração:** Variáveis locais do Vite (`.env.local`) protegidas e ignoradas pelo Git.

---

## 📦 Como Executar o Projeto Localmente

### Pré-requisitos
*   Node.js instalado em sua máquina.
*   Um projeto configurado no console do Firebase.

### Passo 1: Instalar Dependências
No diretório do projeto, execute:
```bash
npm install
```

### Passo 2: Configurar Variáveis de Ambiente
Crie um arquivo `.env.local` na raiz do projeto com suas credenciais do Firebase:
```env
VITE_FIREBASE_API_KEY=sua_api_key
VITE_FIREBASE_AUTH_DOMAIN=seu_auth_domain
VITE_FIREBASE_PROJECT_ID=seu_project_id
VITE_FIREBASE_STORAGE_BUCKET=seu_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=seu_messaging_sender_id
VITE_FIREBASE_APP_ID=seu_app_id
```

### Passo 3: Executar em Modo de Desenvolvimento
```bash
npm run dev
```
O projeto estará rodando localmente no endereço exibido no seu terminal (geralmente [http://localhost:5173](http://localhost:5173)).

### Passo 4: Build de Produção
```bash
npm run build
```

---

## 👨‍💻 Metodologia de Desenvolvimento
Este software foi desenvolvido aplicando **Engenharia de Software Assistida por IA**, utilizando o **Antigravity com Gemini** como parceiro de desenvolvimento. O desenvolvedor atuou como Tech Lead e arquiteto de soluções, definindo os requisitos operacionais do SuperApp e as regras financeiras complexas, enquanto o código foi otimizado e estruturado de forma automatizada e revisado detalhadamente, de acordo com as regras de governança locais em `ANTIGRAVITY.md`.
