import { ASSETS } from './assets.js?v=12';
import { getActiveBreadcrumbs } from './data.js?v=12';
import { getLang } from './i18n.js?v=12';
import { state, subscribe, setState, navigate, showToast, getDestination } from './state.js?v=12';
import { syncMapbox, recenterMap, resizeMapbox } from './mapbox.js?v=12';
import { renderModal, renderToast } from './components.js?v=12';
import {
  renderSplashScreen,
  renderLanguageScreen,
  renderSignInScreen,
} from './screens/onboarding.js?v=12';
import {
  renderMapScreen,
  renderActiveNavigationScreen,
} from './screens/map.js?v=12';
import {
  renderAdminConfigScreen,
  renderAddLocationScreen,
  renderChooseDestinationScreen,
  renderCreateMapScreen,
  renderCameraScreen,
  renderReviewScreen,
  renderConfirmPlacementScreen,
  renderCreatedSuccessMapScreen,
} from './screens/create.js?v=12';
import {
  renderBreadcrumbsHubScreen,
  renderCrowdCameraScreen,
} from './screens/breadcrumbs.js?v=12';
import { renderAccountScreen } from './screens/account.js?v=12';

const root = document.getElementById('app-root');
const fileInput = document.getElementById('camera-file-input');

let splashFadeTimer = null;
let splashDoneTimer = null;
let splashScheduled = false;
let crowdAnimTimer = null;
let lastRenderedScreen = null;

function clearCrowdAnimTimer() {
  if (crowdAnimTimer) {
    clearTimeout(crowdAnimTimer);
    crowdAnimTimer = null;
  }
}

function setCrowdPhaseInPlace(nextPhase) {
  state.crowdPhase = nextPhase;
  const hubEl = root.querySelector('.screen-breadcrumbs-hub');
  if (hubEl && nextPhase !== 'send' && !hubEl.classList.contains('phase-send')) {
    hubEl.classList.remove('phase-shrinking', 'phase-hub', 'phase-place', 'phase-send');
    hubEl.classList.add(`phase-${nextPhase}`);
    const sidePanel = hubEl.querySelector('.crowd-side-panel');
    if (sidePanel) sidePanel.setAttribute('aria-hidden', nextPhase !== 'hub' ? 'true' : 'false');
    const placeOverlay = hubEl.querySelector('.crowd-place-overlay');
    if (placeOverlay) placeOverlay.setAttribute('aria-hidden', nextPhase !== 'place' ? 'true' : 'false');
    syncMapbox(state, mapCallbacks, { forceCamera: false });
    syncPrototypeRail();
  } else {
    setState({ crowdPhase: nextPhase });
  }
}

function clearSplashTimers() {
  if (splashFadeTimer) {
    clearTimeout(splashFadeTimer);
    splashFadeTimer = null;
  }
  if (splashDoneTimer) {
    clearTimeout(splashDoneTimer);
    splashDoneTimer = null;
  }
  splashScheduled = false;
}

function scheduleSplashAutoFade() {
  if (state.screen !== 'splash') {
    clearSplashTimers();
    return;
  }
  if (splashScheduled) return;
  splashScheduled = true;

  // Hold Splash for ~4.4s, then cross-fade for 0.65s into Language onboarding (~5s total)
  splashFadeTimer = setTimeout(() => {
    const overlay = document.getElementById('splash-overlay');
    if (overlay && state.screen === 'splash') {
      overlay.classList.add('fading-out');
    }
  }, 4400);

  splashDoneTimer = setTimeout(() => {
    clearSplashTimers();
    if (state.screen === 'splash') {
      navigate('language', { languageReturnTo: null, animateGreeting: true });
    }
  }, 5050);
}

function defaultDraftLngLat(destId) {
  const dest = getDestination(destId);
  return [
    Number((dest.lngLat[0] - 0.00014).toFixed(6)),
    Number((dest.lngLat[1] + 0.00022).toFixed(6)),
  ];
}

const mapCallbacks = {
  onSelectDest: (destId) => {
    setState({ selectedDestId: destId, mapSearch: '', mapSearchOpen: false });
  },
  onDismissPreview: () => {
    setState({ selectedDestId: null });
  },
  onSelectCrumb: (idx) => {
    setState({ activeCrumbIndex: idx, drawerExpanded: true });
  },
  onCollapseDrawer: () => {
    setState({ drawerExpanded: false });
  },
  onMoveDraft: (lngLat) => {
    state.draftBreadcrumb.lngLat = lngLat;
    if (state.draftSteps[state.draftStepIndex]) {
      state.draftSteps[state.draftStepIndex].lngLat = [...lngLat];
    }
    syncMapbox(state, mapCallbacks, { forceCamera: false });
  },
  onPlaceNewLocation: (lngLat) => {
    if (!state.newLocation.category) {
      showToast('Select a category first', 1600);
      return;
    }
    state.newLocation.lngLat = lngLat;
    state.newLocation.step = 'details';
    setState({});
  },
  onMoveNewLocation: (lngLat) => {
    state.newLocation.lngLat = lngLat;
    syncMapbox(state, mapCallbacks, { forceCamera: false });
  },
  onMoveCrowdSpot: (lngLat) => {
    state.crowdDraft.lngLat = lngLat;
    syncMapbox(state, mapCallbacks, { forceCamera: false });
  },
};

