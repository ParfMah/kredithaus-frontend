// js/auth.js - Authentification frontend (login + inscription)

document.addEventListener('DOMContentLoaded', () => {
  // Redirection si déjà connecté
  if (KH.Auth.isLogged()) {
    const redirect = new URLSearchParams(window.location.search).get('redirect') || 'dashboard.html';
    window.location.href = redirect;
    return;
  }

  AuthPage.init();
});

const AuthPage = {
  init: () => {
    AuthPage.initTabs();
    AuthPage.initLoginForm();
    AuthPage.initRegisterForm();
    AuthPage.initPasswordToggles();
    AuthPage.initPasswordStrength();
    AuthPage.checkURLMode();
  },

  // ─── Onglets Login / Register ──────────────────────────────────────────────
  initTabs: () => {
    const tabs  = document.querySelectorAll('.auth-tab');
    const forms = { tabLogin: 'loginForm', tabRegister: 'registerForm' };

    const switchTo = (tabId) => {
      tabs.forEach(t => t.classList.remove('active'));
      document.getElementById('loginForm')?.style && (document.getElementById('loginForm').style.display    = 'none');
      document.getElementById('registerForm')?.style && (document.getElementById('registerForm').style.display = 'none');

      const tab = document.getElementById(tabId);
      if (tab) tab.classList.add('active');

      const formId = forms[tabId];
      const form   = document.getElementById(formId);
      if (form) {
        form.style.display = 'block';
        // Focus sur le premier champ
        setTimeout(() => form.querySelector('input')?.focus(), 100);
      }
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => switchTo(tab.id));
    });

    // Liens "switch" dans les formulaires
    document.querySelectorAll('.auth-switch__btn').forEach(btn => {
      btn.addEventListener('click', () => switchTo(btn.dataset.tab));
    });

    // Initialiser sur login
    switchTo('tabLogin');
  },

  // ─── Formulaire Login ──────────────────────────────────────────────────────
  initLoginForm: () => {
    const form  = document.getElementById('loginForm');
    const alert = document.getElementById('loginAlert');
    const btn   = document.getElementById('loginSubmit');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email    = document.getElementById('loginEmail')?.value?.trim();
      const password = document.getElementById('loginPassword')?.value;

      // Validation simple
      let valid = true;
      const emailEl = document.getElementById('loginEmail');
      const passEl  = document.getElementById('loginPassword');

      if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        KH.validateField(emailEl, { required: true, email: true });
        valid = false;
      }
      if (!password) {
        KH.validateField(passEl, { required: true });
        valid = false;
      }
      if (!valid) return;

      btn.disabled    = true;
      btn.textContent = 'Anmelden...';
      if (alert) alert.innerHTML = '';

      try {
        const res = await KH.api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        // Sauvegarde token + user
        KH.Auth.setToken(res.token);
        KH.Auth.setUser(res.data.user);

        KH.Toast.success(`Willkommen zurück, ${res.data.user.firstName}!`);

        // Redirection
        const redirect = new URLSearchParams(window.location.search).get('redirect');
        setTimeout(() => {
          window.location.href = res.data.user.role === 'admin'
            ? (redirect || 'admin.html')
            : (redirect || 'dashboard.html');
        }, 800);

      } catch (err) {
        if (alert) {
          alert.innerHTML = `<div class="alert alert--error">${err.message || 'Anmeldung fehlgeschlagen. Bitte überprüfen Sie Ihre Zugangsdaten.'}</div>`;
        }
        btn.disabled    = false;
        btn.textContent = 'Anmelden';
      }
    });
  },

  // ─── Formulaire Register ───────────────────────────────────────────────────
  initRegisterForm: () => {
    const form  = document.getElementById('registerForm');
    const alert = document.getElementById('registerAlert');
    const btn   = document.getElementById('registerSubmit');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const firstName = document.getElementById('regFirstName')?.value?.trim();
      const lastName  = document.getElementById('regLastName')?.value?.trim();
      const email     = document.getElementById('regEmail')?.value?.trim();
      const phone     = document.getElementById('regPhone')?.value?.trim();
      const password  = document.getElementById('regPassword')?.value;
      const confirm   = document.getElementById('regPasswordConfirm')?.value;
      const terms     = document.getElementById('regTerms')?.checked;

      // Validation
      let valid = true;
      const checks = [
        { id: 'regFirstName', rules: { required: true } },
        { id: 'regLastName',  rules: { required: true } },
        { id: 'regEmail',     rules: { required: true, email: true } },
        { id: 'regPassword',  rules: { required: true, minLength: 8 } },
      ];
      checks.forEach(({ id, rules }) => {
        const el = document.getElementById(id);
        if (el && !KH.validateField(el, rules)) valid = false;
      });

      // Confirmation mot de passe
      const confirmEl = document.getElementById('regPasswordConfirm');
      if (confirm !== password) {
        if (confirmEl) {
          const errEl = confirmEl.parentElement?.parentElement?.querySelector('.form-error');
          if (errEl) errEl.textContent = 'Die Passwörter stimmen nicht überein';
          confirmEl.classList.add('error');
        }
        valid = false;
      }

      // CGU
      if (!terms) {
        const termsErr = document.getElementById('regTermsError');
        if (termsErr) termsErr.textContent = 'Bitte akzeptieren Sie die AGB';
        valid = false;
      }

      if (!valid) return;

      btn.disabled    = true;
      btn.textContent = 'Konto erstellen...';
      if (alert) alert.innerHTML = '';

      try {
        const res = await KH.api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ firstName, lastName, email, password, phone })
        });

        KH.Auth.setToken(res.token);
        KH.Auth.setUser(res.data.user);

        KH.Toast.success(`Willkommen bei KreditHaus, ${res.data.user.firstName}!`);

        const redirect = new URLSearchParams(window.location.search).get('redirect');
        setTimeout(() => {
          window.location.href = redirect || 'dashboard.html';
        }, 800);

      } catch (err) {
        if (alert) {
          alert.innerHTML = `<div class="alert alert--error">${err.message || 'Registrierung fehlgeschlagen. Bitte versuchen Sie es erneut.'}</div>`;
        }
        btn.disabled    = false;
        btn.textContent = 'Konto erstellen';
      }
    });
  },

  // ─── Toggles visibilité mot de passe ──────────────────────────────────────
  initPasswordToggles: () => {
    document.querySelectorAll('.input-password-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const input    = document.getElementById(targetId);
        if (!input) return;

        const isPass = input.type === 'password';
        input.type   = isPass ? 'text' : 'password';
        btn.textContent = isPass ? '🙈' : '👁';
      });
    });
  },

  // ─── Indicateur force du mot de passe ────────────────────────────────────
  initPasswordStrength: () => {
    const passInput = document.getElementById('regPassword');
    const bar       = document.getElementById('strengthBar');
    const label     = document.getElementById('strengthLabel');
    if (!passInput || !bar || !label) return;

    passInput.addEventListener('input', () => {
      const val    = passInput.value;
      const score  = AuthPage.calcPasswordStrength(val);
      const levels = [
        { pct: 0,   color: 'transparent', text: '' },
        { pct: 25,  color: '#E74C3C',     text: 'Sehr schwach' },
        { pct: 50,  color: '#E67E22',     text: 'Schwach' },
        { pct: 75,  color: '#F1C40F',     text: 'Mittel' },
        { pct: 90,  color: '#2ECC71',     text: 'Stark' },
        { pct: 100, color: '#27AE60',     text: 'Sehr stark' },
      ];
      const level  = levels[score];
      bar.style.width      = level.pct + '%';
      bar.style.background = level.color;
      label.textContent    = level.text;
      label.style.color    = level.color;
    });
  },

  calcPasswordStrength: (password) => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8)  score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    return Math.min(score, 5);
  },

  // ─── Mode depuis URL (mode=register) ──────────────────────────────────────
  checkURLMode: () => {
    const mode = new URLSearchParams(window.location.search).get('mode');
    if (mode === 'register') {
      const tabReg = document.getElementById('tabRegister');
      if (tabReg) tabReg.click();
    }
  }
};
