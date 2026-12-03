import { ASSETS } from '../assets.js?v=9';
import { CATEGORY_META } from '../data.js?v=9';
import { getLang } from '../i18n.js?v=9';
import { state, getDestination } from '../state.js?v=9';
import { renderStatusBar, renderSearchGlyph } from '../components.js?v=9';

const ADD_LOCATION_CATEGORIES = [
  { id: 'services', label: 'Service', icon: ASSETS.badgeServices },
  { id: 'sports', label: 'Sports Facility', icon: ASSETS.iconSportsList },
  { id: 'dining', label: 'Dining', icon: ASSETS.iconFoodList },
  { id: 'medical', label: 'Health Center', icon: ASSETS.iconMedicalList },
  { id: 'transit', label: 'Transit', icon: ASSETS.iconTransitList },
];

function renderRightChevron() {
  return `
    <svg class="config-row-chevron" width="6" height="11" viewBox="0 0 6 11" fill="none" aria-hidden="true">
      <path d="M1 1L5 5.5L1 10" stroke="#9E9E9E" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

function renderPlusIcon() {
  return `
    <svg class="config-plus-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="7" width="12" height="2" rx="1" fill="currentColor"/>
      <rect x="7" y="2" width="2" height="12" rx="1" fill="currentColor"/>
    </svg>
  `;
}

export function renderAdminConfigScreen() {
  const t = getLang(state.language);

  return `
    <div class="screen screen-config">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <div class="config-header-row">
        <h1 class="page-title-archivo">${t.configHeader}</h1>
        <button type="button" class="config-admin-avatar" data-action="tab-you" aria-label="Admin Account" title="Account">
          AC
        </button>
      </div>

      <div class="config-card">
        <div class="list-stack">
          <button type="button" class="outline-row-btn" data-action="admin-open-destinations">
            <span>Map Locations</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-start-create">
            <span>Create Breadcrumbs</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-config-info" data-section="Tags">
            <span>Tags</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-config-info" data-section="Map Settings">
            <span>Map Settings</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-config-info" data-section="Manage Users">
            <span>Manage Users</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="account-accessibility">
            <span>Accessibility</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="account-privacy">
            <span>Privacy</span>
            ${renderRightChevron()}
          </button>
          <button type="button" class="outline-row-btn" data-action="account-support">
            <span>Support</span>
            ${renderRightChevron()}
          </button>
        </div>

        <div class="config-divider"></div>

        <div class="config-actions-stack">
          <button type="button" class="config-action-btn dark" data-action="admin-start-add-location">
            ${renderPlusIcon()}
            <span>Add Map Location</span>
          </button>
          <button type="button" class="config-action-btn gold" data-action="admin-start-create">
            ${renderPlusIcon()}
            <span>Create Breadcrumbs</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderAddLocationScreen() {
  const nl = state.newLocation;
  const selectedCat =
    ADD_LOCATION_CATEGORIES.find((c) => c.id === nl.category) || null;
  const isDetails = nl.step === 'details' && Boolean(selectedCat);
  const isPlacePin = nl.step === 'place-pin' && Boolean(selectedCat);

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <div class="add-loc-header">
        <button type="button" class="back-icon-btn" data-action="add-loc-back" aria-label="Back">
          <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
        </button>
        <h1 class="page-title-archivo">ADD MAP LOCATION</h1>
      </div>

      ${
        isPlacePin
          ? `<div class="add-loc-place-pill">Place Location on Map</div>`
          : ''
      }

      <section class="add-loc-sheet ${isDetails ? 'details-mode' : 'picker-mode'}" aria-label="Add Map Location">
        <span class="add-loc-handle" aria-hidden="true"></span>

        ${
          isDetails
            ? `
            <button type="button" class="add-loc-selected-head" data-action="add-loc-change-cat" title="Change category">
              <img src="${selectedCat.icon}" alt="" />
              <span>${selectedCat.label}</span>
            </button>

            <div class="add-loc-form">
              <label class="add-loc-field">
                <span class="add-loc-label">Name</span>
                <input
                  type="text"
                  class="add-loc-input"
                  id="add-loc-name-input"
                  placeholder="Location Name"
                  value="${escapeAttr(nl.name)}"
                  autocomplete="off"
                />
              </label>

              <label class="add-loc-field">
                <span class="add-loc-label">Description</span>
                <textarea
                  class="add-loc-textarea"
                  id="add-loc-desc-input"
                  placeholder="Location Description"
                >${escapeHtml(nl.description)}</textarea>
              </label>
            </div>

            <button type="button" class="add-loc-submit-btn" data-action="add-loc-submit">
              Add Location
            </button>
          `
            : `
            <div class="add-loc-cat-grid" role="radiogroup" aria-label="Location category">
              ${ADD_LOCATION_CATEGORIES.map((cat) => {
                const isSel = nl.category === cat.id;
                return `
                  <button
                    type="button"
                    class="add-loc-cat-tile ${isSel ? 'selected' : ''}"
                    data-action="add-loc-select-cat"
                    data-category="${cat.id}"
                    role="radio"
                    aria-checked="${isSel ? 'true' : 'false'}"
                  >
                    <img src="${cat.icon}" alt="" />
                    <span>${cat.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          `
        }
      </section>
    </div>
  `;
}

export function renderChooseDestinationScreen() {
  const t = getLang(state.language);
  const q = state.adminDestSearch.trim().toLowerCase();

  const items = state.destinations.filter((d) => {
    if (d.hiddenInAdminList) return false;
    if (state.adminDestFilter !== 'all' && d.category !== state.adminDestFilter) return false;
    if (q && !d.name.toLowerCase().includes(q)) return false;
    return true;
  });

  return `
    <div class="screen screen-choose-dest">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <div class="choose-dest-header">
        <button type="button" class="back-icon-btn" data-action="admin-back-config" aria-label="Back to configuration">
          <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
        </button>
        <h1 class="page-title-archivo">${t.chooseDestHeader}</h1>
      </div>

      <div class="choose-dest-card">
        <div class="card-search-wrap">
          ${renderSearchGlyph()}
          <input
            type="text"
            class="card-search-input"
            id="admin-dest-search"
            placeholder="${t.mapSearch}"
            value="${escapeAttr(state.adminDestSearch)}"
            autocomplete="off"
          />
        </div>

        <div class="choose-dest-filters">
          <button
            type="button"
            class="filter-chip all-chip ${state.adminDestFilter === 'all' ? 'active-all' : ''}"
            data-action="admin-set-filter"
            data-filter="all"
          >
            <span>${t.filterAll}</span>
          </button>
          <button
            type="button"
            class="filter-chip ${state.adminDestFilter === 'dining' ? 'active-dining' : ''}"
            data-action="admin-set-filter"
            data-filter="dining"
          >
            <img src="${ASSETS.filterDiningIcon}" alt="" style="height:19px;" />
            <span>${t.filterDining}</span>
          </button>
          <button
            type="button"
            class="filter-chip ${state.adminDestFilter === 'services' ? 'active-services' : ''}"
            data-action="admin-set-filter"
            data-filter="services"
          >
            <img src="${ASSETS.filterServicesIcon}" alt="" style="height:18px;" />
            <span>${t.filterServices}</span>
          </button>
          <button
            type="button"
            class="filter-chip ${state.adminDestFilter === 'sports' ? 'active-sports' : ''}"
            data-action="admin-set-filter"
            data-filter="sports"
          >
            <img src="${ASSETS.filterSportsIcon}" alt="" style="height:10px;" />
            <span>${t.filterSports}</span>
          </button>
        </div>

        <div class="choose-dest-list">
          ${
            items.length
              ? items
                  .map((d) => {
                    const meta = CATEGORY_META[d.category] || CATEGORY_META.services;
                    const isSelected = state.adminSelectedDestId === d.id;
                    return `
                      <button
                        type="button"
                        class="outline-row-btn ${isSelected ? 'selected' : ''}"
                        data-action="admin-pick-dest"
                        data-dest="${d.id}"
                      >
                        <span class="outline-row-left">
                          <img src="${meta.listIcon}" alt="" />
                          <span>${d.name}</span>
                        </span>
                      </button>
                    `;
                  })
                  .join('')
              : `<p style="text-align:center;color:#969696;padding:24px 0;font-size:14px;">No matching destinations</p>`
          }
        </div>
      </div>
    </div>
  `;
}

export function renderCreateMapScreen() {
  const t = getLang(state.language);
  const dest = getDestination(state.adminSelectedDestId);
  const isAdmin = state.createFlowMode === 'admin';

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <button type="button" class="map-floating-back" data-action="create-map-back" aria-label="Back">
        <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
      </button>

      <div class="map-floating-pill">
        <span>${dest.name}</span>
        <span class="tag">${isAdmin ? 'Admin' : 'Crowdsource'}</span>
      </div>

      <div class="map-drag-hint">Tap map or drag golden square to place</div>

      <button type="button" class="btn-amber create-map-cta" data-action="create-open-camera">
        ${t.createBreadcrumbBtn}
      </button>
    </div>
  `;
}

export function renderCameraScreen() {
  const t = getLang(state.language);
  const photo = state.draftBreadcrumb.photo || ASSETS.photoBlueLights;
  const isCustom = photo.startsWith('data:');

  return `
    <div class="screen screen-camera">
      <img class="camera-bg-blur" src="${photo}" alt="" />
      <div class="camera-dark-overlay"></div>

      <div class="camera-clear-window ${isCustom ? 'custom-photo' : ''}">
        <img src="${photo}" alt="Camera viewfinder" />
      </div>

      <!-- 4 Viewfinder Corner Brackets (Figma 180:6527 / 200:8169) -->
      <img class="vf-corner tl" src="${ASSETS.viewfinderCornerLeft}" alt="" />
      <img class="vf-corner tr" src="${ASSETS.viewfinderCornerRight}" alt="" />
      <img class="vf-corner bl" src="${ASSETS.viewfinderCornerLeft}" alt="" />
      <img class="vf-corner br" src="${ASSETS.viewfinderCornerRight}" alt="" />

      ${renderStatusBar('light')}

      <div class="camera-top-controls">
        <button type="button" class="camera-pill-btn" data-action="camera-back">Cancel</button>
        <button type="button" class="camera-pill-btn" data-action="camera-upload">Upload Photo</button>
      </div>

      <h2 class="camera-title">${t.snapTitle}</h2>
      <p class="camera-subtitle">${t.snapSubtitle}</p>

      <button type="button" class="shutter-btn" data-action="camera-capture" aria-label="Take photo">
        <img class="shutter-outer" src="${ASSETS.shutterOuterRing}" alt="" />
        <img class="shutter-inner" src="${ASSETS.shutterInnerCircle}" alt="" />
      </button>
    </div>
  `;
}

export function renderReviewScreen() {
  const t = getLang(state.language);
  const photo = state.draftBreadcrumb.photo || ASSETS.photoBlueLights;

  return `
    <div class="screen screen-review">
      ${renderStatusBar('dark')}

      <button type="button" class="review-back-btn" data-action="review-back" aria-label="Retake photo">
        <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
      </button>

      <h1 class="page-title-archivo review-header">${t.reviewHeader}</h1>

      <div class="review-photo-box">
        <img src="${photo}" alt="Captured landmark preview" />
      </div>

      <textarea
        class="review-textarea"
        id="review-direction-input"
        placeholder="${t.directionPlaceholder}"
      >${escapeHtml(state.draftBreadcrumb.instruction)}</textarea>

      ${
        !state.draftBreadcrumb.instruction.trim()
          ? `<button type="button" class="review-quick-fill" data-action="review-fill-sample">
               + Fill sample direction
             </button>`
          : ''
      }

      <button type="button" class="btn-amber review-cta" data-action="review-preview">
        ${t.previewBreadcrumbBtn}
      </button>
    </div>
  `;
}

export function renderConfirmPlacementScreen() {
  const t = getLang(state.language);
  const dest = getDestination(state.adminSelectedDestId);

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <button type="button" class="map-floating-back" data-action="confirm-back" aria-label="Back to review">
        <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
      </button>

      <div class="map-floating-pill">
        <span>Preview on Route</span>
        <span class="tag">${dest.name}</span>
      </div>

      <div class="map-drag-hint">Drag pin or pan map to fine-tune</div>

      <button type="button" class="btn-amber confirm-cta" data-action="confirm-save">
        ${t.confirmBtn}
      </button>
    </div>
  `;
}

export function renderCreatedSuccessMapScreen() {
  const dest = getDestination(state.adminSelectedDestId);

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <div class="map-floating-pill" style="left:18px;right:18px;">
        <span>Breadcrumb saved to ${dest.name}</span>
        <span class="tag">Live</span>
      </div>

      <button type="button" class="btn-amber create-map-cta" data-action="created-done">
        View on Village Map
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
