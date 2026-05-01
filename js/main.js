// js/main.js - Fonctions globales partagées sur toutes les pages

// ─── Configuration de l'API ────────────────────────────────────────────────
const CONFIG = {
  API_BASE: 'http://localhost:5000/api',
  TOKEN_KEY: 'kredithaus_token',
  USER_KEY:  'kredithaus_user'
};

// ─── Helpers : token JWT ───────────────────────────────────────────────────
const Auth = {
  getToken:  () => localStorage.getItem(CONFIG.TOKEN_KEY),
  getUser:   () => JSON.parse(localStorage.getItem(CONFIG.USER_KEY) || 'null'),
  setToken:  (token) => localStorage.setItem(CONFIG.TOKEN_KEY, token),
  setUser:   (user)  => localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user)),
  isLogged:  () => !!localStorage.getItem(CONFIG.TOKEN_KEY),
  isAdmin:   () => {
    const user = Auth.getUser();
    return user && user.role === 'admin';
  },
  clear: () => {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
  }
};

// ─── Cache API simple ──────────────────────────────────────────────────────
const ApiCache = {
  data: {},
  timers: {},

  set: (key, value, ttl = 5 * 60 * 1000) => { // 5 min par défaut
    ApiCache.data[key] = value;
    if (ApiCache.timers[key]) clearTimeout(ApiCache.timers[key]);
    ApiCache.timers[key] = setTimeout(() => {
      delete ApiCache.data[key];
      delete ApiCache.timers[key];
    }, ttl);
  },

  get: (key) => ApiCache.data[key],
  clear: (key) => {
    if (ApiCache.timers[key]) clearTimeout(ApiCache.timers[key]);
    delete ApiCache.data[key];
    delete ApiCache.timers[key];
  },
  clearAll: () => {
    Object.values(ApiCache.timers).forEach(t => clearTimeout(t));
    ApiCache.data = {};
    ApiCache.timers = {};
  }
};

