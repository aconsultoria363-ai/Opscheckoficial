/**
 * OPS CHECK — Sistema de Gestão Operacional
 * Frontend App (Vanilla JS + Tailwind CSS)
 * API: RESTful Table API (tables/{table})
 */

// ─── USUÁRIOS LOCAIS (fallback se API falhar) ─────────────────────────────────
const LOCAL_USERS = [
  { id: 'user-admin',      nome: 'Admin Geral',       email: 'admin@opscheck.com',      senha_hash: 'admin123',  role: 'admin',       area_id: '',           turno: '',        ativo: true, avatar_inicial: 'A' },
  { id: 'user-supervisor', nome: 'Carlos Supervisor',  email: 'supervisor@opscheck.com', senha_hash: 'super123',  role: 'supervisor',  area_id: 'all',        turno: 'all',     ativo: true, avatar_inicial: 'C' },
  { id: 'user-coz1',       nome: 'Maria Silva',        email: 'cozinha1@opscheck.com',   senha_hash: 'colab123',  role: 'colaborador', area_id: 'area-coz-1', turno: 'Turno 1', ativo: true, avatar_inicial: 'M' },
  { id: 'user-bar1',       nome: 'João Santos',        email: 'bar1@opscheck.com',       senha_hash: 'colab123',  role: 'colaborador', area_id: 'area-bar-1', turno: 'Turno 1', ativo: true, avatar_inicial: 'J' },
  { id: 'user-limp1',      nome: 'Ana Oliveira',       email: 'limpeza1@opscheck.com',   senha_hash: 'colab123',  role: 'colaborador', area_id: 'area-limp-1',turno: 'Turno 1', ativo: true, avatar_inicial: 'A' },
  { id: 'user-salao1',     nome: 'Pedro Costa',        email: 'salao1@opscheck.com',     senha_hash: 'colab123',  role: 'colaborador', area_id: 'area-salao-1',turno: 'Turno 1',ativo: true, avatar_inicial: 'P' },
  { id: 'user-est1',       nome: 'Lucas Ferreira',     email: 'estoque1@opscheck.com',   senha_hash: 'colab123',  role: 'colaborador', area_id: 'area-est-1', turno: 'Turno 1', ativo: true, avatar_inicial: 'L' },
  { id: 'user-caixa1',     nome: 'Fernanda Lima',      email: 'caixa1@opscheck.com',     senha_hash: 'colab123',  role: 'colaborador', area_id: 'area-caixa-1',turno: 'Turno 1',ativo: true, avatar_inicial: 'F' },
];

// ─── ÁREAS LOCAIS (fallback se API falhar) ────────────────────────────────────
const LOCAL_AREAS = [
  { id: 'area-coz-1',   nome: 'Cozinha',   turno: 'Turno 1', cor_hex: '#F97316', supervisor_id: 'user-supervisor' },
  { id: 'area-coz-2',   nome: 'Cozinha',   turno: 'Turno 2', cor_hex: '#F97316', supervisor_id: 'user-supervisor' },
  { id: 'area-bar-1',   nome: 'Bar',       turno: 'Turno 1', cor_hex: '#8B5CF6', supervisor_id: 'user-supervisor' },
  { id: 'area-bar-2',   nome: 'Bar',       turno: 'Turno 2', cor_hex: '#8B5CF6', supervisor_id: 'user-supervisor' },
  { id: 'area-limp-1',  nome: 'Limpeza',   turno: 'Turno 1', cor_hex: '#06B6D4', supervisor_id: 'user-supervisor' },
  { id: 'area-limp-2',  nome: 'Limpeza',   turno: 'Turno 2', cor_hex: '#06B6D4', supervisor_id: 'user-supervisor' },
  { id: 'area-salao-1', nome: 'Salão',     turno: 'Turno 1', cor_hex: '#10B981', supervisor_id: 'user-supervisor' },
  { id: 'area-salao-2', nome: 'Salão',     turno: 'Turno 2', cor_hex: '#10B981', supervisor_id: 'user-supervisor' },
  { id: 'area-est-1',   nome: 'Estoque',   turno: 'Turno 1', cor_hex: '#EAB308', supervisor_id: 'user-supervisor' },
  { id: 'area-est-2',   nome: 'Estoque',   turno: 'Turno 2', cor_hex: '#EAB308', supervisor_id: 'user-supervisor' },
  { id: 'area-port',    nome: 'Portaria',  turno: 'Único',   cor_hex: '#64748B', supervisor_id: 'user-supervisor' },
  { id: 'area-seg',     nome: 'Segurança', turno: 'Único',   cor_hex: '#EF4444', supervisor_id: 'user-supervisor' },
  { id: 'area-caixa-1', nome: 'Caixa',    turno: 'Turno 1', cor_hex: '#3B82F6', supervisor_id: 'user-supervisor' },
  { id: 'area-caixa-2', nome: 'Caixa',    turno: 'Turno 2', cor_hex: '#3B82F6', supervisor_id: 'user-supervisor' },
  { id: 'area-ger',     nome: 'Gerência',  turno: 'Único',   cor_hex: '#EC4899', supervisor_id: 'user-supervisor' },
];

// ─── STATE ────────────────────────────────────────────────────────────────────
const State = {
  user: null,
  currentPage: 'dashboard',
  sidebarCollapsed: false,
  notifications: [],
  notifOpen: false,
  areas: [],
  tasks: [],
  executions: [],
  users: [],
  pops: [],
  pollingInterval: null,
};

// ─── UTILS ────────────────────────────────────────────────────────────────────
const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
  const r = Math.random() * 16 | 0;
  return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
});

const todayStr = () => new Date().toISOString().split('T')[0];
const nowISO = () => new Date().toISOString();
const fmtDate = d => d ? new Date(d).toLocaleDateString('pt-BR') : '—';
const fmtDateTime = d => d ? new Date(d).toLocaleString('pt-BR') : '—';
const timeAgo = d => {
  if (!d) return '—';
  const diff = (Date.now() - new Date(d)) / 1000;
  if (diff < 60) return 'agora';
  if (diff < 3600) return `há ${Math.floor(diff/60)}min`;
  if (diff < 86400) return `há ${Math.floor(diff/3600)}h`;
  return `há ${Math.floor(diff/86400)}d`;
};

function escHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── API ──────────────────────────────────────────────────────────────────────
async function api(method, table, id = '', body = null, params = '') {
  const url = id ? `tables/${table}/${id}${params}` : `tables/${table}${params}`;
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  try {
    const res = await fetch(url, opts);
    if (res.status === 204) return null;
    return await res.json();
  } catch (e) {
    console.error('API error:', e);
    return null;
  }
}

const GET = (table, params = '') => api('GET', table, '', null, params ? `?${params}` : '');
const GET_ONE = (table, id) => api('GET', table, id);
const POST = (table, body) => api('POST', table, '', body);
const PUT = (table, id, body) => api('PUT', table, id, body);
const PATCH = (table, id, body) => api('PATCH', table, id, body);
const DEL = (table, id) => api('DELETE', table, id);

// ─── TOAST ────────────────────────────────────────────────────────────────────
function toast(msg, type = 'success', duration = 3500) {
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle', warning: 'fa-exclamation-triangle' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<i class="fas ${icons[type]} text-lg"></i><span>${escHtml(msg)}</span><button onclick="this.parentElement.remove()" class="ml-auto opacity-50 hover:opacity-100"><i class="fas fa-times text-xs"></i></button>`;
  const container = document.getElementById('toast-container');
  container.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, duration);
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
async function doLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass = document.getElementById('login-password').value.trim();
  if (!email || !pass) { toast('Preencha e-mail e senha', 'error'); return; }

  const btn = document.getElementById('login-btn');
  btn.innerHTML = '<i class="fas fa-spinner spin"></i> Entrando...';
  btn.disabled = true;

  try {
    // Busca todos os usuários (sem filtro de search para garantir retorno completo)
    const res = await GET('users', 'limit=100&page=1');
    const allUsers = res?.data || [];

    // Se não retornou nada, pode ser problema de API — tenta seed local
    if (allUsers.length === 0) {
      const localFound = LOCAL_USERS.find(u => u.email === email && u.senha_hash === pass && u.ativo);
      if (localFound) {
        State.user = localFound;
        localStorage.setItem('ops_user', JSON.stringify(localFound));
        initApp();
        return;
      }
      toast('Serviço temporariamente indisponível. Tente novamente.', 'error');
      btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
      btn.disabled = false;
      return;
    }

    const found = allUsers.find(u =>
      (u.email || '').toLowerCase() === email &&
      u.senha_hash === pass &&
      u.ativo !== false
    );

    if (!found) {
      // Fallback: tenta usuários locais de demo
      const localFound = LOCAL_USERS.find(u => u.email === email && u.senha_hash === pass);
      if (localFound) {
        State.user = localFound;
        localStorage.setItem('ops_user', JSON.stringify(localFound));
        initApp();
        return;
      }
      toast('E-mail ou senha incorretos', 'error');
      btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
      btn.disabled = false;
      return;
    }

    State.user = found;
    localStorage.setItem('ops_user', JSON.stringify(found));
    initApp();
  } catch (e) {
    console.error('Login error:', e);
    // Fallback total para usuários locais
    const localFound = LOCAL_USERS.find(u => u.email === email && u.senha_hash === pass);
    if (localFound) {
      State.user = localFound;
      localStorage.setItem('ops_user', JSON.stringify(localFound));
      initApp();
      return;
    }
    toast('Erro ao conectar. Verifique sua conexão.', 'error');
    btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
    btn.disabled = false;
  }
}

function doLogout() {
  State.user = null;
  localStorage.removeItem('ops_user');
  if (State.pollingInterval) clearInterval(State.pollingInterval);
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('main-app').classList.add('hidden');
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
  toast('Você saiu do sistema', 'info');
}

function fillLogin(email, pass) {
  document.getElementById('login-email').value = email;
  document.getElementById('login-password').value = pass;
}

function togglePasswordVis() {
  const input = document.getElementById('login-password');
  input.type = input.type === 'password' ? 'text' : 'password';
}

// ─── APP INIT ─────────────────────────────────────────────────────────────────
async function initApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('main-app').classList.remove('hidden');

  updateUserUI();
  await loadAllData();
  renderSidebar();
  navigateTo('dashboard');

  // Start notification polling (every 30s)
  State.pollingInterval = setInterval(pollNotifications, 30000);
}

function updateUserUI() {
  const u = State.user;
  document.getElementById('user-name-nav').textContent = u.nome;
  document.getElementById('user-role-nav').textContent = getRoleLabel(u.role);
  document.getElementById('user-avatar').textContent = u.avatar_inicial || u.nome[0];
  const colors = { admin: 'bg-purple-500', supervisor: 'bg-blue-500', colaborador: 'bg-green-500' };
  document.getElementById('user-avatar').className = `w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white ${colors[u.role] || 'bg-blue-500'}`;
}

function getRoleLabel(role) {
  return { admin: '🔴 Super Admin', supervisor: '🔵 Supervisor', colaborador: '🟢 Colaborador' }[role] || role;
}

async function loadAllData() {
  try {
    const [areasRes, tasksRes, exRes, usersRes, popsRes] = await Promise.all([
      GET('areas', 'limit=100'),
      GET('tasks', 'limit=200'),
      GET('task_executions', 'limit=500'),
      GET('users', 'limit=100'),
      GET('pops', 'limit=100'),
    ]);

    // Usar dados da API ou fallback local se API retornar vazio
    const apiAreas = areasRes?.data || [];
    const apiUsers = usersRes?.data || [];

    State.areas     = apiAreas.length  > 0 ? apiAreas  : LOCAL_AREAS;
    State.users     = apiUsers.length  > 0 ? apiUsers  : LOCAL_USERS;
    State.tasks     = tasksRes?.data   || [];
    State.executions= exRes?.data      || [];
    State.pops      = popsRes?.data    || [];

    // Garantir que o usuário logado está na lista
    if (State.user && !State.users.find(u => u.id === State.user.id)) {
      State.users.push(State.user);
    }
  } catch(e) {
    console.error('loadAllData error:', e);
    // Fallback completo para dados locais
    State.areas = LOCAL_AREAS;
    State.users = LOCAL_USERS;
    State.tasks = [];
    State.executions = [];
    State.pops = [];
  }

  await loadNotifications();
}

async function loadNotifications() {
  if (!State.user) return;
  const res = await GET('notifications', `limit=50&sort=created_at`);
  const all = res?.data || [];
  State.notifications = all.filter(n => n.user_id === State.user.id).sort((a, b) => b.created_at - a.created_at);
  renderNotifBadge();
  renderNotifList();
}

