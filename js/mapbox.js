import { ASSETS } from './assets.js?v=12';
import {
  CATEGORY_META,
  VILLAGE_CENTER,
  USER_LOCATION,
  VILLAGE_MAX_BOUNDS,
  UCLA_HILL_BOUNDARY,
  getActiveBreadcrumbs,
} from './data.js?v=12';
import { getDestination } from './state.js?v=12';

const STORAGE_KEY = 'breadcrumbs_mapbox_token';

function getMapboxToken() {
  return (
    (typeof window !== 'undefined' && window.BREADCRUMBS_MAPBOX_TOKEN) ||
    (typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY)) ||
    ''
  ).trim();
}

export function setMapboxToken(token) {
  const clean = String(token || '').trim();
  if (!clean) return;
  try {
    localStorage.setItem(STORAGE_KEY, clean);
  } catch (_) {}
  if (typeof window !== 'undefined') {
    window.BREADCRUMBS_MAPBOX_TOKEN = clean;
  }
}

const MAP_SCREENS = new Set([
  'map',
  'nav-active',
  'breadcrumbs-hub',
  'admin-add-location',
  'create-map',
  'create-review',
  'create-confirm',
  'create-saved',
]);

let mapInstance = null;
let mapLoaded = false;
let activeMarkers = [];
let lastCameraKey = '';
let currentCallbacks = {};
let currentStateRef = null;

function getScale() {
  const val = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--phone-scale')
  );
  return Number.isFinite(val) && val > 0 ? val : 1;
}

function scaledPadding(top, bottom, left = 0, right = 0) {
  const s = getScale();
  return {
    top: Math.round(top * s),
    bottom: Math.round(bottom * s),
    left: Math.round(left * s),
    right: Math.round(right * s),
  };
}

export function resizeMapbox() {
  if (mapInstance) {
    requestAnimationFrame(() => mapInstance.resize());
  }
}

export function isMapScreen(screen) {
  return MAP_SCREENS.has(screen);
}

