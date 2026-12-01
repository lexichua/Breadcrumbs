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

export function renderMapScreen() {
  const t = getLang(state.language);
  const selectedDest = state.selectedDestId ? getDestination(state.selectedDestId) : null;
  const isPreview = Boolean(selectedDest);

  // Filter pins by category
  const visiblePins = state.destinations.filter((d) => {
    if (state.activeFilter === 'all') return true;
    return d.category === state.activeFilter;
  });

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

  // Map coordinate shift when previewing a destination (matches Figma 180:5533)
  const shiftX = isPreview ? -141 : 0;
  const shiftY = isPreview ? -215 : 0;

  return `
    <div class="screen screen-map">
      <div class="map-canvas">
        <img
          class="map-bg-img ${isPreview ? 'preview-shift' : ''}"
          src="${ASSETS.villageMap}"
          alt="LA28 UCLA Olympic Village Map"
        />

        <!-- Non-selected pins -->
        ${visiblePins
          .filter((d) => !selectedDest || d.id !== selectedDest.id)
          .map((d) => {
            const meta = CATEGORY_META[d.category] || CATEGORY_META.services;
            const px = d.x + shiftX;
            const py = d.y + shiftY;
            return `
              <button
                type="button"
                class="map-pin"
                style="left:${px}px;top:${py}px;"
                data-action="select-pin"
                data-dest="${d.id}"
                title="${d.name}"
                aria-label="${d.name}"
              >
                <img src="${meta.pin}" alt="${d.name}" />
              </button>
            `;
          })
          .join('')}

        <!-- Newly saved breadcrumbs shown on overview map -->
        ${state.savedBreadcrumbsOnMap
          .map(
            (bc) => `
              <button
                type="button"
                class="saved-crumb-marker"
                style="left:${bc.x + shiftX}px;top:${bc.y + shiftY}px;"
                data-action="select-pin"
                data-dest="${bc.destId}"
                title="${escapeAttr(bc.instruction)}"
                aria-label="Saved breadcrumb"
              ></button>
            `
          )
          .join('')}

        <!-- User current location & heading cone -->
        ${
          !isPreview
            ? `<img class="map-user-cone" src="${ASSETS.userLocationCone}" alt="Your location" style="left:96.66px;top:563.01px;" />`
            : ''
        }

        <!-- Dim overlay when previewing destination -->
        ${isPreview ? `<div class="map-dim-shade" data-action="dismiss-preview"></div>` : ''}

        <!-- Highlighted selected pin above shade -->
        ${
          selectedDest
            ? renderHighlightedPin(selectedDest, shiftX, shiftY)
            : ''
        }
      </div>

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

function renderHighlightedPin(dest, shiftX, shiftY) {
  const meta = CATEGORY_META[dest.category] || CATEGORY_META.services;
  const isNike = dest.id === 'nike-lounge';
  const left = isNike ? 172 : Math.max(40, Math.min(310, dest.x + shiftX - 10));
  const top = isNike ? 349 : Math.max(195, Math.min(430, dest.y + shiftY - 12));
  const pinSrc = dest.category === 'services' ? ASSETS.pinServicesSelected : meta.pin;

  return `
    <div class="map-pin selected-teardrop" style="left:${left}px;top:${top}px;">
      <img src="${pinSrc}" alt="${dest.name}" />
    </div>
  `;
}

export function renderActiveNavigationScreen() {
  const t = getLang(state.language);
  const dest = getDestination(state.navDestId);
  const meta = CATEGORY_META[dest.category] || CATEGORY_META.services;
  const crumbs = dest.breadcrumbs || [];
  const safeIndex = Math.max(0, Math.min(state.activeCrumbIndex, Math.max(0, crumbs.length - 1)));
  const activeCrumb = crumbs[safeIndex];

  const defaultCoords = [
    { x: 117, y: 402 },
    { x: 148, y: 269 },
    { x: 185, y: 269 },
    { x: 204, y: 310 },
  ];

  return `
    <div class="screen screen-map">
      <div class="map-canvas">
        <!-- Rotated zoomed-in Village Map matching Figma 180:6187 / 5944 / 6257 / 6341 -->
        <div class="nav-map-rotated-wrap">
          <img class="nav-map-rotated" src="${ASSETS.villageMap}" alt="Active Route Map" />
        </div>

        <!-- Dashed route line -->
        <img class="nav-route-svg" src="${ASSETS.routeDashedPath}" alt="" />

        <!-- Destination pin -->
        <img class="nav-dest-pin" src="${meta.pin}" alt="${dest.name}" />

        <!-- User location & direction cone -->
        <div class="nav-user-cone">
          <img src="${ASSETS.userLocationCone}" alt="Your location" />
        </div>

        <!-- Interactive Golden Breadcrumb Markers along route -->
        ${crumbs
          .map((crumb, idx) => {
            const fallback = defaultCoords[idx % defaultCoords.length];
            const cx = crumb.x ?? fallback.x;
            const cy = crumb.y ?? fallback.y;
            const isSelected = state.drawerExpanded && idx === safeIndex;
            return `
              <button
                type="button"
                class="crumb-square ${isSelected ? 'active' : ''}"
                style="left:${cx}px;top:${cy}px;"
                data-action="open-crumb"
                data-index="${idx}"
                title="Breadcrumb ${idx + 1}: ${escapeAttr(crumb.instruction)}"
                aria-label="Breadcrumb step ${idx + 1}"
              ></button>
            `;
          })
          .join('')}
      </div>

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

      <!-- Breadcrumb Photo Drawer (Collapsed peeking or Expanded) -->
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
              <div class="crumb-photo-scrim"></div>
              <span class="crumb-step-pill">${safeIndex + 1} / ${crumbs.length}</span>
              ${
                state.accessibleRoute && activeCrumb.accessibleNote
                  ? `<span class="crumb-accessible-badge">Step-Free Cue</span>`
                  : ''
              }
              <p class="crumb-instruction">
                ${
                  state.accessibleRoute && activeCrumb.accessibleNote
                    ? activeCrumb.accessibleNote
                    : activeCrumb.instruction
                }
              </p>
            </div>

            <div class="crumb-actions">
              <button
                type="button"
                class="crumb-nav-btn"
                data-action="crumb-prev"
              >
                ${t.prevBtn}
              </button>

              <button
                type="button"
                class="crumb-nav-btn ${safeIndex >= crumbs.length - 1 ? 'hidden' : ''}"
                data-action="crumb-next"
              >
                ${t.nextBtn}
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