function renderCurrentScreen() {
  switch (state.screen) {
    case 'splash':
      return renderSplashScreen();
    case 'language':
      return renderLanguageScreen();
    case 'signin':
      return renderSignInScreen();
    case 'map':
      return renderMapScreen();
    case 'nav-active':
      return renderActiveNavigationScreen();
    case 'breadcrumbs-hub':
      return renderBreadcrumbsHubScreen();
    case 'crowd-camera':
      return renderCrowdCameraScreen();
    case 'admin-config':
      return renderAdminConfigScreen();
    case 'admin-add-location':
      return renderAddLocationScreen();
    case 'admin-destinations':
      return renderChooseDestinationScreen();
    case 'create-map':
      return renderCreateMapScreen();
    case 'create-camera':
      return renderCameraScreen();
    case 'create-review':
      return renderReviewScreen();
    case 'create-confirm':
      return renderConfirmPlacementScreen();
    case 'create-saved':
      return renderCreatedSuccessMapScreen();
    case 'account':
      return renderAccountScreen();
    default:
      return renderSplashScreen();
  }
}

function render() {
  // Preserve focused text input, caret position, and list scroll position across same-screen re-renders
  const activeEl = document.activeElement;
  const activeId = activeEl && root.contains(activeEl) ? activeEl.id : null;
  const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
  const selEnd = activeEl && typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null;

  const isSameScreen = lastRenderedScreen === state.screen;
  const prevLangScroll = isSameScreen ? root.querySelector('.lang-list')?.scrollTop || 0 : 0;
  const prevDestScroll = isSameScreen ? root.querySelector('.choose-dest-list')?.scrollTop || 0 : 0;
  const prevSearchScroll = isSameScreen ? root.querySelector('.map-search-results')?.scrollTop || 0 : 0;

  const shouldAnimateEnter =
    !isSameScreen &&
    !(lastRenderedScreen === 'splash' && state.screen === 'language');

  root.innerHTML = renderCurrentScreen() + renderModal() + renderToast();

  if (shouldAnimateEnter) {
    const screenEl = root.querySelector(':scope > .screen');
    if (screenEl && !screenEl.classList.contains('screen-map-overlay')) {
      screenEl.classList.add('screen-enter');
    }
  }

  lastRenderedScreen = state.screen;

  if (prevLangScroll) {
    const list = root.querySelector('.lang-list');
    if (list) list.scrollTop = prevLangScroll;
  }
  if (prevDestScroll) {
    const list = root.querySelector('.choose-dest-list');
    if (list) list.scrollTop = prevDestScroll;
  }
  if (prevSearchScroll) {
    const list = root.querySelector('.map-search-results');
    if (list) list.scrollTop = prevSearchScroll;
  }

  if (activeId) {
    const restored = document.getElementById(activeId);
    if (restored) {
      restored.focus();
      if (selStart !== null && typeof restored.setSelectionRange === 'function') {
        restored.setSelectionRange(selStart, selEnd ?? selStart);
      }
    }
  }

  syncMapbox(state, mapCallbacks);
  syncPrototypeRail();
  scheduleSplashAutoFade();
}

function syncPrototypeRail() {
  const athleteBtn = document.getElementById('role-athlete-btn');
  const adminBtn = document.getElementById('role-admin-btn');
  const hint = document.getElementById('role-hint');

  if (athleteBtn && adminBtn) {
    athleteBtn.classList.toggle('active', state.role === 'athlete');
    adminBtn.classList.toggle('active', state.role === 'admin');
  }
  if (hint) {
    hint.textContent =
      state.role === 'admin'
        ? 'Breadcrumbs tab opens Admin Configuration'
        : 'Breadcrumbs tab opens Crowdsource flow';
  }

  const jumpBtns = document.querySelectorAll('.rail-nav-btn');
  jumpBtns.forEach((btn) => {
    const key = btn.dataset.jump;
    let isActive = false;
    if (key === state.screen) isActive = true;
    if (key === 'map' && state.screen === 'map' && state.activeFilter === 'all' && !state.selectedDestId) {
      isActive = true;
    } else if (key === 'map') {
      isActive = false;
    }
    if (key === 'map-services' && state.screen === 'map' && state.activeFilter === 'services' && !state.selectedDestId) {
      isActive = true;
    }
    if (key === 'map-preview' && state.screen === 'map' && Boolean(state.selectedDestId)) {
      isActive = true;
    }
    if (key === 'nav-active' && state.screen === 'nav-active' && !state.drawerExpanded) {
      isActive = true;
    }
    if (key === 'nav-crumb-0' && state.screen === 'nav-active' && state.drawerExpanded && state.activeCrumbIndex === 0) {
      isActive = true;
    }
    if (key === 'nav-crumb-1' && state.screen === 'nav-active' && state.drawerExpanded && state.activeCrumbIndex === 1) {
      isActive = true;
    }
    if (key === 'nav-crumb-2' && state.screen === 'nav-active' && state.drawerExpanded && state.activeCrumbIndex === 2) {
      isActive = true;
    }
    if (key === 'create-map-admin' && state.screen === 'create-map' && state.createFlowMode === 'admin') {
      isActive = true;
    }
    if (key === 'crowd-map' && state.screen === 'breadcrumbs-hub') {
      isActive = true;
    }
    if (key === 'crowd-camera' && state.screen === 'crowd-camera') {
      isActive = true;
    }
    if (key === 'create-camera' && state.screen === 'create-camera' && state.createFlowMode === 'admin') {
      isActive = true;
    }
    btn.classList.toggle('active', isActive);
  });
}

