import { ASSETS } from '../assets.js';
import { CATEGORY_META } from '../data.js';
import { getLang } from '../i18n.js';
import { state, getDestination } from '../state.js';
import {
  renderStatusBar,
  renderSearchGlyph,
  renderNavBar,
  renderToggle,
} from '../components.js';

function renderRecenterButton(extraStyle = '') {
  return `
    <button
      type="button"
      class="map-recenter-btn"
      style="${extraStyle}"
      data-action="recenter-map"
      title="Recenter map on LA28 Village"
      aria-label="Recenter map"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4"></circle>
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3"></path>
      </svg>
    </button>
  `;
}

export function renderMapScreen() {
  const t = getLang(state.language);
  const selectedDest = state.selectedDestId ? getDestination(state.selectedDestId) : null;

  // Search dropdown matches
  const q = state.mapSearch.trim().toLowerCase();
  const searchMatches = q
    ? state.destinations.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q)
      )
    : [];

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <!-- Floating Search Pill -->
      <div class="map-search-wrap">
        ${renderSearchGlyph()}
        <input
          type="text"
          class="map-search-input"
          id="map-search-input"
          placeholder="${t.mapSearch}"
          value="${escapeAttr(state.mapSearch)}"
          autocomplete="off"
        />
        ${
          state.mapSearch
            ? `<button type="button" class="map-search-clear" data-action="clear-map-search" aria-label="Clear search">&times;</button>`
            : ''
        }
        ${
          q
            ? `
            <div class="map-search-results">
              ${
                searchMatches.length
                  ? searchMatches
                      .slice(0, 6)
                      .map((d) => {
                        const meta = CATEGORY_META[d.category] || CATEGORY_META.services;
                        return `
                          <button type="button" class="map-search-item" data-action="select-pin" data-dest="${d.id}">
                            <img src="${meta.listIcon}" alt="" />
                            <div>
                              <div class="map-search-item-title">${d.name}</div>
                              <div class="map-search-item-sub">${d.distance}</div>
                            </div>
                          </button>
                        `;
                      })
                      .join('')
                  : `<div style="padding:12px;text-align:center;font-size:13px;color:#969696;">No destinations found</div>`
              }
            </div>
          `
            : ''
        }
      </div>

      <!-- Category Filter Chips -->
      <div class="filter-row" role="tablist" aria-label="Filter destinations">
        <button
          type="button"
          class="filter-chip all-chip ${state.activeFilter === 'all' ? 'active-all' : ''}"
          data-action="set-filter"
          data-filter="all"
        >
          <span>${t.filterAll}</span>
        </button>

        <button
          type="button"
          class="filter-chip ${state.activeFilter === 'dining' ? 'active-dining' : ''}"
          data-action="set-filter"
          data-filter="dining"
        >
          <img src="${ASSETS.filterDiningIcon}" alt="" style="height:19px;" />
          <span>${t.filterDining}</span>
        </button>

        <button
          type="button"
          class="filter-chip ${state.activeFilter === 'services' ? 'active-services' : ''}"
          data-action="set-filter"
          data-filter="services"
        >
          <img src="${ASSETS.filterServicesIcon}" alt="" style="height:18px;" />
          <span>${t.filterServices}</span>
        </button>

        <button
          type="button"
          class="filter-chip ${state.activeFilter === 'sports' ? 'active-sports' : ''}"
          data-action="set-filter"
          data-filter="sports"
        >
          <img src="${ASSETS.filterSportsIcon}" alt="" style="height:10px;" />
          <span>${t.filterSports}</span>
        </button>
      </div>

      ${!selectedDest ? renderRecenterButton() : ''}

      <!-- Destination Preview Bottom Sheet (Figma 180:5533) -->
      ${
        selectedDest
          ? `
          <section class="dest-preview-sheet" aria-label="${selectedDest.name} details">
            <img
              class="dest-preview-badge"
              src="${(CATEGORY_META[selectedDest.category] || CATEGORY_META.services).badge}"
              alt=""
            />
            <h2 class="dest-preview-title">${selectedDest.name}</h2>
            <p class="dest-preview-desc">${selectedDest.description}</p>

            <div class="dest-preview-meta">
              <span class="dest-distance">
                ${state.accessibleRoute ? selectedDest.accessibleDistance : selectedDest.distance}
              </span>
              <div class="accessibility-control">
                ${renderToggle(state.accessibleRoute, 'toggle-accessible')}
                <img class="wheelchair-svg" src="${ASSETS.wheelchairIcon}" alt="Accessible route" />
              </div>
            </div>

            <button
              type="button"
              class="dest-navigate-btn"
              data-action="start-navigation"
              data-dest="${selectedDest.id}"
            >
              ${t.navigateBtn}
            </button>
          </section>
        `
          : ''
      }

      ${renderNavBar('map')}
    </div>
  `;
}

export function renderActiveNavigationScreen() {
  const t = getLang(state.language);
  const dest = getDestination(state.navDestId);
  const crumbs = dest.breadcrumbs || [];
  const safeIndex = Math.max(0, Math.min(state.activeCrumbIndex, Math.max(0, crumbs.length - 1)));
  const activeCrumb = crumbs[safeIndex];

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      <!-- Active Navigation Top Banner Card -->
      <section class="nav-top-card" aria-label="Active navigation summary">
        <div class="nav-top-row">
          <div class="nav-top-info">
            <h2>${dest.name}</h2>
            <p>${dest.description}</p>
          </div>
          <button type="button" class="nav-exit-btn" data-action="exit-navigation">
            ${t.exitBtn}
          </button>
        </div>

        <div class="nav-bottom-row">
          <span class="dest-distance">
            ${state.accessibleRoute ? dest.accessibleDistance : dest.distance}
          </span>
          <div class="accessibility-control">
            ${renderToggle(state.accessibleRoute, 'toggle-accessible')}
            <img class="wheelchair-svg" src="${ASSETS.wheelchairIcon}" alt="Accessible route" />
          </div>
        </div>
      </section>

      ${!state.drawerExpanded ? renderRecenterButton('bottom: 102px;') : ''}

      <!-- Breadcrumb Photo Drawer (Redesigned Dark Sheet: Figma 180:6187 / 5944 / 6257 / 6341) -->
      ${
        activeCrumb
          ? `
          <section
            class="crumb-drawer ${state.drawerExpanded ? 'expanded' : 'collapsed'}"
            aria-label="Breadcrumb directions"
          >
            <button
              type="button"
              class="drawer-handle-btn"
              data-action="toggle-drawer"
              aria-label="${state.drawerExpanded ? 'Collapse directions' : 'Expand directions'}"
            >
              <span class="drawer-handle"></span>
            </button>

            <div class="crumb-photo-frame" data-action="expand-drawer-if-collapsed">
              <img src="${activeCrumb.photo}" alt="Landmark photo for step ${safeIndex + 1}" />
              ${
                state.accessibleRoute && activeCrumb.accessibleNote
                  ? `<span class="crumb-accessible-badge">Step-Free Cue</span>`
                  : ''
              }
            </div>

            <div class="crumb-dots" role="tablist" aria-label="Breadcrumb steps">
              ${crumbs
                .map(
                  (_, idx) => `
                  <button
                    type="button"
                    class="crumb-dot ${idx === safeIndex ? 'active' : ''}"
                    data-action="open-crumb"
                    data-index="${idx}"
                    aria-label="Go to step ${idx + 1}"
                    aria-selected="${idx === safeIndex ? 'true' : 'false'}"
                  ></button>
                `
                )
                .join('')}
            </div>

            <p class="crumb-instruction">
              ${
                state.accessibleRoute && activeCrumb.accessibleNote
                  ? activeCrumb.accessibleNote
                  : activeCrumb.instruction
              }
            </p>

            <div class="crumb-actions">
              <button
                type="button"
                class="crumb-nav-btn prev ${safeIndex === 0 ? 'muted' : ''}"
                data-action="crumb-prev"
              >
                <svg class="crumb-chevron" viewBox="0 0 7 12" fill="none" aria-hidden="true">
                  <path d="M6 1L1 6L6 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>${t.prevBtn}</span>
              </button>

              <button
                type="button"
                class="crumb-nav-btn next"
                data-action="crumb-next"
              >
                <span>${safeIndex >= crumbs.length - 1 ? 'Done' : t.nextBtn}</span>
                ${
                  safeIndex < crumbs.length - 1
                    ? `<svg class="crumb-chevron" viewBox="0 0 7 12" fill="none" aria-hidden="true">
                         <path d="M1 1L6 6L1 11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                       </svg>`
                    : ''
                }
              </button>
            </div>
          </section>
        `
          : ''
      }
    </div>
  `;
}

function escapeAttr(str) {
  return String(str || '').replace(/"/g, '&quot;');
}
