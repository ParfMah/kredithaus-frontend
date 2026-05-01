// js/admin.js - Panneau d'administration complet

document.addEventListener('DOMContentLoaded', () => {
  if (!KH.Auth.isLogged() || !KH.Auth.isAdmin()) {
    window.location.href = KH.Auth.isLogged() ? 'dashboard.html' : 'auth.html?redirect=admin.html';
    return;
  }
  Admin.init();
});

const STATUS_LABELS = {
  pending:             { label: 'Ausstehend',            cls: 'badge--pending',  color: '#C47A1A' },
  under_review:        { label: 'In Prüfung',            cls: 'badge--info',     color: '#1A5276' },
  accepted:            { label: 'Akzeptiert',            cls: 'badge--success',  color: '#2E7D52' },
  rejected:            { label: 'Abgelehnt',             cls: 'badge--error',    color: '#C0392B' },
  documents_requested: { label: 'Dokumente angefordert', cls: 'badge--warning',  color: '#C47A1A' },
  documents_received:  { label: 'Dokumente erhalten',    cls: 'badge--info',     color: '#1A5276' },
  completed:           { label: 'Abgeschlossen',         cls: 'badge--success',  color: '#2E7D52' },
};

const LOAN_LABELS = {
  personal: 'Privatkredit', real_estate: 'Immobilienkredit',
  auto: 'Autokredit', mortgage: 'Hypothekenkredit', debt_consolidation: 'Kreditumschuldung'
};

