// js/dashboard.js - Tableau de bord utilisateur

document.addEventListener('DOMContentLoaded', () => {
  if (!KH.Auth.isLogged()) {
    window.location.href = 'auth.html?redirect=dashboard.html';
    return;
  }
  Dashboard.init();
});

const STATUS_LABELS = {
  pending:             { label: 'Ausstehend',            cls: 'badge--pending' },
  under_review:        { label: 'In Prüfung',            cls: 'badge--info' },
  accepted:            { label: 'Akzeptiert',            cls: 'badge--success' },
  rejected:            { label: 'Abgelehnt',             cls: 'badge--error' },
  documents_requested: { label: 'Dokumente angefordert', cls: 'badge--warning' },
  documents_received:  { label: 'Dokumente erhalten',    cls: 'badge--info' },
  completed:           { label: 'Abgeschlossen',         cls: 'badge--success' },
};

const LOAN_LABELS = {
  personal:           'Privatkredit',
  real_estate:        'Immobilienkredit',
  auto:               'Autokredit',
  mortgage:           'Hypothekenkredit',
  debt_consolidation: 'Kreditumschuldung',
};

const DOC_LABELS = {
  identity:      '🪪 Personalausweis',
  tax_notice:    '📄 Steuerbescheid',
  payslip:       '💰 Gehaltsabrechnung',
  balance_sheet: '📊 Bilanz',
  other:         '📎 Sonstiges',
};

