import { ASSETS } from '../assets.js?v=11';
import { CATEGORY_META, getActiveBreadcrumbs } from '../data.js?v=11';
import { getLang } from '../i18n.js?v=11';
import { state, getDestination } from '../state.js?v=11';
import {
  renderStatusBar,
  renderSearchGlyph,
  renderNavBar,
  renderToggle,
} from '../components.js?v=11';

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

  const q = state.mapSearch.trim().toLowerCase();
  const isSearching = state.mapSearchOpen || Boolean(q);
  const searchMatches = state.destinations.filter((d) => {
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    );
  });

  return `
    <div class="screen screen-map-overlay">
      <div class="top-white-scrim"></div>
      ${renderStatusBar('dark')}

      ${isSearching ? `<div class="search-sheet-backdrop" data-action="close-map-search"></div>` : ''}

      <!-- Floating Search Pill -> Expands into Attached Search Sheet -->
      <div class="map-search-wrap ${isSearching ? 'sheet-open' : ''}">
        <div class="map-search-bar-row">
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
            isSearching
              ? `<button type="button" class="map-search-clear" data-action="clear-map-search" aria-label="${q ? 'Clear search' : 'Close search'}">&times;</button>`
              : ''
          }
        </div>

        ${
          isSearching
            ? `
            <div class="map-search-sheet-body" role="listbox" aria-label="Village locations">
              <div class="search-sheet-meta">
                <span>${q ? `${searchMatches.length} result${searchMatches.length === 1 ? '' : 's'}` : `All LA28 Village Locations (${searchMatches.length})`}</span>
              </div>
              <div class="map-search-results">
                ${
                  searchMatches.length
                    ? searchMatches
                        .map((d) => {
                          const meta = CATEGORY_META[d.category] || CATEGORY_META.services;
                          return `
                            <button type="button" class="map-search-item" data-action="select-pin" data-dest="${d.id}" role="option">
                              <img src="${meta.listIcon}" alt="" />
                              <div class="map-search-item-info">
                                <div class="map-search-item-title">${d.name}</div>
                                <div class="map-search-item-sub">${d.description}</div>
                              </div>
                              <span class="map-search-item-dist">${d.distance.split('•')[0].trim()}</span>
                            </button>
                          `;
                        })
                        .join('')
                    : `<div class="search-empty-state">No matching Village locations</div>`
                }
              </div>
            </div>
          `
            : ''
        }
      </div>

      <!-- Category Filter Chips (hidden while search sheet is open) -->
      ${
        !isSearching
          ? `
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
        `
          : ''
      }

      ${!selectedDest && !isSearching ? renderRecenterButton() : ''}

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

      ${
        state.locationPromptVisible
          ? `
          <div class="ios-location-backdrop" role="dialog" aria-modal="true" aria-labelledby="ios-loc-title" aria-describedby="ios-loc-desc">
            <div class="ios-location-alert">
              <div class="ios-location-copy">
                <h2 class="ios-location-title" id="ios-loc-title">Allow “Breadcrumbs” to Access your location?</h2>
                <p class="ios-location-desc" id="ios-loc-desc">Your current location will be displayed on the map and used for directions and nearby search results.</p>
              </div>
              <div class="ios-location-buttons">
                <button type="button" class="ios-location-btn primary" data-action="location-allow">Allow</button>
                <button type="button" class="ios-location-btn secondary" data-action="location-deny">Don’t Allow</button>
              </div>
            </div>
          </div>
        `
          : ''
      }
    </div>
  `;
}

export function renderActiveNavigationScreen() {
  const t = getLang(state.language);
  const dest = getDestination(state.navDestId);
  const isAccessible = Boolean(state.accessibleRoute);
  const crumbs = getActiveBreadcrumbs(dest, isAccessible);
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
            </div>

            <div class="crumb-dots" role="tablist" aria-label="Breadcrumb steps">
              ${crumbs
                .map(
                  (_, idx) => `
                  <button
                    type="button"
                    class="crumb-dot ${idx === safeIndex ? 'active' : ''} ${isAccessible ? 'accessible' : ''}"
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
              ${activeCrumb.instruction}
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
                class="crumb-nav-btn next ${isAccessible ? 'accessible' : ''}"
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
