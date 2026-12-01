import { ASSETS } from './assets.js';

export const VILLAGE_CENTER = [-118.4508, 34.0725];
export const USER_LOCATION = [-118.4512, 34.0708]; // Dykstra Hall / De Neve Dr

// Soft panning bounds around UCLA Hill so users can see the dimmed border without getting lost
export const VILLAGE_MAX_BOUNDS = [
  [-118.4635, 34.0615], // Southwest
  [-118.4380, 34.0835], // Northeast
];

// Real street-aligned perimeter of UCLA Hill (Sunset Blvd, Charles E Young Dr W, Gayley Ave, Veteran Ave)
export const UCLA_HILL_BOUNDARY = [
  [-118.4552, 34.0752], // Sunset Blvd & Veteran Ave
  [-118.4538, 34.0764], // Sunset Blvd north of Hedrick
  [-118.4516, 34.0765], // Sunset Blvd north of Sunset Canyon
  [-118.4494, 34.0759], // Sunset Blvd & Bellagio / De Neve Dr N
  [-118.4480, 34.0748], // Sunset Blvd & Charles E Young Dr N
  [-118.4482, 34.0735], // Charles E Young Dr W east of Sunset Village
  [-118.4483, 34.0722], // Charles E Young Dr W east of Drake Stadium
  [-118.4486, 34.0708], // Bruin Walk & De Neve Plaza
  [-118.4491, 34.0695], // Charles E Young Dr W & Gayley Ave
  [-118.4503, 34.0694], // Gayley Ave south of De Neve Commons
  [-118.4522, 34.0697], // Gayley Ave & Landfair Ave
  [-118.4544, 34.0707], // Gayley Ave & Veteran Ave
  [-118.4548, 34.0722], // Veteran Ave west of Saxon Suites
  [-118.4550, 34.0738], // Veteran Ave west of Rieber / Hedrick
  [-118.4552, 34.0752], // Close ring
];

export const CATEGORY_META = {
  services: {
    label: 'Services',
    pin: ASSETS.pinServices,
    listIcon: ASSETS.iconServicesList,
    badge: ASSETS.badgeServices,
    selectedPin: ASSETS.pinServicesSelected,
  },
  dining: {
    label: 'Dining',
    pin: ASSETS.pinFood,
    listIcon: ASSETS.iconFoodList,
    badge: ASSETS.iconFoodList,
    selectedPin: ASSETS.pinFood,
  },
  sports: {
    label: 'Sports Facility',
    pin: ASSETS.pinSports,
    listIcon: ASSETS.iconSportsList,
    badge: ASSETS.iconSportsList,
    selectedPin: ASSETS.pinSports,
  },
  medical: {
    label: 'Medical',
    pin: ASSETS.pinMedical,
    listIcon: ASSETS.iconMedicalList,
    badge: ASSETS.iconMedicalList,
    selectedPin: ASSETS.pinMedical,
  },
  transit: {
    label: 'Transit',
    pin: ASSETS.pinTransit,
    listIcon: ASSETS.iconTransitList,
    badge: ASSETS.iconTransitList,
    selectedPin: ASSETS.pinTransit,
  },
};