const Dashboard = {
  applications: [],
  currentAppId: null,

  init() {
    this.loadUser();
    this.initNav();
    this.initSidebar();
    this.loadSection('overview');
  },

  loadUser() {
    const user = KH.Auth.getUser();
    if (!user) return;
    const initials = (user.firstName[0] + user.lastName[0]).toUpperCase();
    const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    s('dashAvatar',   initials);
    s('dashUserName', `${user.firstName} ${user.lastName}`);
    s('dashUserEmail', user.email);
    s('dashTopName',  user.firstName);
    s('welcomeName',  user.firstName);
  },

  initNav() {
    document.querySelectorAll('.dash-nav__link').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const sec = link.dataset.section;
        if (sec) this.loadSection(sec);
      });
    });
    document.getElementById('seeAllLoans')?.addEventListener('click', () => this.loadSection('loans'));
  },

  initSidebar() {
    const sidebar = document.getElementById('dashSidebar');
    document.getElementById('sidebarToggle')?.addEventListener('click', () => sidebar?.classList.add('open'));
    document.getElementById('sidebarClose')?.addEventListener('click',  () => sidebar?.classList.remove('open'));
    document.addEventListener('click', e => {
      if (sidebar?.classList.contains('open') &&
          !sidebar.contains(e.target) &&
          e.target !== document.getElementById('sidebarToggle')) {
        sidebar.classList.remove('open');
      }
    });
  },

  loadSection(name) {
    document.querySelectorAll('.dash-section').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.dash-nav__link').forEach(l =>
      l.classList.toggle('active', l.dataset.section === name));

    const map = {
      overview: 'sectionOverview', loans: 'sectionLoans',
      documents: 'sectionDocuments', profile: 'sectionProfile', security: 'sectionSecurity'
    };
    const titles = {
      overview: 'Übersicht', loans: 'Meine Anträge',
      documents: 'Dokumente', profile: 'Mein Profil', security: 'Sicherheit'
    };

    const el = document.getElementById(map[name]);
    if (el) el.style.display = 'block';
    const titleEl = document.getElementById('sectionTitle');
    if (titleEl) titleEl.textContent = titles[name] || name;
    document.getElementById('dashSidebar')?.classList.remove('open');

    switch (name) {
      case 'overview':  this.loadOverview();  break;
      case 'loans':     this.loadLoans();     break;
      case 'documents': this.loadDocuments(); break;
      case 'profile':   this.loadProfile();   break;
      case 'security':  this.initSecurity();  break;
    }
  },

  // ─── Overview ────────────────────────────────────────────────────────────────
  async loadOverview() {
    try {
      const res  = await KH.api('/loans?limit=5');
      const apps = res.data.applications || [];
      this.applications = apps;

      const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      s('statTotal',    res.total || 0);
      s('statPending',  apps.filter(a => ['pending','under_review'].includes(a.status)).length);
      s('statAccepted', apps.filter(a => a.status === 'accepted').length);
      s('statDocs',     apps.filter(a => a.documentsAllowed).length);
      s('loansCount',   res.total || 0);

      const tbody = document.getElementById('recentTableBody');
      if (!tbody) return;

      if (!apps.length) {
        document.getElementById('noRecentLoans')?.style &&
          (document.getElementById('noRecentLoans').style.display = 'block');
        return;
      }

      tbody.innerHTML = apps.map(a => {
        const st = STATUS_LABELS[a.status] || { label: a.status, cls: 'badge--neutral' };
        return `<tr>
          <td><code style="font-size:.75rem;background:var(--color-off-white);padding:2px 6px;border-radius:4px;">${a.applicationNumber}</code></td>
          <td>${LOAN_LABELS[a.loanType] || a.loanType}</td>
          <td><strong>${KH.formatCurrency(a.amount)}</strong></td>
          <td><span class="badge ${st.cls}">${st.label}</span></td>
          <td>${KH.formatDate(a.createdAt)}</td>
          <td><button class="btn btn--secondary btn--sm" onclick="Dashboard.openLoanDetail('${a._id}')">Details</button></td>
        </tr>`;
      }).join('');

      // Alerte action requise
      const actionBox = document.getElementById('actionRequired');
      const actionApp = apps.find(a => a.documentsAllowed && a.status !== 'documents_received');
      if (actionBox && actionApp) {
        actionBox.style.display = 'block';
        actionBox.innerHTML = `
          <div style="display:flex;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
            <div style="font-size:2rem;">📋</div>
            <div style="flex:1">
              <strong style="color:var(--color-primary);display:block;margin-bottom:.25rem;">Aktion erforderlich!</strong>
              <p style="color:var(--color-mid-gray);font-size:.875rem;margin-bottom:.75rem;">
                Ihr Antrag <strong>${actionApp.applicationNumber}</strong> wurde genehmigt. Bitte laden Sie jetzt Ihre Dokumente hoch.
              </p>
              <button class="btn btn--primary btn--sm" onclick="Dashboard.loadSection('documents')">
                Dokumente hochladen →
              </button>
            </div>
          </div>`;
      }
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Übersicht');
    }
  },

  // ─── Toutes les demandes ──────────────────────────────────────────────────────
  async loadLoans() {
    try {
      const res  = await KH.api('/loans?limit=50');
      const apps = res.data.applications || [];
      const tbody = document.getElementById('allLoansTableBody');
      if (!tbody) return;

      if (!apps.length) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:2rem;color:var(--color-mid-gray);">
          Noch keine Anträge vorhanden.
          <a href="application.html" style="color:var(--color-accent)">Jetzt beantragen →</a>
        </td></tr>`;
        return;
      }

      tbody.innerHTML = apps.map(a => {
        const st = STATUS_LABELS[a.status] || { label: a.status, cls: 'badge--neutral' };
        return `<tr>
          <td><code style="font-size:.75rem;background:var(--color-off-white);padding:2px 6px;border-radius:4px;">${a.applicationNumber}</code></td>
          <td>${LOAN_LABELS[a.loanType] || a.loanType}</td>
          <td><strong>${KH.formatCurrency(a.amount)}</strong></td>
          <td>${a.duration} Mon.</td>
          <td>${KH.formatCurrency(a.monthlyPayment)}</td>
          <td><span class="badge ${st.cls}">${st.label}</span></td>
          <td>${KH.formatDate(a.createdAt)}</td>
          <td><button class="btn btn--secondary btn--sm" onclick="Dashboard.openLoanDetail('${a._id}')">Details</button></td>
        </tr>`;
      }).join('');
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Anträge');
    }
  },

  // ─── Détail modal ─────────────────────────────────────────────────────────────
  async openLoanDetail(id) {
    const modal   = document.getElementById('loanDetailModal');
    const content = document.getElementById('loanDetailContent');
    if (!modal || !content) return;
    content.innerHTML = '<div style="text-align:center;padding:2rem;"><div class="loader" style="margin:0 auto;"></div></div>';
    modal.classList.add('active');

    try {
      const res = await KH.api(`/loans/${id}`);
      const a   = res.data.application;
      const st  = STATUS_LABELS[a.status] || { label: a.status, cls: 'badge--neutral' };
      const canUpload = a.documentsAllowed && !['rejected','completed'].includes(a.status);

      content.innerHTML = `
        <div class="modal__header">
          <h2 class="modal__title">Antrag ${a.applicationNumber}</h2>
          <button class="modal__close" onclick="document.getElementById('loanDetailModal').classList.remove('active')">✕</button>
        </div>
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:1.5rem;">
          <span class="badge ${st.cls}">${st.label}</span>
          <span style="font-size:.8rem;color:var(--color-mid-gray);">Eingereicht: ${KH.formatDate(a.createdAt)}</span>
        </div>
        ${a.userMessage ? `<div class="alert alert--info" style="margin-bottom:1.5rem;"><span>💬</span><div><strong>Nachricht von KreditHaus:</strong><br>${a.userMessage}</div></div>` : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem .75rem;margin-bottom:1.5rem;font-size:.875rem;">
          <div style="color:var(--color-mid-gray)">Kreditart</div><div><strong>${LOAN_LABELS[a.loanType]}</strong></div>
          <div style="color:var(--color-mid-gray)">Betrag</div><div><strong>${KH.formatCurrency(a.amount)}</strong></div>
          <div style="color:var(--color-mid-gray)">Laufzeit</div><div><strong>${a.duration} Monate</strong></div>
          <div style="color:var(--color-mid-gray)">Monatsrate</div><div><strong>${KH.formatCurrency(a.monthlyPayment)}</strong></div>
          <div style="color:var(--color-mid-gray)">Zinssatz</div><div><strong>${a.interestRate}% p.a.</strong></div>
          ${a.purpose ? `<div style="color:var(--color-mid-gray)">Verwendungszweck</div><div>${a.purpose}</div>` : ''}
        </div>
        <div style="display:flex;gap:.75rem;flex-wrap:wrap;">
          ${canUpload ? `<button class="btn btn--primary" onclick="document.getElementById('loanDetailModal').classList.remove('active');Dashboard.loadSection('documents')">📁 Dokumente hochladen</button>` : ''}
          <button class="btn btn--secondary" onclick="document.getElementById('loanDetailModal').classList.remove('active')">Schließen</button>
        </div>`;
    } catch {
      content.innerHTML = '<div class="alert alert--error">Fehler beim Laden der Details.</div>';
    }

    modal.onclick = e => { if (e.target === modal) modal.classList.remove('active'); };
  },

  // ─── Documents ────────────────────────────────────────────────────────────────
  async loadDocuments() {
    const select = document.getElementById('docApplicationSelect');
    if (!select || select.dataset.initialized) return;
    select.dataset.initialized = 'true';

    try {
      const res  = await KH.api('/loans?limit=50');
      const apps = res.data.applications || [];
      select.innerHTML = '<option value="">Antrag wählen...</option>' +
        apps.map(a => {
          const st = STATUS_LABELS[a.status] || { label: a.status };
          return `<option value="${a._id}" data-allowed="${a.documentsAllowed}">
            ${a.applicationNumber} — ${LOAN_LABELS[a.loanType]} (${st.label})
          </option>`;
        }).join('');

      select.addEventListener('change', () => {
        const opt     = select.options[select.selectedIndex];
        const allowed = opt.dataset.allowed === 'true';
        const upload  = document.getElementById('docUploadArea');
        const restrict= document.getElementById('docRestricted');
        const existing= document.getElementById('existingDocs');

        if (!select.value) {
          [upload, restrict, existing].forEach(el => el && (el.style.display = 'none'));
          return;
        }

        this.currentAppId = select.value;

        if (allowed) {
          upload?.style   && (upload.style.display   = 'block');
          restrict?.style && (restrict.style.display = 'none');
          this.loadExistingDocs(select.value);
          this.initDocUpload();
        } else {
          upload?.style   && (upload.style.display   = 'none');
          restrict?.style && (restrict.style.display = 'block');
          existing?.style && (existing.style.display = 'none');
        }
      });
    } catch (err) {
      KH.Toast.error('Fehler beim Laden der Anträge');
    }
  },

  async loadExistingDocs(appId) {
    const container = document.getElementById('existingDocs');
    const list      = document.getElementById('docsList');
    if (!container || !list) return;

    try {
      const res  = await KH.api(`/loans/${appId}/documents`);
      const docs = res.data.documents || [];
      if (!docs.length) { container.style.display = 'none'; return; }

      container.style.display = 'block';
      list.innerHTML = docs.map(d => {
        const vBadge = d.verificationStatus === 'approved'
          ? '<span class="badge badge--success">Genehmigt</span>'
          : d.verificationStatus === 'rejected'
          ? '<span class="badge badge--error">Abgelehnt</span>'
          : '<span class="badge badge--pending">In Prüfung</span>';
        return `<div class="doc-list-item">
          <div class="doc-list-item__icon">${d.mimeType === 'application/pdf' ? '📄' : '🖼'}</div>
          <div class="doc-list-item__info">
            <div class="doc-list-item__name">${DOC_LABELS[d.documentType] || d.documentType}</div>
            <div class="doc-list-item__meta">${d.originalName} · ${(d.fileSize/1024).toFixed(0)} KB · ${KH.formatDate(d.createdAt)}</div>
          </div>
          ${vBadge}
        </div>`;
      }).join('');
    } catch {}
  },

  initDocUpload() {
    const btn = document.getElementById('uploadDocsBtn');
    if (!btn || btn.dataset.initialized) return;
    btn.dataset.initialized = 'true';

    document.querySelectorAll('.doc-file-input').forEach(input => {
      input.addEventListener('change', () => {
        const key     = input.dataset.type.replace(/_([a-z])/g, (_, l) => l.toUpperCase()).replace(/^(.)/, c => c.toUpperCase());
        const statusEl= document.getElementById(`docStatus${key}`);
        const names   = Array.from(input.files).map(f => f.name).join(', ');
        if (statusEl && names) statusEl.innerHTML = `<span style="color:var(--color-success);font-size:.75rem;">✅ ${names}</span>`;
      });
    });

    btn.addEventListener('click', async () => {
      if (!this.currentAppId) { KH.Toast.warning('Bitte wählen Sie einen Antrag aus'); return; }

      const fd = new FormData();
      let count = 0;
      document.querySelectorAll('.doc-file-input').forEach(input => {
        Array.from(input.files).forEach(file => {
          fd.append('documents', file);
          fd.append('documentTypes', input.dataset.type);
          count++;
        });
      });

      if (!count) { KH.Toast.warning('Bitte wählen Sie mindestens eine Datei aus'); return; }

      btn.disabled = true;
      btn.textContent = 'Wird hochgeladen...';

      try {
        const token = KH.Auth.getToken();
        const res   = await fetch(`http://localhost:5000/api/loans/${this.currentAppId}/documents`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: fd
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Upload fehlgeschlagen');

        KH.Toast.success(`${count} Dokument(e) erfolgreich hochgeladen`);
        this.loadExistingDocs(this.currentAppId);
        document.querySelectorAll('.doc-file-input').forEach(i => { i.value = ''; });
        document.querySelectorAll('[id^="docStatus"]').forEach(s => { s.innerHTML = ''; });
      } catch (err) {
        KH.Toast.error(err.message || 'Fehler beim Hochladen');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Dokumente einreichen';
      }
    });
  },

  // ─── Profil ───────────────────────────────────────────────────────────────────
  loadProfile() {
    const user = KH.Auth.getUser();
    if (!user) return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    set('profileFirstName', user.firstName);
    set('profileLastName',  user.lastName);
    set('profileEmail',     user.email);
    set('profilePhone',     user.phone);
    if (user.dateOfBirth) set('profileDob', new Date(user.dateOfBirth).toISOString().split('T')[0]);
    if (user.address) {
      set('profileStreet', user.address.street);
      set('profilePostal', user.address.postalCode);
      set('profileCity',   user.address.city);
    }

    const form = document.getElementById('profileForm');
    if (!form || form.dataset.initialized) return;
    form.dataset.initialized = 'true';

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const alertEl = document.getElementById('profileAlert');
      try {
        const res = await KH.api('/auth/update-profile', {
          method: 'PATCH',
          body: JSON.stringify({
            firstName: document.getElementById('profileFirstName')?.value?.trim(),
            lastName:  document.getElementById('profileLastName')?.value?.trim(),
            phone:     document.getElementById('profilePhone')?.value?.trim(),
            dateOfBirth: document.getElementById('profileDob')?.value,
            address: {
              street:     document.getElementById('profileStreet')?.value?.trim(),
              postalCode: document.getElementById('profilePostal')?.value?.trim(),
              city:       document.getElementById('profileCity')?.value?.trim(),
              country:    'Deutschland'
            }
          })
        });
        KH.Auth.setUser(res.data.user);
        this.loadUser();
        KH.Toast.success('Profil erfolgreich gespeichert');
        if (alertEl) alertEl.innerHTML = '<div class="alert alert--success">✅ Profil gespeichert</div>';
      } catch (err) {
        if (alertEl) alertEl.innerHTML = `<div class="alert alert--error">❌ ${err.message}</div>`;
      }
    });
  },

  // ─── Sécurité ─────────────────────────────────────────────────────────────────
  initSecurity() {
    const form = document.getElementById('passwordForm');
    if (!form || form.dataset.initialized) return;
    form.dataset.initialized = 'true';

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const alertEl = document.getElementById('passwordAlert');
      const current = document.getElementById('currentPassword')?.value;
      const newPass = document.getElementById('newPassword')?.value;
      const confirm = document.getElementById('confirmNewPassword')?.value;

      if (newPass !== confirm) {
        if (alertEl) alertEl.innerHTML = '<div class="alert alert--error">Die Passwörter stimmen nicht überein</div>';
        return;
      }
      try {
        await KH.api('/auth/update-password', {
          method: 'PATCH',
          body: JSON.stringify({ currentPassword: current, newPassword: newPass })
        });
        KH.Toast.success('Passwort erfolgreich geändert');
        form.reset();
        if (alertEl) alertEl.innerHTML = '<div class="alert alert--success">✅ Passwort geändert</div>';
      } catch (err) {
        if (alertEl) alertEl.innerHTML = `<div class="alert alert--error">❌ ${err.message}</div>`;
      }
    });
  }
};

// Exposition globale pour les onclick inline
window.Dashboard = Dashboard;
