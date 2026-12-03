import { ASSETS } from '../assets.js?v=11';
import { LANGUAGES, getLang } from '../i18n.js?v=11';
import { state } from '../state.js?v=11';
import { renderStatusBar, renderSearchGlyph } from '../components.js?v=11';

export function renderSplashScreen() {
  return `
    <div class="splash-crossfade-wrap">
      ${renderLanguageScreen({ hideGreeting: true })}
      <div class="screen screen-splash" id="splash-overlay" aria-label="Breadcrumbs Official LA28 Village Map">
        <img class="splash-emblem" src="${ASSETS.la28SplashLogo}" alt="LA28 Olympic Emblem" />
        <img class="splash-wordmark" src="${ASSETS.breadcrumbsWordmark}" alt="Breadcrumbs" />
        <p class="splash-footer">Official LA28 Village Map</p>
      </div>
    </div>
  `;
}

export function renderLanguageScreen({ hideGreeting = false } = {}) {
  const t = getLang(state.language);
  const query = state.languageSearch.trim().toLowerCase();
  const filtered = LANGUAGES.filter((lang) => {
    if (!query) return true;
    return (
      lang.name.toLowerCase().includes(query) ||
      lang.greeting.toLowerCase().includes(query) ||
      lang.code.toLowerCase().includes(query)
    );
  });

  const isLongGreeting = t.greeting.length > 7;
  const chars = Array.from(t.greeting);
  const greetingMarkup = hideGreeting
    ? ''
    : state.animateGreeting
      ? chars
          .map(
            (ch, idx) =>
              `<span class="greeting-char" style="--char-i:${idx};">${ch === ' ' ? '&nbsp;' : ch}</span>`
          )
          .join('')
      : t.greeting;

  return `
    <div class="screen screen-language">
      ${renderStatusBar('dark')}

      <div class="lang-header-row">
        ${
          state.languageReturnTo === 'account'
            ? `<button class="back-icon-btn" data-action="lang-back" aria-label="Back">
                 <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
               </button>`
            : ''
        }
        <h1 class="page-title-archivo">${t.header}</h1>
      </div>

      <p class="lang-greeting ${isLongGreeting ? 'long' : ''}" aria-label="${t.greeting}">${greetingMarkup}</p>

      <div class="lang-card">
        <div class="card-search-wrap">
          ${renderSearchGlyph()}
          <input
            type="text"
            class="card-search-input"
            id="lang-search-input"
            placeholder="${t.searchPlaceholder}"
            value="${escapeAttr(state.languageSearch)}"
            autocomplete="off"
          />
        </div>

        <div class="lang-list" role="listbox" aria-label="Languages">
          ${
            filtered.length
              ? filtered
                  .map(
                    (lang) => `
                    <button
                      type="button"
                      class="lang-row ${state.language === lang.code ? 'selected' : ''}"
                      data-action="select-language"
                      data-lang="${lang.code}"
                      role="option"
                      aria-selected="${state.language === lang.code ? 'true' : 'false'}"
                    >
                      <img class="lang-flag" src="${lang.flag}" alt="" />
                      <span class="lang-name">${lang.name}</span>
                    </button>
                  `
                  )
                  .join('')
              : `<p style="text-align:center;color:#969696;padding:24px 0;font-size:14px;">No matching languages</p>`
          }
        </div>
      </div>

      <button type="button" class="btn-dark lang-continue-btn" data-action="lang-continue">
        ${t.continueBtn}
      </button>
    </div>
  `;
}

export function renderSignInScreen() {
  const t = getLang(state.language);
  return `
    <div class="screen screen-signin">
      ${renderStatusBar('dark')}

      <div class="signin-header">
        <button type="button" class="back-icon-btn" data-action="signin-back" aria-label="Back to language selection">
          <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
        </button>
        <h1 class="page-title-archivo">${t.signInHeader}</h1>
      </div>

      <div class="signin-card">
        <img class="signin-logo" src="${ASSETS.la28SignInLogo}" alt="LA28 Logo" />
        <h2 class="signin-title">${t.signInTitle}</h2>
        <p class="signin-subtitle">${t.signInSubtitle}</p>

        <div class="signin-fields">
          <div class="signin-input-box">
            <img class="signin-field-icon" src="${ASSETS.userInputIcon}" alt="" />
            <input
              type="text"
              class="signin-input"
              id="signin-olympic-id"
              placeholder="${t.olympicIdPlaceholder}"
              value="${escapeAttr(state.olympicId)}"
              autocomplete="username"
            />
          </div>

          <div class="signin-input-box">
            <img class="signin-field-icon" src="${ASSETS.lockInputIcon}" alt="" />
            <input
              type="${state.showPassword ? 'text' : 'password'}"
              class="signin-input"
              id="signin-password"
              placeholder="${t.passwordPlaceholder}"
              value="${escapeAttr(state.password)}"
              autocomplete="current-password"
            />
            <button
              type="button"
              class="signin-eye-btn"
              data-action="toggle-password"
              aria-label="${state.showPassword ? 'Hide password' : 'Show password'}"
            >
              <img src="${ASSETS.eyeOffIcon}" alt="" style="width:18px;height:18px;opacity:${state.showPassword ? '1' : '0.65'};" />
            </button>
          </div>
        </div>

        <div class="signin-help-row">
          <button type="button" class="signin-help-link" data-action="open-help">
            ${t.needHelp}
          </button>
        </div>
      </div>

      <button type="button" class="btn-dark signin-submit-btn" data-action="signin-submit">
        ${t.signInTitle}
      </button>
    </div>
  `;
}

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}