// Delegated Click Actions inside the Phone Viewport
root.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;

  const action = target.dataset.action;

  switch (action) {
    // --- Onboarding ---
    case 'splash-continue':
      navigate('language', { languageReturnTo: null });
      break;

    case 'select-language': {
      const nextCode = target.dataset.lang;
      if (state.language === nextCode) break;
      state.language = nextCode;
      state.animateGreeting = true;

      // Update Language screen in-place so flags & card never flash or repaint
      const langScreen = root.querySelector('.screen-language');
      if (state.screen === 'language' && langScreen) {
        const t = getLang(nextCode);
        const titleEl = langScreen.querySelector('.page-title-archivo');
        if (titleEl) titleEl.textContent = t.header;

        const searchEl = langScreen.querySelector('#lang-search-input');
        if (searchEl) searchEl.placeholder = t.searchPlaceholder;

        const continueEl = langScreen.querySelector('.lang-continue-btn');
        if (continueEl) continueEl.textContent = t.continueBtn;

        langScreen.querySelectorAll('.lang-row').forEach((row) => {
          const isSel = row.dataset.lang === nextCode;
          row.classList.toggle('selected', isSel);
          row.setAttribute('aria-selected', isSel ? 'true' : 'false');
        });

        const greetingEl = langScreen.querySelector('.lang-greeting');
        if (greetingEl) {
          greetingEl.classList.toggle('long', t.greeting.length > 7);
          greetingEl.setAttribute('aria-label', t.greeting);
          greetingEl.innerHTML = Array.from(t.greeting)
            .map(
              (ch, idx) =>
                `<span class="greeting-char" style="--char-i:${idx};">${ch === ' ' ? '&nbsp;' : ch}</span>`
            )
            .join('');
        }
      } else {
        setState({ language: nextCode, animateGreeting: true });
      }
      break;
    }

    case 'lang-back':
      navigate('account', { languageReturnTo: null, languageSearch: '' });
      break;

    case 'lang-continue':
      if (state.languageReturnTo === 'account') {
        navigate('account', { languageReturnTo: null, languageSearch: '' });
        showToast('Language updated');
      } else {
        navigate('signin', { languageSearch: '' });
      }
      break;

    case 'signin-back':
      navigate('language');
      break;

    case 'toggle-password':
      setState({ showPassword: !state.showPassword });
      break;

    case 'open-help':
      setState({ modal: 'help' });
      break;

    case 'signin-submit': {
      const idTrim = state.olympicId.trim().toLowerCase();
      const showLocationPrompt = !state.locationPromptSeen;
      if (idTrim.includes('admin')) {
        navigate('map', {
          role: 'admin',
          activeFilter: 'all',
          selectedDestId: null,
          locationPromptVisible: showLocationPrompt,
        });
        showToast('Signed in as LA28 Admin');
      } else {
        navigate('map', {
          activeFilter: 'all',
          selectedDestId: null,
          locationPromptVisible: showLocationPrompt,
        });
      }
      break;
    }

    case 'location-allow':
      setState({
        locationPromptVisible: false,
        locationPromptSeen: true,
        locationAllowed: true,
      });
      break;

    case 'location-deny':
      setState({
        locationPromptVisible: false,
        locationPromptSeen: true,
        locationAllowed: false,
      });
      break;

    // --- Bottom Nav Bar ---
    case 'tab-map':
      clearCrowdAnimTimer();
      navigate('map', { selectedDestId: null, mapSearchOpen: false, modal: null });
      break;

    case 'tab-breadcrumbs':
      clearCrowdAnimTimer();
      if (state.role === 'admin') {
        navigate('admin-config', { createFlowMode: 'admin', modal: null });
      } else {
        if (state.screen === 'breadcrumbs-hub') {
          if (state.crowdPhase !== 'hub') {
            setCrowdPhaseInPlace('hub');
          }
          break;
        }
        // Stage 1: Shrink live map into centered rounded card (Figma 297:6311)
        navigate('breadcrumbs-hub', {
          createFlowMode: 'crowdsource',
          crowdPhase: 'shrinking',
          selectedDestId: null,
          mapSearchOpen: false,
          modal: null,
        });
        // Stage 2: Slide shrunk map card left & slide Received Breadcrumbs + CTA in (Figma 297:6577)
        crowdAnimTimer = setTimeout(() => {
          crowdAnimTimer = null;
          if (state.screen === 'breadcrumbs-hub' && state.crowdPhase === 'shrinking') {
            setCrowdPhaseInPlace('hub');
          }
        }, 420);
      }
      break;

    case 'tab-you':
      clearCrowdAnimTimer();
      navigate('account', { modal: null });
      break;

    // --- Athlete Breadcrumbs Tab & Share Flow (Figma 297:6577 / 6673 / 200:8169 / 297:7060) ---
    case 'crowd-start-place':
      clearCrowdAnimTimer();
      setCrowdPhaseInPlace('place');
      break;

    case 'crowd-im-there':
      clearCrowdAnimTimer();
      navigate('crowd-camera', {
        createFlowMode: 'crowdsource',
      });
      break;

    case 'crowd-camera-back':
      navigate('breadcrumbs-hub', { crowdPhase: 'place' });
      break;

    case 'crowd-camera-capture':
      navigate('breadcrumbs-hub', { crowdPhase: 'send' });
      break;

    case 'crowd-toggle-accessible':
      state.crowdDraft.accessible = !Boolean(state.crowdDraft.accessible);
      setState({});
      break;

    case 'crowd-send-cancel':
      setState({ crowdPhase: 'place' });
      break;

    case 'crowd-send': {
      const note =
        (state.crowdDraft.note || '').trim() || 'I FOUND THE CHOCOLATE MUFFINS!';
      const recipient =
        (state.crowdDraft.recipient || '').trim() || 'Tasha Danvers';
      const isAcc = Boolean(state.crowdDraft.accessible);
      const spot = state.crowdDraft.lngLat || [-118.4512, 34.0708];

      state.savedBreadcrumbsOnMap.push({
        destId: 'village-cafe',
        lngLat: [...spot],
        instruction: note,
        accessible: isAcc,
      });

      // Reset draft for next creation and glide back to Hub
      state.crowdDraft = {
        lngLat: [...spot],
        photo: ASSETS.photoMuffins,
        note: '',
        recipient: 'Tasha Danvers',
        accessible: false,
      };
      setState({ crowdPhase: 'hub' });
      showToast(`Breadcrumb sent to ${recipient}!`);
      break;
    }

    case 'crowd-open-received': {
      const destId = target.dataset.dest || 'nike-lounge';
      clearCrowdAnimTimer();
      navigate('nav-active', {
        navDestId: destId,
        selectedDestId: null,
        drawerExpanded: false,
        activeCrumbIndex: 0,
      });
      break;
    }

    // --- Map & Navigation ---
    case 'recenter-map':
      recenterMap();
      break;

    case 'set-filter':
      setState({
        activeFilter: target.dataset.filter,
        selectedDestId: null,
      });
      break;

    case 'clear-map-search':
      if (state.mapSearch.trim()) {
        setState({ mapSearch: '', mapSearchOpen: true });
      } else {
        setState({ mapSearch: '', mapSearchOpen: false });
      }
      break;

    case 'close-map-search':
      setState({ mapSearch: '', mapSearchOpen: false });
      break;

    case 'select-pin':
      setState({
        selectedDestId: target.dataset.dest,
        mapSearch: '',
        mapSearchOpen: false,
      });
      break;

    case 'dismiss-preview':
      setState({ selectedDestId: null });
      break;

    case 'toggle-accessible': {
      const nextAccessible = !state.accessibleRoute;
      setState({
        accessibleRoute: nextAccessible,
        activeCrumbIndex: 0,
      });
      break;
    }

    case 'start-navigation':
      navigate('nav-active', {
        navDestId: target.dataset.dest || state.selectedDestId || 'nike-lounge',
        selectedDestId: null,
        drawerExpanded: false,
        activeCrumbIndex: 0,
      });
      break;

    case 'exit-navigation':
      navigate('map', { drawerExpanded: false });
      break;

    case 'open-crumb':
      setState({
        activeCrumbIndex: Number(target.dataset.index) || 0,
        drawerExpanded: true,
      });
      break;

    case 'toggle-drawer':
      setState({ drawerExpanded: !state.drawerExpanded });
      break;

    case 'expand-drawer-if-collapsed':
      if (!state.drawerExpanded) {
        setState({ drawerExpanded: true });
      }
      break;

    case 'crumb-prev':
      if (state.activeCrumbIndex > 0) {
        setState({ activeCrumbIndex: state.activeCrumbIndex - 1 });
      } else {
        setState({ drawerExpanded: false });
      }
      break;

    case 'crumb-next': {
      const dest = getDestination(state.navDestId);
      const crumbs = getActiveBreadcrumbs(dest, state.accessibleRoute);
      const maxIdx = Math.max(0, crumbs.length - 1);
      if (state.activeCrumbIndex < maxIdx) {
        setState({ activeCrumbIndex: state.activeCrumbIndex + 1 });
      } else {
        navigate('map', { drawerExpanded: false, selectedDestId: null });
        showToast(`Arrived at ${dest.name}!`);
      }
      break;
    }

    // --- Admin & Crowdsource Breadcrumb Creation ---
    case 'admin-start-add-location':
      navigate('admin-add-location', {
        role: 'admin',
        newLocation: {
          step: 'pick-category',
          category: null,
          lngLat: null,
          name: '',
          description: '',
        },
      });
      break;

    case 'add-loc-back':
      if (state.newLocation.step === 'details') {
        state.newLocation.step = 'place-pin';
        state.newLocation.lngLat = null;
        setState({});
      } else {
        navigate('admin-config');
      }
      break;

    case 'add-loc-select-cat':
      state.newLocation.category = target.dataset.category;
      state.newLocation.step = 'place-pin';
      setState({});
      break;

    case 'add-loc-change-cat':
      state.newLocation.step = 'place-pin';
      setState({});
      break;

    case 'add-loc-submit': {
      const nl = state.newLocation;
      const category = nl.category || 'services';
      const fallbackLabels = {
        services: 'New Service Point',
        sports: 'New Sports Facility',
        dining: 'New Dining Hall',
        medical: 'New Health Center',
        transit: 'New Transit Stop',
      };
      const name = nl.name.trim() || fallbackLabels[category] || 'New Village Location';
      const description =
        nl.description.trim() || 'Official LA28 Olympic Village location';
      const placedLngLat = nl.lngLat || [-118.4508, 34.0725];
      const newId = 'custom-loc-' + Date.now();
      const newDest = {
        id: newId,
        name,
        description,
        category,
        addedByAdmin: true,
        distance: '0.18 mi • 4 min',
        accessibleDistance: '0.21 mi • 5 min (Step-Free)',
        lngLat: [...placedLngLat],
        breadcrumbs: [
          {
            id: `${newId}-bc-1`,
            lngLat: [
              Number((placedLngLat[0] - 0.00025).toFixed(6)),
              Number((placedLngLat[1] - 0.00022).toFixed(6)),
            ],
            photo: ASSETS.photoWaterFountain,
            instruction: `Follow the path toward ${name}.`,
          },
        ],
      };
      state.destinations.unshift(newDest);
      state.newLocation = {
        step: 'pick-category',
        category: null,
        lngLat: null,
        name: '',
        description: '',
      };
      setState({});
      showToast(`Added ${name} to map`);
      break;
    }

    case 'admin-open-destinations':
    case 'admin-start-create':
      navigate('admin-destinations', {
        createFlowMode: 'admin',
        adminDestFilter: 'all',
        adminDestSearch: '',
      });
      break;

    case 'admin-config-info':
      setState({
        modal: 'config-info',
        configInfoSection: target.dataset.section,
      });
      break;

    case 'admin-back-config':
      navigate('admin-config');
      break;

    case 'admin-set-filter':
      setState({ adminDestFilter: target.dataset.filter });
      break;

    case 'admin-pick-dest': {
      const initDraft = {
        lngLat: defaultDraftLngLat(target.dataset.dest),
        photo: ASSETS.photoBlueLights,
        instruction: '',
        accessible: false,
      };
      navigate('create-map', {
        adminSelectedDestId: target.dataset.dest,
        createFlowMode: 'admin',
        draftBreadcrumb: initDraft,
        draftSteps: [],
        draftStepIndex: 0,
      });
      break;
    }

    case 'create-map-back':
      if (state.draftSteps.length > 0 && state.draftStepIndex >= state.draftSteps.length) {
        state.draftStepIndex = state.draftSteps.length - 1;
        state.draftBreadcrumb = state.draftSteps[state.draftStepIndex];
        navigate('create-review');
      } else if (state.createFlowMode === 'admin') {
        navigate('admin-destinations');
      } else {
        navigate('map');
      }
      break;

    case 'create-open-camera':
      navigate('create-camera');
      break;

    case 'camera-back':
      navigate('create-map');
      break;

    case 'camera-upload':
      fileInput?.click();
      break;

    case 'camera-capture': {
      const dest = getDestination(state.adminSelectedDestId);
      const captured = {
        lngLat: [...(state.draftBreadcrumb.lngLat || defaultDraftLngLat(dest.id))],
        photo: state.draftBreadcrumb.photo || ASSETS.photoBlueLights,
        instruction: state.draftBreadcrumb.instruction || '',
        accessible: Boolean(state.draftBreadcrumb.accessible),
      };
      if (state.draftStepIndex < state.draftSteps.length) {
        state.draftSteps[state.draftStepIndex] = captured;
      } else {
        state.draftSteps.push(captured);
        state.draftStepIndex = state.draftSteps.length - 1;
      }
      state.draftBreadcrumb = state.draftSteps[state.draftStepIndex];
      navigate('create-review');
      break;
    }

    case 'review-back':
      navigate('create-camera');
      break;

    case 'review-toggle-accessible': {
      if (!state.draftSteps.length) {
        state.draftSteps.push({ ...state.draftBreadcrumb });
        state.draftStepIndex = 0;
      }
      const step = state.draftSteps[state.draftStepIndex] || state.draftBreadcrumb;
      const nextVal = !Boolean(step.accessible);
      step.accessible = nextVal;
      state.draftBreadcrumb.accessible = nextVal;
      setState({});
      break;
    }

    case 'review-select-step': {
      const nextIdx = Number(target.dataset.index) || 0;
      if (state.draftSteps[nextIdx]) {
        state.draftStepIndex = nextIdx;
        state.draftBreadcrumb = state.draftSteps[nextIdx];
        setState({});
      }
      break;
    }

    case 'review-prev':
      if (state.draftStepIndex > 0) {
        state.draftStepIndex -= 1;
        state.draftBreadcrumb = state.draftSteps[state.draftStepIndex];
        setState({});
      } else {
        navigate('create-camera');
      }
      break;

    case 'review-add-step': {
      const dest = getDestination(state.adminSelectedDestId);
      const samplePhotos = [
        ASSETS.photoBlueLights,
        ASSETS.photoElevator,
        ASSETS.photoWaterFountain,
      ];
      if (!state.draftSteps.length) {
        state.draftSteps.push({ ...state.draftBreadcrumb });
      }
      const prevStep = state.draftSteps[state.draftStepIndex] || state.draftBreadcrumb;
      if (!prevStep.instruction.trim()) {
        prevStep.instruction = `The ${dest.name} is in the room with the glowing blue lights.`;
      }
      const nextStepNum = state.draftSteps.length;
      const basePos = prevStep.lngLat || defaultDraftLngLat(dest.id);
      const nextLngLat = [
        Number((basePos[0] - 0.00022).toFixed(6)),
        Number((basePos[1] - 0.00018).toFixed(6)),
      ];
      state.draftStepIndex = nextStepNum;
      state.draftBreadcrumb = {
        lngLat: nextLngLat,
        photo: samplePhotos[nextStepNum % samplePhotos.length],
        instruction: '',
        accessible: Boolean(prevStep.accessible),
      };
      navigate('create-map');
      break;
    }

    case 'review-fill-sample':
      state.draftBreadcrumb.instruction =
        'The Nike Lounge is in the room with the glowing blue lights.';
      if (state.draftSteps[state.draftStepIndex]) {
        state.draftSteps[state.draftStepIndex].instruction = state.draftBreadcrumb.instruction;
      }
      setState({});
      break;

    case 'review-preview': {
      const dest = getDestination(state.adminSelectedDestId);
      if (!state.draftSteps.length) {
        state.draftSteps.push({ ...state.draftBreadcrumb });
        state.draftStepIndex = 0;
      }
      state.draftSteps.forEach((step) => {
        if (!step.instruction || !step.instruction.trim()) {
          step.instruction = `The ${dest.name} is in the room with the glowing blue lights.`;
        }
      });
      state.draftBreadcrumb = state.draftSteps[state.draftStepIndex] || state.draftSteps[0];
      navigate('create-confirm');
      break;
    }

    case 'confirm-back':
      navigate('create-review');
      break;

    case 'confirm-save': {
      const dest = getDestination(state.adminSelectedDestId);
      const stepsToSave = state.draftSteps.length
        ? state.draftSteps
        : [state.draftBreadcrumb];
      stepsToSave.forEach((step, idx) => {
        const placedLngLat = step.lngLat || defaultDraftLngLat(dest.id);
        const isAcc = Boolean(step.accessible);
        const newCrumb = {
          id: `bc-custom-${Date.now()}-${idx}`,
          lngLat: [...placedLngLat],
          photo: step.photo || ASSETS.photoBlueLights,
          instruction:
            (step.instruction || '').trim() ||
            `Look for this landmark near ${dest.name}.`,
        };
        if (isAcc) {
          if (!Array.isArray(dest.accessibleBreadcrumbs)) {
            dest.accessibleBreadcrumbs = getActiveBreadcrumbs(dest, true).map((c) => ({ ...c }));
          }
          dest.accessibleBreadcrumbs.push(newCrumb);
        } else {
          dest.breadcrumbs.push(newCrumb);
        }
        state.savedBreadcrumbsOnMap.push({
          destId: dest.id,
          lngLat: [...placedLngLat],
          instruction: newCrumb.instruction,
          accessible: isAcc,
        });
      });
      const savedCount = stepsToSave.length;
      state.draftSteps = [];
      state.draftStepIndex = 0;
      navigate('create-saved');
      showToast(
        savedCount > 1
          ? `${savedCount} breadcrumbs added to ${dest.name}!`
          : `Breadcrumb added to ${dest.name}!`
      );
      break;
    }

    case 'created-done':
      navigate('map', {
        selectedDestId: state.adminSelectedDestId,
        activeFilter: 'all',
      });
      break;

    // --- Account ---
    case 'account-open-language':
      navigate('language', { languageReturnTo: 'account', languageSearch: '', animateGreeting: true });
      break;

    case 'account-privacy':
      setState({ modal: 'privacy' });
      break;

    case 'account-support':
      setState({ modal: 'support' });
      break;

    case 'account-accessibility':
      setState({ modal: 'accessibility' });
      break;

    case 'account-logout':
      navigate('signin', {
        olympicId: '',
        password: '',
        locationPromptVisible: false,
        locationPromptSeen: false,
      });
      showToast('Logged out');
      break;

    case 'close-modal':
      setState({ modal: null });
      break;
  }
});

