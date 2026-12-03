import { INITIAL_DESTINATIONS } from './data.js?v=7';
import { ASSETS } from './assets.js?v=7';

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
  },
  savedBreadcrumbsOnMap: [], // newly confirmed breadcrumbs shown on map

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
