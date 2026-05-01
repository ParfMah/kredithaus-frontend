// js/simulation.js - Logique complète du calculateur de prêt

// ─── Taux par type de prêt ────────────────────────────────────────────────────
const LOAN_RATES = {
  personal:           6.9,
  real_estate:        3.8,
  auto:               4.9,
  mortgage:           3.5,
  debt_consolidation: 5.9
};

// ─── FAQ simulation ───────────────────────────────────────────────────────────
const SIM_FAQ = [
  {
    q: 'Wie wird die monatliche Rate berechnet?',
    a: 'Die monatliche Rate wird nach der PMT-Formel berechnet: Rate = Betrag × (Monatszins / (1 − (1 + Monatszins)^(−Laufzeit))). Der Monatszins ergibt sich aus dem Jahreszins geteilt durch 12. Der Rechner zeigt Ihnen immer den günstigsten Zinssatz für die gewählte Kreditart.'
  },
  {
    q: 'Sind die angezeigten Zinsen garantiert?',
    a: 'Die angezeigten Zinssätze sind Richtwerte (Mindestkonditionen). Der tatsächliche Zinssatz hängt von Ihrer persönlichen Bonität, Ihrem Einkommen und der Laufzeit ab. Den exakten Zinssatz erhalten Sie nach Einreichung Ihres Antrags und Bonitätsprüfung.'
  },
  {
    q: 'Was ist der Unterschied zwischen Sollzins und Effektivzins?',
    a: 'Der Sollzins (auch Nominalzins) ist der reine Zinssatz ohne Nebenkosten. Der effektive Jahreszins (eff. p.a.) enthält alle Kosten des Kredits und ermöglicht einen echten Vergleich verschiedener Angebote. Bei KreditHaus gibt es keine versteckten Gebühren — der Unterschied ist minimal.'
  },
  {
    q: 'Kann ich den Kredit vorzeitig zurückzahlen?',
    a: 'Ja, bei KreditHaus können Sie Ihren Kredit jederzeit ganz oder teilweise vorzeitig zurückzahlen. Wir erheben keine Vorfälligkeitsentschädigung für Sondertilgungen. Das spart Ihnen Zinskosten und verkürzt die Laufzeit.'
  },
  {
    q: 'Was bedeutet "Tilgungsplan"?',
    a: 'Der Tilgungsplan zeigt monatlich, wie sich Ihre Rate auf Zinsen und Tilgung aufteilt und welche Restschuld verbleibt. Am Anfang ist der Zinsanteil höher, der Tilgungsanteil steigt mit der Zeit. Der Rechner zeigt Ihnen eine Zusammenfassung des gesamten Tilgungsverlaufs.'
  }
];