// Open Search Sheet when focusing the map search bar
root.addEventListener('focusin', (e) => {
  if (e.target && e.target.id === 'map-search-input' && !state.mapSearchOpen) {
    setState({ mapSearchOpen: true, selectedDestId: null });
  }
});

// Delegated Input Events
root.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'lang-search-input') {
    setState({ languageSearch: el.value, animateGreeting: false });
  } else if (el.id === 'signin-olympic-id') {
    state.olympicId = el.value;
  } else if (el.id === 'signin-password') {
    state.password = el.value;
  } else if (el.id === 'map-search-input') {
    setState({ mapSearch: el.value, mapSearchOpen: true });
  } else if (el.id === 'admin-dest-search') {
    setState({ adminDestSearch: el.value });
  } else if (el.id === 'add-loc-name-input') {
    state.newLocation.name = el.value;
  } else if (el.id === 'add-loc-desc-input') {
    state.newLocation.description = el.value;
  } else if (el.id === 'crowd-note-input') {
    state.crowdDraft.note = el.value;
  } else if (el.id === 'crowd-recipient-input') {
    state.crowdDraft.recipient = el.value;
  } else if (el.id === 'review-direction-input') {
    state.draftBreadcrumb.instruction = el.value;
    if (state.draftSteps[state.draftStepIndex]) {
      state.draftSteps[state.draftStepIndex].instruction = el.value;
    }
  }
});