// Real UCLA Hill (LA28 Olympic Village) [lng, lat] coordinates matching the Figma map
export const INITIAL_DESTINATIONS = [
  {
    id: 'nike-lounge',
    name: 'Nike Lounge',
    description: 'Pick up gear at the Official Nike Lounge',
    category: 'services',
    distance: '0.21 mi • 5 min',
    accessibleDistance: '0.24 mi • 6 min (Step-Free)',
    lngLat: [-118.4494, 34.0717], // Sproul Landing / De Neve Dr
    featured: true,
    breadcrumbs: [
      {
        id: 'bc-1',
        lngLat: [-118.4507, 34.0712],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Turn right when you see this water fountain',
        accessibleNote: 'Wide flat corridor — follow right past the drinking fountain',
      },
      {
        id: 'bc-2',
        lngLat: [-118.4501, 34.0718],
        photo: ASSETS.photoElevator,
        instruction: 'Take this elevator up to the 2nd Floor',
        accessibleNote: 'ADA accessible elevator directly to Level 2',
      },
      {
        id: 'bc-3',
        lngLat: [-118.4496, 34.0719],
        photo: ASSETS.photoBlueLights,
        instruction: 'The Nike Lounge is in the room with the glowing blue lights.',
        accessibleNote: 'Automatic sliding glass doors at the glowing blue hallway',
      },
    ],
  },
  {
    id: 'village-cafe',
    name: 'The Village Cafe',
    description: '24/7 athlete dining hall with global nutrition stations',
    category: 'dining',
    distance: '0.14 mi • 3 min',
    accessibleDistance: '0.16 mi • 4 min (Step-Free)',
    lngLat: [-118.4517, 34.0721], // Rieber Vista
    breadcrumbs: [
      {
        id: 'vc-1',
        lngLat: [-118.4515, 34.0714],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Head straight past the courtyard water fountain toward Rieber Plaza',
      },
      {
        id: 'vc-2',
        lngLat: [-118.4516, 34.0719],
        photo: ASSETS.photoElevator,
        instruction: 'Take the main dining elevator to the terrace entrance',
      },
    ],
  },
  {
    id: 'hair-salon',
    name: 'Hair Salon',
    description: 'Complimentary styling & grooming for LA28 Village residents',
    category: 'services',
    distance: '0.19 mi • 4 min',
    accessibleDistance: '0.21 mi • 5 min (Step-Free)',
    lngLat: [-118.4514, 34.0724], // Rieber Terrace
    breadcrumbs: [
      {
        id: 'hs-1',
        lngLat: [-118.4513, 34.0717],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Pass the water fountain alcove and continue to the Athlete Plaza',
      },
    ],
  },
  {
    id: 'olympic-cantina',
    name: 'Olympic Cantina',
    description: 'Fresh smoothies, grab-and-go bowls, and recovery snacks',
    category: 'dining',
    distance: '0.26 mi • 6 min',
    accessibleDistance: '0.29 mi • 7 min (Step-Free)',
    lngLat: [-118.4498, 34.0722], // Sproul Hall
    breadcrumbs: [
      {
        id: 'oc-1',
        lngLat: [-118.4505, 34.0716],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Turn left at the water fountain toward De Neve Walk',
      },
    ],
  },
  {
    id: 'library',
    name: 'Library',
    description: 'Quiet study lounge, printing station, and media briefing rooms',
    category: 'services',
    distance: '0.28 mi • 6 min',
    accessibleDistance: '0.31 mi • 7 min (Step-Free)',
    lngLat: [-118.4533, 34.0736], // Hedrick Summit
    breadcrumbs: [
      {
        id: 'lib-1',
        lngLat: [-118.4525, 34.0726],
        photo: ASSETS.photoElevator,
        instruction: 'Take the north wing elevator to the 2nd floor quiet lounge',
      },
    ],
  },
  {
    id: 'practice-pool',
    name: 'Practice Pool',
    description: '50m Olympic warm-up & lap training complex at Sunset Canyon',
    category: 'sports',
    distance: '0.34 mi • 7 min',
    accessibleDistance: '0.38 mi • 9 min (Step-Free)',
    lngLat: [-118.4518, 34.0748], // Sunset Canyon Rec Center
    breadcrumbs: [
      {
        id: 'pp-1',
        lngLat: [-118.4515, 34.0732],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Follow the shaded walkway north toward Sunset Canyon Pool deck',
      },
    ],
  },
  {
    id: 'village-medical',
    name: 'Village Medical Center',
    description: '24/7 polyclinic, physical therapy, and sports medicine',
    category: 'medical',
    distance: '0.31 mi • 6 min',
    accessibleDistance: '0.31 mi • 6 min (Step-Free)',
    lngLat: [-118.4501, 34.0740], // Sunset Village / Covel
    breadcrumbs: [
      {
        id: 'vm-1',
        lngLat: [-118.4506, 34.0728],
        photo: ASSETS.photoElevator,
        instruction: 'Enter through the ground-level medical ramp by the main elevator',
      },
    ],
  },
  {
    id: 'super-gym',
    name: 'Super Gym',
    description: 'High-performance strength, cardio & recovery facility',
    category: 'sports',
    distance: '0.23 mi • 5 min',
    accessibleDistance: '0.26 mi • 6 min (Step-Free)',
    lngLat: [-118.4491, 34.0725], // Drake Stadium
    breadcrumbs: [
      {
        id: 'sg-1',
        lngLat: [-118.4498, 34.0718],
        photo: ASSETS.photoBlueLights,
        instruction: 'Look for the illuminated blue tunnel entrance next to Drake Stadium',
      },
    ],
  },
  {
    id: 'bus-hub-24',
    name: 'Bus Hub 24',
    description: 'Express venue shuttles departing every 5 minutes',
    category: 'transit',
    distance: '0.22 mi • 5 min',
    accessibleDistance: '0.22 mi • 5 min (Step-Free)',
    lngLat: [-118.4497, 34.0712], // De Neve Turnaround
    breadcrumbs: [
      {
        id: 'bh-1',
        lngLat: [-118.4504, 34.0710],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Follow De Neve Dr south to Bus Hub 24 boarding bays',
      },
    ],
  },
  {
    id: 'village-market',
    name: 'Village Market',
    description: 'Essentials, adapters, sunscreen, and LA28 souvenirs',
    category: 'services',
    distance: '0.09 mi • 2 min',
    accessibleDistance: '0.10 mi • 2 min (Step-Free)',
    lngLat: [-118.4525, 34.0706], // Gardenia
    breadcrumbs: [
      {
        id: 'vmk-1',
        lngLat: [-118.4519, 34.0707],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Walk down the Gardenia steps or ramp to Village Market',
      },
    ],
  },
  // Additional UCLA Hill pins from Figma 180:4727
  {
    id: 'sunset-services',
    name: 'Sunset Kiosk Services',
    description: 'Accreditation support & Village concierge desk',
    category: 'services',
    distance: '0.39 mi • 8 min',
    accessibleDistance: '0.43 mi • 9 min (Step-Free)',
    lngLat: [-118.4506, 34.0748],
    hiddenInAdminList: true,
    breadcrumbs: [
      {
        id: 'sk-1',
        lngLat: [-118.4509, 34.0731],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Follow the north path toward Sunset Canyon Kiosk',
      },
    ],
  },
  {
    id: 'deneve-commons',
    name: 'De Neve Commons Dining',
    description: 'Late-night athlete dining & international cuisine',
    category: 'dining',
    distance: '0.25 mi • 5 min',
    accessibleDistance: '0.27 mi • 6 min (Step-Free)',
    lngLat: [-118.4500, 34.0703],
    hiddenInAdminList: true,
    breadcrumbs: [
      {
        id: 'dn-1',
        lngLat: [-118.4505, 34.0705],
        photo: ASSETS.photoElevator,
        instruction: 'Take the De Neve Plaza elevator to the dining concourse',
      },
    ],
  },
  {
    id: 'west-fitness',
    name: 'West Conditioning Deck',
    description: 'Outdoor stretching, turf sprints, and cold plunge tubs',
    category: 'sports',
    distance: '0.24 mi • 5 min',
    accessibleDistance: '0.28 mi • 6 min (Step-Free)',
    lngLat: [-118.4539, 34.0718],
    hiddenInAdminList: true,
    breadcrumbs: [
      {
        id: 'wf-1',
        lngLat: [-118.4526, 34.0713],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Walk west past Saxon Suites toward the turf deck',
      },
    ],
  },
  {
    id: 'west-medical',
    name: 'Saxon Medical Outpost',
    description: 'First aid, hydration, and athletic taping station',
    category: 'medical',
    distance: '0.22 mi • 5 min',
    accessibleDistance: '0.24 mi • 5 min (Step-Free)',
    lngLat: [-118.4538, 34.0722],
    hiddenInAdminList: true,
    breadcrumbs: [
      {
        id: 'wm-1',
        lngLat: [-118.4526, 34.0716],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Head up De Neve Dr toward the red medical tent',
      },
    ],
  },
  {
    id: 'north-bus',
    name: 'Sunset Blvd Transit Gate',
    description: 'Airport & stadium express shuttles',
    category: 'transit',
    distance: '0.45 mi • 9 min',
    accessibleDistance: '0.48 mi • 10 min (Step-Free)',
    lngLat: [-118.4498, 34.0754],
    hiddenInAdminList: true,
    breadcrumbs: [
      {
        id: 'nb-1',
        lngLat: [-118.4503, 34.0736],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Follow De Neve Dr north to Sunset Blvd gate',
      },
    ],
  },
  {
    id: 'northwest-bus',
    name: 'Hedrick Shuttle Stop',
    description: 'Internal Village loop shuttle',
    category: 'transit',
    distance: '0.41 mi • 8 min',
    accessibleDistance: '0.44 mi • 9 min (Step-Free)',
    lngLat: [-118.4531, 34.0758],
    hiddenInAdminList: true,
    breadcrumbs: [
      {
        id: 'nwb-1',
        lngLat: [-118.4523, 34.0738],
        photo: ASSETS.photoWaterFountain,
        instruction: 'Head north past Hedrick Summit to the loop shuttle bay',
      },
    ],
  },
];