function ensureMapInitialized() {
  if (mapInstance) return mapInstance;
  const container = document.getElementById('mapbox-layer');
  if (!container || typeof window.mapboxgl === 'undefined') return null;

  const token = getMapboxToken();
  if (!token) {
    renderTokenPrompt(container);
    return null;
  }

  container.innerHTML = '';
  window.mapboxgl.accessToken = token;

  mapInstance = new window.mapboxgl.Map({
    container,
    style: 'mapbox://styles/mapbox/streets-v12',
    center: VILLAGE_CENTER,
    zoom: 15.5,
    minZoom: 13.6,
    maxZoom: 20,
    maxBounds: VILLAGE_MAX_BOUNDS,
    pitch: 0,
    bearing: 0,
    attributionControl: false,
    antialias: true,
  });

  mapInstance.addControl(
    new window.mapboxgl.AttributionControl({ compact: true }),
    'bottom-right'
  );

  mapInstance.on('load', () => {
    mapLoaded = true;

    // Inverted spotlight mask: darkens everything outside UCLA Hill
    const outerWorldRing = [
      [-119.5, 33.2],
      [-117.4, 33.2],
      [-117.4, 35.0],
      [-119.5, 35.0],
      [-119.5, 33.2],
    ];

    mapInstance.addSource('ucla-hill-mask', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [outerWorldRing, UCLA_HILL_BOUNDARY],
        },
      },
    });

    mapInstance.addSource('ucla-hill-outline', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: UCLA_HILL_BOUNDARY,
        },
      },
    });

    // Subtle dark tint over all areas outside UCLA Hill
    mapInstance.addLayer({
      id: 'ucla-hill-mask-fill',
      type: 'fill',
      source: 'ucla-hill-mask',
      paint: {
        'fill-color': '#243040',
        'fill-opacity': 0.22,
      },
    });

    // Very soft, subtle shadow behind the white UCLA Hill border
    mapInstance.addLayer({
      id: 'ucla-hill-border-shadow',
      type: 'line',
      source: 'ucla-hill-outline',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#1e2733',
        'line-width': 6,
        'line-opacity': 0.08,
        'line-blur': 3,
      },
    });

    // Crisp white service-area outline tracing UCLA Hill
    mapInstance.addLayer({
      id: 'ucla-hill-border-white',
      type: 'line',
      source: 'ucla-hill-outline',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#ffffff',
        'line-width': 3.5,
        'line-opacity': 0.92,
      },
    });

    // Full-map dark filter when previewing a selected destination (Figma 180:5533)
    mapInstance.addSource('preview-dim-source', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [outerWorldRing],
        },
      },
    });

    mapInstance.addLayer({
      id: 'preview-dim-overlay',
      type: 'fill',
      source: 'preview-dim-source',
      paint: {
        'fill-color': '#2b2f36',
        'fill-opacity': 0,
        'fill-opacity-transition': { duration: 220 },
      },
    });

    // Empty GeoJSON route source for Active Navigation walking path
    mapInstance.addSource('nav-route', {
      type: 'geojson',
      data: emptyFeatureCollection(),
    });

    mapInstance.addLayer({
      id: 'nav-route-casing',
      type: 'line',
      source: 'nav-route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#ffffff',
        'line-width': 7.5,
        'line-opacity': 0.85,
      },
    });

    mapInstance.addLayer({
      id: 'nav-route-dashed',
      type: 'line',
      source: 'nav-route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': '#242424',
        'line-width': 4,
        'line-dasharray': [2.2, 2.2],
      },
    });

    if (currentStateRef) {
      syncMapbox(currentStateRef, currentCallbacks, { forceCamera: false });
    }
  });

  // Tap map to dismiss preview, collapse nav drawer, or reposition draft breadcrumb
  mapInstance.on('click', (e) => {
    if (!currentStateRef) return;
    const screen = currentStateRef.screen;

    if (screen === 'map' && currentStateRef.selectedDestId) {
      currentCallbacks.onDismissPreview?.();
    } else if (screen === 'nav-active' && currentStateRef.drawerExpanded) {
      currentCallbacks.onCollapseDrawer?.();
    } else if (screen === 'create-map' || screen === 'create-confirm') {
      const lngLat = [Number(e.lngLat.lng.toFixed(6)), Number(e.lngLat.lat.toFixed(6))];
      currentCallbacks.onMoveDraft?.(lngLat);
    } else if (screen === 'admin-add-location') {
      const lngLat = [Number(e.lngLat.lng.toFixed(6)), Number(e.lngLat.lat.toFixed(6))];
      currentCallbacks.onPlaceNewLocation?.(lngLat);
    } else if (screen === 'breadcrumbs-hub' && currentStateRef.crowdPhase === 'place') {
      const lngLat = [Number(e.lngLat.lng.toFixed(6)), Number(e.lngLat.lat.toFixed(6))];
      currentCallbacks.onMoveCrowdSpot?.(lngLat);
    }
  });

  return mapInstance;
}

function emptyFeatureCollection() {
  return { type: 'FeatureCollection', features: [] };
}

function clearMarkers() {
  activeMarkers.forEach((m) => m.remove());
  activeMarkers = [];
}

function updateRouteLine(coords, { accessible = false } = {}) {
  if (!mapInstance || !mapLoaded) return;
  const src = mapInstance.getSource('nav-route');
  if (!src) return;

  if (mapInstance.getLayer('nav-route-dashed')) {
    mapInstance.setPaintProperty(
      'nav-route-dashed',
      'line-color',
      accessible ? '#1e9fd4' : '#242424'
    );
  }

  if (!coords || coords.length < 2) {
    src.setData(emptyFeatureCollection());
    return;
  }

  src.setData({
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: coords,
    },
  });
}

function setPreviewDim(enabled) {
  if (!mapInstance || !mapLoaded) return;
  if (!mapInstance.getLayer('preview-dim-overlay')) return;
  mapInstance.setPaintProperty('preview-dim-overlay', 'fill-opacity', enabled ? 0.34 : 0);
}