// Keyboard Enter & Escape support
root.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.mapSearchOpen) {
    setState({ mapSearch: '', mapSearchOpen: false });
    return;
  }
  if (e.key === 'Enter') {
    if (state.screen === 'signin') {
      const submitBtn = root.querySelector('[data-action="signin-submit"]');
      submitBtn?.click();
    }
  }
});

// Optional Real Photo Upload on Camera Screen
fileInput?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (state.screen === 'crowd-camera') {
      state.crowdDraft.photo = reader.result;
    } else {
      state.draftBreadcrumb.photo = reader.result;
    }
    setState({});
    showToast('Custom landmark photo loaded');
  };
  reader.readAsDataURL(file);
  fileInput.value = '';
});

// Desktop Prototype Rail Controls
document.getElementById('role-athlete-btn')?.addEventListener('click', () => {
  setState({ role: 'athlete' });
  showToast('Switched to Athlete Mode');
});

document.getElementById('role-admin-btn')?.addEventListener('click', () => {
  setState({ role: 'admin' });
  showToast('Switched to Admin Mode');
});

document.getElementById('rail-sections')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-jump]');
  if (!btn) return;
  const dest = btn.dataset.jump;

  switch (dest) {
    case 'splash':
      clearSplashTimers();
      navigate('splash', { locationPromptVisible: false, locationPromptSeen: false });
      break;
    case 'language':
      navigate('language', { languageReturnTo: null, animateGreeting: true });
      break;
    case 'signin':
      navigate('signin');
      break;
    case 'map':
      navigate('map', { activeFilter: 'all', selectedDestId: null });
      break;
    case 'map-services':
      navigate('map', { activeFilter: 'services', selectedDestId: null });
      break;
    case 'map-preview':
      navigate('map', { activeFilter: 'services', selectedDestId: 'nike-lounge' });
      break;
    case 'nav-active':
      navigate('nav-active', {
        navDestId: 'nike-lounge',
        drawerExpanded: false,
        activeCrumbIndex: 0,
      });
      break;
    case 'nav-crumb-0':
      navigate('nav-active', {
        navDestId: 'nike-lounge',
        drawerExpanded: true,
        activeCrumbIndex: 0,
      });
      break;
    case 'nav-crumb-1':
      navigate('nav-active', {
        navDestId: 'nike-lounge',
        drawerExpanded: true,
        activeCrumbIndex: 1,
      });
      break;
    case 'nav-crumb-2':
      navigate('nav-active', {
        navDestId: 'nike-lounge',
        drawerExpanded: true,
        activeCrumbIndex: 2,
      });
      break;
    case 'admin-config':
      navigate('admin-config', { role: 'admin', createFlowMode: 'admin' });
      break;
    case 'admin-add-location':
      navigate('admin-add-location', {
        role: 'admin',
        newLocation: {
          step: 'pick-category',
          category: null,
          lngLat: null,
          name: '',
          description: '',
        },
      });
      break;
    case 'admin-destinations':
      navigate('admin-destinations', { role: 'admin', createFlowMode: 'admin' });
      break;
    case 'create-map-admin':
      navigate('create-map', {
        role: 'admin',
        createFlowMode: 'admin',
        adminSelectedDestId: 'nike-lounge',
        draftBreadcrumb: {
          lngLat: defaultDraftLngLat('nike-lounge'),
          photo: ASSETS.photoBlueLights,
          instruction: '',
        },
      });
      break;
    case 'create-camera':
      navigate('create-camera', {
        role: 'admin',
        createFlowMode: 'admin',
        adminSelectedDestId: 'nike-lounge',
      });
      break;
    case 'create-review': {
      const sampleStep = {
        lngLat: defaultDraftLngLat('nike-lounge'),
        photo: ASSETS.photoBlueLights,
        instruction: 'The Nike Lounge is in the room with the glowing blue lights.',
      };
      navigate('create-review', {
        role: 'admin',
        createFlowMode: 'admin',
        adminSelectedDestId: 'nike-lounge',
        draftBreadcrumb: sampleStep,
        draftSteps: [sampleStep],
        draftStepIndex: 0,
      });
      break;
    }
    case 'create-confirm':
      navigate('create-confirm', {
        role: 'admin',
        createFlowMode: 'admin',
        adminSelectedDestId: 'nike-lounge',
      });
      break;
    case 'crowd-map':
      clearCrowdAnimTimer();
      navigate('breadcrumbs-hub', {
        role: 'athlete',
        createFlowMode: 'crowdsource',
        crowdPhase: 'shrinking',
        selectedDestId: null,
      });
      crowdAnimTimer = setTimeout(() => {
        crowdAnimTimer = null;
        if (state.screen === 'breadcrumbs-hub' && state.crowdPhase === 'shrinking') {
          setCrowdPhaseInPlace('hub');
        }
      }, 420);
      break;
    case 'crowd-camera':
      clearCrowdAnimTimer();
      navigate('crowd-camera', {
        role: 'athlete',
        createFlowMode: 'crowdsource',
      });
      break;
    case 'account':
      navigate('account');
      break;
  }
});

