// js/services.js - Contenu et logique page Kreditlösungen

// ─── Données des 5 services ───────────────────────────────────────────────────
const SERVICES = [
  {
    id: 'personal',
    icon: '👤',
    name: 'Privatkredit',
    tagline: 'Flexibel. Schnell. Für jeden Zweck.',
    rate: '6,9',
    minAmount: '500',
    maxAmount: '75.000',
    minDuration: '6',
    maxDuration: '84',
    loanType: 'personal',
    description: `Der Privatkredit von KreditHaus ist Ihre ideale Lösung für alle persönlichen Finanzierungswünsche — ohne Zweckbindung und ohne lange Wartezeiten. Ob Traumurlaub, Hochzeit, Renovierung oder eine unerwartete Ausgabe: Wir stehen Ihnen schnell und unkompliziert zur Seite.`,
    conditions: [
      'Mindestalter: 18 Jahre',
      'Wohnsitz in Deutschland',
      'Regelmäßiges Einkommen (min. 1.000 € netto/Monat)',
      'Positive Schufa-Auskunft',
      'Gültige Identifikation (Personalausweis oder Reisepass)',
    ],
    advantages: [
      { icon: '🎯', text: 'Keine Zweckbindung — frei verwendbar' },
      { icon: '⚡', text: 'Entscheidung innerhalb 24 Stunden' },
      { icon: '📱', text: '100% digitaler Antragsprozess' },
      { icon: '💸', text: 'Kostenlose Sondertilgung jederzeit' },
      { icon: '🔒', text: 'Fester Zinssatz — keine Überraschungen' },
      { icon: '📄', text: 'Keine versteckten Gebühren' },
    ],
    stats: [
      { value: '75.000 €', label: 'Maximalbetrag' },
      { value: '84 Mon.', label: 'Max. Laufzeit' },
      { value: '24h', label: 'Entscheidungszeit' },
      { value: '0€', label: 'Bearbeitungsgebühr' },
    ],
    color: '#1a3a6b',
  },
  {
    id: 'real-estate',
    icon: '🏠',
    name: 'Immobilienkredit',
    tagline: 'Ihr Traumhaus. Ihre Konditionen.',
    rate: '3,8',
    minAmount: '50.000',
    maxAmount: '500.000',
    minDuration: '60',
    maxDuration: '300',
    loanType: 'real_estate',
    description: `Der KreditHaus-Immobilienkredit macht Ihren Traum vom Eigenheim wahr. Mit langfristigen Laufzeiten, stabilen Zinssätzen und individueller Beratung begleiten wir Sie durch jeden Schritt Ihrer Immobilienfinanzierung — vom ersten Gespräch bis zur Schlüsselübergabe.`,
    conditions: [
      'Mindestalter: 21 Jahre',
      'Stabiles Einkommen (min. 2.000 € netto/Monat)',
      'Eigenkapital empfohlen (mind. 10%)',
      'Kaufobjekt in Deutschland',
      'Positive Bonität und Schufa',
      'Nachweis des Kaufobjekts',
    ],
    advantages: [
      { icon: '📉', text: 'Günstigste Zinsen ab 3,8% p.a.' },
      { icon: '⏳', text: 'Laufzeiten bis 25 Jahre' },
      { icon: '🏠', text: 'Kauf, Bau und Modernisierung' },
      { icon: '🔄', text: 'Flexible Sondertilgungsoptionen' },
      { icon: '👨‍💼', text: 'Persönliche Beratung inklusive' },
      { icon: '📊', text: 'Tilgungsplan auf Maß' },
    ],
    stats: [
      { value: '500.000 €', label: 'Maximalbetrag' },
      { value: '25 Jahre', label: 'Max. Laufzeit' },
      { value: '3,8%', label: 'Zinssatz ab' },
      { value: '10%', label: 'Empf. Eigenkapital' },
    ],
    color: '#1e4d2b',
  },
  {
    id: 'auto',
    icon: '🚗',
    name: 'Autokredit',
    tagline: 'Ihr Wunschauto. Heute.',
    rate: '4,9',
    minAmount: '3.000',
    maxAmount: '150.000',
    minDuration: '12',
    maxDuration: '96',
    loanType: 'auto',
    description: `Mit dem KreditHaus-Autokredit fahren Sie Ihr Wunschauto — neu, gebraucht oder Elektrofahrzeug. Profitieren Sie von attraktiven Zinsen, schneller Bearbeitung und flexiblen Raten, die zu Ihrem Budget passen. Wir finanzieren alle Marken und Modelle.`,
    conditions: [
      'Mindestalter: 18 Jahre',
      'Gültige Fahrerlaubnis',
      'Fahrzeug als Sicherheit (KFZ-Brief)',
      'Regelmäßiges Einkommen (min. 1.200 € netto)',
      'Fahrzeugalter max. 12 Jahre bei Vertragsende',
      'Kaskoversicherung erforderlich',
    ],
    advantages: [
      { icon: '🚘', text: 'Alle Fahrzeugtypen — auch Elektro & Hybrid' },
      { icon: '⚡', text: 'Sofortentscheidung online' },
      { icon: '💰', text: 'Günstigere Raten als beim Händler' },
      { icon: '🔧', text: 'Unabhängigkeit vom Händler' },
      { icon: '📅', text: 'Flexible Laufzeit 12–96 Monate' },
      { icon: '🛡', text: 'Restwertkredit möglich' },
    ],
    stats: [
      { value: '150.000 €', label: 'Maximalbetrag' },
      { value: '96 Mon.', label: 'Max. Laufzeit' },
      { value: '4,9%', label: 'Zinssatz ab' },
      { value: 'Alle', label: 'Fahrzeugtypen' },
    ],
    color: '#2d1b69',
  },
  {
    id: 'mortgage',
    icon: '🏗',
    name: 'Hypothekenkredit',
    tagline: 'Sicherheit auf lange Sicht.',
    rate: '3,5',
    minAmount: '100.000',
    maxAmount: '500.000',
    minDuration: '120',
    maxDuration: '360',
    loanType: 'mortgage',
    description: `Der Hypothekenkredit von KreditHaus bietet Ihnen die günstigsten Konditionen für eine grundpfandrechtlich gesicherte Immobilienfinanzierung. Mit festen Zinssätzen für bis zu 30 Jahre schaffen Sie maximale Planungssicherheit für die Zukunft Ihrer Familie.`,
    conditions: [
      'Immobilie als Sicherheit (Grundschuld)',
      'Mindestalter: 21 Jahre',
      'Stabiles Einkommen (min. 2.500 € netto)',
      'Beleihungswert max. 80% des Immobilienwerts',
      'Eigenkapital min. 20%',
      'Grundbucheintrag in Deutschland',
    ],
    advantages: [
      { icon: '📉', text: 'Niedrigste Zinsen ab 3,5% p.a.' },
      { icon: '🏛', text: 'Grundschuldbesicherung — maximale Sicherheit' },
      { icon: '⏳', text: 'Laufzeiten bis 30 Jahre' },
      { icon: '💡', text: 'Zinsbindung bis 20 Jahre wählbar' },
      { icon: '🔄', text: 'Anschlussfinanzierung inklusive' },
      { icon: '📊', text: 'Steuerliche Vorteile bei Vermietung' },
    ],
    stats: [
      { value: '500.000 €', label: 'Maximalbetrag' },
      { value: '30 Jahre', label: 'Max. Laufzeit' },
      { value: '3,5%', label: 'Niedrigster Zins' },
      { value: '80%', label: 'Max. Beleihung' },
    ],
    color: '#4a1942',
  },
  {
    id: 'debt',
    icon: '🔄',
    name: 'Kreditumschuldung',
    tagline: 'Weniger Zinsen. Mehr Freiheit.',
    rate: '5,9',
    minAmount: '2.000',
    maxAmount: '200.000',
    minDuration: '12',
    maxDuration: '120',
    loanType: 'debt_consolidation',
    description: `Haben Sie mehrere Kredite mit hohen Zinsen? Die KreditHaus-Kreditumschuldung fasst all Ihre bestehenden Verbindlichkeiten zu einem einzigen Kredit zusammen — mit einer deutlich niedrigeren Monatsrate und einem günstigeren Zinssatz. So behalten Sie den Überblick und sparen bares Geld.`,
    conditions: [
      'Mindestalter: 18 Jahre',
      'Wohnsitz in Deutschland',
      'Mindestens ein bestehender Kredit',
      'Regelmäßiges Einkommen (min. 1.200 € netto)',
      'Positive Bonitätsprüfung',
      'Nachweis bestehender Verbindlichkeiten',
    ],
    advantages: [
      { icon: '💶', text: 'Bis zu 40% Zinsersparnis möglich' },
      { icon: '🗂', text: 'Alle Kredite in einer Rate' },
      { icon: '📉', text: 'Niedrigere Monatsbelastung' },
      { icon: '🧹', text: 'Finanzielle Übersicht & Kontrolle' },
      { icon: '⚡', text: 'Schnelle Ablösung bestehender Kredite' },
      { icon: '🆓', text: 'Keine Vorfälligkeitsentschädigung bei uns' },
    ],
    stats: [
      { value: '200.000 €', label: 'Maximalbetrag' },
      { value: '120 Mon.', label: 'Max. Laufzeit' },
      { value: '40%', label: 'Mögliche Ersparnis' },
      { value: '1 Rate', label: 'Statt viele' },
    ],
    color: '#1a3d2b',
  },
];

