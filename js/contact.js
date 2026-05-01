// js/contact.js - Logique page Contact

document.addEventListener('DOMContentLoaded', () => {
  ContactPage.renderInfos();
  ContactPage.renderFAQ();
  ContactPage.initForm();
});

const ContactPage = {

  // ─── Infos de contact dynamiques ──────────────────────────────────────────
  renderInfos: () => {
    const container = document.getElementById('contactInfoItems');
    if (!container) return;

    const infos = [
      { icon: '📧', label: 'E-Mail', value: 'kontakt@kredithaus.de' },
      { icon: '📞', label: 'Telefon', value: '+49 30 12345678' },
      { icon: '📍', label: 'Adresse', value: 'Kurfürstendamm 123\n10711 Berlin, Deutschland' },
      { icon: '🌐', label: 'Website', value: 'www.kredithaus.de' },
    ];

    container.innerHTML = infos.map(info => `
      <div class="contact-info__item">
        <div class="contact-info__icon">${info.icon}</div>
        <div>
          <div class="contact-info__label">${info.label}</div>
          <div class="contact-info__value">${info.value.replace('\n', '<br>')}</div>
        </div>
      </div>`).join('');
  },

  // ─── FAQ contact ──────────────────────────────────────────────────────────
  renderFAQ: () => {
    const container = document.getElementById('contactFaq');
    if (!container) return;

    const faqs = [
      { q: 'Wie schnell erhalte ich eine Antwort auf meine Nachricht?', a: 'Wir antworten auf alle Anfragen innerhalb von einem Werktag — in der Regel noch am selben Tag. Bei dringenden Anliegen empfehlen wir den direkten Anruf.' },
      { q: 'Kann ich auch samstags eine Beratung erhalten?', a: 'Ja, samstags sind wir von 10:00 bis 14:00 Uhr telefonisch erreichbar. Für komplexere Anfragen empfehlen wir einen Termin unter der Woche zu vereinbaren.' },
      { q: 'In welchen Sprachen bieten Sie Support an?', a: 'Unser Kundensupport ist auf Deutsch, Englisch und Türkisch verfügbar. Weitere Sprachunterstützungen sind in Planung.' },
      { q: 'Wie kann ich den Status meines Antrags abfragen?', a: 'Den aktuellen Status Ihres Kreditantrags können Sie jederzeit in Ihrem persönlichen Dashboard einsehen. Alternativ können Sie uns per E-Mail oder Telefon kontaktieren.' },
      { q: 'An wen wende ich mich bei Beschwerden?', a: 'Für Beschwerden wenden Sie sich bitte direkt an beschwerde@kredithaus.de oder rufen Sie unsere Beschwerdehotline unter +49 30 12345679 an. Wir nehmen jede Rückmeldung ernst und bearbeiten Beschwerden innerhalb von 5 Werktagen.' },
    ];

    faqs.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'faq-item';
      el.innerHTML = `
        <button class="faq-item__question" aria-expanded="false" aria-controls="cfaq-${i}">
          ${item.q}
          <span class="faq-item__icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-item__answer" id="cfaq-${i}">
          <p>${item.a}</p>
        </div>`;
      container.appendChild(el);

      el.querySelector('.faq-item__question').addEventListener('click', () => {
        const open = el.classList.contains('open');
        container.querySelectorAll('.faq-item.open').forEach(o => {
          o.classList.remove('open');
          o.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          el.classList.add('open');
          el.querySelector('.faq-item__question').setAttribute('aria-expanded', 'true');
        }
      });
    });
  },

  // ─── Formulaire de contact ────────────────────────────────────────────────
  initForm: () => {
    const form   = document.getElementById('contactForm');
    const result = document.getElementById('contactResult');
    const btn    = document.getElementById('contactSubmit');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validation
      let valid = true;
      const fields = [
        { id: 'contactFirstName', rules: { required: true } },
        { id: 'contactLastName',  rules: { required: true } },
        { id: 'contactEmail',     rules: { required: true, email: true } },
        { id: 'contactSubject',   rules: { required: true } },
        { id: 'contactMessage',   rules: { required: true, minLength: 10 } },
      ];

      fields.forEach(({ id, rules }) => {
        const input = document.getElementById(id);
        if (input && !KH.validateField(input, rules)) valid = false;
      });

      const privacy = document.getElementById('contactPrivacy');
      const privacyErr = document.getElementById('contactPrivacyError');
      if (privacy && !privacy.checked) {
        if (privacyErr) privacyErr.textContent = 'Bitte akzeptieren Sie die Datenschutzerklärung.';
        valid = false;
      } else if (privacyErr) {
        privacyErr.textContent = '';
      }

      if (!valid) return;

      // Envoi (simulation — le backend recevra les données)
      btn.disabled = true;
      btn.textContent = 'Wird gesendet...';

      try {
        // Ici on pourrait appeler une route /api/contact (non implémentée côté backend)
        // Pour l'instant : simulation d'envoi avec délai
        await new Promise(r => setTimeout(r, 1200));

        result.innerHTML = `
          <div class="alert alert--success" style="margin-top:1rem;">
            ✅ Ihre Nachricht wurde erfolgreich gesendet. Wir melden uns innerhalb von einem Werktag bei Ihnen.
          </div>`;
        form.reset();

      } catch (err) {
        result.innerHTML = `
          <div class="alert alert--error" style="margin-top:1rem;">
            ❌ Fehler beim Senden. Bitte versuchen Sie es erneut oder schreiben Sie uns direkt an kontakt@kredithaus.de
          </div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Nachricht senden';
      }
    });

    // Validation live
    form.querySelectorAll('.form-control').forEach(input => {
      input.addEventListener('blur', () => {
        if (input.type === 'email') KH.validateField(input, { email: true });
        else if (input.required)   KH.validateField(input, { required: true });
      });
    });
  }
};