function addUserMarker(lngLat, rotationDeg = 0) {
  const el = document.createElement('div');
  el.className = 'mb-user-marker';
  const img = document.createElement('img');
  img.src = ASSETS.userLocationCone;
  img.alt = 'Your location';
  if (rotationDeg) {
    img.style.transform = `rotate(${rotationDeg}deg)`;
  }
  el.appendChild(img);

  const marker = new window.mapboxgl.Marker({ element: el, anchor: 'center' })
    .setLngLat(lngLat)
    .addTo(mapInstance);
  activeMarkers.push(marker);
}

function addDestinationMarker(dest, { selected = false, dimmed = false, clickable = true } = {}) {
  const meta = CATEGORY_META[dest.category] || CATEGORY_META.services;
  const el = document.createElement('div');
  el.className = `mb-pin-marker ${selected ? 'selected-teardrop' : ''} ${dimmed ? 'dimmed' : ''}`;
  el.title = dest.name;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', dest.name);

  const img = document.createElement('img');
  img.src = selected ? (meta.selectedPin || meta.pin) : meta.pin;
  img.alt = dest.name;
  el.appendChild(img);

  if (clickable) {
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      currentCallbacks.onSelectDest?.(dest.id);
    });
  }

  const marker = new window.mapboxgl.Marker({
    element: el,
    anchor: selected ? 'bottom' : 'center',
  })
    .setLngLat(dest.lngLat)
    .addTo(mapInstance);
  activeMarkers.push(marker);
}

function addBreadcrumbMarker(
  lngLat,
  { active = false, accessible = false, draft = false, savedSmall = false, title = '', onClick, onDragEnd } = {}
) {
  const el = document.createElement('div');
  el.className = [
    'mb-crumb-marker',
    active ? 'active' : '',
    accessible ? 'accessible' : '',
    draft ? 'draft' : '',
    savedSmall ? 'saved-small' : '',
  ]
    .filter(Boolean)
    .join(' ');
  if (title) el.title = title;

  if (onClick) {
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onClick();
    });
  }

  const marker = new window.mapboxgl.Marker({
    element: el,
    anchor: 'center',
    draggable: Boolean(draft),
  })
    .setLngLat(lngLat)
    .addTo(mapInstance);

  if (draft && onDragEnd) {
    marker.on('dragend', () => {
      const pos = marker.getLngLat();
      onDragEnd([Number(pos.lng.toFixed(6)), Number(pos.lat.toFixed(6))]);
    });
  }

  activeMarkers.push(marker);
}

function addDraftLocationMarker(lngLat, category, { onDragEnd } = {}) {
  const meta = CATEGORY_META[category] || CATEGORY_META.services;
  const el = document.createElement('div');
  el.className = 'mb-pin-marker draft-location-pin';
  el.title = 'Drag or tap map to adjust location';

  const img = document.createElement('img');
  img.src = meta.badge || meta.pin;
  img.alt = meta.label;
  el.appendChild(img);

  const marker = new window.mapboxgl.Marker({
    element: el,
    anchor: 'center',
    draggable: true,
  })
    .setLngLat(lngLat)
    .addTo(mapInstance);

  if (onDragEnd) {
    marker.on('dragend', () => {
      const pos = marker.getLngLat();
      onDragEnd([Number(pos.lng.toFixed(6)), Number(pos.lat.toFixed(6))]);
    });
  }

  activeMarkers.push(marker);
}

