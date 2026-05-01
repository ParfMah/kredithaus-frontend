# KreditHaus — Frontend

Site web statique en **HTML5 / CSS3 / JavaScript pur** (aucun framework).

---

## 📁 Structure

```
frontend/
├── index.html          → Page d'accueil (hero animé, services, FAQ...)
├── services.html       → Les 5 produits de crédit détaillés
├── simulation.html     → Calculateur de prêt (PMT + amortissement)
├── about.html          → À propos (mission, équipe, timeline)
├── contact.html        → Formulaire de contact + FAQ
├── application.html    → Demande de prêt en 4 étapes
├── auth.html           → Connexion / Inscription
├── dashboard.html      → Espace utilisateur connecté
├── admin.html          → CMS Administrateur
│
├── css/
│   ├── variables.css   → Variables CSS globales (couleurs, typo, espacements)
│   ├── main.css        → Composants réutilisables (navbar, boutons, footer...)
│   ├── animations.css  → Keyframes et classes d'animation
│   ├── responsive.css  → Breakpoints (mobile/tablette/desktop) + grilles
│   ├── home.css        → Styles spécifiques page d'accueil
│   ├── services.css    → Styles page services
│   ├── simulation.css  → Styles calculateur
│   ├── auth.css        → Styles formulaires login/register
│   ├── dashboard.css   → Styles tableau de bord utilisateur
│   ├── admin.css       → Styles panneau administrateur
│   ├── application.css → Styles formulaire multi-étapes
│   ├── about.css       → Styles page À propos
│   └── contact.css     → Styles page Contact
│
└── js/
    ├── main.js         → Utilitaires globaux partagés sur toutes les pages
    │                     (Auth, api(), Toast, Navbar, ScrollReveal, CountUp...)
    ├── home.js         → Particules, calculateur hero, animations accueil
    ├── services.js     → Rendu dynamique des 5 fiches produits
    ├── simulation.js   → Logique PMT, tableau amortissement, graphique
    ├── about.js        → Rendu mission, valeurs, équipe, timeline
    ├── contact.js      → Formulaire contact + FAQ
    ├── application.js  → Formulaire 4 étapes (validation, soumission API)
    ├── auth.js         → Login / Register (JWT, force mot de passe)
    ├── dashboard.js    → Dashboard utilisateur (demandes, docs, profil)
    └── admin.js        → CMS Admin (KPIs, demandes, users, zinssätze)
```

---

## 🔧 Variables importantes dans `js/main.js`

```javascript
const CONFIG = {
  API_BASE: 'http://localhost:5000/api',  // ← URL backend en local
  TOKEN_KEY: 'kredithaus_token',
  USER_KEY:  'kredithaus_user'
};
```

> **En production**, remplacer `http://localhost:5000/api`
> par l'URL Render de votre backend, ex :
> `https://kredithaus-backend.onrender.com/api`

---

## 🚀 Lancer en local

**Avec VS Code Live Server** (recommandé) :
1. Ouvrir le dossier `frontend/` dans VS Code
2. Clic droit sur `index.html` → Open with Live Server
3. → http://127.0.0.1:5500

**Avec npx serve** :
```bash
npx serve .
```

---

## 🌐 Déploiement sur Render (Static Site)

1. Créer un service **Static Site** sur Render
2. Root directory : `frontend`
3. Publish directory : `.` (point)
4. Avant de déployer : mettre à jour `API_BASE` dans `js/main.js`
   avec l'URL de votre backend Render

---

## 🎨 Design System

| Variable | Valeur |
|----------|--------|
| Couleur primaire | `#0A1628` (bleu nuit) |
| Couleur accent | `#C9A84C` (or) |
| Police titres | Sora (Google Fonts) |
| Police corps | DM Sans (Google Fonts) |
| Breakpoint mobile | < 768px |
| Breakpoint tablette | 768px – 1023px |

---

## 📋 Pages et leurs dépendances JS/CSS

| Page | CSS supplémentaire | JS supplémentaire |
|------|-------------------|-------------------|
| index.html | home.css | home.js |
| services.html | services.css | services.js |
| simulation.html | simulation.css | simulation.js |
| about.html | about.css | about.js |
| contact.html | contact.css | contact.js |
| application.html | application.css | application.js |
| auth.html | auth.css | auth.js |
| dashboard.html | dashboard.css | dashboard.js |
| admin.html | admin.css | admin.js |

Toutes les pages chargent : `variables.css` + `main.css` + `animations.css` + `responsive.css` + `main.js`
