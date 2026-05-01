// js/about.js - Contenu et logique page Über uns

document.addEventListener('DOMContentLoaded', () => {
  AboutRenderer.renderMission();
  AboutRenderer.renderValues();
  AboutRenderer.renderStats();
  AboutRenderer.renderTeam();
  AboutRenderer.renderTimeline();
});

const AboutRenderer = {

  // ─── Mission ────────────────────────────────────────────────────────────────
  renderMission: () => {
    const section = document.getElementById('mission');
    if (!section) return;

    section.innerHTML = `
      <div class="container">
        <div class="about-layout">
          <div class="about-text reveal">
            <div class="about-text__badge">🏛 Unsere Mission</div>
            <h2 class="about-text__title">Wir glauben an <span>faire</span><br>Finanzierung für alle</h2>
            <p class="about-text__body">
              KreditHaus wurde 2015 mit einer klaren Vision gegründet: Finanzierung soll einfach, transparent und für jeden zugänglich sein — unabhängig von Herkunft, Beruf oder Hintergrund.
            </p>
            <p class="about-text__body">
              Wir kombinieren modernste Technologie mit persönlichem Service, um Ihnen die besten Konditionen zu fairen Bedingungen zu bieten. Kein Kleingedrucktes, keine versteckten Kosten — nur ehrliche Finanzlösungen.
            </p>
            <div style="display:flex;gap:1.5rem;flex-wrap:wrap;margin-top:1.5rem;">
              <div style="text-align:center;padding:1rem 1.5rem;background:rgba(201,168,76,0.08);border:1px solid rgba(201,168,76,0.2);border-radius:12px;">
                <div style="font-family:'Sora',sans-serif;font-size:2rem;font-weight:800;color:var(--color-accent);">2015</div>
                <div style="font-size:.75rem;color:var(--color-mid-gray);margin-top:2px;">Gegründet</div>
              </div>
              <div style="text-align:center;padding:1rem 1.5rem;background:rgba(201,168,76,0.08);border:1px solid rgba(201,168,76,0.2);border-radius:12px;">
                <div style="font-family:'Sora',sans-serif;font-size:2rem;font-weight:800;color:var(--color-accent);">Berlin</div>
                <div style="font-size:.75rem;color:var(--color-mid-gray);margin-top:2px;">Hauptsitz</div>
              </div>
              <div style="text-align:center;padding:1rem 1.5rem;background:rgba(201,168,76,0.08);border:1px solid rgba(201,168,76,0.2);border-radius:12px;">
                <div style="font-family:'Sora',sans-serif;font-size:2rem;font-weight:800;color:var(--color-accent);">120+</div>
                <div style="font-size:.75rem;color:var(--color-mid-gray);margin-top:2px;">Mitarbeiter</div>
              </div>
            </div>
          </div>
          <div class="reveal reveal--right">
            <div style="background:linear-gradient(135deg,var(--color-primary),#1a3a6b);border-radius:24px;padding:2.5rem;color:#fff;position:relative;overflow:hidden;">
              <div style="position:absolute;top:-40px;right:-40px;width:200px;height:200px;background:rgba(201,168,76,0.06);border-radius:50%;"></div>
              <div style="font-size:3rem;margin-bottom:1.5rem;">🏆</div>
              <h3 style="color:#fff;font-size:1.375rem;margin-bottom:1rem;">Ausgezeichnete Qualität</h3>
              <div style="display:flex;flex-direction:column;gap:.75rem;">
                ${[
                  '🏅 Testsieger Kreditvergleich 2024',
                  '⭐ TÜV-zertifizierter Datenschutz',
                  '🏦 BaFin-lizenzierter Finanzdienstleister',
                  '💎 Focus Money Empfehlung 2023 & 2024',
                  '🌟 4,9/5 auf Trustpilot (4.832 Bewertungen)',
                ].map(a => `<div style="display:flex;gap:.75rem;align-items:center;font-size:.875rem;color:rgba(255,255,255,.8);">${a}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  },

  // ─── Valeurs ─────────────────────────────────────────────────────────────────
  renderValues: () => {
    const section = document.getElementById('values');
    if (!section) return;

    const values = [
      { icon: '🔍', title: 'Transparenz', text: 'Keine versteckten Kosten. Kein Kleingedrucktes. Wir zeigen Ihnen alles — klar, verständlich und ehrlich.' },
      { icon: '⚡', title: 'Geschwindigkeit', text: 'Ihre Zeit ist wertvoll. Deshalb haben wir jeden Prozessschritt digitalisiert und optimiert — für schnellste Entscheidungen.' },
      { icon: '🤝', title: 'Fairness', text: 'Faire Zinsen, faire Bedingungen. Wir verdienen nur dann, wenn unsere Kunden wirklich profitieren.' },
      { icon: '🛡', title: 'Sicherheit', text: 'Ihre Daten sind bei uns sicher. BaFin-reguliert, DSGVO-konform und mit modernsten Sicherheitsstandards.' },
      { icon: '💡', title: 'Innovation', text: 'Wir entwickeln unsere Plattform ständig weiter — für die beste digitale Kreditexperience in Deutschland.' },
      { icon: '❤️', title: 'Menschlichkeit', text: 'Hinter jedem Kreditantrag steht ein Mensch mit echten Zielen. Wir hören zu und beraten auf Augenhöhe.' },
    ];

    section.innerHTML = `
      <div class="container">
        <div class="section-header reveal">
          <div class="section-badge">💎 Unsere Werte</div>
          <h2 class="section-title">Was uns <span>antreibt</span></h2>
          <p class="section-subtitle">Sechs Grundwerte, die jede Entscheidung bei KreditHaus leiten.</p>
        </div>
        <div class="values-grid stagger-children">
          ${values.map((v, i) => `
            <div class="value-card reveal ${i > 0 ? `delay-${i * 100}` : ''}">
              <div class="value-card__icon">${v.icon}</div>
              <h3 class="value-card__title">${v.title}</h3>
              <p class="value-card__text">${v.text}</p>
            </div>`).join('')}
        </div>
      </div>`;
  },

  // ─── Statistiques ─────────────────────────────────────────────────────────────
  renderStats: () => {
    const section = document.getElementById('stats');
    if (!section) return;

    section.innerHTML = `
      <div class="container">
        <div class="section-header reveal" style="color:#fff;">
          <div class="section-badge">📊 Zahlen & Fakten</div>
          <h2 class="section-title" style="color:#fff;">KreditHaus in <span>Zahlen</span></h2>
        </div>
        <div class="stats-grid" style="max-width:1000px;margin:0 auto;">
          <div class="stat-item reveal"><div class="stat-number"><span data-count="50000" data-suffix="+">0</span></div><div class="stat-label">Zufriedene Kunden</div></div>
          <div class="stat-item reveal delay-100"><div class="stat-number"><span data-count="500" data-suffix=" Mio. €">0</span></div><div class="stat-label">Vergabevolumen</div></div>
          <div class="stat-item reveal delay-200"><div class="stat-number"><span data-count="120" data-suffix="+">0</span></div><div class="stat-label">Mitarbeiter</div></div>
          <div class="stat-item reveal delay-300"><div class="stat-number"><span data-count="9" data-suffix=">">0</span></div><div class="stat-label">Jahre Erfahrung</div></div>
        </div>
      </div>`;

    // Ré-init CountUp pour les nouveaux éléments
    CountUp.initAll();
  },

  // ─── Équipe ──────────────────────────────────────────────────────────────────
  renderTeam: () => {
    const section = document.getElementById('team');
    if (!section) return;

    const team = [
      { initials: 'MH', name: 'Michael Hoffmann', role: 'CEO & Gründer', color: '#1a3a6b' },
      { initials: 'SK', name: 'Sandra Klein',     role: 'CFO',           color: '#1e4d2b' },
      { initials: 'TB', name: 'Thomas Bauer',     role: 'CTO',           color: '#2d1b69' },
      { initials: 'LS', name: 'Laura Schulz',     role: 'Head of Risk',  color: '#4a1942' },
      { initials: 'FM', name: 'Felix Müller',     role: 'Head of Sales', color: '#1a3d2b' },
      { initials: 'AW', name: 'Anna Weber',       role: 'Head of UX',    color: '#3d1a00' },
      { initials: 'JP', name: 'Jonas Pfeiffer',   role: 'Lead Engineer', color: '#002b3d' },
      { initials: 'KR', name: 'Katja Richter',    role: 'Head of Legal', color: '#1a001a' },
    ];

    section.innerHTML = `
      <div class="container">
        <div class="section-header reveal">
          <div class="section-badge">👥 Unser Team</div>
          <h2 class="section-title">Die Menschen hinter <span>KreditHaus</span></h2>
          <p class="section-subtitle">Ein erfahrenes Team aus Finanz-, Tech- und Serviceprofis — vereint durch die Leidenschaft für faire Finanzierung.</p>
        </div>
        <div class="team-grid stagger-children">
          ${team.map((m, i) => `
            <div class="team-card reveal ${i > 0 ? `delay-${Math.min(i * 100, 700)}` : ''}">
              <div class="team-card__photo" style="background:linear-gradient(135deg,${m.color},${m.color}dd);">
                ${m.initials}
              </div>
              <div class="team-card__name">${m.name}</div>
              <div class="team-card__role">${m.role}</div>
            </div>`).join('')}
        </div>
      </div>`;
  },

  // ─── Timeline ────────────────────────────────────────────────────────────────
  renderTimeline: () => {
    const section = document.getElementById('timeline');
    if (!section) return;

    const events = [
      { year: '2015', title: 'Gründung in Berlin', text: 'KreditHaus wird mit der Mission gegründet, Finanzierung in Deutschland zu demokratisieren.' },
      { year: '2016', title: 'Erste 1.000 Kunden', text: 'Innerhalb des ersten Jahres vertrauen bereits 1.000 Kunden auf KreditHaus-Kredite.' },
      { year: '2018', title: 'BaFin-Lizenz erhalten', text: 'Offizieller Abschluss des Lizenzierungsverfahrens — KreditHaus ist nun vollständig reguliert.' },
      { year: '2019', title: 'Launch Immobilienkredit', text: 'Erweiterung des Produktportfolios mit dem Immobilienkredit und der Kreditumschuldung.' },
      { year: '2021', title: '25.000 Kunden & TÜV-Zertifikat', text: 'Meilenstein: 25.000 zufriedene Kunden. Gleichzeitig erhalten wir das TÜV-Datenschutzzertifikat.' },
      { year: '2023', title: 'Focus Money Auszeichnung', text: 'KreditHaus erhält den Focus Money Award als bester Online-Kreditanbieter in Deutschland.' },
      { year: '2024', title: '50.000+ Kunden & Expansion', text: 'Über 50.000 Kunden, 500 Mio. € Kreditvolumen und Expansion des Produktangebots.' },
    ];

    section.innerHTML = `
      <div class="container">
        <div class="section-header reveal">
          <div class="section-badge">📅 Unsere Geschichte</div>
          <h2 class="section-title">Von der Vision zur <span>Realität</span></h2>
          <p class="section-subtitle">Neun Jahre Wachstum, Innovation und Kundenzufriedenheit.</p>
        </div>
        <div class="timeline reveal">
          ${events.map((e, i) => `
            <div class="timeline-item">
              ${i % 2 === 0
                ? `<div class="timeline-content">
                    <div class="timeline-content__year">${e.year}</div>
                    <div class="timeline-content__title">${e.title}</div>
                    <div class="timeline-content__text">${e.text}</div>
                   </div>
                   <div class="timeline-dot">${e.year.slice(2)}</div>
                   <div class="timeline-spacer"></div>`
                : `<div class="timeline-spacer"></div>
                   <div class="timeline-dot">${e.year.slice(2)}</div>
                   <div class="timeline-content">
                    <div class="timeline-content__year">${e.year}</div>
                    <div class="timeline-content__title">${e.title}</div>
                    <div class="timeline-content__text">${e.text}</div>
                   </div>`}
            </div>`).join('')}
        </div>
      </div>`;
  }
};