export function syncMapbox(state, callbacks = {}, { forceCamera = false } = {}) {
  currentStateRef = state;
  currentCallbacks = callbacks;

  const container = document.getElementById('mapbox-layer');
  if (!container) return;

  const visible = isMapScreen(state.screen);
  container.classList.toggle('hidden', !visible);
  container.classList.toggle(
    'no-nav-bar',
    state.screen !== 'map' && state.screen !== 'breadcrumbs-hub'
  );

  // Shrink & slide live Mapbox canvas for Breadcrumbs Hub choreography (Figma 297:6311 / 6577 / 6673 / 7060)
  const isCrowdCard = state.screen === 'breadcrumbs-hub';
  const isCrowdSide = isCrowdCard && state.crowdPhase === 'hub';
  container.classList.toggle('map-stage-card', isCrowdCard);
  container.classList.toggle('map-stage-side', isCrowdSide);

  if (!visible) return;

  const map = ensureMapInitialized();
  if (!map) return;

  // Ensure Mapbox knows viewport size after becoming visible
  requestAnimationFrame(() => map.resize());

  clearMarkers();

  // 1. EXPLORE VILLAGE MAP
  if (state.screen === 'map') {
    updateRouteLine(null);
    setPreviewDim(Boolean(state.selectedDestId));

    const visiblePins = state.destinations.filter((d) => {
      if (state.activeFilter === 'all') return true;
      return d.category === state.activeFilter;
    });

    visiblePins.forEach((d) => {
      const isSelected = state.selectedDestId === d.id;
      const isDimmed = Boolean(state.selectedDestId) && !isSelected;
      addDestinationMarker(d, { selected: isSelected, dimmed: isDimmed, clickable: true });
    });

    // Show newly saved breadcrumbs on the overview map
    state.savedBreadcrumbsOnMap.forEach((bc) => {
      addBreadcrumbMarker(bc.lngLat, {
        savedSmall: true,
        accessible: Boolean(bc.accessible),
        title: bc.instruction,
        onClick: () => callbacks.onSelectDest?.(bc.destId),
      });
    });

    if (state.locationAllowed && !state.locationPromptVisible) {
      addUserMarker(USER_LOCATION, 0);
    }

    const camKey = state.selectedDestId
      ? `map-preview:${state.selectedDestId}`
      : `map-explore:${state.activeFilter}`;

    if (forceCamera || camKey !== lastCameraKey) {
      lastCameraKey = camKey;
      if (state.selectedDestId) {
        const dest = getDestination(state.selectedDestId);
        map.flyTo({
          center: dest.lngLat,
          zoom: 17.2,
          bearing: 0,
          pitch: 0,
          padding: scaledPadding(150, 260, 20, 20),
          duration: 650,
        });
      } else {
        map.flyTo({
          center: VILLAGE_CENTER,
          zoom: 15.5,
          bearing: 0,
          pitch: 0,
          padding: scaledPadding(140, 96, 0, 0),
          duration: 650,
        });
      }
    }
    return;
  }

  // 1.5 ATHLETE BREADCRUMBS TAB (Shrunk Rounded Map Card / Side Peek / Place / Send)
  if (state.screen === 'breadcrumbs-hub') {
    updateRouteLine(null);
    setPreviewDim(false);

    state.destinations.forEach((d) => {
      addDestinationMarker(d, { selected: false, dimmed: false, clickable: false });
    });

    state.savedBreadcrumbsOnMap.forEach((bc) => {
      addBreadcrumbMarker(bc.lngLat, {
        savedSmall: true,
        accessible: Boolean(bc.accessible),
        title: bc.instruction,
      });
    });

    addUserMarker(state.crowdDraft.lngLat || USER_LOCATION, 0);

    const camKey = 'breadcrumbs-hub';
    if (forceCamera || camKey !== lastCameraKey) {
      lastCameraKey = camKey;
      map.flyTo({
        center: VILLAGE_CENTER,
        zoom: 15.35,
        bearing: 0,
        pitch: 0,
        padding: scaledPadding(165, 130, 32, 32),
        duration: 500,
      });
    }
    return;
  }

  // 2. ACTIVE NAVIGATION
  if (state.screen === 'nav-active') {
    setPreviewDim(false);
    const dest = getDestination(state.navDestId);
    const isAccessible = Boolean(state.accessibleRoute);
    const crumbs = getActiveBreadcrumbs(dest, isAccessible);
    const safeIdx = Math.max(0, Math.min(state.activeCrumbIndex, Math.max(0, crumbs.length - 1)));

    const routeCoords = [
      USER_LOCATION,
      ...crumbs.map((c) => c.lngLat),
      dest.lngLat,
    ];
    updateRouteLine(routeCoords, { accessible: isAccessible });

    addUserMarker(USER_LOCATION, -42);
    addDestinationMarker(dest, { selected: false, clickable: false });

    crumbs.forEach((crumb, idx) => {
      addBreadcrumbMarker(crumb.lngLat, {
        active: state.drawerExpanded && idx === safeIdx,
        accessible: isAccessible,
        title: `Step ${idx + 1}: ${crumb.instruction}`,
        onClick: () => callbacks.onSelectCrumb?.(idx),
      });
    });

    const routeMode = isAccessible ? 'acc' : 'std';
    const camKey = state.drawerExpanded
      ? `nav-crumb:${dest.id}:${routeMode}:${safeIdx}`
      : `nav-overview:${dest.id}:${routeMode}`;

    if (forceCamera || camKey !== lastCameraKey) {
      lastCameraKey = camKey;
      if (state.drawerExpanded && crumbs[safeIdx]) {
        map.flyTo({
          center: crumbs[safeIdx].lngLat,
          zoom: 17.8,
          bearing: -25,
          pitch: 15,
          padding: scaledPadding(195, 425, 24, 24),
          duration: 550,
        });
      } else {
        const sumLng = routeCoords.reduce((acc, pt) => acc + pt[0], 0);
        const sumLat = routeCoords.reduce((acc, pt) => acc + pt[1], 0);
        const midLng = sumLng / routeCoords.length;
        const midLat = sumLat / routeCoords.length;
        map.flyTo({
          center: [midLng, midLat],
          zoom: 17.2,
          bearing: -25,
          pitch: 12,
          padding: scaledPadding(195, 110, 24, 24),
          duration: 650,
        });
      }
    }
    return;
  }

  // 2.5 ADMIN ADD MAP LOCATION (Figma 200:7219 / 292:5293 / 292:5216)
  if (state.screen === 'admin-add-location') {
    updateRouteLine(null);
    setPreviewDim(false);
    const nl = state.newLocation;

    // Show any locations already added during the Add Map Location flow
    const addedDests = state.destinations.filter((d) => d.addedByAdmin);
    addedDests.forEach((d) => {
      addDestinationMarker(d, { selected: false, clickable: false });
    });

    if (nl.lngLat && nl.category) {
      addDraftLocationMarker(nl.lngLat, nl.category, {
        onDragEnd: (pos) => callbacks.onMoveNewLocation?.(pos),
      });
    }

    const camKey =
      nl.step === 'details' && nl.lngLat
        ? `add-loc-details:${nl.lngLat[0]},${nl.lngLat[1]}`
        : `add-loc-picker:${addedDests.length}`;

    if (forceCamera || camKey !== lastCameraKey) {
      lastCameraKey = camKey;
      if (nl.step === 'details' && nl.lngLat) {
        map.flyTo({
          center: nl.lngLat,
          zoom: 16.3,
          bearing: 0,
          pitch: 0,
          padding: scaledPadding(130, 435, 20, 20),
          duration: 500,
        });
      } else {
        map.flyTo({
          center: VILLAGE_CENTER,
          zoom: 15.5,
          bearing: 0,
          pitch: 0,
          padding: scaledPadding(130, 260, 10, 10),
          duration: 550,
        });
      }
    }
    return;
  }

  // 3 & 4. CREATE BREADCRUMB PLACEMENT / REVIEW / CONFIRM / SAVED
  if (
    state.screen === 'create-map' ||
    state.screen === 'create-review' ||
    state.screen === 'create-confirm' ||
    state.screen === 'create-saved'
  ) {
    updateRouteLine(null);
    setPreviewDim(false);
    const dest = getDestination(state.adminSelectedDestId);
    const draftLngLat = state.draftBreadcrumb.lngLat || [
      dest.lngLat[0] - 0.00015,
      dest.lngLat[1] + 0.00022,
    ];

    if (state.screen === 'create-map' || state.screen === 'create-review') {
      // Figma 292:3533 & 292:3351: User walks to breadcrumb spot beside destination
      addUserMarker(draftLngLat, 30);
      addDestinationMarker(dest, { selected: false, clickable: false });

      // Show previously captured multi-step breadcrumbs if adding another step
      (state.draftSteps || []).forEach((step, idx) => {
        if (state.screen === 'create-map' && idx === state.draftStepIndex) return;
        if (step.lngLat) {
          addBreadcrumbMarker(step.lngLat, {
            savedSmall: true,
            accessible: Boolean(step.accessible),
            title: `Step ${idx + 1}`,
          });
        }
      });
    } else if (state.screen === 'create-confirm') {
      // Figma 292:3555: Zoomed map with user cone, destination pin, and white-bordered gold/blue square
      const stepsToPreview =
        state.draftSteps && state.draftSteps.length
          ? state.draftSteps
          : [state.draftBreadcrumb];
      const activeStep =
        stepsToPreview[
          Math.max(0, Math.min(state.draftStepIndex, stepsToPreview.length - 1))
        ] || state.draftBreadcrumb;
      const focusLngLat = activeStep.lngLat || draftLngLat;

      addUserMarker([focusLngLat[0] - 0.00012, focusLngLat[1] + 0.00014], -45);
      addDestinationMarker(dest, { selected: false, clickable: false });

      stepsToPreview.forEach((step, idx) => {
        const pos = step.lngLat || draftLngLat;
        const isCurrent = idx === state.draftStepIndex || stepsToPreview.length === 1;
        addBreadcrumbMarker(pos, {
          draft: isCurrent,
          savedSmall: !isCurrent,
          accessible: Boolean(step.accessible),
          title: isCurrent ? 'Drag or tap map to adjust breadcrumb' : `Step ${idx + 1}`,
          onDragEnd: isCurrent ? (newPos) => callbacks.onMoveDraft?.(newPos) : undefined,
        });
      });
    } else {
      addUserMarker([draftLngLat[0] - 0.00015, draftLngLat[1] + 0.00018], 30);
      addDestinationMarker(dest, { selected: false, clickable: false });
      addBreadcrumbMarker(draftLngLat, {
        savedSmall: true,
        accessible: Boolean(state.draftBreadcrumb.accessible),
        title: 'Saved breadcrumb',
      });
    }

    const camKey = `${state.screen}:${dest.id}:${state.draftStepIndex}`;
    if (forceCamera || camKey !== lastCameraKey) {
      lastCameraKey = camKey;
      if (state.screen === 'create-confirm') {
        map.flyTo({
          center: draftLngLat,
          zoom: 18.25,
          bearing: -20,
          pitch: 0,
          padding: scaledPadding(90, 120, 20, 20),
          duration: 600,
        });
      } else {
        map.flyTo({
          center: VILLAGE_CENTER,
          zoom: 15.65,
          bearing: 0,
          pitch: 0,
          padding: scaledPadding(110, 100, 10, 10),
          duration: 600,
        });
      }
    }
  }
}