const Admin = {
  loanPage: 1,
  userPage: 1,
  loanFilters: { status: '', loanType: '' },
  userSearch: '',

  init() {
    this.loadAdminUser();
    this.initNav();
    this.initSidebarToggle();
    this.loadSection('dashboard');
  },

  loadAdminUser() {
    const user = KH.Auth.getUser();
    if (!user) return;
    const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    s('adminAvatar', user.firstName[0].toUpperCase());
    s('adminName',   `${user.firstName} ${user.lastName}`);
    s('adminTopName', user.firstName);
  },

  initNav() {
    document.querySelectorAll('.admin-nav__link').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const sec = link.dataset.section;
        if (sec) this.loadSection(sec);
      });
    });
    // Boutons dans les sections
    document.querySelectorAll('[data-section]').forEach(btn => {
      if (btn.tagName === 'BUTTON') {
        btn.addEventListener('click', () => this.loadSection(btn.dataset.section));
      }
    });
  },

  initSidebarToggle() {
    const sidebar = document.getElementById('adminSidebar');
    document.getElementById('adminSidebarToggle')?.addEventListener('click', () =>
      sidebar?.classList.toggle('open'));
    document.addEventListener('click', e => {
      if (sidebar?.classList.contains('open') &&
          !sidebar.contains(e.target) &&
          e.target !== document.getElementById('adminSidebarToggle')) {
        sidebar.classList.remove('open');
      }
    });
  },

  loadSection(name) {
    document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.admin-nav__link').forEach(l =>
      l.classList.toggle('active', l.dataset.section === name));

    const map = {
      dashboard: 'sectionDashboard', loans: 'sectionLoans',
      users: 'sectionUsers', documents: 'sectionDocuments',
      content: 'sectionContent', rates: 'sectionRates'
    };
    const titles = {
      dashboard: 'Dashboard', loans: 'Kreditanträge', users: 'Benutzerverwaltung',
      documents: 'Dokumente', content: 'Inhalte verwalten', rates: 'Zinssätze'
    };

    const el = document.getElementById(map[name]);
    if (el) el.style.display = 'block';
    const titleEl = document.getElementById('adminSectionTitle');
    if (titleEl) titleEl.textContent = titles[name] || name;
    document.getElementById('adminSidebar')?.classList.remove('open');

    switch (name) {
      case 'dashboard': this.loadDashboard();  break;
      case 'loans':     this.loadLoans();      break;
      case 'users':     this.loadUsers();      break;
      case 'content':   this.loadContent();    break;
      case 'rates':     this.loadRates();      break;
    }
  },

  // ─── Dashboard KPIs ───────────────────────────────────────────────────────────
  async loadDashboard() {
    try {
      const res  = await KH.api('/admin/stats');
      const { stats, loanTypeStats, recentApplications } = res.data;

      const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      s('kpiUsers',    stats.totalUsers);
      s('kpiPending',  stats.pendingApplications);
      s('kpiAccepted', stats.acceptedApplications);
      s('kpiAmount',   KH.formatCurrency(stats.totalAmountAccepted || 0));

      // Badge notifications
      const nb = document.getElementById('notifCount');
      const pb = document.getElementById('pendingBadge');
      if (nb) nb.textContent = stats.pendingApplications;
      if (pb) pb.textContent = stats.pendingApplications;

      // Tableau récents
      const tbody = document.getElementById('dashRecentLoans');
      if (tbody && recentApplications) {
        tbody.innerHTML = recentApplications.map(a => {
          const st = STATUS_LABELS[a.status] || { label: a.status, cls: 'badge--neutral' };
          return `<tr>
            <td><code style="font-size:.75rem">${a.applicationNumber}</code></td>
            <td>${a.user ? `${a.user.firstName} ${a.user.lastName}` : '—'}</td>
            <td>${LOAN_LABELS[a.loanType] || a.loanType}</td>
            <td><strong>${KH.formatCurrency(a.amount)}</strong></td>
            <td><span class="badge ${st.cls}">${st.label}</span></td>
            <td>${KH.formatDate(a.createdAt)}</td>
            <td><button class="admin-action-btn admin-action-btn--primary" onclick="Admin.openLoanModal('${a._id}')">Bearbeiten</button></td>
          </tr>`;
        }).join('');
      }

      // Graphique répartition
      const barsEl = document.getElementById('loanTypeBars');
      if (barsEl && loanTypeStats.length) {
        const max = Math.max(...loanTypeStats.map(l => l.count));
        barsEl.innerHTML = loanTypeStats.map(l => `
          <div class="admin-bar-row">
            <div class="admin-bar-label">${LOAN_LABELS[l._id] || l._id}</div>
            <div class="admin-bar-track">
              <div class="admin-bar-fill" style="width:${(l.count/max*100).toFixed(0)}%"></div>
            </div>
            <div class="admin-bar-count">${l.count}</div>
          </div>`).join('');
      }
    } catch (err) {
      KH.Toast.error('Fehler beim Laden des Dashboards');
    }
  },

  // ─── Demandes de prêt ─────────────────────────────────────────────────────────
  async loadLoans() {
    const filterStatus  = document.getElementById('filterStatus');
    const filterType    = document.getElementById('filterType');

    // Initialiser filtres (une seule fois)
    if (!filterStatus?.dataset.initialized) {
      filterStatus?.addEventListener('change', () => {
        this.loanFilters.status = filterStatus.value;
        this.loanPage = 1;
        this.fetchLoans();
      });
      filterType?.addEventListener('change', () => {
        this.loanFilters.loanType = filterType.value;
        this.loanPage = 1;
        this.fetchLoans();
      });
      if (filterStatus) filterStatus.dataset.initialized = 'true';
    }

    this.fetchLoans();
  },

  async fetchLoans() {
    try {
      const params = new URLSearchParams({
        page:  this.loanPage,
        limit: 15,
        ...(this.loanFilters.status   && { status:   this.loanFilters.status }),
        ...(this.loanFilters.loanType && { loanType: this.loanFilters.loanType }),
      });

      const res  = await KH.api(`/admin/loans?${params}`);
      const apps = res.data.applications || [];
      const tbody= document.getElementById('adminLoansTable');
      if (!tbody) return;

      tbody.innerHTML = apps.length ? apps.map(a => {
        const st = STATUS_LABELS[a.status] || { label: a.status, cls: 'badge--neutral' };
        return `<tr>
          <td><code style="font-size:.75rem">${a.applicationNumber}</code></td>
          <td>${a.user ? `<div style="font-weight:600">${a.user.firstName} ${a.user.lastName}</div><div style="font-size:.75rem;color:var(--color-mid-gray)">${a.user.email}</div>` : '—'}</td>
          <td>${LOAN_LABELS[a.loanType] || a.loanType}</td>
          <td><strong>${KH.formatCurrency(a.amount)}</strong></td>
          <td>${a.duration} Mon.</td>
          <td>${KH.formatCurrency(a.monthlyPayment)}</td>
          <td><span class="badge ${st.cls}">${st.label}</span></td>
          <td>${KH.formatDate(a.createdAt)}</td>
          <td>
            <div class="admin-table-actions">
              <button class="admin-action-btn admin-action-btn--primary" onclick="Admin.openLoanModal('${a._id}')">Bearbeiten</button>
            </div>
          </td>
        </tr>`;
      }).join('') :
      `<tr><td colspan="9" style="text-align:center;padding:2rem;color:var(--color-mid-gray);">Keine Anträge gefunden</td></tr>`;

      this.renderPagination('loansPagination', res.pages, this.loanPage, p => { this.loanPage = p; this.fetchLoans(); });
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Anträge');
    }
  },

  // ─── Modal traitement demande ─────────────────────────────────────────────────
  async openLoanModal(id) {
    const modal   = document.getElementById('loanModal');
    const content = document.getElementById('loanModalContent');
    if (!modal || !content) return;

    content.innerHTML = '<div style="text-align:center;padding:2rem;"><div class="loader" style="margin:0 auto;"></div></div>';
    modal.classList.add('active');
    modal.onclick = e => { if (e.target === modal) modal.classList.remove('active'); };

    try {
      const res = await KH.api(`/admin/loans/${id}`);
      const a   = res.data.application;
      const docs= res.data.documents || [];
      const st  = STATUS_LABELS[a.status] || { label: a.status };

      content.innerHTML = `
        <div class="modal__header">
          <h2 class="modal__title">Antrag ${a.applicationNumber}</h2>
          <button class="modal__close" onclick="document.getElementById('loanModal').classList.remove('active')">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-bottom:1.5rem;">
          <div>
            <div class="admin-modal-section">
              <h3>Kreditdetails</h3>
              <div class="admin-modal-row"><span>Kreditart</span><strong>${LOAN_LABELS[a.loanType]}</strong></div>
              <div class="admin-modal-row"><span>Betrag</span><strong>${KH.formatCurrency(a.amount)}</strong></div>
              <div class="admin-modal-row"><span>Laufzeit</span><strong>${a.duration} Monate</strong></div>
              <div class="admin-modal-row"><span>Monatsrate</span><strong>${KH.formatCurrency(a.monthlyPayment)}</strong></div>
              <div class="admin-modal-row"><span>Zinssatz</span><strong>${a.interestRate}% p.a.</strong></div>
              <div class="admin-modal-row"><span>Einkommen</span><strong>${KH.formatCurrency(a.monthlyIncome)}/Monat</strong></div>
            </div>
          </div>
          <div>
            <div class="admin-modal-section">
              <h3>Antragsteller</h3>
              <div class="admin-modal-row"><span>Name</span><strong>${a.applicantData?.firstName} ${a.applicantData?.lastName}</strong></div>
              <div class="admin-modal-row"><span>E-Mail</span><strong>${a.applicantData?.email}</strong></div>
              <div class="admin-modal-row"><span>Telefon</span><strong>${a.applicantData?.phone || '—'}</strong></div>
              <div class="admin-modal-row"><span>Status</span><span class="badge ${STATUS_LABELS[a.status]?.cls}">${STATUS_LABELS[a.status]?.label}</span></div>
              <div class="admin-modal-row"><span>Dokumente</span><strong>${docs.length} Datei(en)</strong></div>
            </div>
          </div>
        </div>

        <!-- Changer le statut -->
        <div class="admin-modal-section">
          <h3>Status ändern</h3>
          <div style="display:grid;gap:.75rem;">
            <div class="form-group" style="margin:0">
              <label class="form-label">Neuer Status</label>
              <select id="modalStatus" class="form-control form-select">
                ${Object.entries(STATUS_LABELS).map(([k,v]) =>
                  `<option value="${k}" ${a.status === k ? 'selected' : ''}>${v.label}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group" style="margin:0">
              <label class="form-label">Nachricht an Kunde (optional)</label>
              <textarea id="modalUserMessage" class="form-control" rows="2" placeholder="z.B. Bitte reichen Sie Ihre aktuellen Gehaltsabrechnungen ein.">${a.userMessage || ''}</textarea>
            </div>
            <div class="form-group" style="margin:0">
              <label class="form-label">Interne Notiz (nur für Admins)</label>
              <textarea id="modalAdminNotes" class="form-control" rows="2" placeholder="Interne Bemerkungen...">${a.adminNotes || ''}</textarea>
            </div>
            <div style="display:flex;align-items:center;gap:.5rem;">
              <input type="checkbox" id="modalAllowDocs" ${a.documentsAllowed ? 'checked' : ''} style="accent-color:var(--color-accent);">
              <label for="modalAllowDocs" style="font-size:.875rem;cursor:pointer;">Dokumenten-Upload für diesen Antrag freischalten</label>
            </div>
          </div>
        </div>

        <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem;">
          <button class="btn btn--primary" onclick="Admin.saveStatus('${a._id}')">Speichern</button>
          <button class="btn btn--secondary" onclick="document.getElementById('loanModal').classList.remove('active')">Abbrechen</button>
        </div>`;
    } catch (err) {
      content.innerHTML = '<div class="alert alert--error">Fehler beim Laden.</div>';
    }
  },

  async saveStatus(id) {
    const status      = document.getElementById('modalStatus')?.value;
    const userMessage = document.getElementById('modalUserMessage')?.value?.trim();
    const adminNotes  = document.getElementById('modalAdminNotes')?.value?.trim();
    const allowDocs   = document.getElementById('modalAllowDocs')?.checked;

    try {
      await KH.api(`/admin/loans/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, userMessage, adminNotes })
      });

      if (allowDocs) {
        await KH.api(`/admin/loans/${id}/allow-documents`, {
          method: 'PATCH',
          body: JSON.stringify({ documentsAllowed: true })
        });
      }

      document.getElementById('loanModal')?.classList.remove('active');
      KH.Toast.success('Status erfolgreich aktualisiert');
      this.fetchLoans();
      this.loadDashboard();
    } catch (err) {
      KH.Toast.error(err.message || 'Fehler beim Speichern');
    }
  },

  // ─── Utilisateurs ─────────────────────────────────────────────────────────────
  async loadUsers() {
    const searchInput = document.getElementById('userSearch');
    if (searchInput && !searchInput.dataset.initialized) {
      searchInput.dataset.initialized = 'true';
      let timer;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          this.userSearch = searchInput.value;
          this.userPage = 1;
          this.fetchUsers();
        }, 400);
      });
    }
    this.fetchUsers();
  },

  async fetchUsers() {
    try {
      const params = new URLSearchParams({ page: this.userPage, limit: 15, search: this.userSearch });
      const res    = await KH.api(`/admin/users?${params}`);
      const users  = res.data.users || [];
      const tbody  = document.getElementById('adminUsersTable');
      if (!tbody) return;

      tbody.innerHTML = users.length ? users.map(u => `
        <tr>
          <td><strong>${u.firstName} ${u.lastName}</strong></td>
          <td>${u.email}</td>
          <td>${u.phone || '—'}</td>
          <td><span class="badge ${u.role === 'admin' ? 'badge--info' : 'badge--neutral'}">${u.role === 'admin' ? 'Admin' : 'Benutzer'}</span></td>
          <td>${KH.formatDate(u.createdAt)}</td>
          <td><span class="badge ${u.isActive ? 'badge--success' : 'badge--error'}">${u.isActive ? 'Aktiv' : 'Inaktiv'}</span></td>
          <td>
            <div class="admin-table-actions">
              <button class="admin-action-btn admin-action-btn--primary" onclick="Admin.openUserModal('${u._id}')">Details</button>
              ${u.isActive
                ? `<button class="admin-action-btn admin-action-btn--danger" onclick="Admin.toggleUser('${u._id}', false)">Sperren</button>`
                : `<button class="admin-action-btn admin-action-btn--success" onclick="Admin.toggleUser('${u._id}', true)">Freischalten</button>`
              }
            </div>
          </td>
        </tr>`) .join('')
        : `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--color-mid-gray);">Keine Benutzer gefunden</td></tr>`;

      this.renderPagination('usersPagination', res.pages, this.userPage, p => { this.userPage = p; this.fetchUsers(); });
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Benutzer');
    }
  },

  async openUserModal(id) {
    const modal   = document.getElementById('userModal');
    const content = document.getElementById('userModalContent');
    if (!modal || !content) return;
    content.innerHTML = '<div style="text-align:center;padding:2rem;"><div class="loader" style="margin:0 auto;"></div></div>';
    modal.classList.add('active');
    modal.onclick = e => { if (e.target === modal) modal.classList.remove('active'); };

    try {
      const res  = await KH.api(`/admin/users/${id}`);
      const user = res.data.user;
      const apps = res.data.applications || [];

      content.innerHTML = `
        <div class="modal__header">
          <h2 class="modal__title">${user.firstName} ${user.lastName}</h2>
          <button class="modal__close" onclick="document.getElementById('userModal').classList.remove('active')">✕</button>
        </div>
        <div class="admin-modal-section">
          <h3>Benutzerdaten</h3>
          <div class="admin-modal-row"><span>E-Mail</span><strong>${user.email}</strong></div>
          <div class="admin-modal-row"><span>Telefon</span><strong>${user.phone || '—'}</strong></div>
          <div class="admin-modal-row"><span>Registriert</span><strong>${KH.formatDate(user.createdAt)}</strong></div>
          <div class="admin-modal-row"><span>Rolle</span><span class="badge ${user.role === 'admin' ? 'badge--info' : 'badge--neutral'}">${user.role}</span></div>
          <div class="admin-modal-row"><span>Status</span><span class="badge ${user.isActive ? 'badge--success' : 'badge--error'}">${user.isActive ? 'Aktiv' : 'Inaktiv'}</span></div>
          <div class="admin-modal-row"><span>Anträge</span><strong>${apps.length}</strong></div>
        </div>
        ${apps.length ? `
          <div class="admin-modal-section">
            <h3>Kreditanträge</h3>
            ${apps.map(a => {
              const st = STATUS_LABELS[a.status] || { label: a.status, cls: 'badge--neutral' };
              return `<div class="admin-modal-row">
                <span><code style="font-size:.75rem">${a.applicationNumber}</code> — ${LOAN_LABELS[a.loanType]}</span>
                <span class="badge ${st.cls}">${st.label}</span>
              </div>`;
            }).join('')}
          </div>` : ''}
        <button class="btn btn--secondary" onclick="document.getElementById('userModal').classList.remove('active')">Schließen</button>`;
    } catch {
      content.innerHTML = '<div class="alert alert--error">Fehler beim Laden.</div>';
    }
  },

  async toggleUser(id, isActive) {
    const label = isActive ? 'freischalten' : 'sperren';
    if (!confirm(`Möchten Sie diesen Benutzer wirklich ${label}?`)) return;
    try {
      await KH.api(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive })
      });
      KH.Toast.success(`Benutzer erfolgreich ${isActive ? 'freigeschaltet' : 'gesperrt'}`);
      this.fetchUsers();
    } catch (err) {
      KH.Toast.error(err.message);
    }
  },

  // ─── Contenu CMS ──────────────────────────────────────────────────────────────
  async loadContent() {
    try {
      const res      = await KH.api('/admin/content?category=general');
      const contents = res.data.contents || [];
      const grid     = document.getElementById('cmsContentGrid');
      if (!grid) return;

      const cats = [...new Set(contents.map(c => c.category))];
      grid.innerHTML = cats.map(cat => `
        <div style="grid-column:1/-1;margin-top:1rem;">
          <h3 style="font-size:.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--color-mid-gray);margin-bottom:.75rem;">${cat.toUpperCase()}</h3>
        </div>
        ${contents.filter(c => c.category === cat).map(c => `
          <div class="admin-cms-item">
            <div class="admin-cms-item__label">${c.label}</div>
            <div class="admin-cms-item__edit">
              <input type="text" class="form-control" value="${c.value}" id="cms_${c.key}"
                style="font-size:.875rem;">
              <button class="btn btn--primary btn--sm" onclick="Admin.saveContent('${c.key}')">
                Speichern
              </button>
            </div>
          </div>`).join('')}`).join('');
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Inhalte');
    }
  },

  async saveContent(key) {
    const input = document.getElementById(`cms_${key}`);
    if (!input) return;
    try {
      await KH.api(`/admin/content/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ value: input.value.trim() })
      });
      KH.Toast.success('Inhalt gespeichert');
    } catch (err) {
      KH.Toast.error(err.message);
    }
  },

  // ─── Zinssätze ────────────────────────────────────────────────────────────────
  async loadRates() {
    try {
      const res  = await KH.api('/admin/content?category=rates');
      const rates= res.data.contents || [];
      const form = document.getElementById('ratesForm');
      if (!form) return;

      const rateNames = {
        rate_personal: 'Privatkredit', rate_real_estate: 'Immobilienkredit',
        rate_auto: 'Autokredit', rate_mortgage: 'Hypothekenkredit',
        rate_debt_consolidation: 'Kreditumschuldung'
      };

      form.innerHTML = rates.filter(r => rateNames[r.key]).map(r => `
        <div style="display:grid;grid-template-columns:200px 1fr auto;align-items:center;gap:1rem;margin-bottom:1rem;padding-bottom:1rem;border-bottom:1px solid var(--color-light-gray);">
          <div>
            <div style="font-weight:600;font-size:.875rem;">${rateNames[r.key]}</div>
            <div style="font-size:.75rem;color:var(--color-mid-gray);">Effektivzins p.a.</div>
          </div>
          <div style="display:flex;align-items:center;gap:.5rem;">
            <input type="number" step="0.1" min="0.1" max="30" class="form-control"
              value="${r.value}" id="rate_${r.key}" style="max-width:120px;">
            <span style="color:var(--color-mid-gray);font-size:.875rem;">% p.a.</span>
          </div>
          <button class="btn btn--primary btn--sm" onclick="Admin.saveRate('${r.key}')">Speichern</button>
        </div>`).join('');
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Zinssätze');
    }
  },

  async saveRate(key) {
    const input = document.getElementById(`rate_${key}`);
    if (!input) return;
    const value = parseFloat(input.value);
    if (isNaN(value) || value < 0.1 || value > 30) {
      KH.Toast.warning('Ungültiger Zinssatz (0,1% – 30%)');
      return;
    }
    try {
      await KH.api(`/admin/content/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ value })
      });
      KH.Toast.success('Zinssatz aktualisiert');
    } catch (err) {
      KH.Toast.error(err.message);
    }
  },

  // ─── Pagination ───────────────────────────────────────────────────────────────
  renderPagination(containerId, totalPages, currentPage, onPageChange) {
    const container = document.getElementById(containerId);
    if (!container || totalPages <= 1) { if (container) container.innerHTML = ''; return; }

    const pages = [];
    for (let i = 1; i <= Math.min(totalPages, 7); i++) pages.push(i);

    container.innerHTML = [
      `<button class="admin-page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="(${onPageChange.toString()})(${currentPage - 1})">‹</button>`,
      ...pages.map(p => `<button class="admin-page-btn ${p === currentPage ? 'active' : ''}" onclick="(${onPageChange.toString()})(${p})">${p}</button>`),
      `<button class="admin-page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="(${onPageChange.toString()})(${currentPage + 1})">›</button>`
    ].join('');
  }
};

window.Admin = Admin;