// ─── Rendu des sections services ──────────────────────────────────────────────
const ServicesRenderer = {
  init: () => {
    console.log('🔍 ServicesRenderer.init() - Début du rendu des services');
    console.log('📋 Nombre de services :', SERVICES.length);
    
    SERVICES.forEach((svc, i) => {
      const section = document.getElementById(svc.id);
      console.log(`  └─ Service ${i+1} (${svc.id}) :`, { existe: !!section, id: svc.id });
      
      if (!section) {
        console.warn(`⚠️  Section #${svc.id} non trouvée dans le DOM`);
        return;
      }

      try {
        const isEven = i % 2 === 0;
        const html = ServicesRenderer.buildHTML(svc, isEven);
        section.innerHTML = html;
        console.log(`     ✅ ${svc.name} rendu avec succès`);
      } catch (err) {
        console.error(`❌ Erreur rendu ${svc.name} :`, err);
        section.innerHTML = `<div style="color:red;padding:20px;">Erreur: ${err.message}</div>`;
      }
    });

    console.log('✅ Tous les services rendus');
    ServicesRenderer.initTabs();
    ServicesRenderer.initScrollSpy();
    ServicesRenderer.initCTAs();
  },

  buildHTML: (svc, isEven) => {
    const conditionsList = svc.conditions
      .map(c => `<div class="service-conditions__item">${c}</div>`)
      .join('');

    const advantagesList = svc.advantages
      .map(a => `
        <div class="service-advantage">
          <div class="service-advantage__icon">${a.icon}</div>
          <div class="service-advantage__text">${a.text}</div>
        </div>`)
      .join('');

    const statsList = svc.stats
      .map(s => `
        <div class="service-visual__stat">
          <strong>${s.value}</strong>
          <span>${s.label}</span>
        </div>`)
      .join('');

    // Visuel carte
    const visual = `
      <div class="service-visual reveal ${isEven ? 'reveal--right' : 'reveal--left'}">
        <div class="service-visual__card">
          <div class="service-visual__icon">${svc.icon}</div>
          <div class="service-visual__rate-label">Effektiver Jahreszins ab</div>
          <div class="service-visual__rate">${svc.rate}%</div>
          <div class="service-visual__rate-sub">p.a. · Stand ${new Date().getFullYear()}</div>
          <div class="service-visual__stats">
            ${statsList}
          </div>
        </div>
      </div>`;

    // Contenu texte
    const content = `
      <div class="service-content reveal ${isEven ? 'reveal--left' : 'reveal--right'}">
        <div class="service-content__badge">${svc.icon} ${svc.name}</div>
        <h2 class="service-content__title">${svc.name}<br><span>${svc.tagline}</span></h2>
        <p class="service-content__desc">${svc.description}</p>

        <div class="service-conditions">
          <div class="service-conditions__title">📋 Voraussetzungen</div>
          <div class="service-conditions__list">${conditionsList}</div>
        </div>

        <div class="service-advantages">${advantagesList}</div>

        <div class="service-cta">
          <a href="application.html?type=${svc.loanType}" class="btn btn--primary btn--lg">
            ${svc.name} beantragen →
          </a>
          <a href="simulation.html?type=${svc.loanType}" class="btn btn--secondary">
            Rate berechnen
          </a>
        </div>
      </div>`;

    return `
      <div class="container">
        <div class="service-layout">
          ${isEven ? content + visual : visual + content}
        </div>
      </div>`;
  },

  // Navigation onglets
  initTabs: () => {
    const tabs = document.querySelectorAll('.services-tab');

    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });

    // Scroll smooth vers section
    document.querySelectorAll('.services-tab[href^="#"]').forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(tab.getAttribute('href'));
        if (target) {
          const offset = 100;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  },

  // ScrollSpy : onglet actif selon section visible
  initScrollSpy: () => {
    const sections = SERVICES.map(s => document.getElementById(s.id)).filter(Boolean);
    const tabs     = document.querySelectorAll('.services-tab');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          tabs.forEach(t => {
            t.classList.toggle('active', t.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { threshold: 0.3 });

    sections.forEach(s => observer.observe(s));
  },

  // Pré-remplir le type de prêt depuis l'URL
  initCTAs: () => {
    const params = new URLSearchParams(window.location.search);
    const type   = params.get('type');
    if (!type) return;

    const target = document.getElementById(
      type.replace('_', '-').replace('real-estate', 'real-estate')
    );
    if (target) {
      setTimeout(() => {
        const offset = 100;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }, 500);
    }
  }
};

// ─── Initialisation ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  ServicesRenderer.init();
});