// ─── Debounce helper ───────────────────────────────────────────────────────
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// ─── API wrapper avec gestion d'erreurs + cache ─────────────────────────────
const api = async (endpoint, options = {}) => {
  const url = `${CONFIG.API_BASE}${endpoint}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = Auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  // Cache GET requests seulement (pas POST/PATCH/DELETE)
  const method = (options.method || 'GET').toUpperCase();
  const cacheKey = `${method}:${endpoint}`;
  if (method === 'GET') {
    const cached = ApiCache.get(cacheKey);
    if (cached) return cached;
  } else {
    ApiCache.clear(cacheKey); // Invalider le cache au changement
  }

  try {
    const response = await fetch(url, { ...options, headers });
    const data = await response.json();

    // Token expiré → redirection login
    if (response.status === 401) {
      Auth.clear();
      if (!window.location.pathname.includes('auth.html')) {
        window.location.href = 'auth.html?expired=1';
      }
      throw { status: 401, message: data.message || 'Session expirée' };
    }

    if (!response.ok) {
      throw { status: response.status, message: data.message || 'Erreur serveur', data };
    }

    // Cache le résultat GET
    if (method === 'GET') ApiCache.set(cacheKey, data, 5 * 60 * 1000);

    return data;

  } catch (err) {
    if (err.status) throw err;
    throw { status: 0, message: 'Impossible de contacter le serveur. Vérifiez votre connexion.' };
  }
};

// ─── Préchargement des ressources liées pour navigation rapide ──────────────
const ResourcePreloader = {
  preloadedPages: new Set(),

  preloadPage: (pagePath) => {
    if (ResourcePreloader.preloadedPages.has(pagePath)) return;
    
    // Créer un lien de préchargement
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = pagePath;
    document.head.appendChild(link);
    ResourcePreloader.preloadedPages.add(pagePath);
  },

  preloadRelatedPages: () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Précharger les pages les plus visitées
    const pagesToPreload = [
      'index.html',
      'services.html',
      'simulation.html',
      'about.html',
      'contact.html',
      'application.html',
      'auth.html'
    ].filter(p => p !== currentPage);

    // Précharger les 3 premières asynchronement
    pagesToPreload.slice(0, 3).forEach(page => {
      setTimeout(() => ResourcePreloader.preloadPage(page), 2000);
    });
  }
};

document.addEventListener('DOMContentLoaded', ResourcePreloader.preloadRelatedPages);
const PageLoader = {
  show: () => {
    const loader = document.getElementById('pageLoader');
    if (loader) {
      loader.style.display = 'flex';
      loader.style.opacity = '1';
      loader.style.transition = 'opacity 0.2s ease';
    }
  },
  hide: () => {
    const loader = document.getElementById('pageLoader');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => {
        if (loader.parentElement) loader.remove();
      }, 200);
    }
  }
};

// Masquer le loader dès que le DOM est prêt (pas l'attendre complètement)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(PageLoader.hide, 300);
  });
} else {
  setTimeout(PageLoader.hide, 300);
}

// ─── Toast notifications ───────────────────────────────────────────────────
const Toast = {
  container: null,

  init: () => {
    if (!Toast.container) {
      Toast.container = document.createElement('div');
      Toast.container.className = 'toast-container';
      document.body.appendChild(Toast.container);
    }
  },

  show: (message, type = 'info', duration = 4000) => {
    Toast.init();
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
    Toast.container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success: (msg, dur) => Toast.show(msg, 'success', dur),
  error:   (msg, dur) => Toast.show(msg, 'error', dur),
  warning: (msg, dur) => Toast.show(msg, 'warning', dur),
  info:    (msg, dur) => Toast.show(msg, 'info', dur)
};

// ─── Navigation dynamique ──────────────────────────────────────────────────
const Navbar = {
  init: () => {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    // Scroll effect
    const handleScroll = () => {
      if (window.scrollY > 50) {
        navbar.classList.add('navbar--scrolled');
        navbar.classList.remove('navbar--transparent');
      } else {
        navbar.classList.remove('navbar--scrolled');
        if (navbar.dataset.transparent === 'true') {
          navbar.classList.add('navbar--transparent');
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Burger menu
    const burger = document.getElementById('navBurger');
    const menu   = document.getElementById('navMenu');
    if (burger && menu) {
      burger.addEventListener('click', () => {
        burger.classList.toggle('open');
        menu.classList.toggle('open');
        document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
      });

      // Fermer menu sur lien
      menu.querySelectorAll('.navbar__link').forEach(link => {
        link.addEventListener('click', () => {
          burger.classList.remove('open');
          menu.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }

    // Lien actif selon la page courante
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navbar.querySelectorAll('.navbar__link').forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });

    // Affichage selon état connexion
    Navbar.updateAuthState();
  },

  updateAuthState: () => {
    const loggedItems = document.querySelectorAll('[data-auth="logged"]');
    const guestItems  = document.querySelectorAll('[data-auth="guest"]');
    const adminItems  = document.querySelectorAll('[data-auth="admin"]');
    const userNameEl  = document.querySelectorAll('[data-user-name]');

    const isLogged = Auth.isLogged();
    const isAdmin  = Auth.isAdmin();
    const user     = Auth.getUser();

    loggedItems.forEach(el => el.style.display = isLogged ? '' : 'none');
    guestItems.forEach(el  => el.style.display = isLogged ? 'none' : '');
    adminItems.forEach(el  => el.style.display = isAdmin ? '' : 'none');

    if (user) {
      userNameEl.forEach(el => {
        el.textContent = el.dataset.userName === 'first'
          ? user.firstName
          : `${user.firstName} ${user.lastName}`;
      });
    }
  }
};

// ─── Scroll Reveal ────────────────────────────────────────────────────────
const ScrollReveal = {
  init: () => {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }
};

// ─── Compteur animé ────────────────────────────────────────────────────────
const CountUp = {
  animate: (el, from, to, duration = 2000, suffix = '') => {
    const start = performance.now();
    const update = (time) => {
      const progress = Math.min((time - start) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(from + (to - from) * eased);
      el.textContent = value.toLocaleString('de-DE') + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  },

  initAll: () => {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el     = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || '';
          CountUp.animate(el, 0, target, 2000, suffix);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
  }
};

// ─── Curseur personnalisé ──────────────────────────────────────────────────
const CustomCursor = {
  dot:  null,
  ring: null,

  init: () => {
    // Désactivé sur mobile
    if ('ontouchstart' in window) return;

    CustomCursor.dot  = document.createElement('div');
    CustomCursor.ring = document.createElement('div');
    CustomCursor.dot.className  = 'cursor-dot';
    CustomCursor.ring.className = 'cursor-ring';
    document.body.appendChild(CustomCursor.dot);
    document.body.appendChild(CustomCursor.ring);

    let mouseX = 0, mouseY = 0;
    let ringX  = 0, ringY  = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      CustomCursor.dot.style.left = mouseX + 'px';
      CustomCursor.dot.style.top  = mouseY + 'px';
    });

    // Animation fluide du ring
    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      CustomCursor.ring.style.left = ringX + 'px';
      CustomCursor.ring.style.top  = ringY + 'px';
      requestAnimationFrame(animateRing);
    };
    animateRing();

    // Effet hover sur éléments interactifs
    document.querySelectorAll('a, button, .card, input, textarea, select').forEach(el => {
      el.addEventListener('mouseenter', () => CustomCursor.ring.classList.add('hovering'));
      el.addEventListener('mouseleave', () => CustomCursor.ring.classList.remove('hovering'));
    });
  }
};

// ─── Formatage monétaire (allemand) ───────────────────────────────────────
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatNumber = (num) => {
  return new Intl.NumberFormat('de-DE').format(num);
};

const formatDate = (dateStr) => {
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date(dateStr));
};

// ─── Déconnexion ───────────────────────────────────────────────────────────
const logout = async () => {
  try {
    await api('/auth/logout', { method: 'POST' });
  } finally {
    Auth.clear();
    window.location.href = 'index.html';
  }
};

// ─── Validation de formulaires ─────────────────────────────────────────────
const validateField = (input, rules) => {
  const value = input.value.trim();
  let error = '';

  if (rules.required && !value) {
    error = 'Dieses Feld ist erforderlich';
  } else if (rules.email && !/^\S+@\S+\.\S+$/.test(value)) {
    error = 'Ungültige E-Mail-Adresse';
  } else if (rules.minLength && value.length < rules.minLength) {
    error = `Mindestens ${rules.minLength} Zeichen erforderlich`;
  } else if (rules.min && parseFloat(value) < rules.min) {
    error = `Mindestwert: ${rules.min}`;
  } else if (rules.max && parseFloat(value) > rules.max) {
    error = `Maximalwert: ${rules.max}`;
  } else if (rules.match && value !== document.getElementById(rules.match)?.value) {
    error = 'Die Felder stimmen nicht überein';
  }

  const errorEl = input.parentElement?.querySelector('.form-error');
  if (errorEl) errorEl.textContent = error;
  input.classList.toggle('error', !!error);

  return !error;
};

// ─── Initialisation globale ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  PageLoader.hide();
  Navbar.init();
  ScrollReveal.init();
  CountUp.initAll();
  // CustomCursor.init(); // ← Curseur personnalisé désactivé par défaut
  // Pour activer : décommenter la ligne ci-dessus

  // Gestion de la session expirée
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('expired') === '1') {
    Toast.warning('Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.');
  }

  // Boutons de déconnexion
  document.querySelectorAll('[data-action="logout"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  });
});

// Export global
window.KH = { api, Auth, Toast, formatCurrency, formatNumber, formatDate, logout, validateField };
