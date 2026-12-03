import { ASSETS } from '../assets.js?v=12';
import { getLang } from '../i18n.js?v=12';
import { state } from '../state.js?v=12';
import { renderStatusBar, renderNavBar, renderToggle } from '../components.js?v=12';

export function renderBreadcrumbsHubScreen() {
  const phase = state.crowdPhase || 'hub';
  const draft = state.crowdDraft;
  const isAcc = Boolean(draft.accessible);
  const photo = draft.photo || ASSETS.photoMuffins;

  return `
    <div class="screen screen-map-overlay screen-breadcrumbs-hub phase-${phase}">
      ${renderStatusBar('dark')}

      <h1 class="page-title-archivo crowd-hub-title">CREATE YOUR OWN BREADCRUMBS</h1>

      <!-- Tap peeking map card on the left in Hub mode to bring map back in -->
      <button
        type="button"
        class="crowd-map-peek-hit"
        data-action="crowd-start-place"
        aria-label="Open map to create breadcrumb"
      ></button>

      <!-- Sliding Right Panel: Received Breadcrumbs + Create Breadcrumb CTA (Figma 297:6577) -->
      <div class="crowd-side-panel" aria-hidden="${phase !== 'hub' ? 'true' : 'false'}">
        <div class="crowd-received-card">
          <h2 class="crowd-received-heading">Received Breadcrumbs</h2>
          <div class="crowd-received-list">
            ${state.receivedBreadcrumbs
              .map(
                (item) => `
                <button
                  type="button"
                  class="crowd-received-item"
                  data-action="crowd-open-received"
                  data-dest="${item.destId}"
                  data-title="${escapeAttr(item.title)}"
                >
                  <span>${escapeHtml(item.title)}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <button type="button" class="crowd-create-btn" data-action="crowd-start-place">
          Create Breadcrumb
        </button>
      </div>

      <!-- Centered Map Card Overlay: Walk pill + I'm There CTA (Figma 297:6673) -->
      <div class="crowd-place-overlay" aria-hidden="${phase !== 'place' ? 'true' : 'false'}">
        <div class="crowd-walk-pill">Walk to where you want your Breadcrumb</div>

        <button type="button" class="crowd-im-there-btn" data-action="crowd-im-there">
          I’m There
        </button>
      </div>

      ${renderNavBar('breadcrumbs')}

      <!-- Dark Send Breadcrumb Modal Overlay (Figma 297:7060) -->
      ${
        phase === 'send'
          ? `
          <div class="crowd-send-backdrop" data-action="crowd-send-cancel">
            <section
              class="crowd-send-card"
              onclick="event.stopPropagation()"
              aria-label="Send Breadcrumb"
            >
              <span class="review-card-handle" aria-hidden="true"></span>

              <div class="crowd-send-photo">
                <img src="${photo}" alt="Captured landmark photo" />
              </div>

              <div class="crowd-send-dot-row">
                <span class="review-step-dot active ${isAcc ? 'accessible' : ''}"></span>
              </div>

              <div class="review-accessibility-row">
                <span class="review-accessibility-label">Is this for accessibility purposes?</span>
                <div class="review-accessibility-controls">
                  ${renderToggle(isAcc, 'crowd-toggle-accessible')}
                  <svg class="review-wheelchair-icon ${isAcc ? 'active' : ''}" width="15" height="18" viewBox="0 0 15 18" fill="none" aria-hidden="true">
                    <circle cx="5.2" cy="2.6" r="1.6" stroke="currentColor" stroke-width="1.5"/>
                    <path d="M5.2 4.8V10.1H10.5L12.6 15.2H14.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M5.2 7.4H9.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    <path d="M9.6 13.5C9.1 15.2 7.5 16.5 5.6 16.5C3.3 16.5 1.5 14.7 1.5 12.4C1.5 10.6 2.7 9 4.4 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </div>
              </div>

              <textarea
                class="crowd-send-textarea"
                id="crowd-note-input"
                placeholder="I FOUND THE CHOCOLATE MUFFINS!"
              >${escapeHtml(draft.note)}</textarea>

              <label class="crowd-recipient-box" for="crowd-recipient-input">
                <span class="crowd-recipient-prefix">TO:</span>
                <input
                  type="text"
                  class="crowd-recipient-input"
                  id="crowd-recipient-input"
                  placeholder="Tasha Danvers"
                  value="${escapeAttr(draft.recipient)}"
                  autocomplete="off"
                />
              </label>
            </section>

            <button
              type="button"
              class="crowd-send-cta"
              data-action="crowd-send"
              onclick="event.stopPropagation()"
            >
              Send Breadcrumb
            </button>
          </div>
        `
          : ''
      }
    </div>
  `;
}

export function renderCrowdCameraScreen() {
  const t = getLang(state.language);
  const photo = state.crowdDraft.photo || ASSETS.photoMuffins;

  return `
    <div class="screen screen-camera screen-crowd-camera">
      <img class="camera-bg-blur crowd-bg" src="${photo}" alt="" />
      <div class="camera-dark-overlay"></div>

      <div class="camera-clear-window crowd-window">
        <img src="${photo}" alt="Camera viewfinder" />
      </div>

      <!-- 4 Viewfinder Corner Brackets (Figma 200:8169) -->
      <img class="vf-corner tl" src="${ASSETS.viewfinderCornerLeft}" alt="" />
      <img class="vf-corner tr" src="${ASSETS.viewfinderCornerRight}" alt="" />
      <img class="vf-corner bl" src="${ASSETS.viewfinderCornerLeft}" alt="" />
      <img class="vf-corner br" src="${ASSETS.viewfinderCornerRight}" alt="" />

      ${renderStatusBar('light')}

      <div class="camera-top-controls">
        <button type="button" class="camera-icon-btn" data-action="crowd-camera-back" aria-label="Back">
          <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
            <path d="M7 1L1 7L7 13" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button type="button" class="camera-icon-btn" data-action="camera-upload" aria-label="Upload landmark photo" title="Upload Photo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2"></rect>
            <circle cx="8.5" cy="10.5" r="1.5"></circle>
            <path d="M21 15l-5-5L5 19"></path>
          </svg>
        </button>
      </div>

      <h2 class="camera-title">${t.snapTitle}</h2>
      <p class="camera-subtitle">${t.snapSubtitle}</p>

      <button type="button" class="shutter-btn" data-action="crowd-camera-capture" aria-label="Take photo">
        <img class="shutter-outer" src="${ASSETS.shutterOuterRing}" alt="" />
        <img class="shutter-inner" src="${ASSETS.shutterInnerCircle}" alt="" />
      </button>
    </div>
  `;
}

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
