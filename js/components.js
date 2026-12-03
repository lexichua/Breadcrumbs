import { ASSETS } from './assets.js?v=12';
import { getLang } from './i18n.js?v=12';
import { state } from './state.js?v=12';

export function renderStatusBar(theme = 'dark') {
  const isLight = theme === 'light';
  return `
    <div class="status-bar ${isLight ? 'light' : ''}" aria-hidden="true">
      <span class="status-time">9:41</span>
      <div class="status-right">
        <div class="sim-bars">
          <span class="sim-bar"></span>
          <span class="sim-bar"></span>
          <span class="sim-bar"></span>
          <span class="sim-bar"></span>
        </div>
        <img class="status-wifi" src="${isLight ? ASSETS.wifiWhite : ASSETS.wifiBlack}" alt="" />
        <img class="status-battery" src="${isLight ? ASSETS.batteryWhite : ASSETS.batteryBlack}" alt="" />
      </div>
    </div>
  `;
}

export function renderSearchGlyph() {
  return `
    <svg class="search-glyph" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.6"/>
      <path d="M12.2 12.2L15.6 15.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderNavBar(activeTab = 'map') {
  const t = getLang(state.language);
  const mapIcon = activeTab === 'map' ? ASSETS.navMapActive : ASSETS.navMapOutline;
  const breadcrumbsIcon =
    activeTab === 'breadcrumbs' ? ASSETS.navBreadcrumbsActive : ASSETS.navBreadcrumbsOutline;
  const youIcon = activeTab === 'you' ? ASSETS.navYouActive : ASSETS.navYouOutline;
  const isAdmin = state.role === 'admin';

  return `
    <nav class="nav-bar" aria-label="Main Navigation">
      <button class="nav-item ${activeTab === 'map' ? 'active' : ''}" data-action="tab-map">
        <img src="${mapIcon}" alt="" />
        <span>${t.navMap}</span>
      </button>
      <button class="nav-item ${activeTab === 'breadcrumbs' ? 'active' : ''} ${isAdmin ? 'nav-item-admin-dot' : ''}" data-action="tab-breadcrumbs" title="${isAdmin ? 'Admin Configuration & Creation' : 'Create & Share Breadcrumbs'}">
        <img src="${breadcrumbsIcon}" alt="" />
        <span>${t.navBreadcrumbs}</span>
      </button>
      <button class="nav-item ${activeTab === 'you' ? 'active' : ''}" data-action="tab-you">
        <img src="${youIcon}" alt="" />
        <span>${t.navYou}</span>
      </button>
    </nav>
  `;
}

export function renderToggle(isOn, action = 'toggle-accessible') {
  return `
    <button
      type="button"
      class="toggle-switch ${isOn ? 'on' : ''}"
      role="switch"
      aria-checked="${isOn ? 'true' : 'false'}"
      aria-label="Step-free accessible route"
      data-action="${action}"
    >
      <span class="toggle-knob"></span>
    </button>
  `;
}

export function renderModal() {
  if (!state.modal) return '';

  const contentMap = {
    help: {
      title: 'Olympic ID Sign-In Help',
      body: 'Use your LA28 Accreditation ID (e.g. LA28-ATH-0428) or enter "ADMIN" to unlock Admin Breadcrumb Configuration. For demo purposes, you can sign in directly with any ID or leave fields blank.',
    },
    privacy: {
      title: 'Privacy & Location',
      body: 'Breadcrumbs uses on-campus Village location only while navigating so landmark cues stay accurate. Your Olympic ID is never shared on crowdsourced breadcrumbs.',
    },
    support: {
      title: 'LA28 Village Support',
      body: 'Need assistance inside the UCLA Olympic Village? Visit the Sunset Canyon Concierge Kiosk or call Village Desk Ext. 2028 (available 24/7 in 7 languages).',
    },
    accessibility: {
      title: 'Accessibility Preferences',
      body: `Step-free accessible routing is currently <strong>${state.accessibleRoute ? 'Enabled' : 'Disabled'}</strong>. Toggle it here or on any navigation card to prioritize elevators and ramps.`,
      extraBtn: `<button class="btn-amber" style="width:100%;margin-bottom:10px;" data-action="toggle-accessible">${state.accessibleRoute ? 'Disable' : 'Enable'} Step-Free Routes</button>`,
    },
    'config-info': {
      title: state.configInfoSection || 'Configuration',
      body: `Manage Village ${state.configInfoSection || 'settings'} for LA28 operations. Active destinations: ${state.destinations.length}. Total landmark breadcrumbs: ${state.destinations.reduce((acc, d) => acc + d.breadcrumbs.length, 0)}.`,
    },
  };

  const info = contentMap[state.modal];
  if (!info) return '';

  return `
    <div class="modal-backdrop" data-action="close-modal">
      <div class="modal-sheet" onclick="event.stopPropagation()">
        <h3 class="modal-title">${info.title}</h3>
        <p class="modal-body">${info.body}</p>
        ${info.extraBtn || ''}
        <button class="modal-close-btn" data-action="close-modal">Done</button>
      </div>
    </div>
  `;
}

export function renderToast() {
  if (!state.toast) return '';
  return `<div class="app-toast" role="status">${state.toast}</div>`;
}
