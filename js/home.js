// js/home.js - Animations et interactions page d'accueil

document.addEventListener('DOMContentLoaded', () => {
  HomeParticles.init();
  HeroCalculator.init();
  MarqueeBar.init();
  HomeAnimations.init();
});

// ─── Particules hero ──────────────────────────────────────────────────────────
const HomeParticles = {
  init: () => {
    const container = document.getElementById('heroParticles');
    if (!container) return;
    const count = window.innerWidth < 768 ? 18 : 36;
    for (let i = 0; i < count; i++) {
      HomeParticles.create(container);
    }
  },

  create: (container) => {
    const p = document.createElement('div');
    const size = Math.random() * 3 + 1;
    const x = Math.random() * 100;
    const delay = Math.random() * 8;
    const dur = Math.random() * 6 + 6;
    const opacity = Math.random() * 0.4 + 0.05;

    Object.assign(p.style, {
      position: 'absolute',
      width: size + 'px',
      height: size + 'px',
      left: x + '%',
      top: Math.random() * 100 + '%',
      background: Math.random() > 0.5 ? 'rgba(201,168,76,' + opacity + ')' : 'rgba(255,255,255,' + (opacity * 0.5) + ')',
      borderRadius: '50%',
      animation: `floatParticle ${dur}s ${delay}s ease-in-out infinite`,
      '--tx': (Math.random() - 0.5) * 60 + 'px',
      '--ty': -(Math.random() * 80 + 20) + 'px',
    });

    container.appendChild(p);
  }
};

// Keyframes dynamiques pour les particules
const styleTag = document.createElement('style');
styleTag.textContent = `
  @keyframes floatParticle {
    0%   { transform: translate(0, 0) scale(1); opacity: 0; }
    10%  { opacity: 1; }
    90%  { opacity: 1; }
    100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
  }
`;
document.head.appendChild(styleTag);

// ─── Calculateur hero ─────────────────────────────────────────────────────────
const HeroCalculator = {
  RATES: { personal: 6.9, real_estate: 3.8, auto: 4.9, mortgage: 3.5, debt_consolidation: 5.9 },

  init: () => {
    const amountSlider   = document.getElementById('heroAmountSlider');
    const durationSlider = document.getElementById('heroDurationSlider');
    const amountDisplay  = document.getElementById('heroAmount');
    const durationDisplay= document.getElementById('heroDuration');
    const monthlyDisplay = document.getElementById('heroMonthly');

    if (!amountSlider) return;

    const update = () => {
      const amount   = parseInt(amountSlider.value);
      const duration = parseInt(durationSlider.value);
      const rate     = HeroCalculator.RATES.personal;
      const monthly  = HeroCalculator.calcPMT(amount, rate, duration);

      amountDisplay.textContent   = KH.formatCurrency(amount);
      durationDisplay.textContent = duration + ' Monate';
      monthlyDisplay.textContent  = KH.formatCurrency(monthly);

      // Mise à jour gradient du slider
      const pctA = ((amount - 1000) / (100000 - 1000)) * 100;
      const pctD = ((duration - 6) / (120 - 6)) * 100;
      amountSlider.style.background   = `linear-gradient(to right, var(--color-accent) ${pctA}%, rgba(255,255,255,.15) ${pctA}%)`;
      durationSlider.style.background = `linear-gradient(to right, var(--color-accent) ${pctD}%, rgba(255,255,255,.15) ${pctD}%)`;
    };

    amountSlider.addEventListener('input', update);
    durationSlider.addEventListener('input', update);
    update();
  },

  calcPMT: (amount, rate, months) => {
    const r = rate / 100 / 12;
    if (r === 0) return amount / months;
    return amount * r / (1 - Math.pow(1 + r, -months));
  }
};

// ─── Barre marquee ────────────────────────────────────────────────────────────
const MarqueeBar = {
  init: () => {
    const bar = document.querySelector('.trust-bar__logos');
    if (!bar) return;
    // Duplication pour effet infini
    const items = bar.innerHTML;
    bar.innerHTML = items + items;
    bar.style.animation = 'none'; // géré par CSS
  }
};

