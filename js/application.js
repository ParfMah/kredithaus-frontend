// js/application.js - Formulaire de demande de prêt multi-étapes

// ─── Taux par type ─────────────────────────────────────────────────────────────
const APP_RATES = {
  personal:           6.9,
  real_estate:        3.8,
  auto:               4.9,
  mortgage:           3.5,
  debt_consolidation: 5.9
};

const APP_LABELS = {
  personal:           'Privatkredit',
  real_estate:        'Immobilienkredit',
  auto:               'Autokredit',
  mortgage:           'Hypothekenkredit',
  debt_consolidation: 'Kreditumschuldung'
};

const EMP_LABELS = {
  employed:     'Angestellt',
  self_employed:'Selbstständig',
  civil_servant:'Beamter/Beamtin',
  retired:      'Rentner/Rentnerin',
  unemployed:   'Arbeitssuchend',
  student:      'Student/Studentin'
};

// ─── État du formulaire ────────────────────────────────────────────────────────
const AppState = {
  currentStep: 1,
  totalSteps:  4,
  data: {
    loanType:       'personal',
    amount:         '',
    duration:       '36',
    purpose:        '',
    firstName:      '',
    lastName:       '',
    email:          '',
    phone:          '',
    dob:            '',
    street:         '',
    postalCode:     '',
    city:           '',
    employmentStatus: '',
    monthlyIncome:  '',
    existingLoans:  false,
    existingLoansAmount: '',
    additionalInfo: ''
  }
};

// ─── Calcul PMT ────────────────────────────────────────────────────────────────
const calcPMT = (amount, annualRate, months) => {
  const r = annualRate / 100 / 12;
  if (r === 0) return amount / months;
  return amount * r / (1 - Math.pow(1 + r, -months));
};

// ─── Initialisation ────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Vérification connexion
  if (!KH.Auth.isLogged()) {
    document.getElementById('loginRequired').style.display = 'block';
    document.getElementById('applicationForm').style.display = 'none';
    return;
  }

  document.getElementById('loginRequired').style.display = 'none';
  document.getElementById('applicationForm').style.display = 'block';

  // Pré-remplissage depuis profil utilisateur
  AppForm.prefillFromUser();

  // Pré-remplissage depuis URL
  AppForm.prefillFromURL();

  // Initialisation des listeners
  AppForm.initListeners();

  // Mise à jour initiale de la sidebar
  AppForm.updateSidebar();
});

