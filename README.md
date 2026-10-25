# DERESUME Frontend

React 19 + Vite SPA for DERESUME.

## Stack

- React 19, Vite, react-router-dom
- Bootstrap 5 base + custom inline design system (editorial dark/paper theme)
- lucide-react icons

## Setup

```bash
cp .env.example .env   # VITE_API_URL=http://localhost:8000
npm install
npm run dev
```

Requires the backend running (see ../backend/README.md) — the app calls it
directly, there's no mock/offline mode.

## Structure

```
src/
  home.jsx                    Public marketing/landing page
  dashboard.jsx                User dashboard (overview, resumes, settings + nav)
  admin/admin.jsx              Admin dashboard (users, resumes, templates, etc.)
  App.jsx                      Route definitions
  context/AuthContext.jsx      Auth state, login/register/logout
  components/RouteGuards.jsx   ProtectedRoute / AdminRoute / GuestRoute
  components/                  Shared UI: RepeatingSection, CoverLettersPanel,
                                AIToolsPanel, TemplatesPanel, AnalyticsBillingHelp
  pages/auth/                  Login, Register, ForgotPassword, ResetPassword
  pages/dashboard/ResumeBuilder.jsx   Full resume editor (all 8 sub-sections,
                                       PDF export, ATS check)
  services/                    api.js (fetch client + token refresh), plus one
                                file per domain (auth, resumes, admin, misc)
```

## Build

```bash
npm run build
```

Output goes to `dist/`.
