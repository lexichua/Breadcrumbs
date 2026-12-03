import { getLang } from '../i18n.js?v=10';
import { state } from '../state.js?v=10';
import { renderStatusBar, renderNavBar } from '../components.js?v=10';

export function renderAccountScreen() {
  const t = getLang(state.language);

  return `
    <div class="screen screen-account">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <div class="account-top-bar">
        <h1 class="page-title-archivo">${t.accountHeader}</h1>
        <button type="button" class="account-lang-pill" data-action="account-open-language" aria-label="Change language">
          <img src="${t.flag}" alt="" />
          <span>${t.shortLabel}</span>
        </button>
      </div>

      <section class="account-profile-card" aria-label="Profile">
        <div class="account-avatar">${state.user.initials}</div>
        <h2 class="account-name">${state.user.name}</h2>
        <p class="account-email">${state.user.email}</p>
      </section>

      <section class="account-menu-card" aria-label="Account settings">
        <button type="button" class="outline-row-btn" data-action="account-privacy">
          <span>${t.privacy}</span>
        </button>
        <button type="button" class="outline-row-btn" data-action="account-support">
          <span>${t.support}</span>
        </button>
        <button type="button" class="outline-row-btn" data-action="account-accessibility">
          <span>${t.accessibility}</span>
        </button>
        <button type="button" class="outline-row-btn" data-action="account-logout">
          <span>${t.logOut}</span>
        </button>
      </section>

      ${renderNavBar('you')}
    </div>
  `;
}
