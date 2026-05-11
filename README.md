# OPS CHECK — Sistema de Gestão Operacional

## 📖 Arquivos do Projeto
| Arquivo | Descrição |
|---------|-----------|
| `index.html` | App principal (login + todas as telas) |
| `guia.html` | **Guia completo de uso** (publicação → treinamento) |
| `js/app.js` | Toda a lógica do sistema |

> 📖 **Guia completo de uso disponível em:** `/guia.html`

Sistema completo de gestão de Procedimentos Operacionais Padrão (POPs) e Checklists para restaurantes e estabelecimentos.

## 🚀 Acesso Rápido

**URL Principal:** `/index.html`

### Usuários de Demonstração

| Perfil | E-mail | Senha | Acesso |
|--------|--------|-------|--------|
| Super Admin | admin@opscheck.com | admin123 | Total |
| Supervisor | supervisor@opscheck.com | super123 | Gestão + Aprovações |
| Cozinha T1 | cozinha1@opscheck.com | colab123 | Área: Cozinha Turno 1 |
| Bar T1 | bar1@opscheck.com | colab123 | Área: Bar Turno 1 |
| Limpeza T1 | limpeza1@opscheck.com | colab123 | Área: Limpeza Turno 1 |
| Salão T1 | salao1@opscheck.com | colab123 | Área: Salão Turno 1 |
| Estoque T1 | estoque1@opscheck.com | colab123 | Área: Estoque Turno 1 |
| Caixa T1 | caixa1@opscheck.com | colab123 | Área: Caixa Turno 1 |

---

## ✅ Funcionalidades Implementadas

### 🔐 Autenticação
- Login por e-mail e senha
- 3 níveis de acesso: Admin, Supervisor, Colaborador
- Sessão persistida via localStorage
- Logout seguro

### 📊 Dashboard (Admin/Supervisor)
- Cards de KPI: total de tarefas, concluídas, pendentes, atrasadas, conformidade %
- **Mapa de Áreas** com indicadores visuais de progresso por cor (verde >80%, amarelo 50-79%, vermelho <50%)
- Feed de atividade em tempo real
- Tabela de execuções aguardando aprovação
- Modal de detalhes de cada área

### ✅ Interface do Colaborador (Mobile-First)
- Saudação personalizada com nome e área
- Indicador de progresso do turno
- Lista de tarefas ordenada por prioridade
- Cards de tarefa com status visual e badges de prioridade
- Reexecução de tarefas rejeitadas

### 📷 Execução de Tarefas
- **Obrigatório:** Upload de 1 a 5 fotos (câmera ou galeria)
- **Obrigatório:** Campo de observações (mínimo 10 caracteres)
- Validação completa antes do envio
- Preview de fotos com opção de remover
- Drag & drop para upload
- Lightbox para visualização das fotos

### 📋 Status das Tarefas
- 🔴 Pendente
- 🟡 Em Andamento
- 🟢 Concluída
- 🔵 Aprovada
- ⛔ Rejeitada (com motivo obrigatório)
- ⚪ Atrasada

### 🔔 Notificações In-App
- Badge de notificações não lidas no sino da navbar
- Dropdown com feed de notificações
- Tipos: conclusão, atraso, aprovação, rejeição, nova tarefa
- Marcar individualmente ou todas como lidas
- Polling automático a cada 30 segundos

### 📚 Módulo de POPs
- Biblioteca completa de Procedimentos Operacionais Padrão
- Visualização completa do conteúdo
- **Geração automática de checklist** a partir dos itens do POP
- Revisão dos itens antes de criar as tarefas
- Vinculação de tarefas ao POP de origem
- Filtro por área

### 🏢 Áreas & Turnos (15 combinações)
| Área | Turno |
|------|-------|
| Cozinha | Turno 1 |
| Cozinha | Turno 2 |
| Bar | Turno 1 |
| Bar | Turno 2 |
| Limpeza | Turno 1 |
| Limpeza | Turno 2 |
| Salão | Turno 1 |
| Salão | Turno 2 |
| Estoque | Turno 1 |
| Estoque | Turno 2 |
| Portaria | Único |
| Segurança | Único |
| Caixa | Turno 1 |
| Caixa | Turno 2 |
| Gerência | Único |

### 👥 Gestão de Usuários (Admin)
- CRUD completo de usuários
- Atribuição de área e turno
- Ativar/Desativar usuários

### 📊 Relatórios
- Desempenho por área
- Histórico de execuções
- Aprovações e rejeições

---

## 🗄️ Estrutura do Banco de Dados

| Tabela | Descrição |
|--------|-----------|
| `users` | Usuários do sistema (colaboradores, supervisores, admin) |
| `areas` | 15 áreas/turnos pré-cadastradas |
| `pops` | Biblioteca de Procedimentos Operacionais Padrão |
| `tasks` | Tarefas (manual ou via POP) |
| `task_executions` | Execuções com fotos e observações |
| `notifications` | Notificações in-app |

---

## 🛣️ Rotas da API Utilizadas

```
GET    tables/users?search=email&limit=50    — Login
GET    tables/areas?limit=100               — Listar áreas
GET    tables/tasks?limit=200               — Listar tarefas
GET    tables/task_executions?limit=500     — Listar execuções
POST   tables/task_executions              — Criar execução (tarefa concluída)
PATCH  tables/task_executions/{id}         — Atualizar status (aprovar/rejeitar)
POST   tables/notifications                — Criar notificação
PATCH  tables/notifications/{id}           — Marcar como lida
GET    tables/pops?limit=100               — Listar POPs
POST   tables/pops                         — Criar POP
PUT    tables/pops/{id}                    — Editar POP
POST   tables/tasks                        — Criar tarefa
PUT    tables/tasks/{id}                   — Editar tarefa
PATCH  tables/tasks/{id}                   — Soft delete tarefa
POST   tables/users                        — Criar usuário
PATCH  tables/users/{id}                   — Editar usuário
```

---

## 🎨 Design System

- **Fundo:** `#0F172A` (dark navy)
- **Cards:** `#1E293B`
- **Primário:** `#3B82F6` (azul)
- **Sucesso:** `#22C55E` (verde)
- **Perigo:** `#EF4444` (vermelho)
- **Aviso:** `#EAB308` (amarelo)
- **Fonte:** Inter (Google Fonts)
- **Ícones:** Font Awesome 6

---

## 📱 Responsividade

- Mobile-first para a interface do colaborador
- Sidebar colapsável no desktop
- Menu mobile com overlay
- Grids responsivos para todas as seções

---

## 🚧 Próximas Melhorias Sugeridas

- [ ] Exportação de relatórios em PDF/CSV
- [ ] Envio de alertas por WhatsApp (via API externa)
- [ ] Upload de fotos para storage em nuvem (Cloudinary/S3)
- [ ] Escala de turnos com horários configuráveis
- [ ] Histórico de versões dos POPs
- [ ] Dashboard com gráficos (Chart.js)
- [ ] Push notifications no mobile (PWA)
- [ ] Modo offline com sync
- [ ] QR Code por área para login rápido

---

## 📁 Estrutura de Arquivos

```
/
├── index.html          — App principal (HTML + estrutura)
├── js/
│   └── app.js          — Toda a lógica do sistema
└── README.md           — Esta documentação
```

---

*Desenvolvido com HTML5, Tailwind CSS, JavaScript Vanilla e RESTful Table API.*