async function pollNotifications() {
  await loadNotifications();
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function renderSidebar() {
  const role = State.user?.role;
  const menus = {
    admin: [
      { id: 'dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
      { id: 'tasks-admin', icon: 'fa-tasks', label: 'Tarefas' },
      { id: 'pops', icon: 'fa-file-alt', label: 'POPs' },
      { id: 'areas', icon: 'fa-building', label: 'Áreas' },
      { id: 'users', icon: 'fa-users', label: 'Usuários' },
      { id: 'reports', icon: 'fa-chart-bar', label: 'Relatórios' },
    ],
    supervisor: [
      { id: 'dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
      { id: 'tasks-admin', icon: 'fa-tasks', label: 'Tarefas' },
      { id: 'pops', icon: 'fa-file-alt', label: 'POPs' },
      { id: 'reports', icon: 'fa-chart-bar', label: 'Relatórios' },
    ],
    colaborador: [
      { id: 'my-tasks', icon: 'fa-check-square', label: 'Minhas Tarefas' },
      { id: 'pops', icon: 'fa-file-alt', label: 'Ver POPs' },
    ]
  };
  const items = menus[role] || menus.colaborador;
  const html = items.map(m => `
    <div class="sidebar-item ${State.currentPage === m.id ? 'active' : ''}" onclick="navigateTo('${m.id}')">
      <i class="fas ${m.icon}"></i>
      <span class="sidebar-label">${m.label}</span>
    </div>
  `).join('');

  // Footer do sidebar com link para o guia e termo de licença
  const footer = `
    <div style="position:absolute;bottom:0;left:0;right:0;padding:8px 8px;border-top:1px solid #334155">
      <a href="guia.html" target="_blank" class="sidebar-item" style="color:#94A3B8">
        <i class="fas fa-question-circle" style="color:#3B82F6"></i>
        <span class="sidebar-label" style="font-size:12px">Guia de Uso</span>
      </a>
      <div onclick="openTermoLicenca()" class="sidebar-item" style="color:#94A3B8;cursor:pointer;">
        <i class="fas fa-file-contract" style="color:#64748B"></i>
        <span class="sidebar-label" style="font-size:11px">Termo de Licença</span>
      </div>
      <div class="sidebar-label" style="font-size:10px;color:#334155;padding:4px 8px 2px 8px;text-align:center;white-space:nowrap;overflow:hidden;">Administra Simples © 2026</div>
    </div>`;

  document.getElementById('sidebar-menu').innerHTML = html;
  // Adicionar footer ao sidebar
  const sidebar = document.getElementById('sidebar');
  let sidebarFooter = document.getElementById('sidebar-footer');
  if (!sidebarFooter) {
    sidebarFooter = document.createElement('div');
    sidebarFooter.id = 'sidebar-footer';
    sidebar.appendChild(sidebarFooter);
  }
  sidebarFooter.innerHTML = footer;
}

function toggleSidebar() {
  if (window.innerWidth <= 768) {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('mobile-open');
    document.querySelector('.mobile-overlay').classList.toggle('hidden');
  } else {
    State.sidebarCollapsed = !State.sidebarCollapsed;
    document.getElementById('sidebar').classList.toggle('collapsed', State.sidebarCollapsed);
    document.getElementById('main-content').classList.toggle('sidebar-collapsed', State.sidebarCollapsed);
  }
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.querySelector('.mobile-overlay').classList.add('hidden');
}

// ─── ROUTER ───────────────────────────────────────────────────────────────────
const PageTitles = {
  dashboard: ['Dashboard', 'Visão geral do sistema'],
  'my-tasks': ['Minhas Tarefas', 'Checklist do turno'],
  'tasks-admin': ['Gestão de Tarefas', 'Criar e gerenciar tarefas'],
  pops: ['Biblioteca de Documentos', 'POPs, Normas e Manuais'],
  areas: ['Áreas & Turnos', 'Gerenciamento de áreas'],
  users: ['Usuários', 'Gerenciamento de colaboradores'],
  reports: ['Relatórios', 'Análise de desempenho'],
};

async function navigateTo(page, params = {}) {
  State.currentPage = page;
  const [title, subtitle] = PageTitles[page] || [page, ''];
  document.getElementById('page-title').textContent = title;
  document.getElementById('page-subtitle').textContent = subtitle;
  renderSidebar();
  closeMobileSidebar();

  const content = document.getElementById('page-content');
  content.innerHTML = `<div class="flex items-center gap-3 py-20 justify-center"><i class="fas fa-spinner spin text-blue-400 text-2xl"></i><span class="text-slate-400">Carregando...</span></div>`;

  switch(page) {
    case 'dashboard':
      if (State.user.role === 'colaborador') renderMyTasksPage(content);
      else renderDashboard(content);
      break;
    case 'my-tasks': renderMyTasksPage(content); break;
    case 'tasks-admin': renderTasksAdminPage(content); break;
    case 'pops': renderPopsPage(content); break;
    case 'areas': renderAreasPage(content); break;
    case 'users': renderUsersPage(content); break;
    case 'reports': renderReportsPage(content); break;
    default: content.innerHTML = '<p class="text-slate-400">Página não encontrada</p>';
  }
}

// ─── NOTIFICATIONS ─────────────────────────────────────────────────────────────
function toggleNotifications() {
  State.notifOpen = !State.notifOpen;
  document.getElementById('notif-dropdown').classList.toggle('hidden', !State.notifOpen);
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#notif-dropdown') && !e.target.closest('[onclick="toggleNotifications()"]')) {
    document.getElementById('notif-dropdown')?.classList.add('hidden');
    State.notifOpen = false;
  }
});

function renderNotifBadge() {
  const unread = State.notifications.filter(n => !n.lida).length;
  const badge = document.getElementById('notif-badge');
  if (unread > 0) {
    badge.textContent = unread > 9 ? '9+' : unread;
    badge.classList.remove('hidden');
    badge.classList.add('flex');
  } else {
    badge.classList.add('hidden');
    badge.classList.remove('flex');
  }
}

function renderNotifList() {
  const list = document.getElementById('notif-list');
  if (!list) return;
  if (State.notifications.length === 0) {
    list.innerHTML = '<div class="p-4 text-center text-slate-400 text-sm"><i class="fas fa-bell-slash mb-2 text-lg block"></i>Nenhuma notificação</div>';
    return;
  }
  const icons = { conclusao: 'fa-check-circle text-green-400', atraso: 'fa-clock text-red-400', aprovacao: 'fa-thumbs-up text-blue-400', rejeicao: 'fa-thumbs-down text-red-400', nova_tarefa: 'fa-plus-circle text-yellow-400' };
  list.innerHTML = State.notifications.slice(0,15).map(n => `
    <div class="flex gap-3 p-3 hover:bg-slate-700/30 transition cursor-pointer ${n.lida ? 'opacity-60' : ''}" onclick="markNotifRead('${n.id}')">
      <i class="fas ${icons[n.tipo] || 'fa-bell text-slate-400'} mt-0.5 flex-shrink-0"></i>
      <div class="flex-1 min-w-0">
        <p class="text-sm text-white leading-snug">${escHtml(n.mensagem)}</p>
        <p class="text-xs text-slate-500 mt-0.5">${timeAgo(n.created_at)}</p>
      </div>
      ${!n.lida ? '<div class="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>' : ''}
    </div>
  `).join('');
}

async function markNotifRead(id) {
  await PATCH('notifications', id, { lida: true });
  const n = State.notifications.find(n => n.id === id);
  if (n) n.lida = true;
  renderNotifBadge();
  renderNotifList();
}

async function markAllRead() {
  const unread = State.notifications.filter(n => !n.lida);
  await Promise.all(unread.map(n => PATCH('notifications', n.id, { lida: true })));
  State.notifications.forEach(n => n.lida = true);
  renderNotifBadge();
  renderNotifList();
}

async function sendNotification(userId, tipo, mensagem, extra = {}) {
  const notif = {
    id: uuid(),
    user_id: userId,
    tipo,
    mensagem,
    lida: false,
    execution_id: extra.execution_id || '',
    task_id: extra.task_id || '',
    area_nome: extra.area_nome || '',
    colaborador_nome: extra.colaborador_nome || '',
  };
  await POST('notifications', notif);
  if (userId === State.user?.id) {
    State.notifications.unshift(notif);
    renderNotifBadge();
    renderNotifList();
  }
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function openModal(html, options = {}) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('global-modal').classList.remove('hidden');
  if (options.onOpen) options.onOpen();
}

function closeModal() {
  document.getElementById('global-modal').classList.add('hidden');
  document.getElementById('modal-content').innerHTML = '';
}

function closeModalOnOverlay(e) {
  if (e.target === document.getElementById('global-modal')) closeModal();
}

function openLightbox(src) {
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox').classList.remove('hidden');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.add('hidden');
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function getArea(id) { return State.areas.find(a => a.id === id); }
function getUser(id) { return State.users.find(u => u.id === id); }
function getTask(id) { return State.tasks.find(t => t.id === id); }

function getAreaLabel(areaId) {
  const a = getArea(areaId);
  return a ? `${a.nome} — ${a.turno}` : '—';
}

function getPriorityBadge(p) {
  const map = { Alta: 'badge-alta', Média: 'badge-media', Baixa: 'badge-baixa' };
  return `<span class="badge ${map[p] || ''}">${p || '—'}</span>`;
}

function getStatusBadge(status) {
  const map = {
    pendente: ['badge-pending', '🔴 Pendente'],
    em_andamento: ['badge-progress', '🟡 Em Andamento'],
    concluida: ['badge-done', '🟢 Concluída'],
    aprovada: ['badge-approved', '🔵 Aprovada'],
    rejeitada: ['badge-rejected', '⛔ Rejeitada'],
    atrasada: ['badge-late', '⚪ Atrasada'],
  };
  const [cls, label] = map[status] || ['badge-pending', status];
  return `<span class="badge ${cls}">${label}</span>`;
}

function getTasksForUser(user) {
  if (user.role === 'colaborador') {
    return State.tasks.filter(t => t.area_id === user.area_id && t.ativo);
  }
  return State.tasks.filter(t => t.ativo);
}

function getExecForTaskToday(taskId, userId = null) {
  const today = todayStr();
  return State.executions.find(e =>
    e.task_id === taskId &&
    (userId ? e.user_id === userId : true) &&
    (e.data_ref === today || e.created_at?.startsWith(today))
  );
}

function calcAreaProgress(areaId) {
  const areaTasks = State.tasks.filter(t => t.area_id === areaId && t.ativo);
  if (!areaTasks.length) return 0;
  const today = todayStr();
  const done = areaTasks.filter(t => {
    const ex = State.executions.find(e =>
      e.task_id === t.id &&
      ['concluida','aprovada'].includes(e.status) &&
      (e.data_ref === today || e.created_at?.startsWith(today))
    );
    return !!ex;
  });
  return Math.round((done.length / areaTasks.length) * 100);
}

function getProgressColor(pct) {
  if (pct >= 80) return '#22C55E';
  if (pct >= 50) return '#EAB308';
  return '#EF4444';
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
async function renderDashboard(container) {
  const today = todayStr();
  const allTasks = State.tasks.filter(t => t.ativo);
  const todayExecs = State.executions.filter(e => e.data_ref === today || e.created_at?.startsWith(today));
  const done = todayExecs.filter(e => ['concluida','aprovada'].includes(e.status));
  const pending = allTasks.length - done.length;
  const late = todayExecs.filter(e => e.status === 'atrasada').length;
  const conformance = allTasks.length > 0 ? Math.round((done.length / allTasks.length) * 100) : 0;

  const recentExecs = [...State.executions]
    .sort((a,b) => (b.created_at||0) - (a.created_at||0))
    .slice(0, 8);

  container.innerHTML = `
    <div class="fade-in space-y-6">
      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        ${statCard('fa-tasks','Total de Tarefas', allTasks.length, '#3B82F6')}
        ${statCard('fa-check-circle','Concluídas Hoje', done.length, '#22C55E')}
        ${statCard('fa-clock','Pendentes', pending, '#EF4444')}
        ${statCard('fa-exclamation-triangle','Atrasadas', late, '#EAB308')}
        ${statCard('fa-percent','Conformidade', conformance+'%', conformance >= 80 ? '#22C55E' : conformance >= 50 ? '#EAB308' : '#EF4444')}
      </div>

      <!-- Area Map + Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Area Map -->
        <div class="lg:col-span-2 card p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-semibold text-white">📍 Mapa de Áreas</h3>
            <button onclick="loadAllData().then(()=>navigateTo('dashboard'))" class="btn btn-ghost btn-sm"><i class="fas fa-sync"></i></button>
          </div>
          <div class="area-grid">
            ${State.areas.map(area => {
              const pct = calcAreaProgress(area.id);
              const color = getProgressColor(pct);
              const areaTasks = State.tasks.filter(t => t.area_id === area.id && t.ativo);
              return `
              <div class="area-map-card" onclick="showAreaDetail('${area.id}')" style="border-color: ${color}33">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-semibold" style="color:${area.cor_hex}">${area.nome}</span>
                  <span class="text-xs font-bold" style="color:${color}">${pct}%</span>
                </div>
                <div class="text-xs text-slate-400 mb-2">${area.turno}</div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width:${pct}%;background:${color}"></div>
                </div>
                <div class="text-xs text-slate-500 mt-1">${areaTasks.length} tarefas</div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <!-- Activity Feed -->
        <div class="card p-5">
          <h3 class="font-semibold text-white mb-4">⚡ Atividade Recente</h3>
          ${recentExecs.length === 0 ? '<p class="text-slate-400 text-sm text-center py-8">Nenhuma atividade hoje</p>' : `
          <div class="space-y-1">
            ${recentExecs.map(ex => {
              const task = getTask(ex.task_id);
              const user = getUser(ex.user_id);
              const area = task ? getArea(task.area_id) : null;
              const statusDot = { concluida: 'bg-green-500', aprovada: 'bg-blue-500', rejeitada: 'bg-red-500', atrasada: 'bg-gray-500', pendente: 'bg-red-500', em_andamento: 'bg-yellow-500' };
              return `
              <div class="timeline-item">
                <div class="timeline-dot ${statusDot[ex.status] || 'bg-gray-500'}"></div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm text-white truncate">${escHtml(task?.titulo || '—')}</p>
                  <p class="text-xs text-slate-400">${escHtml(user?.nome || '—')} • ${escHtml(area ? `${area.nome} ${area.turno}` : '—')}</p>
                  <p class="text-xs text-slate-500">${timeAgo(ex.concluido_em || ex.created_at)}</p>
                </div>
                <span class="text-xs">${ex.status === 'concluida' ? '🟢' : ex.status === 'aprovada' ? '🔵' : ex.status === 'rejeitada' ? '⛔' : '🔴'}</span>
              </div>`;
            }).join('')}
          </div>`}
        </div>
      </div>

      <!-- Pending Approvals -->
      <div class="card p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-white">🔔 Aguardando Aprovação</h3>
          <button onclick="navigateTo('tasks-admin')" class="btn btn-ghost btn-sm">Ver todas <i class="fas fa-arrow-right"></i></button>
        </div>
        ${renderPendingApprovalsTable()}
      </div>
    </div>
  `;
}

function statCard(icon, label, value, color) {
  return `
  <div class="stat-card card" style="border-left: 3px solid ${color}">
    <div class="flex items-center gap-3">
      <div class="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style="background:${color}22">
        <i class="fas ${icon} text-sm" style="color:${color}"></i>
      </div>
      <div>
        <div class="text-2xl font-bold text-white">${value}</div>
        <div class="text-xs text-slate-400">${label}</div>
      </div>
    </div>
  </div>`;
}

function renderPendingApprovalsTable() {
  const pending = State.executions.filter(e => e.status === 'concluida');
  if (!pending.length) return '<p class="text-slate-400 text-sm text-center py-4">Nenhuma execução aguardando aprovação</p>';
  return `
  <div class="overflow-x-auto">
    <table class="data-table">
      <thead><tr>
        <th>Tarefa</th><th>Área</th><th>Colaborador</th><th>Concluída em</th><th>Fotos</th><th>Ações</th>
      </tr></thead>
      <tbody>
        ${pending.slice(0,8).map(ex => {
          const task = getTask(ex.task_id);
          const user = getUser(ex.user_id);
          const area = task ? getArea(task.area_id) : null;
          const fotos = Array.isArray(ex.fotos) ? ex.fotos : (ex.fotos ? JSON.parse(ex.fotos) : []);
          return `<tr>
            <td class="font-medium">${escHtml(task?.titulo || '—')}</td>
            <td><span class="text-xs text-slate-300">${escHtml(area ? `${area.nome} — ${area.turno}` : '—')}</span></td>
            <td>${escHtml(user?.nome || '—')}</td>
            <td class="text-slate-400 text-xs">${fmtDateTime(ex.concluido_em)}</td>
            <td><span class="badge badge-done">${fotos.length} foto${fotos.length !== 1 ? 's' : ''}</span></td>
            <td>
              <div class="flex gap-2">
                <button onclick="viewExecution('${ex.id}')" class="btn btn-ghost btn-sm"><i class="fas fa-eye"></i></button>
                <button onclick="approveExecution('${ex.id}')" class="btn btn-success btn-sm"><i class="fas fa-check"></i></button>
                <button onclick="rejectExecution('${ex.id}')" class="btn btn-danger btn-sm"><i class="fas fa-times"></i></button>
              </div>
            </td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>`;
}

function showAreaDetail(areaId) {
  const area = getArea(areaId);
  if (!area) return;
  const tasks = State.tasks.filter(t => t.area_id === areaId && t.ativo);
  const today = todayStr();

  const html = `
    <div class="p-5">
      <div class="flex items-center gap-3 mb-5">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background:${area.cor_hex}22">
          <i class="fas fa-building" style="color:${area.cor_hex}"></i>
        </div>
        <div>
          <h2 class="text-lg font-bold">${area.nome} — ${area.turno}</h2>
          <p class="text-sm text-slate-400">${tasks.length} tarefas cadastradas</p>
        </div>
        <button onclick="closeModal()" class="ml-auto btn btn-ghost btn-sm"><i class="fas fa-times"></i></button>
      </div>
      <div class="space-y-3">
        ${tasks.map(t => {
          const ex = getExecForTaskToday(t.id);
          return `
          <div class="card2 p-3 flex items-start gap-3">
            <div class="flex-1">
              <p class="font-medium text-sm">${escHtml(t.titulo)}</p>
              <p class="text-xs text-slate-400 mt-0.5">${getPriorityBadge(t.prioridade)}</p>
            </div>
            ${ex ? getStatusBadge(ex.status) : '<span class="badge badge-pending">🔴 Pendente</span>'}
          </div>`;
        }).join('')}
      </div>
      <button onclick="closeModal()" class="btn btn-ghost btn-block mt-4">Fechar</button>
    </div>`;
  openModal(html);
}

// ─── MY TASKS (Colaborador) ───────────────────────────────────────────────────
async function renderMyTasksPage(container) {
  const user = State.user;
  const area = getArea(user.area_id);
  const myTasks = getTasksForUser(user);
  const today = todayStr();

  const taskList = myTasks.map(t => {
    const ex = getExecForTaskToday(t.id, user.id);
    return { ...t, exec: ex };
  });

  const done = taskList.filter(t => t.exec && ['concluida','aprovada'].includes(t.exec.status)).length;
  const total = taskList.length;
  const pct = total > 0 ? Math.round((done/total)*100) : 0;

  container.innerHTML = `
    <div class="fade-in max-w-2xl mx-auto space-y-5">
      <!-- Header Card -->
      <div class="card p-5">
        <div class="flex items-start justify-between">
          <div>
            <h2 class="text-xl font-bold">Olá, ${escHtml(user.nome.split(' ')[0])}! 👋</h2>
            <p class="text-slate-400 text-sm mt-1">
              ${area ? `<span class="font-medium text-white">${area.nome}</span> — ${area.turno}` : 'Sem área definida'}
            </p>
            <p class="text-slate-500 text-xs mt-1">${new Date().toLocaleDateString('pt-BR', {weekday:'long', day:'numeric', month:'long'})}</p>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold text-white">${done}/${total}</div>
            <div class="text-xs text-slate-400">tarefas concluídas</div>
          </div>
        </div>
        <div class="mt-4">
          <div class="flex justify-between text-xs text-slate-400 mb-1">
            <span>Progresso do turno</span><span style="color:${getProgressColor(pct)}">${pct}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%;background:${getProgressColor(pct)}"></div>
          </div>
        </div>
      </div>

      <!-- Tasks List -->
      <div class="space-y-3" id="my-task-list">
        ${total === 0 ? `
          <div class="card p-8 text-center">
            <i class="fas fa-clipboard-check text-4xl text-slate-600 mb-3 block"></i>
            <p class="text-slate-400">Nenhuma tarefa para hoje</p>
            ${user.role === 'colaborador' ? '<p class="text-xs text-slate-500 mt-1">Fale com seu supervisor</p>' : ''}
          </div>` :
          taskList.sort((a,b) => {
            const order = {Alta:0, Média:1, Baixa:2};
            return (order[a.prioridade]||2) - (order[b.prioridade]||2);
          }).map(t => renderTaskCard(t, t.exec)).join('')
        }
      </div>
    </div>
  `;
}

function renderTaskCard(task, exec) {
  const statusInfo = {
    undefined: { color: '#EF4444', label: 'Pendente', icon: 'fa-circle' },
    null: { color: '#EF4444', label: 'Pendente', icon: 'fa-circle' },
    pendente: { color: '#EF4444', label: 'Pendente', icon: 'fa-circle' },
    em_andamento: { color: '#EAB308', label: 'Em Andamento', icon: 'fa-spinner' },
    concluida: { color: '#22C55E', label: 'Concluída', icon: 'fa-check-circle' },
    aprovada: { color: '#3B82F6', label: 'Aprovada', icon: 'fa-check-double' },
    rejeitada: { color: '#EF4444', label: 'Rejeitada', icon: 'fa-times-circle' },
    atrasada: { color: '#94A3B8', label: 'Atrasada', icon: 'fa-clock' },
  };
  const si = statusInfo[exec?.status] || statusInfo.undefined;
  const prioColors = { Alta: '#EF4444', Média: '#EAB308', Baixa: '#22C55E' };
  const pColor = prioColors[task.prioridade] || '#94A3B8';
  const isDone = exec && ['concluida','aprovada'].includes(exec.status);
  const pop = task.pop_id ? State.pops.find(p => p.id === task.pop_id) : null;
  const fotos = exec ? (Array.isArray(exec.fotos) ? exec.fotos : (exec.fotos ? JSON.parse(exec.fotos) : [])) : [];

  return `
  <div class="card task-card-mobile overflow-hidden ${isDone ? 'opacity-70' : ''}">
    <div class="h-1 w-full" style="background:${pColor}"></div>
    <div class="p-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-1">
            <i class="fas ${si.icon} text-sm" style="color:${si.color}"></i>
            <h3 class="font-semibold text-sm ${isDone ? 'line-through text-slate-400' : 'text-white'}">${escHtml(task.titulo)}</h3>
          </div>
          ${task.descricao ? `<p class="text-xs text-slate-400 mb-2">${escHtml(task.descricao.substring(0,100))}${task.descricao.length > 100 ? '...' : ''}</p>` : ''}
          <div class="flex flex-wrap gap-2">
            ${getPriorityBadge(task.prioridade)}
            ${task.frequencia ? `<span class="badge" style="background:rgba(148,163,184,0.1);color:#94A3B8">${task.frequencia}</span>` : ''}
            ${pop ? `<button onclick="viewPop('${pop.id}')" class="badge" style="background:rgba(59,130,246,0.1);color:#3B82F6;cursor:pointer"><i class="fas fa-file-alt"></i> Ver POP</button>` : ''}
          </div>
        </div>
        <div class="flex flex-col items-end gap-2">
          ${getStatusBadge(exec?.status || 'pendente')}
          ${exec && fotos.length > 0 ? `<span class="text-xs text-slate-400"><i class="fas fa-camera"></i> ${fotos.length}</span>` : ''}
        </div>
      </div>

      ${exec?.motivo_rejeicao ? `<div class="mt-2 p-2 bg-red-900/30 border border-red-800/50 rounded text-xs text-red-300"><i class="fas fa-exclamation-circle"></i> Rejeitada: ${escHtml(exec.motivo_rejeicao)}</div>` : ''}

      <div class="flex gap-2 mt-3">
        ${isDone && exec.status !== 'rejeitada' ? `
          <button onclick="viewExecution('${exec.id}')" class="btn btn-ghost btn-sm flex-1"><i class="fas fa-eye"></i> Ver Execução</button>
        ` : `
          <button onclick="openExecuteModal('${task.id}', '${exec?.id || ''}')" class="btn btn-primary btn-sm flex-1">
            <i class="fas fa-${exec?.status === 'rejeitada' ? 'redo' : 'play'}"></i>
            ${exec?.status === 'rejeitada' ? 'Reexecutar' : exec?.status === 'em_andamento' ? 'Continuar' : 'Executar'}
          </button>
        `}
      </div>
    </div>
  </div>`;
}

// ─── EXECUTE TASK MODAL ───────────────────────────────────────────────────────
let execState = { taskId: '', execId: '', photos: [], photoData: [] };

function openExecuteModal(taskId, execId) {
  const task = getTask(taskId);
  if (!task) return;
  execState = { taskId, execId, photos: [], photoData: [] };

  const pop = task.pop_id ? State.pops.find(p => p.id === task.pop_id) : null;

  const html = `
    <div class="p-5">
      <div class="flex items-start gap-3 mb-5">
        <div class="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
          <i class="fas fa-tasks text-blue-400"></i>
        </div>
        <div class="flex-1">
          <h2 class="font-bold text-white">Executar Tarefa</h2>
          <p class="text-sm text-slate-400 mt-0.5">${escHtml(task.titulo)}</p>
        </div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      ${task.descricao ? `<div class="card2 p-3 mb-4 text-sm text-slate-300">${escHtml(task.descricao)}</div>` : ''}
      ${pop ? `<div class="card2 p-3 mb-4 border-l-2 border-blue-500">
        <p class="text-xs text-blue-400 font-semibold mb-1"><i class="fas fa-file-alt"></i> POP de Referência</p>
        <p class="text-sm font-medium">${escHtml(pop.titulo)}</p>
        <button onclick="closeModal();viewPop('${pop.id}')" class="text-xs text-blue-400 hover:underline mt-1 block">Ver documento completo →</button>
      </div>` : ''}

      <!-- Photo Upload -->
      <div class="mb-4">
        <label class="label">📷 Fotos da Execução <span class="text-red-400">*</span></label>
        <p class="text-xs text-slate-500 mb-2">Mínimo 1 foto, máximo 5 fotos (JPG, PNG, até 10MB cada)</p>
        <div class="upload-area" id="upload-area" onclick="document.getElementById('photo-input').click()">
          <i class="fas fa-camera text-3xl text-slate-500 mb-2"></i>
          <p class="text-slate-400 text-sm">Clique para tirar ou selecionar foto</p>
          <p class="text-xs text-slate-500 mt-1">ou arraste e solte aqui</p>
        </div>
        <input type="file" id="photo-input" accept="image/*" multiple class="hidden" onchange="handlePhotoUpload(event)">
        <div id="photo-preview" class="photo-grid mt-3"></div>
      </div>

      <!-- Observations -->
      <div class="mb-5">
        <label class="label">📝 Observações <span class="text-red-400">*</span></label>
        <textarea id="exec-obs" class="input" rows="4" placeholder="Descreva como a tarefa foi executada, condições encontradas, ocorrências... (mínimo 10 caracteres)" minlength="10"></textarea>
        <p class="text-xs text-slate-500 mt-1" id="obs-counter">0 caracteres (mínimo 10)</p>
      </div>

      <!-- Actions -->
      <div class="flex gap-3">
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Cancelar</button>
        <button onclick="submitExecution()" id="submit-exec-btn" class="btn btn-success flex-1 btn-lg">
          <i class="fas fa-check"></i> Confirmar Execução
        </button>
      </div>
    </div>`;

  openModal(html, {
    onOpen: () => {
      const obs = document.getElementById('exec-obs');
      if (obs) obs.addEventListener('input', () => {
        document.getElementById('obs-counter').textContent = `${obs.value.length} caracteres (mínimo 10)`;
        document.getElementById('obs-counter').className = `text-xs mt-1 ${obs.value.length >= 10 ? 'text-green-400' : 'text-slate-500'}`;
      });
      // Setup drag & drop
      const area = document.getElementById('upload-area');
      if (area) {
        area.addEventListener('dragover', e => { e.preventDefault(); area.classList.add('drag-over'); });
        area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
        area.addEventListener('drop', e => { e.preventDefault(); area.classList.remove('drag-over'); handlePhotoUploadFiles(e.dataTransfer.files); });
      }
    }
  });
}

function handlePhotoUpload(event) {
  handlePhotoUploadFiles(event.target.files);
}

function handlePhotoUploadFiles(files) {
  if (!files || files.length === 0) return;
  const maxPhotos = 5;
  const remaining = maxPhotos - execState.photos.length;
  if (remaining <= 0) { toast('Máximo de 5 fotos atingido', 'warning'); return; }

  const toProcess = Array.from(files).slice(0, remaining);
  toProcess.forEach(file => {
    if (file.size > 10 * 1024 * 1024) { toast(`${file.name} excede 10MB`, 'error'); return; }
    if (!file.type.startsWith('image/')) { toast(`${file.name} não é uma imagem`, 'error'); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      execState.photoData.push({ name: file.name, dataUrl: e.target.result, type: file.type });
      execState.photos.push(e.target.result);
      renderPhotoPreview();
    };
    reader.readAsDataURL(file);
  });
}

function renderPhotoPreview() {
  const preview = document.getElementById('photo-preview');
  if (!preview) return;
  preview.innerHTML = execState.photos.map((src, i) => `
    <div class="photo-thumb">
      <img src="${src}" alt="Foto ${i+1}" onclick="openLightbox('${src}')">
      <button onclick="removePhoto(${i})" class="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center hover:bg-red-600">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `).join('');
}

function removePhoto(index) {
  execState.photos.splice(index, 1);
  execState.photoData.splice(index, 1);
  renderPhotoPreview();
}

async function submitExecution() {
  const obs = document.getElementById('exec-obs')?.value.trim() || '';
  if (execState.photos.length === 0) { toast('Adicione pelo menos 1 foto para concluir', 'error'); return; }
  if (obs.length < 10) { toast('Observações devem ter no mínimo 10 caracteres', 'error'); return; }

  const btn = document.getElementById('submit-exec-btn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner spin"></i> Salvando...'; }

  try {
    const task = getTask(execState.taskId);
    const now = nowISO();
    const today = todayStr();

    // Photos stored as base64 (max 3 for storage efficiency — in production use cloud storage)
    const photosToStore = execState.photos.slice(0, 3);

    let execution;
    if (execState.execId) {
      execution = await PUT('task_executions', execState.execId, {
        task_id: execState.taskId,
        user_id: State.user.id,
        status: 'concluida',
        observacao: obs,
        fotos: photosToStore,
        concluido_em: now,
        aprovado_por: '',
        aprovado_em: '',
        motivo_rejeicao: '',
        data_ref: today,
      });
    } else {
      execution = await POST('task_executions', {
        id: uuid(),
        task_id: execState.taskId,
        user_id: State.user.id,
        status: 'concluida',
        observacao: obs,
        fotos: photosToStore,
        concluido_em: now,
        aprovado_por: '',
        aprovado_em: '',
        motivo_rejeicao: '',
        data_ref: today,
      });
    }

    // Update local state
    const existingIdx = State.executions.findIndex(e => e.id === execution.id);
    if (existingIdx >= 0) State.executions[existingIdx] = execution;
    else State.executions.push(execution);

    // Send notification to supervisors
    const area = task ? getArea(task.area_id) : null;
    const supervisors = State.users.filter(u => u.role === 'supervisor' || u.role === 'admin');
    for (const sup of supervisors) {
      await sendNotification(
        sup.id,
        'conclusao',
        `✅ ${State.user.nome} concluiu "${task?.titulo}" em ${area ? `${area.nome} — ${area.turno}` : 'N/A'}`,
        { execution_id: execution.id, task_id: execState.taskId, area_nome: area?.nome, colaborador_nome: State.user.nome }
      );
    }

    closeModal();
    toast('Tarefa concluída com sucesso! 🎉', 'success');

    // Re-render page
    if (State.user.role === 'colaborador') renderMyTasksPage(document.getElementById('page-content'));
    else navigateTo(State.currentPage);

  } catch (e) {
    console.error(e);
    toast('Erro ao salvar execução', 'error');
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-check"></i> Confirmar Execução'; }
  }
}

// ─── VIEW EXECUTION ───────────────────────────────────────────────────────────
async function viewExecution(execId) {
  const exec = State.executions.find(e => e.id === execId) || await GET_ONE('task_executions', execId);
  if (!exec) return;
  const task = getTask(exec.task_id);
  const user = getUser(exec.user_id);
  const area = task ? getArea(task.area_id) : null;
  const approver = exec.aprovado_por ? getUser(exec.aprovado_por) : null;
  const fotos = Array.isArray(exec.fotos) ? exec.fotos : (exec.fotos ? JSON.parse(exec.fotos) : []);

  const html = `
    <div class="p-5">
      <div class="flex items-center gap-3 mb-5">
        <div class="flex-1">
          <h2 class="font-bold text-white">Detalhes da Execução</h2>
          <p class="text-sm text-slate-400">${escHtml(task?.titulo || '—')}</p>
        </div>
        ${getStatusBadge(exec.status)}
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      <div class="grid grid-cols-2 gap-3 mb-4">
        <div class="card2 p-3">
          <p class="text-xs text-slate-400">Colaborador</p>
          <p class="font-medium text-sm">${escHtml(user?.nome || '—')}</p>
        </div>
        <div class="card2 p-3">
          <p class="text-xs text-slate-400">Área</p>
          <p class="font-medium text-sm">${escHtml(area ? `${area.nome} — ${area.turno}` : '—')}</p>
        </div>
        <div class="card2 p-3">
          <p class="text-xs text-slate-400">Concluída em</p>
          <p class="font-medium text-sm">${fmtDateTime(exec.concluido_em)}</p>
        </div>
        ${approver ? `<div class="card2 p-3">
          <p class="text-xs text-slate-400">Aprovada por</p>
          <p class="font-medium text-sm">${escHtml(approver.nome)}</p>
        </div>` : ''}
      </div>

      <div class="mb-4">
        <p class="text-xs text-slate-400 mb-2 font-semibold uppercase tracking-wider">Observações</p>
        <div class="card2 p-3 text-sm">${escHtml(exec.observacao || '—')}</div>
      </div>

      ${fotos.length > 0 ? `
      <div class="mb-4">
        <p class="text-xs text-slate-400 mb-2 font-semibold uppercase tracking-wider">Fotos (${fotos.length})</p>
        <div class="photo-grid">
          ${fotos.map(f => `<div class="photo-thumb" onclick="openLightbox('${f}')"><img src="${f}" alt="Foto"></div>`).join('')}
        </div>
      </div>` : ''}

      ${exec.motivo_rejeicao ? `<div class="mb-4 p-3 bg-red-900/30 border border-red-800 rounded-lg">
        <p class="text-xs text-red-400 font-semibold mb-1">Motivo da Rejeição</p>
        <p class="text-sm">${escHtml(exec.motivo_rejeicao)}</p>
      </div>` : ''}

      <div class="flex gap-3 mt-4">
        ${exec.status === 'concluida' && (State.user.role === 'admin' || State.user.role === 'supervisor') ? `
          <button onclick="closeModal();approveExecution('${exec.id}')" class="btn btn-success flex-1"><i class="fas fa-check"></i> Aprovar</button>
          <button onclick="closeModal();rejectExecution('${exec.id}')" class="btn btn-danger flex-1"><i class="fas fa-times"></i> Rejeitar</button>
        ` : ''}
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Fechar</button>
      </div>
    </div>`;
  openModal(html);
}

async function approveExecution(execId) {
  await PATCH('task_executions', execId, { status: 'aprovada', aprovado_por: State.user.id, aprovado_em: nowISO() });
  const exec = State.executions.find(e => e.id === execId);
  if (exec) { exec.status = 'aprovada'; exec.aprovado_por = State.user.id; }

  // Notify collaborator
  const task = exec ? getTask(exec.task_id) : null;
  if (exec) {
    await sendNotification(exec.user_id, 'aprovacao', `🔵 Sua execução de "${task?.titulo || 'tarefa'}" foi aprovada!`, { execution_id: execId, task_id: exec.task_id });
  }
  toast('Execução aprovada! ✅', 'success');
  navigateTo(State.currentPage);
}

async function rejectExecution(execId) {
  const html = `
    <div class="p-5">
      <h2 class="font-bold text-white mb-4"><i class="fas fa-times-circle text-red-400"></i> Rejeitar Execução</h2>
      <div>
        <label class="label">Motivo da rejeição <span class="text-red-400">*</span></label>
        <textarea id="reject-reason" class="input" rows="3" placeholder="Explique por que esta execução está sendo rejeitada..."></textarea>
      </div>
      <div class="flex gap-3 mt-4">
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Cancelar</button>
        <button onclick="confirmReject('${execId}')" class="btn btn-danger flex-1"><i class="fas fa-times"></i> Confirmar Rejeição</button>
      </div>
    </div>`;
  openModal(html);
}

async function confirmReject(execId) {
  const reason = document.getElementById('reject-reason')?.value.trim();
  if (!reason) { toast('Informe o motivo da rejeição', 'error'); return; }
  await PATCH('task_executions', execId, { status: 'rejeitada', motivo_rejeicao: reason });
  const exec = State.executions.find(e => e.id === execId);
  if (exec) { exec.status = 'rejeitada'; exec.motivo_rejeicao = reason; }

  const task = exec ? getTask(exec.task_id) : null;
  if (exec) {
    await sendNotification(exec.user_id, 'rejeicao', `⛔ Sua execução de "${task?.titulo || 'tarefa'}" foi rejeitada. Motivo: ${reason}`, { execution_id: execId });
  }
  closeModal();
  toast('Execução rejeitada', 'warning');
  navigateTo(State.currentPage);
}

// ─── TASKS ADMIN ──────────────────────────────────────────────────────────────
async function renderTasksAdminPage(container) {
  const today = todayStr();
  let filterArea = '';
  let filterStatus = '';

  const render = (aFilter, sFilter) => {
    filterArea = aFilter;
    filterStatus = sFilter;

    let tasks = State.tasks.filter(t => t.ativo);
    if (filterArea) tasks = tasks.filter(t => t.area_id === filterArea);

    const taskRows = tasks.map(t => {
      const area = getArea(t.area_id);
      const todayExecs = State.executions.filter(e =>
        e.task_id === t.id && (e.data_ref === today || e.created_at?.startsWith(today))
      );
      const lastExec = todayExecs.sort((a,b) => b.created_at - a.created_at)[0];
      if (filterStatus && (!lastExec ? 'pendente' : lastExec.status) !== filterStatus) return '';
      return `
        <tr>
          <td>
            <div class="font-medium text-sm">${escHtml(t.titulo)}</div>
            ${t.pop_id ? '<div class="text-xs text-blue-400 mt-0.5"><i class="fas fa-file-alt"></i> Via POP</div>' : ''}
          </td>
          <td><span class="text-xs text-slate-300">${escHtml(area ? `${area.nome} — ${area.turno}` : '—')}</span></td>
          <td>${getPriorityBadge(t.prioridade)}</td>
          <td><span class="text-xs text-slate-400">${t.frequencia || '—'}</span></td>
          <td>${getStatusBadge(lastExec?.status || 'pendente')}</td>
          <td>
            <div class="flex gap-1">
              ${lastExec ? `<button onclick="viewExecution('${lastExec.id}')" class="btn btn-ghost btn-sm" title="Ver execução"><i class="fas fa-eye"></i></button>` : ''}
              <button onclick="editTaskModal('${t.id}')" class="btn btn-ghost btn-sm" title="Editar"><i class="fas fa-edit"></i></button>
              <button onclick="deleteTask('${t.id}')" class="btn btn-danger btn-sm" title="Excluir"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
    });

    document.getElementById('tasks-tbody').innerHTML = taskRows.join('') || '<tr><td colspan="6" class="text-center text-slate-400 py-8">Nenhuma tarefa encontrada</td></tr>';
  };

  container.innerHTML = `
    <div class="fade-in space-y-5">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 class="font-bold text-lg">Gestão de Tarefas</h2>
        <div class="flex gap-2 flex-wrap">
          <button onclick="openNewTaskModal()" class="btn btn-primary"><i class="fas fa-plus"></i> Nova Tarefa</button>
          <button onclick="loadAllData().then(()=>render(filterArea,filterStatus))" class="btn btn-ghost"><i class="fas fa-sync"></i></button>
        </div>
      </div>

      <!-- Filters -->
      <div class="card p-4 flex flex-wrap gap-3 items-end">
        <div class="flex-1 min-w-36">
          <label class="label">Área</label>
          <select class="input" id="filter-area" onchange="render(this.value, document.getElementById('filter-status').value)">
            <option value="">Todas as áreas</option>
            ${State.areas.map(a => `<option value="${a.id}">${a.nome} — ${a.turno}</option>`).join('')}
          </select>
        </div>
        <div class="flex-1 min-w-36">
          <label class="label">Status</label>
          <select class="input" id="filter-status" onchange="render(document.getElementById('filter-area').value, this.value)">
            <option value="">Todos os status</option>
            <option value="pendente">Pendente</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluida">Concluída</option>
            <option value="aprovada">Aprovada</option>
            <option value="rejeitada">Rejeitada</option>
          </select>
        </div>
      </div>

      <!-- Pending Approvals Alert -->
      ${(() => {
        const pending = State.executions.filter(e => e.status === 'concluida');
        return pending.length > 0 ? `<div class="card border-yellow-500/50 p-4 flex items-center gap-3">
          <i class="fas fa-bell text-yellow-400 text-xl"></i>
          <div class="flex-1">
            <p class="font-semibold">${pending.length} execuç${pending.length === 1 ? 'ão aguarda' : 'ões aguardam'} aprovação</p>
            <p class="text-sm text-slate-400">Revise as fotos e observações antes de aprovar</p>
          </div>
        </div>` : '';
      })()}

      <!-- Table -->
      <div class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr>
              <th>Tarefa</th><th>Área</th><th>Prioridade</th><th>Frequência</th><th>Status Hoje</th><th>Ações</th>
            </tr></thead>
            <tbody id="tasks-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>`;

  render('', '');
}

function openNewTaskModal(taskId = null) {
  const task = taskId ? getTask(taskId) : null;
  const title = task ? 'Editar Tarefa' : 'Nova Tarefa';

  const html = `
    <div class="p-5">
      <div class="flex items-center gap-3 mb-5">
        <div class="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
          <i class="fas fa-${task ? 'edit' : 'plus'} text-blue-400"></i>
        </div>
        <div class="flex-1">
          <h2 class="font-bold">${title}</h2>
        </div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      <div class="space-y-4">
        <div>
          <label class="label">Título <span class="text-red-400">*</span></label>
          <input id="t-titulo" class="input" placeholder="Nome da tarefa" value="${escHtml(task?.titulo || '')}">
        </div>
        <div>
          <label class="label">Descrição</label>
          <textarea id="t-desc" class="input" rows="3" placeholder="Detalhes da tarefa...">${escHtml(task?.descricao || '')}</textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label">Área <span class="text-red-400">*</span></label>
            <select id="t-area" class="input">
              <option value="">Selecione...</option>
              ${State.areas.map(a => `<option value="${a.id}" ${task?.area_id === a.id ? 'selected' : ''}>${a.nome} — ${a.turno}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="label">Prioridade</label>
            <select id="t-prio" class="input">
              ${['Alta','Média','Baixa'].map(p => `<option ${task?.prioridade === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label">Frequência</label>
            <select id="t-freq" class="input">
              ${['Diária','Semanal','Mensal','Única'].map(f => `<option ${task?.frequencia === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="label">Prazo (opcional)</label>
            <input id="t-prazo" type="datetime-local" class="input" value="${task?.prazo || ''}">
          </div>
        </div>
      </div>

      <div class="flex gap-3 mt-5">
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Cancelar</button>
        <button onclick="saveTask('${taskId || ''}')" class="btn btn-primary flex-1"><i class="fas fa-save"></i> Salvar</button>
      </div>
    </div>`;
  openModal(html);
}

function editTaskModal(taskId) { openNewTaskModal(taskId); }

async function saveTask(taskId) {
  const titulo = document.getElementById('t-titulo')?.value.trim();
  const area_id = document.getElementById('t-area')?.value;
  const descricao = document.getElementById('t-desc')?.value.trim();
  const prioridade = document.getElementById('t-prio')?.value;
  const frequencia = document.getElementById('t-freq')?.value;
  const prazo = document.getElementById('t-prazo')?.value;

  if (!titulo) { toast('Informe o título da tarefa', 'error'); return; }
  if (!area_id) { toast('Selecione a área', 'error'); return; }

  const area = getArea(area_id);
  const data = { titulo, descricao, area_id, turno: area?.turno || '', prioridade, frequencia, prazo, ativo: true, criado_por: State.user.id, pop_id: '', ordem: 99 };

  try {
    let saved;
    if (taskId) {
      saved = await PUT('tasks', taskId, { ...getTask(taskId), ...data });
      const idx = State.tasks.findIndex(t => t.id === taskId);
      if (idx >= 0) State.tasks[idx] = saved;
    } else {
      saved = await POST('tasks', { ...data, id: uuid() });
      State.tasks.push(saved);
    }
    closeModal();
    toast(taskId ? 'Tarefa atualizada!' : 'Tarefa criada! ✅', 'success');

    // Notify collaborators of the area
    const colabs = State.users.filter(u => u.role === 'colaborador' && u.area_id === area_id);
    for (const c of colabs) {
      await sendNotification(c.id, 'nova_tarefa', `📋 Nova tarefa: "${titulo}" foi adicionada para ${area?.nome}`, { task_id: saved.id });
    }

    navigateTo('tasks-admin');
  } catch (e) {
    toast('Erro ao salvar tarefa', 'error');
  }
}

async function deleteTask(taskId) {
  if (!confirm('Tem certeza que deseja excluir esta tarefa?')) return;
  await PATCH('tasks', taskId, { ativo: false });
  State.tasks = State.tasks.filter(t => t.id !== taskId);
  toast('Tarefa excluída', 'warning');
  navigateTo('tasks-admin');
}

// ─── POPs PAGE ────────────────────────────────────────────────────────────────
// ─── POPs PAGE — Upload de PDF + Visualizador + RDC 216 ──────────────────────
let popPdfState = { base64: '', nome: '', tamanho: '' };

async function renderPopsPage(container) {
  const canEdit = State.user.role === 'admin' || State.user.role === 'supervisor';

  container.innerHTML = `
    <div class="fade-in space-y-5">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="font-bold text-lg">📚 Biblioteca de Documentos</h2>
          <p class="text-sm text-slate-400">POPs, Normas e Manuais do estabelecimento</p>
        </div>
        ${canEdit ? `
        <div class="flex gap-2 flex-wrap">
          <button onclick="openNewPopModal()" class="btn btn-primary"><i class="fas fa-upload"></i> Upload de PDF</button>
          <button onclick="openNewPopModal('', 'manual')" class="btn btn-ghost"><i class="fas fa-keyboard"></i> Inserir Manual</button>
        </div>` : ''}
      </div>

      <!-- RDC 216 Banner -->
      <div class="card p-4 border-l-4 border-yellow-500" style="background:linear-gradient(135deg,#1a1505 0%,#1E293B 100%)">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
            <i class="fas fa-balance-scale text-yellow-400"></i>
          </div>
          <div class="flex-1">
            <p class="font-semibold text-yellow-300">ANVISA — RDC 216/2004</p>
            <p class="text-xs text-slate-400 mt-0.5">Regulamento Técnico de Boas Práticas para Serviços de Alimentação</p>
          </div>
          <button onclick="viewRDC216()" class="btn btn-warning btn-sm flex-shrink-0"><i class="fas fa-eye"></i> Ver Norma</button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tab-bar" id="pop-tabs">
        <div class="tab-btn active" onclick="switchPopTab('todos')">Todos</div>
        <div class="tab-btn" onclick="switchPopTab('pop')">📋 POPs</div>
        <div class="tab-btn" onclick="switchPopTab('norma')">⚖️ Normas</div>
        <div class="tab-btn" onclick="switchPopTab('manual')">📖 Manuais</div>
      </div>

      <!-- Filter + Search -->
      <div class="card p-4 flex flex-wrap gap-3 items-end">
        <div class="flex-1 min-w-36">
          <label class="label">Área</label>
          <select class="input" id="pop-filter-area" onchange="renderPopCards()">
            <option value="">Todas as áreas</option>
            ${State.areas.map(a => `<option value="${a.id}">${a.nome} — ${a.turno}</option>`).join('')}
          </select>
        </div>
        <div class="flex-1 min-w-36">
          <label class="label">Buscar</label>
          <input class="input" id="pop-search" placeholder="Nome do documento..." oninput="renderPopCards()">
        </div>
      </div>

      <!-- Cards Grid -->
      <div id="pop-cards-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
    </div>`;

  State._popTabAtivo = 'todos';
  renderPopCards();
}

function switchPopTab(tab) {
  State._popTabAtivo = tab;
  document.querySelectorAll('#pop-tabs .tab-btn').forEach((b,i) => {
    const tabs = ['todos','pop','norma','manual'];
    b.classList.toggle('active', tabs[i] === tab);
  });
  renderPopCards();
}

function renderPopCards() {
  const filterArea = document.getElementById('pop-filter-area')?.value || '';
  const search = (document.getElementById('pop-search')?.value || '').toLowerCase();
  const tab = State._popTabAtivo || 'todos';
  const canEdit = State.user.role === 'admin' || State.user.role === 'supervisor';

  let pops = State.pops;
  if (tab !== 'todos') pops = pops.filter(p => (p.tipo || 'pop') === tab);
  if (filterArea) pops = pops.filter(p => p.area_id === filterArea || !p.area_id);
  if (search) pops = pops.filter(p => (p.titulo||'').toLowerCase().includes(search) || (p.descricao||'').toLowerCase().includes(search));

  const grid = document.getElementById('pop-cards-grid');
  if (!grid) return;

  if (pops.length === 0) {
    grid.innerHTML = `
      <div class="col-span-3 card p-12 text-center">
        <i class="fas fa-folder-open text-5xl text-slate-600 mb-4 block"></i>
        <p class="text-slate-300 font-semibold">Nenhum documento encontrado</p>
        ${canEdit ? `<button onclick="openNewPopModal()" class="btn btn-primary mt-4"><i class="fas fa-upload"></i> Upload de PDF</button>` : ''}
      </div>`;
    return;
  }

  const tipoIcon = { pop: 'fa-clipboard-list', norma: 'fa-balance-scale', manual: 'fa-book' };
  const tipoColor = { pop: '#3B82F6', norma: '#EAB308', manual: '#10B981' };
  const tipoLabel = { pop: 'POP', norma: 'Norma', manual: 'Manual' };

  grid.innerHTML = pops.map(pop => {
    const area = getArea(pop.area_id);
    const tipo = pop.tipo || 'pop';
    const cor = tipoColor[tipo] || '#3B82F6';
    const hasPdf = !!(pop.arquivo_base64);
    return `
    <div class="card overflow-hidden hover:border-slate-500 transition group cursor-pointer" onclick="viewPop('${pop.id}')">
      <!-- Color bar -->
      <div class="h-1.5" style="background:${cor}"></div>
      <div class="p-5">
        <div class="flex items-start justify-between mb-3">
          <div class="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style="background:${cor}22">
            <i class="fas ${tipoIcon[tipo] || 'fa-file-alt'}" style="color:${cor}"></i>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="badge text-xs" style="background:${cor}22;color:${cor}">${tipoLabel[tipo]||'POP'}</span>
            <span class="badge text-xs" style="background:rgba(148,163,184,0.1);color:#94A3B8">${escHtml(pop.versao || 'v1.0')}</span>
          </div>
        </div>
        <h3 class="font-semibold text-sm mb-1 leading-snug">${escHtml(pop.titulo)}</h3>
        <p class="text-xs text-slate-400 mb-3 line-clamp-2 min-h-8">${escHtml(pop.descricao || 'Sem descrição')}</p>

        <div class="flex items-center justify-between text-xs text-slate-500 mb-3">
          <span>${area ? `<i class="fas fa-building"></i> ${area.nome}` : '<i class="fas fa-globe"></i> Geral'}</span>
          <span>${fmtDate(pop.data_revisao)}</span>
        </div>

        ${hasPdf ? `
        <div class="flex items-center gap-1.5 text-xs text-green-400 mb-3">
          <i class="fas fa-file-pdf"></i>
          <span>${escHtml(pop.arquivo_nome || 'documento.pdf')}</span>
          ${pop.arquivo_tamanho ? `<span class="text-slate-500">(${pop.arquivo_tamanho})</span>` : ''}
        </div>` : ''}

        <div class="flex gap-2 border-t border-slate-700 pt-3">
          <button onclick="event.stopPropagation();viewPop('${pop.id}')" class="btn btn-ghost btn-sm flex-1">
            <i class="fas fa-${hasPdf ? 'file-pdf' : 'eye'}"></i> ${hasPdf ? 'Abrir PDF' : 'Ver'}
          </button>
          ${canEdit ? `
          <button onclick="event.stopPropagation();generateChecklistFromPop('${pop.id}')" class="btn btn-primary btn-sm flex-1">
            <i class="fas fa-magic"></i> Checklist
          </button>
          <button onclick="event.stopPropagation();openNewPopModal('${pop.id}')" class="btn btn-ghost btn-sm p-2">
            <i class="fas fa-edit text-xs"></i>
          </button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function viewPop(popId) {
  const pop = State.pops.find(p => p.id === popId);
  if (!pop) return;
  const area = getArea(pop.area_id);
  const canEdit = State.user.role === 'admin' || State.user.role === 'supervisor';
  const hasPdf = !!(pop.arquivo_base64);
  const lines = (pop.conteudo_texto || '').split('\n').filter(l => l.trim());

  const html = `
    <div class="p-5" style="max-width:700px">
      <div class="flex items-start gap-3 mb-5">
        <div class="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
          <i class="fas fa-file-alt text-blue-400 text-xl"></i>
        </div>
        <div class="flex-1">
          <div class="flex items-center gap-2 flex-wrap">
            <h2 class="font-bold text-white text-lg">${escHtml(pop.titulo)}</h2>
            <span class="badge" style="background:rgba(59,130,246,0.1);color:#94A3B8">${escHtml(pop.versao || 'v1.0')}</span>
          </div>
          <p class="text-sm text-slate-400 mt-0.5">
            ${area ? `${area.nome} — ${area.turno}` : 'Geral'} • Revisão: ${fmtDate(pop.data_revisao)}
          </p>
        </div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2 flex-shrink-0"><i class="fas fa-times"></i></button>
      </div>

      ${pop.descricao ? `<div class="card2 p-3 mb-4 text-sm text-slate-300 border-l-2 border-blue-500">${escHtml(pop.descricao)}</div>` : ''}

      <!-- PDF Viewer -->
      ${hasPdf ? `
      <div class="mb-5">
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-semibold text-sm text-slate-300"><i class="fas fa-file-pdf text-red-400"></i> Arquivo PDF</h3>
          <button onclick="downloadPop('${popId}')" class="btn btn-ghost btn-sm"><i class="fas fa-download"></i> Baixar</button>
        </div>
        <div class="rounded-xl overflow-hidden border border-slate-700" style="height:480px">
          <iframe src="${pop.arquivo_base64}" type="application/pdf" width="100%" height="100%" style="border:none;background:#fff"></iframe>
        </div>
      </div>` : ''}

      <!-- Texto / Passos -->
      ${lines.length > 0 ? `
      <div class="mb-5">
        <h3 class="font-semibold text-sm mb-3 text-slate-300">📋 Passos do Procedimento</h3>
        <div class="card2 p-3 space-y-1 max-h-56 overflow-y-auto">
          ${lines.map((l, i) => `
          <div class="flex gap-2 py-1.5 border-b border-slate-700/50 last:border-0">
            <span class="text-xs font-bold text-blue-400 w-5 flex-shrink-0 mt-0.5">${i+1}.</span>
            <p class="text-sm text-slate-300">${escHtml(l.replace(/^[\d]+[.)]\s*/,'').trim())}</p>
          </div>`).join('')}
        </div>
      </div>` : ''}

      <div class="flex flex-wrap gap-3 mt-2">
        ${canEdit ? `<button onclick="closeModal();generateChecklistFromPop('${pop.id}')" class="btn btn-primary flex-1"><i class="fas fa-magic"></i> Gerar Checklist</button>` : ''}
        ${hasPdf ? `<button onclick="downloadPop('${pop.id}')" class="btn btn-ghost flex-1"><i class="fas fa-download"></i> Baixar PDF</button>` : ''}
        <button onclick="closeModal()" class="btn btn-ghost">Fechar</button>
      </div>
    </div>`;
  openModal(html);
  // Resize modal for PDF viewer
  const mc = document.getElementById('modal-content');
  if (mc) mc.style.maxWidth = hasPdf ? '760px' : '560px';
}

function downloadPop(popId) {
  const pop = State.pops.find(p => p.id === popId);
  if (!pop || !pop.arquivo_base64) { toast('Nenhum PDF disponível', 'warning'); return; }
  const link = document.createElement('a');
  link.href = pop.arquivo_base64;
  link.download = pop.arquivo_nome || `${pop.titulo}.pdf`;
  link.click();
  toast('Download iniciado!', 'success');
}

function openNewPopModal(popId = '', forceTipo = '') {
  const pop = popId ? State.pops.find(p => p.id === popId) : null;
  popPdfState = { base64: '', nome: '', tamanho: '' };

  const html = `
    <div class="p-5">
      <div class="flex items-center gap-3 mb-5">
        <div class="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
          <i class="fas fa-upload text-blue-400"></i>
        </div>
        <div class="flex-1"><h2 class="font-bold">${pop ? 'Editar Documento' : 'Adicionar Documento'}</h2></div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      <div class="space-y-4">
        <!-- Tipo -->
        <div>
          <label class="label">Tipo de Documento</label>
          <div class="flex gap-2">
            <button id="tipo-pop" onclick="selectTipo('pop')" class="flex-1 card2 p-3 text-center text-sm cursor-pointer hover:border-blue-500 transition ${(!forceTipo || forceTipo==='pop') && (!pop || pop.tipo==='pop') ? 'border-blue-500 text-blue-400' : 'text-slate-400'}">
              <i class="fas fa-clipboard-list text-lg block mb-1"></i>POP
            </button>
            <button id="tipo-norma" onclick="selectTipo('norma')" class="flex-1 card2 p-3 text-center text-sm cursor-pointer hover:border-yellow-500 transition ${pop?.tipo==='norma' ? 'border-yellow-500 text-yellow-400' : 'text-slate-400'}">
              <i class="fas fa-balance-scale text-lg block mb-1"></i>Norma
            </button>
            <button id="tipo-manual" onclick="selectTipo('manual')" class="flex-1 card2 p-3 text-center text-sm cursor-pointer hover:border-green-500 transition ${forceTipo==='manual' || pop?.tipo==='manual' ? 'border-green-500 text-green-400' : 'text-slate-400'}">
              <i class="fas fa-book text-lg block mb-1"></i>Manual
            </button>
          </div>
          <input type="hidden" id="pop-tipo" value="${pop?.tipo || forceTipo || 'pop'}">
        </div>

        <div>
          <label class="label">Título <span class="text-red-400">*</span></label>
          <input id="pop-titulo" class="input" placeholder="Ex: POP de Higienização da Cozinha" value="${escHtml(pop?.titulo || '')}">
        </div>

        <!-- PDF Upload -->
        <div>
          <label class="label">📄 Arquivo PDF (opcional)</label>
          <div class="upload-area" id="pdf-upload-area" onclick="document.getElementById('pdf-input').click()">
            <i class="fas fa-file-pdf text-3xl text-red-400 mb-2"></i>
            <p class="text-slate-300 font-medium">Clique para selecionar o PDF</p>
            <p class="text-xs text-slate-500 mt-1">ou arraste e solte aqui • Máx. 8MB</p>
          </div>
          <input type="file" id="pdf-input" accept=".pdf,application/pdf" class="hidden" onchange="handlePdfUpload(event)">
          <div id="pdf-status" class="mt-2 hidden">
            <div class="flex items-center gap-2 card2 p-2 border-green-500">
              <i class="fas fa-file-pdf text-red-400"></i>
              <span id="pdf-filename" class="text-sm flex-1"></span>
              <button onclick="clearPdf()" class="text-slate-400 hover:text-red-400"><i class="fas fa-times text-xs"></i></button>
            </div>
          </div>
          ${pop?.arquivo_nome ? `<div class="flex items-center gap-2 text-xs text-green-400 mt-1"><i class="fas fa-check-circle"></i> PDF atual: ${escHtml(pop.arquivo_nome)}</div>` : ''}
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label">Área</label>
            <select id="pop-area" class="input">
              <option value="">Geral (todas as áreas)</option>
              ${State.areas.map(a => `<option value="${a.id}" ${pop?.area_id === a.id ? 'selected' : ''}>${a.nome} — ${a.turno}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="label">Versão</label>
            <input id="pop-versao" class="input" placeholder="v1.0" value="${escHtml(pop?.versao || 'v1.0')}">
          </div>
        </div>

        <div>
          <label class="label">Descrição resumida</label>
          <textarea id="pop-desc" class="input" rows="2" placeholder="Breve descrição do documento...">${escHtml(pop?.descricao || '')}</textarea>
        </div>

        <div>
          <label class="label">Data de Revisão</label>
          <input id="pop-revisao" type="date" class="input" value="${pop?.data_revisao || todayStr()}">
        </div>

        <div>
          <label class="label">Passos / Conteúdo do Procedimento</label>
          <p class="text-xs text-slate-500 mb-1">📌 Um passo por linha. Será usado para gerar o checklist automaticamente.</p>
          <textarea id="pop-conteudo" class="input" rows="7" placeholder="1. Primeiro passo do procedimento&#10;2. Segundo passo&#10;3. Terceiro passo...">${escHtml(pop?.conteudo_texto || '')}</textarea>
        </div>
      </div>

      <div class="flex gap-3 mt-5">
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Cancelar</button>
        <button onclick="savePop('${popId || ''}')" id="save-pop-btn" class="btn btn-primary flex-1"><i class="fas fa-save"></i> Salvar</button>
      </div>
    </div>`;

  openModal(html, {
    onOpen: () => {
      const area = document.getElementById('pdf-upload-area');
      if (area) {
        area.addEventListener('dragover', e => { e.preventDefault(); area.classList.add('drag-over'); });
        area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
        area.addEventListener('drop', e => {
          e.preventDefault(); area.classList.remove('drag-over');
          const file = e.dataTransfer.files[0];
          if (file) processPdfFile(file);
        });
      }
    }
  });
  const mc = document.getElementById('modal-content');
  if (mc) mc.style.maxWidth = '600px';
}

function selectTipo(tipo) {
  document.getElementById('pop-tipo').value = tipo;
  const colors = { pop: 'border-blue-500 text-blue-400', norma: 'border-yellow-500 text-yellow-400', manual: 'border-green-500 text-green-400' };
  ['pop','norma','manual'].forEach(t => {
    const btn = document.getElementById(`tipo-${t}`);
    if (!btn) return;
    btn.className = btn.className.replace(/border-\w+-500 text-\w+-400/g, '').trim();
    if (t === tipo) btn.className += ` ${colors[t]}`;
    else btn.className += ' text-slate-400';
  });
}

function handlePdfUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  processPdfFile(file);
}

function processPdfFile(file) {
  if (!file.type.includes('pdf')) { toast('Selecione um arquivo PDF', 'error'); return; }
  const maxSize = 8 * 1024 * 1024; // 8MB
  if (file.size > maxSize) { toast('PDF deve ter no máximo 8MB', 'error'); return; }

  const status = document.getElementById('pdf-status');
  const fname = document.getElementById('pdf-filename');
  if (fname) fname.textContent = `${file.name} (${(file.size/1024).toFixed(0)} KB)`;

  const reader = new FileReader();
  reader.onload = e => {
    popPdfState.base64 = e.target.result; // data:application/pdf;base64,...
    popPdfState.nome = file.name;
    popPdfState.tamanho = `${(file.size/1024).toFixed(0)} KB`;
    if (status) { status.classList.remove('hidden'); }
    toast('PDF carregado! ✅', 'success');
  };
  reader.onerror = () => toast('Erro ao ler o PDF', 'error');
  reader.readAsDataURL(file);
}

function clearPdf() {
  popPdfState = { base64: '', nome: '', tamanho: '' };
  const status = document.getElementById('pdf-status');
  if (status) status.classList.add('hidden');
  const input = document.getElementById('pdf-input');
  if (input) input.value = '';
}

async function savePop(popId) {
  const titulo = document.getElementById('pop-titulo')?.value.trim();
  const area_id = document.getElementById('pop-area')?.value || '';
  const descricao = document.getElementById('pop-desc')?.value.trim();
  const versao = document.getElementById('pop-versao')?.value.trim() || 'v1.0';
  const conteudo_texto = document.getElementById('pop-conteudo')?.value.trim();
  const data_revisao = document.getElementById('pop-revisao')?.value;
  const tipo = document.getElementById('pop-tipo')?.value || 'pop';

  if (!titulo) { toast('Informe o título do documento', 'error'); return; }

  const btn = document.getElementById('save-pop-btn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner spin"></i> Salvando...'; }

  const area = getArea(area_id);
  const existing = popId ? State.pops.find(p => p.id === popId) : null;

  const data = {
    titulo, descricao, area_id, turno: area?.turno || '',
    versao, conteudo_texto, criado_por: State.user.id, data_revisao, tipo,
    arquivo_base64: popPdfState.base64 || (existing?.arquivo_base64 || ''),
    arquivo_nome: popPdfState.nome || (existing?.arquivo_nome || ''),
    arquivo_tamanho: popPdfState.tamanho || (existing?.arquivo_tamanho || ''),
  };

  try {
    let saved;
    if (popId) {
      saved = await PUT('pops', popId, { ...existing, ...data });
      const idx = State.pops.findIndex(p => p.id === popId);
      if (idx >= 0) State.pops[idx] = saved;
    } else {
      saved = await POST('pops', { ...data, id: uuid() });
      State.pops.push(saved);
    }
    closeModal();
    toast(popId ? 'Documento atualizado! ✅' : 'Documento adicionado! ✅', 'success');
    renderPopCards();
  } catch (e) {
    toast('Erro ao salvar documento', 'error');
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Salvar'; }
  }
}

// ─── RDC 216/2004 VIEWER ─────────────────────────────────────────────────────
function viewRDC216() {
  const html = `
    <div class="p-5" style="max-width:720px">
      <div class="flex items-start gap-3 mb-5">
        <div class="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
          <i class="fas fa-balance-scale text-yellow-400 text-xl"></i>
        </div>
        <div class="flex-1">
          <h2 class="font-bold text-white text-lg">RDC 216/2004 — ANVISA</h2>
          <p class="text-sm text-slate-400 mt-0.5">Regulamento Técnico de Boas Práticas para Serviços de Alimentação</p>
        </div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      <div class="card2 p-3 mb-4 border-l-2 border-yellow-500 text-sm text-slate-300">
        <strong class="text-yellow-300">Publicada em:</strong> 15 de setembro de 2004 •
        <strong class="text-yellow-300">DOU:</strong> 17/09/2004 •
        <strong class="text-yellow-300">Órgão:</strong> ANVISA / Ministério da Saúde
      </div>

      <div class="space-y-3 max-h-[420px] overflow-y-auto pr-2">

        <div class="card2 p-3">
          <p class="font-semibold text-yellow-300 text-sm mb-1">🎯 Objetivo</p>
          <p class="text-xs text-slate-300">Estabelecer procedimentos de Boas Práticas para serviços de alimentação a fim de garantir as condições higiênico-sanitárias do alimento preparado.</p>
        </div>

        <div class="card2 p-3">
          <p class="font-semibold text-white text-sm mb-2">📌 Âmbito de Aplicação</p>
          <p class="text-xs text-slate-300 mb-2">Aplica-se aos serviços de alimentação que realizam preparação, manipulação, armazenamento, distribuição e transporte de alimentos:</p>
          <div class="flex flex-wrap gap-1">
            ${['Restaurantes','Lanchonetes','Pastelarias','Padarias','Bares','Pizzarias','Cantinas','Buffets','Comissárias','Cozinhas industriais'].map(i => `<span class="badge" style="background:rgba(234,179,8,0.1);color:#EAB308;font-size:11px">${i}</span>`).join('')}
          </div>
        </div>

        <div class="card2 p-3">
          <p class="font-semibold text-white text-sm mb-2">🔑 Principais Requisitos</p>
          <div class="space-y-1.5 text-xs text-slate-300">
            ${[
              ['4.1','Edificações, instalações, equipamentos e utensílios — devem ser mantidos em condições higiênico-sanitárias apropriadas'],
              ['4.2','Higienização de instalações, equipamentos, móveis e utensílios — deve ser realizada com frequência definida em POP'],
              ['4.3','Controle integrado de vetores e pragas urbanas — deve-se adotar medidas preventivas e corretivas'],
              ['4.4','Abastecimento de água — uso de água potável; reservatórios limpos e tampados'],
              ['4.5','Manejo dos resíduos — coleta frequente; recipientes adequados e identificados'],
              ['4.6','Manipuladores de alimentos — saúde, higiene pessoal, capacitação e supervisão'],
              ['4.7','Matérias-primas, ingredientes e embalagens — recebimento, armazenamento e controle de qualidade'],
              ['4.8','Preparação do alimento — controle de temperatura, tempo e condições de preparo'],
              ['4.9','Armazenamento e transporte — condições adequadas de temperatura e proteção'],
              ['4.10','Exposição ao consumo — controle de tempo e temperatura; identificação dos alimentos'],
              ['4.11','Documentação e registro — POPs obrigatórios; Manual de Boas Práticas'],
              ['4.12','Responsabilidade — responsável técnico capacitado; garantia de conformidade'],
            ].map(([art,txt]) => `<div class="flex gap-2 py-1 border-b border-slate-700/40 last:border-0">
              <span class="font-bold text-yellow-400 w-8 flex-shrink-0">${art}</span>
              <span>${txt}</span>
            </div>`).join('')}
          </div>
        </div>

        <div class="card2 p-3">
          <p class="font-semibold text-white text-sm mb-2">📋 POPs Obrigatórios (Art. 4.11)</p>
          <div class="space-y-1 text-xs">
            ${[
              'Higienização de instalações, equipamentos e utensílios',
              'Controle de potabilidade da água',
              'Higiene e saúde dos manipuladores',
              'Manejo dos resíduos',
              'Manutenção preventiva e calibração de equipamentos',
              'Controle integrado de vetores e pragas urbanas',
              'Seleção das matérias-primas, ingredientes e embalagens',
              'Programa de recolhimento de alimentos',
            ].map((p,i) => `<div class="flex gap-2 py-1 border-b border-slate-700/40 last:border-0">
              <span class="w-5 h-5 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center text-xs font-bold flex-shrink-0">${i+1}</span>
              <span class="text-slate-300">${p}</span>
            </div>`).join('')}
          </div>
        </div>

        <div class="card2 p-3 border border-red-800/50">
          <p class="font-semibold text-red-400 text-sm mb-1">⚠️ Penalidades pelo Descumprimento</p>
          <p class="text-xs text-slate-300">O descumprimento desta Resolução constitui infração sanitária, sujeitando o infrator às penalidades previstas na Lei nº 6.437/77, que podem incluir advertência, multa, interdição parcial ou total, suspensão de atividades e cancelamento do alvará sanitário.</p>
        </div>

        <div class="card2 p-3 border border-green-800/50">
          <p class="font-semibold text-green-400 text-sm mb-1">✅ Como usar este sistema para a RDC 216</p>
          <div class="space-y-1 text-xs text-slate-300">
            <p>• Cadastre um POP para cada um dos 8 procedimentos obrigatórios</p>
            <p>• Gere checklists diários a partir de cada POP</p>
            <p>• Exija foto como comprovação de cada execução</p>
            <p>• O supervisor aprova cada tarefa concluída</p>
            <p>• Os registros ficam armazenados e podem ser apresentados em fiscalizações</p>
          </div>
        </div>

      </div>

      <div class="flex gap-3 mt-4">
        <a href="https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2004/res0216_15_09_2004.html" target="_blank" class="btn btn-warning flex-1">
          <i class="fas fa-external-link-alt"></i> Ver Norma Oficial (ANVISA)
        </a>
        <button onclick="closeModal()" class="btn btn-ghost">Fechar</button>
      </div>
    </div>`;
  openModal(html);
  const mc = document.getElementById('modal-content');
  if (mc) mc.style.maxWidth = '720px';
}

function generateChecklistFromPop(popId) {
  const pop = State.pops.find(p => p.id === popId);
  if (!pop) return;
  const lines = (pop.conteudo_texto || '').split('\n').filter(l => l.trim());
  if (lines.length === 0) {
    toast('Este documento não tem passos cadastrados.\nEdite-o e adicione os passos do procedimento.', 'warning', 5000);
    return;
  }

  // Parse lines as tasks (remove numbering)
  const parsedTasks = lines.map(l => l.replace(/^[\d]+[.)]\s*/, '').trim()).filter(l => l.length > 3);
  const area = getArea(pop.area_id);

  const html = `
    <div class="p-5">
      <div class="flex items-start gap-3 mb-5">
        <div class="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
          <i class="fas fa-magic text-purple-400"></i>
        </div>
        <div class="flex-1">
          <h2 class="font-bold">Gerar Checklist via Documento</h2>
          <p class="text-sm text-slate-400">Revise e edite os itens antes de criar as tarefas</p>
        </div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      <div class="card2 p-3 mb-4 text-sm border-l-2 border-blue-500">
        <p class="font-medium">${escHtml(pop.titulo)}</p>
        <p class="text-slate-400 text-xs">${area ? `${area.nome} — ${area.turno}` : 'Geral'} • ${escHtml(pop.versao || 'v1.0')}</p>
      </div>

      <p class="text-sm text-slate-300 mb-2">
        <strong class="text-white">${parsedTasks.length}</strong> tarefa(s) serão criadas. Desmarque ou edite conforme necessário:
      </p>

      <div class="space-y-2 max-h-52 overflow-y-auto mb-4 pr-1">
        ${parsedTasks.map((t, i) => `
        <div class="flex items-center gap-2 card2 p-2 rounded-lg">
          <input type="checkbox" id="gen-task-${i}" checked class="w-4 h-4 rounded accent-blue-500 flex-shrink-0">
          <span class="text-xs text-blue-400 font-bold w-5">${i+1}.</span>
          <input type="text" id="gen-task-text-${i}" value="${escHtml(t)}" class="input flex-1 py-1 text-sm">
        </div>`).join('')}
      </div>

      <div class="grid grid-cols-3 gap-3 mb-4">
        <div>
          <label class="label">Área</label>
          <select id="gen-area" class="input">
            ${State.areas.map(a => `<option value="${a.id}" ${pop.area_id === a.id ? 'selected' : ''}>${a.nome} — ${a.turno}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="label">Prioridade</label>
          <select id="gen-prio" class="input"><option>Alta</option><option selected>Média</option><option>Baixa</option></select>
        </div>
        <div>
          <label class="label">Frequência</label>
          <select id="gen-freq" class="input"><option selected>Diária</option><option>Semanal</option><option>Mensal</option></select>
        </div>
      </div>

      <div class="flex gap-3">
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Cancelar</button>
        <button onclick="confirmGenerateChecklist('${popId}', ${parsedTasks.length})" class="btn btn-primary flex-1">
          <i class="fas fa-check"></i> Criar ${parsedTasks.length} Tarefa(s)
        </button>
      </div>
    </div>`;
  openModal(html);
}

async function confirmGenerateChecklist(popId, count) {
  const pop = State.pops.find(p => p.id === popId);
  if (!pop) return;
  const prioridade = document.getElementById('gen-prio')?.value || 'Média';
  const frequencia = document.getElementById('gen-freq')?.value || 'Diária';
  const areaId = document.getElementById('gen-area')?.value || pop.area_id;
  const area = getArea(areaId);

  const btn = document.querySelector('[onclick^="confirmGenerateChecklist"]');
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner spin"></i> Criando...'; }

  let created = 0;
  for (let i = 0; i < count; i++) {
    const checkbox = document.getElementById(`gen-task-${i}`);
    const textInput = document.getElementById(`gen-task-text-${i}`);
    if (!checkbox?.checked || !textInput?.value.trim()) continue;
    const titulo = textInput.value.trim();
    const task = await POST('tasks', {
      id: uuid(),
      titulo,
      descricao: `Gerado automaticamente do documento: "${pop.titulo}"`,
      area_id: areaId,
      turno: area?.turno || '',
      prioridade,
      frequencia,
      prazo: '',
      pop_id: popId,
      ordem: i + 1,
      ativo: true,
      criado_por: State.user.id,
    });
    if (task) { State.tasks.push(task); created++; }
  }

  // Notify collaborators
  const colabs = State.users.filter(u => u.role === 'colaborador' && u.area_id === areaId);
  for (const c of colabs) {
    await sendNotification(c.id, 'nova_tarefa', `📋 ${created} nova(s) tarefa(s) gerada(s) do POP "${pop.titulo}"`, { task_id: popId });
  }

  closeModal();
  toast(`${created} tarefa(s) criada(s) com sucesso! 🎉`, 'success');
  navigateTo('tasks-admin');
}

// ─── AREAS PAGE ───────────────────────────────────────────────────────────────
async function renderAreasPage(container) {
  const today = todayStr();
  container.innerHTML = `
    <div class="fade-in space-y-5">
      <div class="flex items-center justify-between">
        <h2 class="font-bold text-lg">🏢 Áreas & Turnos</h2>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        ${State.areas.map(area => {
          const pct = calcAreaProgress(area.id);
          const color = getProgressColor(pct);
          const areaTasks = State.tasks.filter(t => t.area_id === area.id && t.ativo);
          const colabs = State.users.filter(u => u.area_id === area.id && u.role === 'colaborador');
          return `
          <div class="card p-5">
            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center" style="background:${area.cor_hex}22">
                <i class="fas fa-building" style="color:${area.cor_hex}"></i>
              </div>
              <div class="flex-1">
                <h3 class="font-semibold">${escHtml(area.nome)}</h3>
                <p class="text-xs text-slate-400">${escHtml(area.turno)}</p>
              </div>
              <span class="text-lg font-bold" style="color:${color}">${pct}%</span>
            </div>
            <div class="progress-bar mb-3">
              <div class="progress-fill" style="width:${pct}%;background:${color}"></div>
            </div>
            <div class="flex justify-between text-xs text-slate-400">
              <span><i class="fas fa-tasks"></i> ${areaTasks.length} tarefas</span>
              <span><i class="fas fa-users"></i> ${colabs.length} colaborador${colabs.length !== 1 ? 'es' : ''}</span>
            </div>
            ${colabs.length > 0 ? `
            <div class="mt-3 pt-3 border-t border-slate-700">
              <p class="text-xs text-slate-500 mb-1">Equipe:</p>
              <div class="flex flex-wrap gap-1">
                ${colabs.map(c => `<span class="badge" style="background:rgba(148,163,184,0.1);color:#94A3B8">${escHtml(c.nome.split(' ')[0])}</span>`).join('')}
              </div>
            </div>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

// ─── USERS PAGE ───────────────────────────────────────────────────────────────
async function renderUsersPage(container) {
  container.innerHTML = `
    <div class="fade-in space-y-5">
      <div class="flex items-center justify-between">
        <h2 class="font-bold text-lg">👥 Usuários</h2>
        <button onclick="openNewUserModal()" class="btn btn-primary"><i class="fas fa-plus"></i> Novo Usuário</button>
      </div>

      <div class="card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr>
              <th>Usuário</th><th>E-mail</th><th>Perfil</th><th>Área / Turno</th><th>Status</th><th>Ações</th>
            </tr></thead>
            <tbody>
              ${State.users.map(u => {
                const area = getArea(u.area_id);
                const roleColors = { admin: 'text-purple-400', supervisor: 'text-blue-400', colaborador: 'text-green-400' };
                return `<tr>
                  <td>
                    <div class="flex items-center gap-2">
                      <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : u.role === 'supervisor' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}">${u.avatar_inicial || u.nome[0]}</div>
                      <span class="font-medium text-sm">${escHtml(u.nome)}</span>
                    </div>
                  </td>
                  <td class="text-slate-400 text-sm">${escHtml(u.email)}</td>
                  <td><span class="${roleColors[u.role]} text-xs font-semibold">${getRoleLabel(u.role)}</span></td>
                  <td class="text-xs text-slate-300">${area ? `${area.nome} — ${area.turno}` : u.area_id === 'all' ? 'Todas as áreas' : '—'}</td>
                  <td>${u.ativo ? '<span class="badge badge-done">Ativo</span>' : '<span class="badge badge-late">Inativo</span>'}</td>
                  <td>
                    <div class="flex gap-1">
                      <button onclick="editUserModal('${u.id}')" class="btn btn-ghost btn-sm"><i class="fas fa-edit"></i></button>
                      ${u.id !== State.user.id ? `<button onclick="toggleUserActive('${u.id}', ${!u.ativo})" class="btn btn-${u.ativo ? 'warning' : 'success'} btn-sm">${u.ativo ? '<i class="fas fa-ban"></i>' : '<i class="fas fa-check"></i>'}</button>` : ''}
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

function openNewUserModal(userId = null) {
  const user = userId ? getUser(userId) : null;
  const html = `
    <div class="p-5">
      <div class="flex items-center gap-3 mb-5">
        <div class="flex-1"><h2 class="font-bold">${user ? 'Editar Usuário' : 'Novo Usuário'}</h2></div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>
      <div class="space-y-4">
        <div><label class="label">Nome completo <span class="text-red-400">*</span></label>
          <input id="u-nome" class="input" placeholder="Nome do usuário" value="${escHtml(user?.nome || '')}"></div>
        <div><label class="label">E-mail <span class="text-red-400">*</span></label>
          <input id="u-email" type="email" class="input" placeholder="email@exemplo.com" value="${escHtml(user?.email || '')}"></div>
        <div><label class="label">Senha ${user ? '(deixe em branco para manter)' : '<span class="text-red-400">*</span>'}</label>
          <input id="u-senha" type="password" class="input" placeholder="${user ? '••••••• (inalterada)' : 'Senha de acesso'}"></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="label">Perfil</label>
            <select id="u-role" class="input" onchange="toggleAreaField()">
              ${['admin','supervisor','colaborador'].map(r => `<option value="${r}" ${user?.role === r ? 'selected' : ''}>${getRoleLabel(r)}</option>`).join('')}
            </select>
          </div>
          <div id="area-field-wrap">
            <label class="label">Área</label>
            <select id="u-area" class="input">
              <option value="">Sem área</option>
              ${State.areas.map(a => `<option value="${a.id}" ${user?.area_id === a.id ? 'selected' : ''}>${a.nome} — ${a.turno}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
      <div class="flex gap-3 mt-5">
        <button onclick="closeModal()" class="btn btn-ghost flex-1">Cancelar</button>
        <button onclick="saveUser('${userId || ''}')" class="btn btn-primary flex-1"><i class="fas fa-save"></i> Salvar</button>
      </div>
    </div>`;
  openModal(html, { onOpen: toggleAreaField });
}

function toggleAreaField() {
  const role = document.getElementById('u-role')?.value;
  const wrap = document.getElementById('area-field-wrap');
  if (wrap) wrap.style.display = (role === 'colaborador') ? 'block' : 'none';
}

function editUserModal(userId) { openNewUserModal(userId); }

async function saveUser(userId) {
  const nome = document.getElementById('u-nome')?.value.trim();
  const email = document.getElementById('u-email')?.value.trim();
  const senha = document.getElementById('u-senha')?.value.trim();
  const role = document.getElementById('u-role')?.value;
  const area_id = document.getElementById('u-area')?.value || '';

  if (!nome) { toast('Informe o nome', 'error'); return; }
  if (!email) { toast('Informe o e-mail', 'error'); return; }
  if (!userId && !senha) { toast('Informe a senha', 'error'); return; }

  const area = getArea(area_id);
  const data = {
    nome, email, role, area_id,
    turno: area?.turno || '',
    ativo: true,
    avatar_inicial: nome[0].toUpperCase(),
  };
  if (senha) data.senha_hash = senha;

  try {
    let saved;
    if (userId) {
      saved = await PATCH('users', userId, data);
      const idx = State.users.findIndex(u => u.id === userId);
      if (idx >= 0) State.users[idx] = { ...State.users[idx], ...saved };
    } else {
      saved = await POST('users', { ...data, id: uuid() });
      State.users.push(saved);
    }
    closeModal();
    toast(userId ? 'Usuário atualizado!' : 'Usuário criado! ✅', 'success');
    navigateTo('users');
  } catch (e) { toast('Erro ao salvar usuário', 'error'); }
}

async function toggleUserActive(userId, active) {
  await PATCH('users', userId, { ativo: active });
  const u = State.users.find(u => u.id === userId);
  if (u) u.ativo = active;
  toast(active ? 'Usuário ativado' : 'Usuário desativado', active ? 'success' : 'warning');
  navigateTo('users');
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────
async function renderReportsPage(container) {
  const today = todayStr();
  const todayExecs = State.executions.filter(e => e.data_ref === today || e.created_at?.startsWith(today));
  const allTasks = State.tasks.filter(t => t.ativo);

  // By area stats
  const areaStats = State.areas.map(area => {
    const tasks = allTasks.filter(t => t.area_id === area.id);
    const done = todayExecs.filter(e => {
      const t = getTask(e.task_id);
      return t?.area_id === area.id && ['concluida','aprovada'].includes(e.status);
    });
    const pct = tasks.length > 0 ? Math.round((done.length / tasks.length) * 100) : 0;
    return { area, tasks: tasks.length, done: done.length, pct };
  }).filter(s => s.tasks > 0).sort((a,b) => b.pct - a.pct);

  container.innerHTML = `
    <div class="fade-in space-y-6">
      <h2 class="font-bold text-lg">📊 Relatórios</h2>

      <!-- Summary -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        ${statCard('fa-tasks','Tarefas Ativas', allTasks.length, '#3B82F6')}
        ${statCard('fa-check-circle','Concluídas Hoje', todayExecs.filter(e=>['concluida','aprovada'].includes(e.status)).length, '#22C55E')}
        ${statCard('fa-thumbs-up','Aprovadas', todayExecs.filter(e=>e.status==='aprovada').length, '#3B82F6')}
        ${statCard('fa-times-circle','Rejeitadas', todayExecs.filter(e=>e.status==='rejeitada').length, '#EF4444')}
      </div>

      <!-- Area Performance -->
      <div class="card p-5">
        <h3 class="font-semibold mb-4">🏆 Desempenho por Área (Hoje)</h3>
        <div class="space-y-3">
          ${areaStats.map(s => `
          <div class="flex items-center gap-4">
            <div class="w-36 flex-shrink-0">
              <p class="text-sm font-medium truncate">${escHtml(s.area.nome)}</p>
              <p class="text-xs text-slate-400">${escHtml(s.area.turno)}</p>
            </div>
            <div class="flex-1">
              <div class="progress-bar">
                <div class="progress-fill" style="width:${s.pct}%;background:${getProgressColor(s.pct)}"></div>
              </div>
            </div>
            <div class="text-sm font-bold w-14 text-right" style="color:${getProgressColor(s.pct)}">${s.pct}%</div>
            <div class="text-xs text-slate-400 w-16 text-right">${s.done}/${s.tasks}</div>
          </div>`).join('')}
        </div>
      </div>

      <!-- Recent Executions -->
      <div class="card p-5">
        <h3 class="font-semibold mb-4">📋 Execuções Recentes</h3>
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead><tr><th>Tarefa</th><th>Colaborador</th><th>Área</th><th>Status</th><th>Horário</th><th></th></tr></thead>
            <tbody>
              ${[...State.executions].sort((a,b) => b.created_at - a.created_at).slice(0,20).map(ex => {
                const task = getTask(ex.task_id);
                const user = getUser(ex.user_id);
                const area = task ? getArea(task.area_id) : null;
                return `<tr>
                  <td class="text-sm">${escHtml(task?.titulo || '—')}</td>
                  <td class="text-sm">${escHtml(user?.nome || '—')}</td>
                  <td class="text-xs text-slate-400">${escHtml(area ? `${area.nome} — ${area.turno}` : '—')}</td>
                  <td>${getStatusBadge(ex.status)}</td>
                  <td class="text-xs text-slate-400">${timeAgo(ex.concluido_em || ex.created_at)}</td>
                  <td><button onclick="viewExecution('${ex.id}')" class="btn btn-ghost btn-sm"><i class="fas fa-eye"></i></button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
}

// ─── BOOTSTRAP ────────────────────────────────────────────────────────────────
async function bootstrap() {
  const saved = localStorage.getItem('ops_user');
  if (saved) {
    try {
      const user = JSON.parse(saved);
      if (!user?.id) { localStorage.removeItem('ops_user'); return; }

      // Tenta revalidar pela API, mas aceita local se API falhar
      try {
        const res = await GET_ONE('users', user.id);
        if (res && (res.ativo !== false)) {
          State.user = res;
          initApp();
          return;
        }
      } catch(apiErr) {
        // API falhou — usa dados salvos localmente se forem válidos
        const localOk = LOCAL_USERS.find(u => u.id === user.id);
        if (localOk || user.email) {
          State.user = user;
          initApp();
          return;
        }
      }
    } catch(e) {}
    localStorage.removeItem('ops_user');
  }
}

// ─── TERMO DE LICENÇA ─────────────────────────────────────────────────────────
function openTermoLicenca() {
  const html = `
    <div class="p-6" style="max-width:580px">
      <div class="flex items-center gap-3 mb-5">
        <div class="w-11 h-11 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
          <i class="fas fa-file-contract text-blue-400 text-lg"></i>
        </div>
        <div class="flex-1">
          <h2 class="font-bold text-white text-lg">Termo de Licença de Uso</h2>
          <p class="text-xs text-slate-400">OPS CHECK — Administra Simples</p>
        </div>
        <button onclick="closeModal()" class="btn btn-ghost btn-sm p-2"><i class="fas fa-times"></i></button>
      </div>

      <div class="space-y-4 max-h-[65vh] overflow-y-auto pr-1">

        <div class="card2 p-4 border-l-2 border-blue-500">
          <p class="text-xs font-bold text-blue-300 uppercase tracking-wider mb-2">Natureza do Licenciamento</p>
          <p class="text-sm text-slate-300">O sistema <strong class="text-white">"OPS CHECK"</strong>, desenvolvido por <strong class="text-white">Administra Simples</strong>, é licenciado, não vendido. O cliente possui direito de uso <strong>limitado, não exclusivo e intransferível</strong>, restrito ao estabelecimento contratado.</p>
        </div>

        <div class="card2 p-4 border-l-2 border-red-500">
          <p class="text-xs font-bold text-red-300 uppercase tracking-wider mb-3">É expressamente proibido:</p>
          <div class="space-y-2">
            <div class="flex gap-2 items-start">
              <i class="fas fa-times-circle text-red-400 mt-0.5 flex-shrink-0 text-sm"></i>
              <p class="text-sm text-slate-300">Copiar, reproduzir ou distribuir o sistema</p>
            </div>
            <div class="flex gap-2 items-start">
              <i class="fas fa-times-circle text-red-400 mt-0.5 flex-shrink-0 text-sm"></i>
              <p class="text-sm text-slate-300">Revender ou sublicenciar</p>
            </div>
            <div class="flex gap-2 items-start">
              <i class="fas fa-times-circle text-red-400 mt-0.5 flex-shrink-0 text-sm"></i>
              <p class="text-sm text-slate-300">Modificar sem autorização prévia</p>
            </div>
            <div class="flex gap-2 items-start">
              <i class="fas fa-times-circle text-red-400 mt-0.5 flex-shrink-0 text-sm"></i>
              <p class="text-sm text-slate-300">Compartilhar acesso com terceiros não autorizados</p>
            </div>
          </div>
        </div>

        <div class="card2 p-4 border-l-2 border-yellow-500">
          <p class="text-xs font-bold text-yellow-300 uppercase tracking-wider mb-2">Penalidades</p>
          <p class="text-sm text-slate-300">O descumprimento destas condições implicará na <strong class="text-yellow-300">suspensão imediata do acesso</strong>, sem prejuízo das medidas legais cabíveis.</p>
        </div>

        <div class="card2 p-4 text-center border border-slate-600">
          <div class="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-2">
            <i class="fas fa-shield-alt text-blue-400"></i>
          </div>
          <p class="font-bold text-white">Administra Simples</p>
          <p class="text-xs text-slate-400 mt-0.5">Todos os direitos reservados.</p>
          <p class="text-xs text-slate-500 mt-2">OPS CHECK © 2026 — Uso exclusivo licenciado</p>
        </div>
      </div>

      <button onclick="closeModal()" class="btn btn-primary btn-block mt-5">
        <i class="fas fa-check"></i> Li e entendi
      </button>
    </div>`;
  openModal(html);
  const mc = document.getElementById('modal-content');
  if (mc) mc.style.maxWidth = '580px';
}

// Abrir termo de licença na tela de login (usa modal próprio)
function openTermoLicencaLogin() {
  // Criar modal temporário na tela de login
  const existing = document.getElementById('login-termo-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'login-termo-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  overlay.innerHTML = `
    <div style="background:#1E293B;border:1px solid #334155;border-radius:16px;width:100%;max-width:540px;max-height:90vh;overflow-y:auto;animation:fadeIn 0.2s ease;padding:0">
      <div style="padding:24px 24px 0 24px">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
          <div style="width:44px;height:44px;border-radius:12px;background:rgba(59,130,246,0.2);display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <i class="fas fa-file-contract" style="color:#60A5FA;font-size:18px"></i>
          </div>
          <div style="flex:1">
            <h2 style="font-weight:700;color:white;font-size:18px;margin:0">Termo de Licença de Uso</h2>
            <p style="font-size:12px;color:#94A3B8;margin:0">OPS CHECK — Administra Simples</p>
          </div>
          <button onclick="document.getElementById('login-termo-modal').remove()" style="background:none;border:none;color:#94A3B8;cursor:pointer;font-size:18px;padding:4px">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;max-height:60vh;overflow-y:auto;padding-right:4px">
          <div style="background:#263244;border:1px solid #334155;border-left:3px solid #3B82F6;border-radius:10px;padding:16px">
            <p style="font-size:11px;font-weight:700;color:#93C5FD;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px">Natureza do Licenciamento</p>
            <p style="font-size:13px;color:#CBD5E1;margin:0">O sistema <strong style="color:white">"OPS CHECK"</strong>, desenvolvido por <strong style="color:white">Administra Simples</strong>, é licenciado, não vendido. O cliente possui direito de uso <strong>limitado, não exclusivo e intransferível</strong>, restrito ao estabelecimento contratado.</p>
          </div>

          <div style="background:#263244;border:1px solid #334155;border-left:3px solid #EF4444;border-radius:10px;padding:16px">
            <p style="font-size:11px;font-weight:700;color:#FCA5A5;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:12px">É expressamente proibido:</p>
            <div style="display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;gap:8px;align-items:flex-start"><i class="fas fa-times-circle" style="color:#EF4444;flex-shrink:0;margin-top:2px;font-size:12px"></i><p style="font-size:13px;color:#CBD5E1;margin:0">Copiar, reproduzir ou distribuir o sistema</p></div>
              <div style="display:flex;gap:8px;align-items:flex-start"><i class="fas fa-times-circle" style="color:#EF4444;flex-shrink:0;margin-top:2px;font-size:12px"></i><p style="font-size:13px;color:#CBD5E1;margin:0">Revender ou sublicenciar</p></div>
              <div style="display:flex;gap:8px;align-items:flex-start"><i class="fas fa-times-circle" style="color:#EF4444;flex-shrink:0;margin-top:2px;font-size:12px"></i><p style="font-size:13px;color:#CBD5E1;margin:0">Modificar sem autorização prévia</p></div>
              <div style="display:flex;gap:8px;align-items:flex-start"><i class="fas fa-times-circle" style="color:#EF4444;flex-shrink:0;margin-top:2px;font-size:12px"></i><p style="font-size:13px;color:#CBD5E1;margin:0">Compartilhar acesso com terceiros não autorizados</p></div>
            </div>
          </div>

          <div style="background:#263244;border:1px solid #334155;border-left:3px solid #EAB308;border-radius:10px;padding:16px">
            <p style="font-size:11px;font-weight:700;color:#FDE047;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px">Penalidades</p>
            <p style="font-size:13px;color:#CBD5E1;margin:0">O descumprimento destas condições implicará na <strong style="color:#FDE047">suspensão imediata do acesso</strong>, sem prejuízo das medidas legais cabíveis.</p>
          </div>

          <div style="background:#263244;border:1px solid #475569;border-radius:10px;padding:16px;text-align:center">
            <div style="width:40px;height:40px;border-radius:50%;background:rgba(59,130,246,0.2);display:flex;align-items:center;justify-content:center;margin:0 auto 8px auto">
              <i class="fas fa-shield-alt" style="color:#60A5FA"></i>
            </div>
            <p style="font-weight:700;color:white;margin:0">Administra Simples</p>
            <p style="font-size:11px;color:#94A3B8;margin:4px 0 0 0">Todos os direitos reservados.</p>
            <p style="font-size:11px;color:#64748B;margin:6px 0 0 0">OPS CHECK © 2026 — Uso exclusivo licenciado</p>
          </div>
        </div>
      </div>

      <div style="padding:16px 24px 24px 24px">
        <button onclick="document.getElementById('login-termo-modal').remove()" style="width:100%;background:#3B82F6;color:white;border:none;border-radius:8px;padding:12px;font-weight:600;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px">
          <i class="fas fa-check"></i> Li e entendi
        </button>
      </div>
    </div>`;

  document.body.appendChild(overlay);
}

// Enter key on login
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-password')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') doLogin();
  });
  bootstrap();
});
