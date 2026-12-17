/**
 * Help Desk - Sistema de Chamados
 * Projeto de portfólio (HTML/CSS/JS)
 * Persistência: localStorage
 */

(() => {
  'use strict';

  const STORAGE_KEY = 'helpdesk_tickets_v1';

  // ---------- Estado ----------
  let tickets = loadTickets();

  // ---------- Elementos ----------
  const form = document.getElementById('ticket-form');
  const feedback = document.getElementById('form-feedback');
  const tbody = document.getElementById('tickets-body');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('search');
  const statusFilter = document.getElementById('status-filter');
  const todayBadge = document.getElementById('today-badge');

  const statTotal = document.getElementById('stat-total');
  const statOpen = document.getElementById('stat-open');
  const statProgress = document.getElementById('stat-progress');
  const statResolved = document.getElementById('stat-resolved');

  // Modal
  const modal = document.getElementById('details-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  // Nav (mobile/simple view switch)
  const navItems = document.querySelectorAll('.nav-item[data-view]');
  const formPanel = document.getElementById('form-panel');

  // ---------- Inicialização ----------
  init();

  function init() {
    renderDate();
    seedIfEmpty();
    bindEvents();
    render();
  }

  function bindEvents() {
    form.addEventListener('submit', handleSubmit);
    form.addEventListener('reset', () => {
      clearFeedback();
      clearFieldErrors();
    });

    searchInput.addEventListener('input', render);
    statusFilter.addEventListener('change', render);

    tbody.addEventListener('click', handleTableClick);
    tbody.addEventListener('change', handleStatusChange);

    modalClose.addEventListener('click', closeModal);
    modalCloseBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      // Fecha ao clicar no backdrop (fora do card)
      if (e.target === modal) closeModal();
    });

    navItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        navItems.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const view = btn.dataset.view;
        if (view === 'novo') {
          formPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          document.getElementById('requester').focus({ preventScroll: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  // ---------- Dados ----------
  function loadTickets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTickets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  }

  function seedIfEmpty() {
    if (tickets.length > 0) return;
    const now = Date.now();
    tickets = [
      {
        id: 'HD-1001',
        requester: 'Ana Souza',
        contact: 'ana.souza@empresa.com',
        category: 'Acesso',
        priority: 'Alta',
        subject: 'Não consigo acessar o e-mail corporativo',
        description: 'Usuária relata que a senha parou de funcionar após atualização. Já tentou redefinir sem sucesso. Impacta envio de propostas aos clientes.',
        status: 'Aberto',
        createdAt: new Date(now - 1000 * 60 * 45).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 45).toISOString()
      },
      {
        id: 'HD-1002',
        requester: 'Carlos Lima',
        contact: 'carlos.lima@empresa.com',
        category: 'Rede',
        priority: 'Média',
        subject: 'Internet lenta no setor financeiro',
        description: 'Conexão oscila principalmente pela manhã. Afeta acesso ao sistema interno e videochamadas.',
        status: 'Em andamento',
        createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 2).toISOString()
      },
      {
        id: 'HD-1003',
        requester: 'Juliana Rocha',
        contact: 'juliana.rocha@empresa.com',
        category: 'Impressora',
        priority: 'Baixa',
        subject: 'Impressora do 2º andar offline',
        description: 'Impressora não aparece na rede. Já foi verificado cabo e energia, equipamento liga normalmente.',
        status: 'Resolvido',
        createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 60 * 3).toISOString()
      }
    ];
    saveTickets();
  }

  function generateId() {
    // Gera ID sequencial baseado no maior número existente
    let max = 1000;
    for (const t of tickets) {
      const match = String(t.id).match(/HD-(\d+)/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > max) max = n;
      }
    }
    return 'HD-' + String(max + 1);
  }

  // ---------- Formulário ----------
  function handleSubmit(e) {
    e.preventDefault();
    clearFeedback();
    clearFieldErrors();

    const data = getFormData();
    const errors = validate(data);

    if (errors.length > 0) {
      showFeedback(errors[0], 'error');
      errors.forEach((err) => markFieldError(err.field));
      const firstInvalid = form.querySelector('.has-error input, .has-error select, .has-error textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const now = new Date().toISOString();
    const ticket = {
      id: generateId(),
      requester: data.requester,
      contact: data.contact,
      category: data.category,
      priority: data.priority,
      subject: data.subject,
      description: data.description,
      status: 'Aberto',
      createdAt: now,
      updatedAt: now
    };

    tickets.unshift(ticket);
    saveTickets();
    form.reset();
    document.getElementById('priority').value = 'Média';
    showFeedback(`Chamado ${ticket.id} registrado com sucesso.`, 'success');
    render();

    // Volta para filtro "todos" para o usuário ver o chamado criado
    statusFilter.value = 'todos';
    searchInput.value = '';
    render();
  }

  function getFormData() {
    return {
      requester: document.getElementById('requester').value.trim(),
      contact: document.getElementById('contact').value.trim(),
      category: document.getElementById('category').value.trim(),
      priority: document.getElementById('priority').value.trim(),
      subject: document.getElementById('subject').value.trim(),
      description: document.getElementById('description').value.trim()
    };
  }

  function validate(data) {
    const errors = [];
    if (!data.requester) errors.push({ field: 'requester', message: 'Informe o nome do solicitante.' });
    else if (data.requester.length < 3) errors.push({ field: 'requester', message: 'O nome deve ter pelo menos 3 caracteres.' });

    if (!data.contact) errors.push({ field: 'contact', message: 'Informe um e-mail ou contato.' });
    else if (!isValidContact(data.contact)) errors.push({ field: 'contact', message: 'Informe um e-mail válido (ou um contato com telefone).' });

    if (!data.category) errors.push({ field: 'category', message: 'Selecione a categoria.' });
    if (!data.priority) errors.push({ field: 'priority', message: 'Selecione a prioridade.' });

    if (!data.subject) errors.push({ field: 'subject', message: 'Informe o assunto do chamado.' });
    else if (data.subject.length < 5) errors.push({ field: 'subject', message: 'O assunto deve ter pelo menos 5 caracteres.' });

    if (!data.description) errors.push({ field: 'description', message: 'Descreva o problema.' });
    else if (data.description.length < 10) errors.push({ field: 'description', message: 'A descrição deve ter pelo menos 10 caracteres.' });

    return errors;
  }

  function isValidContact(value) {
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const phone = /^[\d\s()+-]{8,}$/.test(value);
    return email || phone;
  }

  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = 'form-feedback ' + (type || '');
  }

  function clearFeedback() {
    feedback.textContent = '';
    feedback.className = 'form-feedback';
  }

  function markFieldError(fieldName) {
    const el = document.getElementById(fieldName);
    if (el && el.closest('.field')) el.closest('.field').classList.add('has-error');
  }

  function clearFieldErrors() {
    form.querySelectorAll('.field.has-error').forEach((el) => el.classList.remove('has-error'));
  }

  // ---------- Tabela / Ações ----------
  function handleTableClick(e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const action = btn.getAttribute('data-action');
    if (!id) return;

    if (action === 'view') openDetails(id);
    if (action === 'delete') deleteTicket(id);
  }

  function handleStatusChange(e) {
    const select = e.target.closest('.status-select');
    if (!select) return;
    const id = select.getAttribute('data-id');
    const newStatus = select.value;
    updateStatus(id, newStatus);
  }

  function updateStatus(id, newStatus) {
    const ticket = tickets.find((t) => t.id === id);
    if (!ticket) return;
    if (ticket.status === newStatus) return;
    ticket.status = newStatus;
    ticket.updatedAt = new Date().toISOString();
    saveTickets();
    render();
  }

  function deleteTicket(id) {
    const ticket = tickets.find((t) => t.id === id);
    if (!ticket) return;
    const ok = window.confirm(`Excluir o chamado ${ticket.id} (${ticket.subject})?\n\nEssa ação não pode ser desfeita.`);
    if (!ok) return;
    tickets = tickets.filter((t) => t.id !== id);
    saveTickets();
    render();
  }

  function openDetails(id) {
    const ticket = tickets.find((t) => t.id === id);
    if (!ticket) return;

    modalTitle.textContent = ticket.id + ' — ' + ticket.subject;
    modalBody.innerHTML = `
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">Protocolo</span>
          <div class="detail-value"><strong>${escapeHtml(ticket.id)}</strong></div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Status</span>
          <div class="detail-value">${statusBadge(ticket.status)}</div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Solicitante</span>
          <div class="detail-value">${escapeHtml(ticket.requester)}</div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Contato</span>
          <div class="detail-value">${escapeHtml(ticket.contact)}</div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Categoria</span>
          <div class="detail-value">${escapeHtml(ticket.category)}</div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Prioridade</span>
          <div class="detail-value">${priorityBadge(ticket.priority)}</div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Aberto em</span>
          <div class="detail-value">${formatDateTime(ticket.createdAt)}</div>
        </div>
        <div class="detail-item">
          <span class="detail-label">Última atualização</span>
          <div class="detail-value">${formatDateTime(ticket.updatedAt)}</div>
        </div>
        <div class="detail-item full">
          <span class="detail-label">Descrição</span>
          <div class="detail-value description">${escapeHtml(ticket.description)}</div>
        </div>
      </div>
    `;

    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      // Fallback simples para navegadores antigos
      modal.setAttribute('open', 'open');
    }
  }

  function closeModal() {
    if (typeof modal.close === 'function') {
      modal.close();
    } else {
      modal.removeAttribute('open');
    }
  }

  // ---------- Render ----------
  function render() {
    const filtered = getFilteredTickets();
    renderStats();
    renderTable(filtered);
  }

  function getFilteredTickets() {
    const query = normalize(searchInput.value);
    const status = statusFilter.value;

    return tickets.filter((t) => {
      const matchesStatus = status === 'todos' ? true : t.status === status;
      if (!matchesStatus) return false;

      if (!query) return true;
      const haystack = normalize([
        t.id,
        t.requester,
        t.contact,
        t.category,
        t.subject,
        t.description,
        t.priority,
        t.status
      ].join(' '));
      return haystack.includes(query);
    });
  }

  function renderStats() {
    const total = tickets.length;
    const open = tickets.filter((t) => t.status === 'Aberto').length;
    const progress = tickets.filter((t) => t.status === 'Em andamento').length;
    const resolved = tickets.filter((t) => t.status === 'Resolvido').length;

    statTotal.textContent = String(total);
    statOpen.textContent = String(open);
    statProgress.textContent = String(progress);
    statResolved.textContent = String(resolved);
  }

  function renderTable(items) {
    tbody.innerHTML = '';

    if (items.length === 0) {
      emptyState.classList.add('show');
      return;
    }
    emptyState.classList.remove('show');

    const rows = items.map((t) => {
      return `
        <tr>
          <td><span class="proto">${escapeHtml(t.id)}</span></td>
          <td>
            <div class="requester-cell">
              <span class="name">${escapeHtml(t.requester)}</span>
              <span class="contact">${escapeHtml(t.contact)}</span>
            </div>
          </td>
          <td>${escapeHtml(t.category)}</td>
          <td>
            <div class="subject-cell">
              <span class="subject" title="${escapeAttr(t.subject)}">${escapeHtml(t.subject)}</span>
              <span class="desc-preview" title="${escapeAttr(t.description)}">${escapeHtml(t.description)}</span>
            </div>
          </td>
          <td>${priorityBadge(t.priority)}</td>
          <td>${formatDate(t.createdAt)}</td>
          <td>
            <select class="status-select" data-id="${escapeAttr(t.id)}" aria-label="Alterar status do chamado ${escapeAttr(t.id)}">
              ${statusOptions(t.status)}
            </select>
          </td>
          <td class="actions-cell">
            <button type="button" class="action-link" data-action="view" data-id="${escapeAttr(t.id)}">Ver</button>
            <button type="button" class="action-link danger" data-action="delete" data-id="${escapeAttr(t.id)}">Excluir</button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.innerHTML = rows;
  }

  function statusOptions(current) {
    const statuses = ['Aberto', 'Em andamento', 'Resolvido'];
    return statuses.map((s) => {
      const selected = s === current ? ' selected' : '';
      return `<option value="${escapeAttr(s)}"${selected}>${escapeHtml(s)}</option>`;
    }).join('');
  }

  function priorityBadge(priority) {
    const key = normalize(priority).replace(/\s+/g, '-');
    const cls = key === 'media' ? 'média' : priority.toLowerCase();
    // map normalized class
    let safeClass = 'baixa';
    if (normalize(priority) === 'alta') safeClass = 'alta';
    else if (normalize(priority) === 'media' || normalize(priority) === 'média') safeClass = 'média';
    return `<span class="badge badge-priority-${safeClass}">${escapeHtml(priority)}</span>`;
  }

  function statusBadge(status) {
    let cls = 'aberto';
    if (status === 'Em andamento') cls = 'em-andamento';
    if (status === 'Resolvido') cls = 'resolvido';
    return `<span class="badge badge-status-${cls}">${escapeHtml(status)}</span>`;
  }

  // ---------- Utilitários ----------
  function renderDate() {
    const now = new Date();
    const formatted = now.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    todayBadge.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }

  function formatDate(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function formatDateTime(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, '&#96;');
  }
})();