export function recenterMap() {
  if (!currentStateRef) return;
  syncMapbox(currentStateRef, currentCallbacks, { forceCamera: true });
}

function renderTokenPrompt(container) {
  if (container.querySelector('.token-prompt-card')) return;
  container.innerHTML = `
    <div class="token-prompt-card" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:#edf0f2;">
      <div style="background:#fff;border-radius:16px;padding:20px;width:100%;max-width:330px;box-shadow:0 8px 24px rgba(0,0,0,0.08);text-align:center;">
        <h3 style="font-family:var(--font-heading);font-size:17px;margin-bottom:8px;color:#242424;">Connect Mapbox Token</h3>
        <p style="font-size:12.5px;line-height:1.45;color:#6c6c6c;margin-bottom:14px;">
          Paste your Mapbox public token (<code>pk.*</code>) to enable the interactive LA28 Village map. Stored locally in your browser only.
        </p>
        <input id="mb-token-input" type="text" placeholder="pk.eyJ1..." style="width:100%;height:42px;border:1px solid #d4d8de;border-radius:10px;padding:0 12px;font-size:13px;margin-bottom:10px;outline:none;" />
        <button id="mb-token-save" type="button" style="width:100%;height:42px;border-radius:12px;background:#2d2d2d;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">Load Interactive Map</button>
      </div>
    </div>
  `;
  container.querySelector('#mb-token-save')?.addEventListener('click', () => {
    const val = container.querySelector('#mb-token-input')?.value?.trim();
    if (!val) return;
    setMapboxToken(val);
    if (currentStateRef) {
      syncMapbox(currentStateRef, currentCallbacks, { forceCamera: true });
    }
  });
}
