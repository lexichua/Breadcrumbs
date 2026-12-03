import { INITIAL_DESTINATIONS } from './data.js?v=12';
import { ASSETS } from './assets.js?v=12';

export const state = {
  // Active screen ID
  screen: 'splash',
  previousScreen: null,

  // User & Role
  role: 'athlete', // 'athlete' | 'admin'
  language: 'en-US',
  languageSearch: '',
  languageReturnTo: null, // 'account' when changing language from Account screen
  animateGreeting: true,

  // Sign-In Form
  olympicId: '',
  password: '',
  showPassword: false,
  user: {
    initials: 'TD',
    name: 'Tasha Denvers',
    email: 'tashadenvers@gmail.com',
  },

  // Map & Navigation
  destinations: structuredClone(INITIAL_DESTINATIONS),
  activeFilter: 'all', // 'all' | 'dining' | 'services' | 'sports'
  mapSearch: '',
  mapSearchOpen: false,
  selectedDestId: null, // destination preview bottom sheet
  navDestId: 'nike-lounge', // active navigation destination
  accessibleRoute: false,
  drawerExpanded: false,
  activeCrumbIndex: 0,
  locationPromptVisible: false,
  locationPromptSeen: false,
  locationAllowed: true,

  // Admin & Crowdsource Breadcrumb Creation
  createFlowMode: 'crowdsource', // 'admin' | 'crowdsource'
  adminDestFilter: 'all',
  adminDestSearch: '',
  adminSelectedDestId: 'nike-lounge',
  draftBreadcrumb: {
    lngLat: [-118.4495, 34.07195],
    photo: ASSETS.photoBlueLights,
    instruction: '',
    accessible: false,
  },
  draftSteps: [], // multi-step breadcrumbs captured during Create flow
  draftStepIndex: 0,
  savedBreadcrumbsOnMap: [], // newly confirmed breadcrumbs shown on map

  // Admin Add Map Location Flow (Figma 200:7219 / 292:5293 / 292:5216)
  newLocation: {
    step: 'pick-category', // 'pick-category' | 'place-pin' | 'details'
    category: null, // 'services' | 'sports' | 'dining' | 'medical' | 'transit'
    lngLat: null,
    name: '',
    description: '',
  },

  // Athlete Breadcrumbs Tab & Share Flow (Figma 297:6311 / 6577 / 6673 / 200:8169 / 297:7060)
  crowdPhase: 'hub', // 'shrinking' | 'hub' | 'place' | 'send'
  crowdDraft: {
    lngLat: [-118.4512, 34.0708],
    photo: ASSETS.photoMuffins,
    note: '',
    recipient: 'Tasha Danvers',
    accessible: false,
  },
  receivedBreadcrumbs: [
    { id: 'rc-1', title: 'Swimming Pool', destId: 'practice-pool' },
    { id: 'rc-2', title: 'The best strawberries in the world', destId: 'village-cafe' },
    { id: 'rc-3', title: 'Team USA house', destId: 'nike-lounge' },
  ],

  // Account & Modal
  modal: null, // null | 'help' | 'privacy' | 'support' | 'accessibility' | 'config-info'
  configInfoSection: null,
  toast: null,
};

let toastTimer = null;
const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  listeners.forEach((fn) => fn());
}

export function setState(patch) {
  Object.assign(state, patch);
  notify();
}

export function navigate(screen, patch = {}) {
  state.previousScreen = state.screen;
  state.screen = screen;
  Object.assign(state, patch);
  notify();
}

export function showToast(message, duration = 2600) {
  state.toast = message;
  notify();
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = null;
    notify();
  }, duration);
}

export function getDestination(id) {
  return state.destinations.find((d) => d.id === id) || state.destinations[0];
}