// ─── Animations avancées à l'entrée ──────────────────────────────────────────
const HomeAnimations = {
  init: () => {
    HomeAnimations.heroEntrance();
    HomeAnimations.parallaxHero();
    HomeAnimations.serviceCardsHover();
    HomeAnimations.statsAnimation();
    HomeAnimations.processAnimation();
  },

  // Animation d'entrée du hero
  heroEntrance: () => {
    const elements = [
      { el: '.hero__badge',    delay: 0 },
      { el: '.hero__title',    delay: 150 },
      { el: '.hero__subtitle', delay: 300 },
      { el: '.hero__actions',  delay: 450 },
      { el: '.hero__trust',    delay: 600 },
      { el: '.hero__card',     delay: 400 },
    ];

    elements.forEach(({ el, delay }) => {
      const node = document.querySelector(el);
      if (!node) return;
      node.style.opacity   = '0';
      node.style.transform = el.includes('card') ? 'translateX(30px)' : 'translateY(20px)';
      node.style.transition = `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`;
      requestAnimationFrame(() => {
        setTimeout(() => {
          node.style.opacity   = '1';
          node.style.transform = 'none';
        }, 100);
      });
    });
  },

  // Léger parallaxe sur le hero au scroll
  parallaxHero: () => {
    const heroContent = document.querySelector('.hero__content');
    const heroBg      = document.querySelector('.hero__bg-anim');
    if (!heroContent) return;

    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY > window.innerHeight) return;

      const factor = scrollY * 0.3;
      heroContent.style.transform = `translateY(${factor}px)`;
      if (heroBg) heroBg.style.transform = `translateY(${scrollY * 0.15}px)`;
    }, { passive: true });
  },

  // Hover 3D léger sur les service cards
  serviceCardsHover: () => {
    document.querySelectorAll('.service-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect   = card.getBoundingClientRect();
        const x      = e.clientX - rect.left - rect.width / 2;
        const y      = e.clientY - rect.top  - rect.height / 2;
        const rotX   = -(y / rect.height) * 6;
        const rotY   =  (x / rect.width)  * 6;
        card.style.transform = `translateY(-6px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        card.style.transition = 'transform 0.1s ease';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform  = '';
        card.style.transition = 'transform 0.4s ease';
      });
    });
  },

  // Animation des stats au scroll
  statsAnimation: () => {
    const section = document.querySelector('.stats-section');
    if (!section) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        document.querySelectorAll('.stat-item').forEach((item, i) => {
          item.style.opacity   = '0';
          item.style.transform = 'translateY(30px)';
          setTimeout(() => {
            item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            item.style.opacity    = '1';
            item.style.transform  = 'translateY(0)';
          }, i * 120);
        });
        observer.disconnect();
      }
    }, { threshold: 0.3 });

    observer.observe(section);
  },

  // Animation du processus en 3 étapes
  processAnimation: () => {
    const steps = document.querySelectorAll('.process-step');
    if (!steps.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const step = entry.target;
          const idx  = Array.from(steps).indexOf(step);

          setTimeout(() => {
            step.style.opacity   = '1';
            step.style.transform = 'translateY(0)';

            // Animation de l'icône
            const icon = step.querySelector('.process-step__icon');
            if (icon) {
              icon.style.transform = 'scale(0)';
              icon.style.transition = 'transform 0.5s cubic-bezier(0.175,0.885,0.32,1.275)';
              setTimeout(() => { icon.style.transform = 'scale(1)'; }, 200);
            }
          }, idx * 200);

          observer.unobserve(step);
        }
      });
    }, { threshold: 0.2 });

    steps.forEach(step => {
      step.style.opacity   = '0';
      step.style.transform = 'translateY(40px)';
      step.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(step);
    });
  }
};

// ─── FAQ Accueil ──────────────────────────────────────────────────────────────
const HomeFAQ = {
  items: [
    {
      q: 'Wie lange dauert die Bearbeitung meines Kreditantrags?',
      a: 'Wir bearbeiten Ihren Antrag innerhalb von 24 Stunden. Bei vollständigen Unterlagen erfolgt die Entscheidung oft noch am selben Werktag. Nach Genehmigung erfolgt die Auszahlung innerhalb von 1–3 Werktagen.'
    },
    {
      q: 'Beeinflusst meine Anfrage meine Schufa?',
      a: 'Nein. Die Anfrage bei KreditHaus ist eine schufa-neutrale Konditionsanfrage. Nur bei tatsächlichem Vertragsabschluss wird ein Eintrag vorgenommen — ganz transparent und gesetzeskonform.'
    },
    {
      q: 'Welche Unterlagen benötige ich für einen Kreditantrag?',
      a: 'Nach Genehmigung Ihres Antrags fordern wir folgende Unterlagen an: gültiger Personalausweis oder Reisepass, aktueller Steuerbescheid, sowie 3 aktuelle Gehaltsabrechnungen (bei Selbstständigen: 2 Jahresbilanzen).'
    },
    {
      q: 'Welche Kredithöhe kann ich beantragen?',
      a: 'Je nach Kreditart vergeben wir Kredite von 500 € bis zu 500.000 €. Die genaue Höhe hängt von Ihrer Bonität, Ihrem Einkommen und dem gewählten Kreditprodukt ab.'
    },
    {
      q: 'Kann ich meinen Kredit vorzeitig zurückzahlen?',
      a: 'Ja. Bei KreditHaus können Sie Ihren Kredit jederzeit teilweise oder vollständig vorzeitig zurückzahlen — ohne versteckte Vorfälligkeitsentschädigung. Sprechen Sie einfach unser Team an.'
    }
  ],

  init: () => {
    const container = document.getElementById('homeFaqList');
    if (!container) return;

    HomeFAQ.items.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'faq-item';
      el.innerHTML = `
        <button class="faq-item__question" aria-expanded="false" aria-controls="faq-answer-${i}">
          ${item.q}
          <span class="faq-item__icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-item__answer" id="faq-answer-${i}" role="region">
          <p>${item.a}</p>
        </div>`;
      container.appendChild(el);

      el.querySelector('.faq-item__question').addEventListener('click', () => {
        const isOpen = el.classList.contains('open');
        // Fermer tous
        container.querySelectorAll('.faq-item.open').forEach(o => {
          o.classList.remove('open');
          o.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
        });
        // Ouvrir le cliqué si était fermé
        if (!isOpen) {
          el.classList.add('open');
          el.querySelector('.faq-item__question').setAttribute('aria-expanded', 'true');
        }
      });
    });
  }
};

// ─── Mise à jour année du copyright ───────────────────────────────────────────
const copyrightEl = document.getElementById('footerCopyright');
if (copyrightEl) {
  copyrightEl.textContent = `© ${new Date().getFullYear()} KreditHaus GmbH. Alle Rechte vorbehalten.`;
}

// ─── Initialisation FAQ ───────────────────────────────────────────────────────
HomeFAQ.init();