// ─── Calculateur principal ────────────────────────────────────────────────────
const Simulator = {
  state: {
    loanType: 'personal',
    amount:   10000,
    duration: 36,
    rate:     6.9
  },

  // Calcul mensualité PMT
  calcPMT: (amount, annualRate, months) => {
    const r = annualRate / 100 / 12;
    if (r === 0) return amount / months;
    return amount * r / (1 - Math.pow(1 + r, -months));
  },

  // Génération du tableau d'amortissement complet
  buildAmortization: (amount, annualRate, months) => {
    const r = annualRate / 100 / 12;
    const pmt = Simulator.calcPMT(amount, annualRate, months);
    const rows = [];
    let balance = amount;

    for (let m = 1; m <= months; m++) {
      const interest   = balance * r;
      const principal  = pmt - interest;
      balance          = Math.max(0, balance - principal);

      rows.push({
        month:     m,
        payment:   pmt,
        interest:  interest,
        principal: principal,
        balance:   balance
      });
    }
    return rows;
  },

  // Mise à jour de tous les affichages
  update: () => {
    const { loanType, amount, duration } = Simulator.state;
    const rate    = LOAN_RATES[loanType] || 6.9;
    Simulator.state.rate = rate;

    const monthly      = Simulator.calcPMT(amount, rate, duration);
    const totalPayment = monthly * duration;
    const totalInterest= totalPayment - amount;
    const schedule     = Simulator.buildAmortization(amount, rate, duration);

    // Affichage résultats
    document.getElementById('simMonthly').textContent    = KH.formatCurrency(monthly);
    document.getElementById('simPrincipal').textContent  = KH.formatCurrency(amount);
    document.getElementById('simTotalInterest').textContent = KH.formatCurrency(totalInterest);
    document.getElementById('simTotal').textContent      = KH.formatCurrency(totalPayment);
    document.getElementById('simRate').textContent       = rate.toFixed(1).replace('.', ',') + '% p.a.';

    // Badge valeurs sliders
    document.getElementById('simAmountDisplay').textContent   = KH.formatCurrency(amount);
    document.getElementById('simDurationDisplay').textContent = duration + ' Monate';

    // Gradient slider
    Simulator.updateSliderGradient('simAmount',   amount,   500,    500000);
    Simulator.updateSliderGradient('simDuration', duration, 6,      360);

    // Lien CTA
    const cta = document.getElementById('simCTA');
    if (cta) cta.href = `application.html?type=${loanType}&amount=${amount}&duration=${duration}`;

    // Graphique et tableau
    Simulator.renderChart(schedule, duration);
    Simulator.renderTable(schedule);
  },

  updateSliderGradient: (id, value, min, max) => {
    const el  = document.getElementById(id);
    if (!el) return;
    const pct = ((value - min) / (max - min)) * 100;
    el.style.background = `linear-gradient(to right, var(--color-accent) ${pct}%, var(--color-light-gray) ${pct}%)`;
  },

  // Graphique en barres empilées (principal + intérêts)
  renderChart: (schedule, months) => {
    const container = document.getElementById('simChart');
    if (!container) return;

    // Prendre max 60 barres (pour lisibilité)
    const step    = Math.max(1, Math.floor(months / 60));
    const sampled = schedule.filter((_, i) => i % step === 0);
    const maxPmt  = Math.max(...sampled.map(r => r.payment));

    container.innerHTML = '';

    // Wrapper barres
    const barsWrap = document.createElement('div');
    barsWrap.style.cssText = 'display:flex;align-items:flex-end;gap:2px;height:180px;flex:1;';

    sampled.forEach(row => {
      const col = document.createElement('div');
      col.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;height:100%;justify-content:flex-end;cursor:pointer;';

      const pctInterest  = (row.interest  / maxPmt) * 100;
      const pctPrincipal = (row.principal / maxPmt) * 100;

      const barInterest = document.createElement('div');
      barInterest.style.cssText = `width:100%;height:${pctInterest}%;background:linear-gradient(180deg,var(--color-accent),var(--color-accent-dark));border-radius:2px 2px 0 0;min-height:1px;transition:height .3s ease;`;

      const barPrincipal = document.createElement('div');
      barPrincipal.style.cssText = `width:100%;height:${pctPrincipal}%;background:linear-gradient(180deg,#1a3a6b,var(--color-primary));min-height:1px;transition:height .3s ease;`;

      // Tooltip au survol
      col.title = `Monat ${row.month}\nZinsen: ${KH.formatCurrency(row.interest)}\nTilgung: ${KH.formatCurrency(row.principal)}\nRestschuld: ${KH.formatCurrency(row.balance)}`;

      col.appendChild(barInterest);
      col.appendChild(barPrincipal);
      barsWrap.appendChild(col);
    });

    container.appendChild(barsWrap);

    // Légende
    const legend = document.createElement('div');
    legend.className = 'sim-chart-legend';
    legend.innerHTML = `
      <div class="sim-chart-legend__item">
        <div class="sim-chart-legend__dot" style="background:var(--color-accent)"></div>
        Zinsen
      </div>
      <div class="sim-chart-legend__item">
        <div class="sim-chart-legend__dot" style="background:var(--color-primary)"></div>
        Tilgung
      </div>`;

    // Labels axe X (début, milieu, fin)
    const xLabels = document.createElement('div');
    xLabels.style.cssText = 'display:flex;justify-content:space-between;font-size:10px;color:var(--color-mid-gray);margin-top:4px;';
    xLabels.innerHTML = `<span>Monat 1</span><span>Monat ${Math.round(months/2)}</span><span>Monat ${months}</span>`;

    container.appendChild(xLabels);
    container.appendChild(legend);
  },

  // Tableau d'amortissement
  renderTable: (schedule) => {
    const tbody = document.getElementById('simTableBody');
    if (!tbody) return;

    // Afficher max 120 lignes (par pas si > 120)
    const step  = Math.max(1, Math.floor(schedule.length / 120));
    const rows  = schedule.filter((_, i) => i % step === 0 || i === schedule.length - 1);

    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${r.month}</td>
        <td>${KH.formatCurrency(r.payment)}</td>
        <td style="color:var(--color-accent-dark)">${KH.formatCurrency(r.interest)}</td>
        <td style="color:var(--color-primary);font-weight:500">${KH.formatCurrency(r.principal)}</td>
        <td>${KH.formatCurrency(r.balance)}</td>
      </tr>`).join('');
  },

  // Initialisation des écouteurs
  initListeners: () => {
    // Select type de prêt
    const typeSelect = document.getElementById('simLoanType');
    if (typeSelect) {
      typeSelect.addEventListener('change', () => {
        Simulator.state.loanType = typeSelect.value;
        Simulator.update();
      });
    }

    // Slider montant
    const amountSlider = document.getElementById('simAmount');
    if (amountSlider) {
      amountSlider.addEventListener('input', () => {
        Simulator.state.amount = parseInt(amountSlider.value);
        Simulator.update();
      });
    }

    // Slider durée
    const durationSlider = document.getElementById('simDuration');
    if (durationSlider) {
      durationSlider.addEventListener('input', () => {
        Simulator.state.duration = parseInt(durationSlider.value);
        Simulator.update();
      });
    }

    // Pré-remplissage depuis URL
    const params = new URLSearchParams(window.location.search);
    if (params.get('type')) {
      Simulator.state.loanType = params.get('type');
      if (typeSelect) typeSelect.value = Simulator.state.loanType;
    }
    if (params.get('amount')) {
      const a = parseInt(params.get('amount'));
      Simulator.state.amount = a;
      if (amountSlider) amountSlider.value = a;
    }
    if (params.get('duration')) {
      const d = parseInt(params.get('duration'));
      Simulator.state.duration = d;
      if (durationSlider) durationSlider.value = d;
    }
  }
};

// ─── FAQ ──────────────────────────────────────────────────────────────────────
const SimFaqRenderer = {
  init: () => {
    const container = document.getElementById('simFaq');
    if (!container) return;

    SIM_FAQ.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'faq-item';
      el.innerHTML = `
        <button class="faq-item__question" aria-expanded="false" aria-controls="sfaq-${i}">
          ${item.q}
          <span class="faq-item__icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-item__answer" id="sfaq-${i}">
          <p>${item.a}</p>
        </div>`;
      container.appendChild(el);

      el.querySelector('.faq-item__question').addEventListener('click', () => {
        const open = el.classList.contains('open');
        container.querySelectorAll('.faq-item.open').forEach(o => {
          o.classList.remove('open');
          o.querySelector('.faq-item__question').setAttribute('aria-expanded','false');
        });
        if (!open) {
          el.classList.add('open');
          el.querySelector('.faq-item__question').setAttribute('aria-expanded','true');
        }
      });
    });
  }
};

// ─── Initialisation ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Simulator.initListeners();
  Simulator.update();
  SimFaqRenderer.init();
});
