import { ASSETS } from '../assets.js';
import { CATEGORY_META } from '../data.js';
import { getLang } from '../i18n.js';
import { state, getDestination } from '../state.js';
import { renderStatusBar, renderSearchGlyph } from '../components.js';

export function renderAdminConfigScreen() {
  const t = getLang(state.language);
  const totalBreadcrumbs = state.destinations.reduce((sum, d) => sum + d.breadcrumbs.length, 0);

  return `
    <div class="screen screen-config">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <div class="config-header-row">
        <div style="display:flex;align-items:center;gap:12px;">
          <button type="button" class="back-icon-btn" data-action="tab-map" aria-label="Back to map">
            <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
          </button>
          <h1 class="page-title-archivo">${t.configHeader}</h1>
        </div>
      </div>

      <div class="config-card">
        <div class="list-stack">
          <button type="button" class="outline-row-btn" data-action="admin-open-destinations">
            <span>Destinations</span>
            <span class="row-count-pill">${state.destinations.length}</span>
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-config-info" data-section="Breadcrumbs">
            <span>Breadcrumbs</span>
            <span class="row-count-pill">${totalBreadcrumbs}</span>
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-config-info" data-section="Tags">
            <span>Tags</span>
            <span class="row-count-pill">5</span>
          </button>
          <button type="button" class="outline-row-btn" data-action="admin-config-info" data-section="Map Settings">
            <span>Map Settings</span>
            <span class="row-count-pill">LA28</span>
          </button>
        </div>

        <button type="button" class="btn-amber" style="width:100%;" data-action="admin-start-create">
          ${t.createBreadcrumbBtn}
        </button>
      </div>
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
  const meta = CATEGORY_META[dest.category] || CATEGORY_META.services;
  const isAdmin = state.createFlowMode === 'admin';

  return `
    <div class="screen screen-map">
      <div class="map-canvas">
        <img class="map-bg-img" src="${ASSETS.villageMap}" alt="Village Map" />

        <!-- User location cone positioned near destination (Figma 200:7219 / 200:8209) -->
        <div style="position:absolute;left:252px;top:487px;width:158.18px;height:158.26px;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:11;">
          <img src="${ASSETS.userLocationCone}" alt="" style="width:115.34px;height:115.58px;transform:rotate(30.7deg);" />
        </div>

        <!-- Target destination pin -->
        <div class="map-pin" style="left:319px;top:586px;z-index:14;">
          <img src="${meta.pin}" alt="${dest.name}" />
        </div>
      </div>

      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <button type="button" class="map-floating-back" data-action="create-map-back" aria-label="Back">
        <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
      </button>

      <div class="map-floating-pill">
        <span>${dest.name}</span>
        <span class="tag">${isAdmin ? 'Admin' : 'Crowdsource'}</span>
      </div>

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
  const meta = CATEGORY_META[dest.category] || CATEGORY_META.services;

  return `
    <div class="screen screen-map">
      <div class="map-canvas">
        <div class="confirm-map-wrap">
          <img class="confirm-map-img" src="${ASSETS.villageMap}" alt="Zoomed placement map" />
        </div>

        <div class="confirm-user-cone">
          <img src="${ASSETS.userLocationCone}" alt="" />
        </div>

        <img class="confirm-services-pin" src="${meta.pin}" alt="${dest.name}" />

        <div
          class="confirm-crumb-square"
          title="${escapeAttr(state.draftBreadcrumb.instruction)}"
        ></div>
      </div>

      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <button type="button" class="map-floating-back" data-action="confirm-back" aria-label="Back to review">
        <img src="${ASSETS.backChevron}" alt="" style="width:7px;height:13px;" />
      </button>

      <div class="map-floating-pill">
        <span>Preview on Route</span>
        <span class="tag">${dest.name}</span>
      </div>

      <button type="button" class="btn-amber confirm-cta" data-action="confirm-save">
        ${t.confirmBtn}
      </button>
    </div>
  `;
}

export function renderCreatedSuccessMapScreen() {
  const t = getLang(state.language);
  const dest = getDestination(state.adminSelectedDestId);
  const meta = CATEGORY_META[dest.category] || CATEGORY_META.services;

  return `
    <div class="screen screen-map">
      <div class="map-canvas">
        <img class="map-bg-img" src="${ASSETS.villageMap}" alt="Village Map with saved Breadcrumb" />

        <div style="position:absolute;left:252px;top:487px;width:158.18px;height:158.26px;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:11;">
          <img src="${ASSETS.userLocationCone}" alt="" style="width:115.34px;height:115.58px;transform:rotate(30.7deg);" />
        </div>

        <!-- Newly saved golden breadcrumb square (Figma 200:7732) -->
        <div class="saved-crumb-marker" style="left:328px;top:555px;"></div>

        <div class="map-pin" style="left:319px;top:586px;z-index:14;">
          <img src="${meta.pin}" alt="${dest.name}" />
        </div>
      </div>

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