function updatePhoneScale() {
  if (window.innerWidth <= 480) {
    document.documentElement.style.setProperty('--phone-scale', '1');
  } else {
    const availH = Math.max(460, window.innerHeight - 36);
    const availW = window.innerWidth > 820 ? window.innerWidth - 320 : window.innerWidth - 36;
    const scale = Math.min(1, availH / 874, availW / 402);
    document.documentElement.style.setProperty('--phone-scale', scale.toFixed(4));
  }
  resizeMapbox();
}

window.addEventListener('resize', updatePhoneScale);
updatePhoneScale();

// Figma-style prototype touch cursor inside the phone frame
(function initFigmaCursor() {
  const cursorEl = document.getElementById('figma-cursor');
  const phoneShell = document.querySelector('.phone-shell');
  if (!cursorEl || !phoneShell) return;

  let insidePhone = false;

  function moveCursor(e) {
    cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  }

  phoneShell.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    insidePhone = true;
    moveCursor(e);
    cursorEl.classList.add('visible');
  });

  phoneShell.addEventListener('pointerleave', () => {
    insidePhone = false;
    cursorEl.classList.remove('visible', 'pressed');
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (insidePhone || cursorEl.classList.contains('pressed')) {
      moveCursor(e);
    }
  });

  phoneShell.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    moveCursor(e);
    cursorEl.classList.add('visible', 'pressed');
  });

  window.addEventListener('pointerup', () => {
    cursorEl.classList.remove('pressed');
    if (!insidePhone) {
      cursorEl.classList.remove('visible');
    }
  });

  window.addEventListener('blur', () => {
    insidePhone = false;
    cursorEl.classList.remove('visible', 'pressed');
  });
})();

subscribe(render);
render();