// ─── Logique formulaire ────────────────────────────────────────────────────────
const AppForm = {

  // Pré-remplissage depuis le profil JWT
  prefillFromUser: () => {
    const user = KH.Auth.getUser();
    if (!user) return;

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    };

    set('appFirstName', user.firstName);
    set('appLastName',  user.lastName);
    set('appEmail',     user.email);
    set('appPhone',     user.phone || '');

    if (user.dateOfBirth) {
      const dob = new Date(user.dateOfBirth);
      set('appDob', dob.toISOString().split('T')[0]);
    }
    if (user.address) {
      set('appStreet',  user.address.street);
      set('appPostal',  user.address.postalCode);
      set('appCity',    user.address.city);
    }

    // Mise à jour de l'état
    AppState.data.firstName = user.firstName || '';
    AppState.data.lastName  = user.lastName  || '';
    AppState.data.email     = user.email     || '';
  },

  // Pré-remplissage depuis les paramètres URL
  prefillFromURL: () => {
    const params = new URLSearchParams(window.location.search);

    if (params.get('type')) {
      const type = params.get('type');
      AppState.data.loanType = type;
      const radio = document.querySelector(`input[name="loanType"][value="${type}"]`);
      if (radio) radio.checked = true;
    }
    if (params.get('amount')) {
      const el = document.getElementById('appAmount');
      if (el) el.value = params.get('amount');
      AppState.data.amount = params.get('amount');
    }
    if (params.get('duration')) {
      const el = document.getElementById('appDuration');
      if (el) el.value = params.get('duration');
      AppState.data.duration = params.get('duration');
    }

    AppForm.updateSidebar();
  },

  // Listeners globaux
  initListeners: () => {
    // Sélection type de prêt
    document.querySelectorAll('input[name="loanType"]').forEach(radio => {
      radio.addEventListener('change', () => {
        AppState.data.loanType = radio.value;
        AppForm.updateSidebar();
      });
    });

    // Champs étape 1
    ['appAmount', 'appDuration', 'appPurpose'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', AppForm.updateSidebar);
    });

    // Prêts existants toggle
    document.querySelectorAll('input[name="existingLoans"]').forEach(r => {
      r.addEventListener('change', () => {
        const grp = document.getElementById('existingAmountGroup');
        if (grp) grp.style.display = r.value === 'true' ? 'block' : 'none';
      });
    });

    // Navigation
    const prevBtn   = document.getElementById('appPrevBtn');
    const nextBtn   = document.getElementById('appNextBtn');
    const submitBtn = document.getElementById('appSubmitBtn');

    if (nextBtn)   nextBtn.addEventListener('click',   AppForm.nextStep);
    if (prevBtn)   prevBtn.addEventListener('click',   AppForm.prevStep);
    if (submitBtn) submitBtn.addEventListener('click', AppForm.submit);
  },

  // Mise à jour sidebar
  updateSidebar: () => {
    const type     = document.querySelector('input[name="loanType"]:checked')?.value || AppState.data.loanType;
    const amount   = parseFloat(document.getElementById('appAmount')?.value || AppState.data.amount) || 0;
    const duration = parseInt(document.getElementById('appDuration')?.value || AppState.data.duration) || 0;
    const rate     = APP_RATES[type] || 6.9;
    const monthly  = amount && duration ? calcPMT(amount, rate, duration) : 0;

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('sidebarLoanType', APP_LABELS[type] || type);
    set('sidebarAmount',   amount   ? KH.formatCurrency(amount)   : '—');
    set('sidebarDuration', duration ? duration + ' Monate'        : '—');
    set('sidebarMonthly',  monthly  ? KH.formatCurrency(monthly)  : '—');
    set('sidebarRate',     rate.toFixed(1).replace('.', ',') + '% p.a.');
  },

  // ─── Validation par étape ──────────────────────────────────────────────────
  validateStep: (step) => {
    let valid = true;

    if (step === 1) {
      const amount = document.getElementById('appAmount');
      if (amount) {
        const v = parseFloat(amount.value);
        if (!v || v < 500 || v > 500000) {
          const err = amount.parentElement.querySelector('.form-error');
          if (err) err.textContent = 'Betrag zwischen 500 € und 500.000 € eingeben';
          amount.classList.add('error');
          valid = false;
        } else {
          const err = amount.parentElement.querySelector('.form-error');
          if (err) err.textContent = '';
          amount.classList.remove('error');
        }
      }

      const duration = document.getElementById('appDuration');
      if (duration && !duration.value) {
        const err = duration.parentElement.querySelector('.form-error');
        if (err) err.textContent = 'Bitte wählen Sie eine Laufzeit';
        duration.classList.add('error');
        valid = false;
      }
    }

    if (step === 2) {
      const fields = [
        { id: 'appFirstName', rules: { required: true } },
        { id: 'appLastName',  rules: { required: true } },
        { id: 'appEmail',     rules: { required: true, email: true } },
        { id: 'appDob',       rules: { required: true } },
      ];
      fields.forEach(({ id, rules }) => {
        const el = document.getElementById(id);
        if (el && !KH.validateField(el, rules)) valid = false;
      });

      // Vérification âge minimum (18 ans)
      const dobEl = document.getElementById('appDob');
      if (dobEl && dobEl.value) {
        const dob  = new Date(dobEl.value);
        const diff = Date.now() - dob.getTime();
        const age  = Math.floor(diff / (365.25 * 24 * 3600 * 1000));
        if (age < 18) {
          const err = dobEl.parentElement.querySelector('.form-error');
          if (err) err.textContent = 'Sie müssen mindestens 18 Jahre alt sein';
          dobEl.classList.add('error');
          valid = false;
        }
      }
    }

    if (step === 3) {
      const fields = [
        { id: 'appEmployment', rules: { required: true } },
        { id: 'appIncome',     rules: { required: true, min: 0 } },
      ];
      fields.forEach(({ id, rules }) => {
        const el = document.getElementById(id);
        if (el && !KH.validateField(el, rules)) valid = false;
      });
    }

    if (step === 4) {
      const terms = document.getElementById('appTerms');
      if (terms && !terms.checked) {
        KH.Toast.warning('Bitte akzeptieren Sie die AGB und Datenschutzerklärung.');
        valid = false;
      }
    }

    return valid;
  },

  // ─── Collecte des données du formulaire ────────────────────────────────────
  collectData: () => {
    const g = (id) => document.getElementById(id)?.value?.trim() || '';

    return {
      loanType:      document.querySelector('input[name="loanType"]:checked')?.value || 'personal',
      amount:        parseFloat(g('appAmount'))   || 0,
      duration:      parseInt(g('appDuration'))   || 36,
      purpose:       g('appPurpose'),
      firstName:     g('appFirstName'),
      lastName:      g('appLastName'),
      email:         g('appEmail'),
      phone:         g('appPhone'),
      dob:           g('appDob'),
      street:        g('appStreet'),
      postalCode:    g('appPostal'),
      city:          g('appCity'),
      employmentStatus: g('appEmployment'),
      monthlyIncome: parseFloat(g('appIncome')) || 0,
      existingLoans: document.querySelector('input[name="existingLoans"]:checked')?.value === 'true',
      existingLoansAmount: parseFloat(g('appExistingAmount')) || 0,
      additionalInfo: g('appAdditional'),
    };
  },

  // ─── Rendu récapitulatif étape 4 ──────────────────────────────────────────
  renderSummary: (data) => {
    const rate    = APP_RATES[data.loanType] || 6.9;
    const monthly = calcPMT(data.amount, rate, data.duration);
    const total   = monthly * data.duration;

    const summaryEl = document.getElementById('appSummary');
    if (!summaryEl) return;

    summaryEl.innerHTML = `
      <div class="app-summary__section">
        <div class="app-summary__section-title">Kreditdetails</div>
        <div class="app-summary__row"><span>Kreditart</span><strong>${APP_LABELS[data.loanType]}</strong></div>
        <div class="app-summary__row"><span>Kreditsumme</span><strong>${KH.formatCurrency(data.amount)}</strong></div>
        <div class="app-summary__row"><span>Laufzeit</span><strong>${data.duration} Monate</strong></div>
        <div class="app-summary__row"><span>Zinssatz</span><strong>${rate.toFixed(1).replace('.',',')}% p.a.</strong></div>
        ${data.purpose ? `<div class="app-summary__row"><span>Verwendungszweck</span><strong>${data.purpose}</strong></div>` : ''}
      </div>

      <div class="app-summary__section">
        <div class="app-summary__section-title">Persönliche Daten</div>
        <div class="app-summary__row"><span>Name</span><strong>${data.firstName} ${data.lastName}</strong></div>
        <div class="app-summary__row"><span>E-Mail</span><strong>${data.email}</strong></div>
        ${data.phone ? `<div class="app-summary__row"><span>Telefon</span><strong>${data.phone}</strong></div>` : ''}
        ${data.dob   ? `<div class="app-summary__row"><span>Geburtsdatum</span><strong>${KH.formatDate(data.dob)}</strong></div>` : ''}
        ${data.city  ? `<div class="app-summary__row"><span>Wohnort</span><strong>${data.postalCode} ${data.city}</strong></div>` : ''}
      </div>

      <div class="app-summary__section">
        <div class="app-summary__section-title">Finanzielle Situation</div>
        <div class="app-summary__row"><span>Beschäftigungsstatus</span><strong>${EMP_LABELS[data.employmentStatus] || data.employmentStatus}</strong></div>
        <div class="app-summary__row"><span>Monatseinkommen</span><strong>${KH.formatCurrency(data.monthlyIncome)}</strong></div>
        <div class="app-summary__row"><span>Bestehende Kredite</span><strong>${data.existingLoans ? 'Ja' : 'Nein'}</strong></div>
      </div>

      <div class="app-summary__total">
        <span>Monatliche Rate</span>
        <strong>${KH.formatCurrency(monthly)}</strong>
      </div>
      <div style="text-align:center;margin-top:.75rem;font-size:.8rem;color:var(--color-mid-gray);">
        Gesamtbetrag: ${KH.formatCurrency(total)} · Zinsen gesamt: ${KH.formatCurrency(total - data.amount)}
      </div>`;
  },

  // ─── Navigation étapes ─────────────────────────────────────────────────────
  nextStep: () => {
    if (!AppForm.validateStep(AppState.currentStep)) return;

    if (AppState.currentStep === 3) {
      const data = AppForm.collectData();
      AppForm.renderSummary(data);
    }

    AppState.currentStep++;
    AppForm.goToStep(AppState.currentStep);
  },

  prevStep: () => {
    AppState.currentStep--;
    AppForm.goToStep(AppState.currentStep);
  },

  goToStep: (step) => {
    // Masquer toutes les étapes
    for (let i = 1; i <= AppState.totalSteps; i++) {
      const el = document.getElementById(`step${i}`);
      if (el) el.style.display = i === step ? 'block' : 'none';
    }

    // Indicateur de progression
    document.querySelectorAll('.app-progress__step').forEach((el, i) => {
      const n = i + 1;
      el.classList.remove('active', 'completed');
      if (n < step)  el.classList.add('completed');
      if (n === step) el.classList.add('active');
    });

    document.querySelectorAll('.app-progress__line').forEach((el, i) => {
      el.classList.toggle('completed', i + 1 < step);
    });

    // Boutons
    const prevBtn   = document.getElementById('appPrevBtn');
    const nextBtn   = document.getElementById('appNextBtn');
    const submitBtn = document.getElementById('appSubmitBtn');

    if (prevBtn)   prevBtn.style.display   = step > 1 ? 'inline-flex' : 'none';
    if (nextBtn)   nextBtn.style.display   = step < AppState.totalSteps ? 'inline-flex' : 'none';
    if (submitBtn) submitBtn.style.display = step === AppState.totalSteps ? 'inline-flex' : 'none';

    // Titre de la section dans la topbar
    const titles = ['Kreditart wählen', 'Persönliche Daten', 'Finanzielle Situation', 'Überprüfen & Einreichen'];
    const stepTitle = document.querySelector('.app-step__title');
    if (stepTitle && titles[step - 1]) stepTitle.textContent = titles[step - 1];

    // Scroll vers le haut du formulaire
    document.getElementById('applicationForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // ─── Soumission finale ─────────────────────────────────────────────────────
  submit: async () => {
    if (!AppForm.validateStep(4)) return;

    const data    = AppForm.collectData();
    const btn     = document.getElementById('appSubmitBtn');

    btn.disabled    = true;
    btn.textContent = 'Wird eingereicht...';

    try {
      const response = await KH.api('/loans', {
        method: 'POST',
        body: JSON.stringify(data)
      });

      // Succès
      document.getElementById('appSuccess').style.display   = 'block';
      document.querySelector('.app-form-main > .app-step')?.style.display === '';

      // Masquer toutes les étapes et boutons
      for (let i = 1; i <= 4; i++) {
        const el = document.getElementById(`step${i}`);
        if (el) el.style.display = 'none';
      }
      document.getElementById('appPrevBtn').style.display   = 'none';
      document.getElementById('appNextBtn').style.display   = 'none';
      document.getElementById('appSubmitBtn').style.display = 'none';

      // Afficher numéro de dossier
      const numEl = document.getElementById('appSuccessNumber');
      if (numEl && response.data?.application?.applicationNumber) {
        numEl.textContent = `📋 Ihr Dossiernummer: ${response.data.application.applicationNumber}`;
      }

      // Indicateur progression → tout complété
      document.querySelectorAll('.app-progress__step').forEach(el => {
        el.classList.add('completed');
        el.classList.remove('active');
      });

      KH.Toast.success('Ihr Kreditantrag wurde erfolgreich eingereicht!');

    } catch (err) {
      KH.Toast.error(err.message || 'Fehler beim Einreichen des Antrags. Bitte versuchen Sie es erneut.');
    } finally {
      btn.disabled    = false;
      btn.textContent = 'Antrag einreichen ✓';
    }
  }
};
