# Breadcrumbs — Official LA28 Village Map

Interactive mobile web prototype of **Breadcrumbs**, the landmark-guided wayfinding app for the LA28 Olympic Village (UCLA Hill).

## Implemented Flows

1. **Onboarding** — Splash screen, searchable 7-language selector (`English (US)`, `English (UK)`, `Français`, `Deutsch`, `日本語`, `한국어`, `português`), and Olympic ID Sign In.
2. **Map & Navigation** — Interactive UCLA Hill Village map with category filters (`All`, `Dining`, `Services`, `Sports Facility`), destination preview sheet, accessibility step-free route toggle, and active breadcrumb photo drawer.
3. **Creating Breadcrumbs (Admin)** — Admin configuration menu, destination picker, map placement, camera viewfinder, review/direction editor, zoomed confirmation, and live persistence.
4. **Crowdsource Breadcrumbs** — Streamlined athlete map-to-camera breadcrumb creation workflow.
5. **Account** — Profile card, language switcher pill, and Privacy / Support / Accessibility / Log Out actions.

## Running Locally

1. Copy `js/config.example.js` to `js/config.local.js` and paste your Mapbox public token (`pk.*`) — or enter it in the in-app prompt (saved to `localStorage`).
2. Start a local static server:

```bash
python3 -m http.server 8095
```

Then open [http://localhost:8095](http://localhost:8095) in your browser.
