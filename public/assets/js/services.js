/* ==========================================================================
   SERA HOME SERVICES — service catalogue
   Every category, service, option, area and review the site renders lives
   here. Images are copyright-free Pexels photos loaded from their CDN.
   Add a service by copying an object and giving it a unique `id`.
   ========================================================================== */

const PX = (id, w) =>
  'https://images.pexels.com/photos/' +
  id +
  '/pexels-photo-' +
  id +
  '.jpeg?auto=compress&cs=tinysrgb&w=' +
  (w || 1000);

const CATEGORIES = [
  {
    id: 'ac',
    name: 'AC & Cooling',
    short: 'AC',
    icon: 'air-vent',
    blurb: 'Service, repair, gas refill and installation for split, window and cassette units.',
    image: PX(32588555)
  },
  {
    id: 'cleaning',
    name: 'Deep Cleaning',
    short: 'Cleaning',
    icon: 'sparkles',
    blurb: 'Homes, kitchens, bathrooms, sofas, carpets and offices cleaned properly.',
    image: PX(6196694)
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    short: 'Plumbing',
    icon: 'wrench',
    blurb: 'Leaks, blocked drains, taps, geysers and new fittings — done once, done right.',
    image: PX(6419128)
  },
  {
    id: 'electrical',
    name: 'Electrical',
    short: 'Electrical',
    icon: 'zap',
    blurb: 'Switches, sockets, fans, lights, breakers and safe wiring checks.',
    image: PX(33694016)
  },
  {
    id: 'pest',
    name: 'Pest Control',
    short: 'Pest',
    icon: 'bug',
    blurb: 'General pest, termite and mosquito treatment with a follow-up visit.',
    image: PX(32055757)
  },
  {
    id: 'painting',
    name: 'Painting',
    short: 'Painting',
    icon: 'paint-roller',
    blurb: 'Single rooms, touch-ups and full-home painting with clean masking.',
    image: PX(6474200)
  },
  {
    id: 'appliance',
    name: 'Appliance Repair',
    short: 'Appliances',
    icon: 'washing-machine',
    blurb: 'Fridge, washing machine, oven and microwave diagnosis and repair.',
    image: PX(31725399)
  },
  {
    id: 'shifting',
    name: 'Home Shifting',
    short: 'Shifting',
    icon: 'truck',
    blurb: 'Careful packing, loading and moving for homes and small offices.',
    image: PX(4554242)
  }
];

const SERVICES = [
  /* ---------------------------------------------------------------- AC */
  {
    id: 'ac-deep-service',
    name: 'AC Deep Service',
    categoryId: 'ac',
    priceFrom: 1300,
    unit: 'per AC',
    durationMin: 90,
    rating: 4.9,
    reviewCount: 486,
    badge: 'Most booked',
    popular: true,
    images: [PX(32588555), PX(5463580), PX(40908585)],
    summary:
      'A proper wet service for one unit: filters, coils, blower, drain tray and outdoor condenser. Your AC cools faster and smells clean again.',
    description:
      'Our technicians cover the indoor unit, outdoor condenser and drain line. We wash the filters and coils, clear the drain tray, check gas pressure and test cooling before we leave. Ideal before summer or after a dusty season.',
    options: [
      {
        name: 'AC type',
        choices: [
          { label: '1–1.5 ton', price: 1300 },
          { label: '2 ton', price: 1900 },
          { label: 'Cassette / ducted', price: 2800 }
        ]
      }
    ],
    includes: [
      'Filter and coil wet wash',
      'Blower and drain tray cleaning',
      'Outdoor condenser wash',
      'Gas pressure and cooling test',
      'Floor protection and clean-up'
    ],
    excludes: ['Gas refill', 'Spare parts', 'Bracket or pipe repair'],
    inspectionFirst: false,
    faqKey: 'ac'
  },
  {
    id: 'ac-repair',
    name: 'AC Repair & Gas Refill',
    categoryId: 'ac',
    priceFrom: null,
    unit: 'per AC',
    durationMin: 90,
    rating: 4.8,
    reviewCount: 352,
    badge: 'Inspection first',
    popular: false,
    images: [PX(33671149), PX(5463575), PX(5463576)],
    summary:
      'Not cooling, leaking water or making noise? We diagnose the fault first, then quote the exact repair and gas cost before touching anything.',
    description:
      'A technician checks the unit, finds the cause and explains your options. You approve the written quote before any part or gas is used. Common fixes include gas top-up, capacitor, PCB, fan motor and drain pipe repair.',
    options: [
      {
        name: 'AC type',
        choices: [
          { label: 'Split AC', price: 0 },
          { label: 'Window AC', price: 0 },
          { label: 'Cassette AC', price: 0 }
        ]
      }
    ],
    includes: [
      'Full fault diagnosis',
      'Written quote before repair',
      'Cooling and gas pressure check',
      'Post-repair test run'
    ],
    excludes: ['Parts and gas (quoted separately)', 'Extended pipe work'],
    inspectionFirst: true,
    faqKey: 'ac'
  },
  {
    id: 'ac-install',
    name: 'AC Installation & Removal',
    categoryId: 'ac',
    priceFrom: 2200,
    unit: 'per unit',
    durationMin: 120,
    rating: 4.8,
    reviewCount: 168,
    badge: '',
    popular: false,
    images: [PX(6471913), PX(40908585), PX(5463580)],
    summary:
      'Clean installation with proper bracket, levelling and drainage. Removal and reinstallation are available for moving homes.',
    description:
      'We mount and level the indoor and outdoor units, connect the drain and test for leaks. Standard copper pipe up to 6 feet is included for a split install; extra pipe, stabiliser and wall cutting are quoted on site.',
    options: [
      {
        name: 'Job type',
        choices: [
          { label: 'Split installation', price: 2200 },
          { label: 'Window installation', price: 1600 },
          { label: 'Removal only', price: 1200 }
        ]
      }
    ],
    includes: [
      'Bracket mounting and levelling',
      'Drain and pipe connection',
      'Vacuum and leak test',
      'Cooling test and handover'
    ],
    excludes: ['Copper pipe beyond 6 ft', 'Stabiliser', 'Wall cutting or civil work'],
    inspectionFirst: false,
    faqKey: 'ac'
  },

  /* ----------------------------------------------------------- CLEANING */
  {
    id: 'home-deep-clean',
    name: 'Full Home Deep Cleaning',
    categoryId: 'cleaning',
    priceFrom: 4500,
    unit: 'per home',
    durationMin: 240,
    rating: 4.9,
    reviewCount: 618,
    badge: 'Crew of 3',
    popular: true,
    images: [PX(4008518), PX(6195951), PX(6195952), PX(7492922)],
    summary:
      'A three-person crew for every room, kitchen, bathroom and balcony. Floors, surfaces, fixtures and the corners you never get to.',
    description:
      'We clean top to bottom: cobwebs and fans, switches and skirting, doors and grills, kitchen grease and bathroom scale. The crew brings its own machines, microfibre cloths and food-safe cleaning supplies, then walks the home with you before leaving.',
    options: [
      {
        name: 'Home size',
        choices: [
          { label: '2 BHK', price: 4500 },
          { label: '3 BHK', price: 6200 },
          { label: '4 BHK or larger', price: 8500 }
        ]
      }
    ],
    includes: [
      'All rooms, kitchen, bathrooms and balconies',
      'Fans, grills, switches and skirting',
      'Bathroom descaling and kitchen degreasing',
      'Vacuum and mopping',
      'Final walkthrough with the crew lead'
    ],
    excludes: ['Sofa and carpet shampoo', 'Exterior windows above the 2nd floor', 'Post-construction debris'],
    inspectionFirst: false,
    faqKey: 'cleaning'
  },
  {
    id: 'bathroom-clean',
    name: 'Bathroom Deep Clean',
    categoryId: 'cleaning',
    priceFrom: 900,
    unit: 'per bathroom',
    durationMin: 90,
    rating: 4.8,
    reviewCount: 231,
    badge: '',
    popular: false,
    images: [PX(4239036), PX(28576635)],
    summary:
      'Scale off the tiles, taps and showerhead, disinfect the toilet and make the bathroom feel new again.',
    description:
      'A focused clean for one or more bathrooms. We treat hard-water scale, clean behind the toilet, scrub grout lines and disinfect every touch point. Bring us the worst bathroom in the house.',
    options: [
      {
        name: 'Bathrooms',
        choices: [
          { label: '1 bathroom', price: 900 },
          { label: '2 bathrooms', price: 1700 },
          { label: '3 bathrooms', price: 2400 }
        ]
      }
    ],
    includes: ['Tile and grout scrubbing', 'Toilet and cistern disinfection', 'Tap and showerhead descaling', 'Mirror and fixture polish'],
    excludes: ['Drain unclogging', 'Grout re-sealing', 'Ceiling mould treatment'],
    inspectionFirst: false,
    faqKey: 'cleaning'
  },
  {
    id: 'sofa-clean',
    name: 'Sofa & Carpet Shampoo',
    categoryId: 'cleaning',
    priceFrom: 350,
    unit: 'per seat',
    durationMin: 60,
    rating: 4.8,
    reviewCount: 187,
    badge: '',
    popular: true,
    images: [PX(4107257), PX(4401538)],
    summary:
      'Deep extraction for fabric sofas, dining chairs and carpets. Lifts dust, stains and the smell of everyday life.',
    description:
      'We vacuum first, treat spots, then shampoo and extract with a machine so the fabric is left damp — not soaked. Drying takes 4–6 hours with a fan. Good for cotton, linen and most blended upholstery.',
    options: [
      {
        name: 'What to clean',
        choices: [
          { label: '1 sofa seat', price: 350 },
          { label: '3-seater sofa', price: 950 },
          { label: '5-seater sofa', price: 1500 },
          { label: 'Carpet (per 10 sq ft)', price: 700 }
        ]
      }
    ],
    includes: ['Pre-vacuum and spot treatment', 'Machine shampoo and extraction', 'Deodorising finish'],
    excludes: ['Leather upholstery', 'Curtains and blinds', 'Stain guarantee on old dye'],
    inspectionFirst: false,
    faqKey: 'cleaning'
  },
  {
    id: 'kitchen-clean',
    name: 'Kitchen Deep Clean',
    categoryId: 'cleaning',
    priceFrom: 1800,
    unit: 'per kitchen',
    durationMin: 120,
    rating: 4.9,
    reviewCount: 342,
    badge: '',
    popular: true,
    images: [PX(7492922), PX(28576635), PX(6195951)],
    summary:
      'Degrease the hob, chimney and cabinets — including the sticky top surfaces nobody wants to touch.',
    description:
      'A two-person job for a working kitchen: hob, chimney filters, backsplash, cabinet fronts, sink and drain. We use degreasers that are safe around food areas and finish with a clean, dry wipe-down.',
    options: [
      {
        name: 'Kitchen size',
        choices: [
          { label: 'Standard kitchen', price: 1800 },
          { label: 'With chimney', price: 2500 },
          { label: 'Large / open kitchen', price: 2800 }
        ]
      }
    ],
    includes: ['Hob and backsplash degreasing', 'Chimney filter clean (if selected)', 'Cabinet fronts and handles', 'Sink, drain and tap polish'],
    excludes: ['Inside wall cabinets', 'Refrigerator interior', 'Pest treatment'],
    inspectionFirst: false,
    faqKey: 'cleaning'
  },
  {
    id: 'office-clean',
    name: 'Office & Shop Cleaning',
    categoryId: 'cleaning',
    priceFrom: 3500,
    unit: 'per visit',
    durationMin: 180,
    rating: 4.7,
    reviewCount: 96,
    badge: '',
    popular: false,
    images: [PX(10567236), PX(17041922)],
    summary:
      'After-hours cleaning for small offices and shops: desks, floors, glass, pantry and washrooms.',
    description:
      'We work around your closing time so nothing is disturbed. The crew covers workstations, meeting rooms, pantry, washrooms and entrance glass. Weekly and monthly schedules are available on WhatsApp.',
    options: [
      {
        name: 'Floor size',
        choices: [
          { label: 'Up to 800 sq ft', price: 3500 },
          { label: '800–1,600 sq ft', price: 5800 },
          { label: 'Above 1,600 sq ft', price: 8500 }
        ]
      }
    ],
    includes: ['Desks, chairs and shared surfaces', 'Floor vacuum and mop', 'Pantry and washroom cleaning', 'Entrance glass and bins'],
    excludes: ['IT equipment internals', 'Carpet shampoo', 'High exterior glass'],
    inspectionFirst: false,
    faqKey: 'cleaning'
  },

  /* ----------------------------------------------------------- PLUMBING */
  {
    id: 'plumbing-visit',
    name: 'Plumbing Check & Repair',
    categoryId: 'plumbing',
    priceFrom: null,
    unit: 'per visit',
    durationMin: 45,
    rating: 4.8,
    reviewCount: 407,
    badge: 'Inspection first',
    popular: true,
    images: [PX(6419128), PX(15206136), PX(33388390)],
    summary:
      'A plumber diagnoses the leak, pressure or fitting problem and quotes the repair before starting. Small fixes are often done on the same visit.',
    description:
      'Tell us what is leaking, dripping or blocked. The plumber inspects, explains the cause and gives a clear quote for labour and parts. You approve before work starts. If the repair needs a part we do not carry, we schedule a return visit.',
    options: [
      {
        name: 'What is the issue?',
        choices: [
          { label: 'Leak or dripping tap', price: 0 },
          { label: 'Blocked drain', price: 0 },
          { label: 'Fittings or installation', price: 0 }
        ]
      }
    ],
    includes: ['On-site diagnosis', 'Written labour quote', 'Minor tightening and washers', 'Clean-up after the visit'],
    excludes: ['Sanitaryware and pipes (quoted separately)', 'Wall breaking or civil work'],
    inspectionFirst: true,
    faqKey: 'plumbing'
  },
  {
    id: 'drain-clean',
    name: 'Drain & Sewer Unclogging',
    categoryId: 'plumbing',
    priceFrom: 1200,
    unit: 'per point',
    durationMin: 60,
    rating: 4.7,
    reviewCount: 154,
    badge: '',
    popular: false,
    images: [PX(33388390), PX(15206136), PX(6419128)],
    summary:
      'Machine clearing for slow sinks, floor drains and sewer lines. We clear the blockage and test the flow before leaving.',
    description:
      'For kitchen, bathroom and floor drains. We use a drain snake or pressure pump depending on the pipe, remove the blockage, then run water to confirm the flow. If the line needs excavation, we will tell you honestly.',
    options: [
      {
        name: 'Blocked points',
        choices: [
          { label: '1 point', price: 1200 },
          { label: '2 points', price: 2100 },
          { label: '3 points', price: 2900 }
        ]
      }
    ],
    includes: ['Blockage clearing', 'Flow test', 'Floor protection', 'Basic clean-up'],
    excludes: ['Pipe replacement', 'Excavation', 'Septic tank emptying'],
    inspectionFirst: false,
    faqKey: 'plumbing'
  },
  {
    id: 'geyser-install',
    name: 'Geyser & Water Heater Install',
    categoryId: 'plumbing',
    priceFrom: 1500,
    unit: 'per unit',
    durationMin: 90,
    rating: 4.7,
    reviewCount: 88,
    badge: '',
    popular: false,
    images: [PX(6419128), PX(19666087)],
    summary:
      'Safe mounting, water connection and a leak test for your geyser — plus removal of the old unit if needed.',
    description:
      'We mount the unit securely, connect the inlet and outlet, check the valve and test for leaks. Electrical connection is included only for a standard plug point; new wiring needs an electrician and is quoted separately.',
    options: [
      {
        name: 'Work type',
        choices: [
          { label: 'Standard installation', price: 1500 },
          { label: 'With fittings and pipe', price: 2200 },
          { label: 'Removal and reinstall', price: 1800 }
        ]
      }
    ],
    includes: ['Wall mounting', 'Water inlet and outlet connection', 'Leak and pressure test', 'Old unit removal (on request)'],
    excludes: ['New electrical wiring', 'Geyser unit', 'Wall drilling through tiles'],
    inspectionFirst: false,
    faqKey: 'plumbing'
  },

  /* --------------------------------------------------------- ELECTRICAL */
  {
    id: 'electrician-visit',
    name: 'Electrician Home Visit',
    categoryId: 'electrical',
    priceFrom: null,
    unit: 'per visit',
    durationMin: 45,
    rating: 4.8,
    reviewCount: 298,
    badge: 'Inspection first',
    popular: true,
    images: [PX(33694016), PX(34526423)],
    summary:
      'A licensed electrician checks the fault, makes safe minor fixes and quotes anything bigger before starting.',
    description:
      'For tripping breakers, dead sockets, flickering lights or a wiring check. The electrician isolates the circuit, tests it and explains the fix. No live work is left open — everything is made safe before the visit ends.',
    options: [
      {
        name: 'What do you need?',
        choices: [
          { label: 'Switch or socket', price: 0 },
          { label: 'Fan or light', price: 0 },
          { label: 'Wiring or breaker check', price: 0 }
        ]
      }
    ],
    includes: ['On-site fault finding', 'Safe isolation and testing', 'Minor fixes where possible', 'Written quote for larger work'],
    excludes: ['Switches, sockets and cable (quoted separately)', 'DB board replacement', 'Cement or wall work'],
    inspectionFirst: true,
    faqKey: 'electrical'
  },
  {
    id: 'switch-socket',
    name: 'Switch & Socket Repair',
    categoryId: 'electrical',
    priceFrom: 300,
    unit: 'per point',
    durationMin: 30,
    rating: 4.8,
    reviewCount: 263,
    badge: '',
    popular: false,
    images: [PX(33694016), PX(34526423)],
    summary:
      'Replace or repair worn switches, loose sockets and burnt points — with the circuit tested afterwards.',
    description:
      'We replace the point, check the wiring behind it and test the connection. If the cable itself is damaged, we show you before quoting a longer repair. Bring your own switch plate or use a standard one from our kit.',
    options: [
      {
        name: 'Number of points',
        choices: [
          { label: '1 point', price: 300 },
          { label: '3 points', price: 750 },
          { label: '5 points', price: 1100 }
        ]
      }
    ],
    includes: ['Point replacement', 'Wiring inspection', 'Continuity and load test', 'Faceplate refitting'],
    excludes: ['Premium switch plates', 'Cable replacement', 'Wall chasing'],
    inspectionFirst: false,
    faqKey: 'electrical'
  },
  {
    id: 'fan-light-install',
    name: 'Fan & Light Installation',
    categoryId: 'electrical',
    priceFrom: 500,
    unit: 'per fixture',
    durationMin: 45,
    rating: 4.7,
    reviewCount: 174,
    badge: '',
    popular: false,
    images: [PX(33694016), PX(12689254)],
    summary:
      'Ceiling fans, LED panels and chandeliers mounted, wired and balanced — with the switch checked too.',
    description:
      'We mount the fixture, connect it to the existing point and test the switch and speed control. Fan rods, extra cable and new ceiling hooks are quoted on site if needed.',
    options: [
      {
        name: 'Fixture type',
        choices: [
          { label: 'Ceiling fan', price: 500 },
          { label: 'LED panel light', price: 450 },
          { label: 'Chandelier', price: 900 }
        ]
      }
    ],
    includes: ['Fixture mounting', 'Connection to existing point', 'Switch and control test', 'Packaging clean-up'],
    excludes: ['New wiring or conduit', 'Ceiling hooks and rods', 'Fixtures themselves'],
    inspectionFirst: false,
    faqKey: 'electrical'
  },

  /* ------------------------------------------------------------ PEST */
  {
    id: 'pest-general',
    name: 'General Pest Control',
    categoryId: 'pest',
    priceFrom: 2500,
    unit: 'per visit',
    durationMin: 90,
    rating: 4.8,
    reviewCount: 211,
    badge: 'Free follow-up',
    popular: true,
    images: [PX(32055757), PX(18087296), PX(39637377)],
    summary:
      'Odourless gel and spray treatment for cockroaches, ants, lizards and spiders — with a free follow-up within 30 days.',
    description:
      'We treat kitchens, bathrooms, drains, skirting and hiding spots with a combination of gel bait and residual spray. The product is safe for homes once dry. If activity returns within 30 days, we come back at no charge.',
    options: [
      {
        name: 'Home size',
        choices: [
          { label: '1 BHK', price: 2500 },
          { label: '2 BHK', price: 3200 },
          { label: '3 BHK or larger', price: 4000 }
        ]
      }
    ],
    includes: ['Kitchen and bathroom gel treatment', 'Skirting and drain spray', '30-day free follow-up', 'Safety sheet for the products used'],
    excludes: ['Termite treatment', 'Bed bug treatment', 'Rodent proofing'],
    inspectionFirst: false,
    faqKey: 'pest'
  },
  {
    id: 'termite-treatment',
    name: 'Termite Treatment',
    categoryId: 'pest',
    priceFrom: null,
    unit: 'per home',
    durationMin: 180,
    rating: 4.7,
    reviewCount: 74,
    badge: 'Inspection first',
    popular: false,
    images: [PX(39637377), PX(32055757), PX(18087296)],
    summary:
      'A survey first, then a targeted termite treatment with a written warranty. No guesswork, no drilling without approval.',
    description:
      'Termites need a proper inspection before anyone quotes. We check skirting, wooden furniture, door frames and damp corners, then propose a treatment plan with cost and warranty. Drilling and chemical work start only after you approve.',
    options: [
      {
        name: 'Treatment area',
        choices: [
          { label: 'Full home', price: 0 },
          { label: 'Wooden furniture', price: 0 },
          { label: 'Pre-construction', price: 0 }
        ]
      }
    ],
    includes: ['Full termite survey', 'Written treatment plan', 'Post-treatment inspection'],
    excludes: ['Chemical and drilling (quoted after survey)', 'Furniture replacement'],
    inspectionFirst: true,
    faqKey: 'pest'
  },
  {
    id: 'mosquito-fogging',
    name: 'Mosquito Fogging',
    categoryId: 'pest',
    priceFrom: 1800,
    unit: 'per visit',
    durationMin: 60,
    rating: 4.6,
    reviewCount: 61,
    badge: '',
    popular: false,
    images: [PX(18087296), PX(32055757)],
    summary:
      'Early-evening fogging for rooftops, gardens and stairwells. A quick knockdown for mosquito-heavy buildings.',
    description:
      'We fog the outdoor and common areas at dusk when mosquitoes are active. Occupants stay indoors for 30 minutes afterwards. A repeat visit is recommended every 3–4 weeks during the rainy season.',
    options: [
      {
        name: 'Coverage',
        choices: [
          { label: 'Rooftop and garden', price: 1800 },
          { label: 'Full building common areas', price: 3500 }
        ]
      }
    ],
    includes: ['Dusk fogging', 'Stairwells, rooftop and garden', 'Occupant safety briefing'],
    excludes: ['Indoor spraying', 'Drain treatment', 'Larvicide programme'],
    inspectionFirst: false,
    faqKey: 'pest'
  },

  /* --------------------------------------------------------- PAINTING */
  {
    id: 'room-painting',
    name: 'Room Painting',
    categoryId: 'painting',
    priceFrom: 3500,
    unit: 'per room',
    durationMin: 240,
    rating: 4.9,
    reviewCount: 176,
    badge: '',
    popular: true,
    images: [PX(6474200), PX(16734519), PX(6764282)],
    summary:
      'One coat primer and two coats of plastic paint, with furniture masked and the room left clean.',
    description:
      'A painter prepares the surface, masks the floor and furniture, applies primer and two coats of your chosen plastic paint, then removes the masking and cleans up. Putty work, ceiling painting and dark-to-light colour changes are quoted after a quick look.',
    options: [
      {
        name: 'How many rooms?',
        choices: [
          { label: '1 room', price: 3500 },
          { label: '2 rooms', price: 6500 },
          { label: '3 rooms', price: 9200 },
          { label: 'Full home (4+ rooms)', price: 26000 }
        ]
      }
    ],
    includes: ['Surface preparation and masking', '1 coat primer', '2 coats plastic paint', 'Clean-up after the job'],
    excludes: ['Putty and crack filling', 'Ceiling painting', 'Premium or texture paint'],
    inspectionFirst: false,
    faqKey: 'painting'
  },
  {
    id: 'wall-touchup',
    name: 'Wall Touch-up & Patch',
    categoryId: 'painting',
    priceFrom: 1200,
    unit: 'per visit',
    durationMin: 90,
    rating: 4.7,
    reviewCount: 109,
    badge: '',
    popular: false,
    images: [PX(5583126), PX(6764282), PX(16734519)],
    summary:
      'Scuffs, nail holes, hairline cracks and small damp patches fixed and blended into the existing wall.',
    description:
      'For the small jobs that make a whole room look tired. We fill, sand and spot-paint the area to match as closely as possible. If the damp is active, we will explain the source and recommend a waterproofing step first.',
    options: [
      {
        name: 'Work type',
        choices: [
          { label: 'Minor patches and nail holes', price: 1200 },
          { label: 'Damp patch treatment', price: 2200 },
          { label: 'Full wall repaint', price: 3500 }
        ]
      }
    ],
    includes: ['Filling and sanding', 'Spot primer', 'Colour matching where possible', 'Clean-up'],
    excludes: ['Wallpaper removal', 'Structural crack repair', 'Exterior waterproofing'],
    inspectionFirst: false,
    faqKey: 'painting'
  },

  /* ------------------------------------------------------- APPLIANCES */
  {
    id: 'fridge-repair',
    name: 'Refrigerator Repair',
    categoryId: 'appliance',
    priceFrom: null,
    unit: 'per unit',
    durationMin: 60,
    rating: 4.8,
    reviewCount: 264,
    badge: 'Inspection first',
    popular: true,
    images: [PX(31725399), PX(38853682)],
    summary:
      'Not cooling, leaking or frosting over? We diagnose the fault and quote the exact repair before you commit.',
    description:
      'The technician checks the compressor, thermostat, gas pressure, door seal and drainage. You get a clear quote for parts and labour. Common repairs include gas charging, thermostat replacement, relay and fan motor.',
    options: [
      {
        name: 'Refrigerator type',
        choices: [
          { label: 'Single door', price: 0 },
          { label: 'Double door', price: 0 },
          { label: 'Side-by-side', price: 0 }
        ]
      }
    ],
    includes: ['On-site diagnosis', 'Seal and gas pressure check', 'Written repair quote', 'Post-repair cooling test'],
    excludes: ['Parts and gas (quoted separately)', 'Transport to a workshop'],
    inspectionFirst: true,
    faqKey: 'appliance'
  },
  {
    id: 'washing-machine-repair',
    name: 'Washing Machine Repair',
    categoryId: 'appliance',
    priceFrom: null,
    unit: 'per unit',
    durationMin: 60,
    rating: 4.8,
    reviewCount: 198,
    badge: 'Inspection first',
    popular: false,
    images: [PX(19493018), PX(31725399)],
    summary:
      'Drainage, spinning, leakage and control-board faults diagnosed at home, with the repair quoted up front.',
    description:
      'We check the inlet, drain pump, drum, belt, door lock and control board. You approve the quote before any part is fitted. If a board needs workshop repair, we tell you the timeline and cost before taking it.',
    options: [
      {
        name: 'Machine type',
        choices: [
          { label: 'Top load', price: 0 },
          { label: 'Front load', price: 0 }
        ]
      }
    ],
    includes: ['On-site diagnosis', 'Inlet and drain check', 'Drum and belt inspection', 'Written repair quote'],
    excludes: ['Parts (quoted separately)', 'Workshop board repair'],
    inspectionFirst: true,
    faqKey: 'appliance'
  },

  /* --------------------------------------------------------- SHIFTING */
  {
    id: 'house-shifting',
    name: 'House Shifting',
    categoryId: 'shifting',
    priceFrom: 6000,
    unit: 'per move',
    durationMin: 300,
    rating: 4.7,
    reviewCount: 139,
    badge: 'Packing included',
    popular: true,
    images: [PX(4554242), PX(7464643), PX(4246267)],
    summary:
      'Packing material, a crew, one truck and careful loading — for a move across Dhaka without the chaos.',
    description:
      'We arrive with boxes, bubble wrap and tape, pack room by room, label every box and load it into the truck. Beds and wardrobes are dismantled and reassembled at the new address. Toll, parking and extra trips are agreed before the move.',
    options: [
      {
        name: 'Home size',
        choices: [
          { label: '1 BHK', price: 6000 },
          { label: '2 BHK', price: 9000 },
          { label: '3 BHK or larger', price: 13000 }
        ]
      }
    ],
    includes: ['Packing material and labour', 'Furniture dismantling and reassembly', 'Loading, transport and unloading', 'Box labelling by room'],
    excludes: ['Piano, safe and artwork crating', 'Storage', 'Toll and parking (at cost)'],
    inspectionFirst: false,
    faqKey: 'shifting'
  },
  {
    id: 'office-relocation',
    name: 'Office Relocation',
    categoryId: 'shifting',
    priceFrom: null,
    unit: 'per move',
    durationMin: 360,
    rating: 4.6,
    reviewCount: 52,
    badge: 'Inspection first',
    popular: false,
    images: [PX(7217839), PX(4554242), PX(7464643)],
    summary:
      'A planned after-hours move for desks, chairs, files and IT equipment, with a survey before the quote.',
    description:
      'We survey the floor, count workstations and agree a moving window. The crew labels desks and cables, packs files, moves everything after hours and places it at the new office. IT disconnection and server moves need your provider.',
    options: [
      {
        name: 'Office size',
        choices: [
          { label: 'Up to 20 desks', price: 0 },
          { label: '20–50 desks', price: 0 },
          { label: '50+ desks', price: 0 }
        ]
      }
    ],
    includes: ['Pre-move survey', 'After-hours moving window', 'Packing and labelling', 'Placement at the new office'],
    excludes: ['IT and server disconnection', 'Insurance for high-value equipment', 'Storage'],
    inspectionFirst: true,
    faqKey: 'shifting'
  }
];

const SERVICE_AREAS = [
  'Dhanmondi',
  'Gulshan',
  'Banani',
  'Baridhara',
  'Uttara',
  'Mirpur',
  'Mohammadpur',
  'Bashundhara R/A',
  'Badda',
  'Rampura',
  'Khilgaon',
  'Motijheel',
  'Tejgaon',
  'Wari',
  'Old Dhaka',
  'Savar'
];

const REVIEWS = [
  {
    name: 'Nusrat Jahan',
    area: 'Dhanmondi',
    service: 'AC Deep Service',
    rating: 5,
    date: '2 weeks ago',
    avatar: 'https://i.pravatar.cc/120?img=47',
    text: 'The technician arrived on time, covered the floor before starting and showed me the dirty water he drained out. The AC has not smelled this clean in two summers. Price matched the quote exactly.'
  },
  {
    name: 'Tanvir Ahmed',
    area: 'Gulshan',
    service: 'Full Home Deep Cleaning',
    rating: 5,
    date: '3 weeks ago',
    avatar: 'https://i.pravatar.cc/120?img=12',
    text: 'Three people, four hours, and the flat looked like a handover flat again. They even cleaned the balcony grills without being asked. I have already booked them for my parents’ place.'
  },
  {
    name: 'Farhana Karim',
    area: 'Banani',
    service: 'Plumbing Check & Repair',
    rating: 5,
    date: '1 month ago',
    avatar: 'https://i.pravatar.cc/120?img=44',
    text: 'A leak under the sink that two other plumbers wanted to break the cabinet for. Sera’s man found a loose joint, fixed it in twenty minutes and charged the visit fee only. Honest work.'
  },
  {
    name: 'Rezaul Islam',
    area: 'Uttara',
    service: 'House Shifting',
    rating: 4.5,
    date: '1 month ago',
    avatar: 'https://i.pravatar.cc/120?img=11',
    text: 'The crew labelled every box by room, which made unpacking so much easier. They were careful with the wardrobe and reassembled it at the new flat. One box arrived late with the second trip, but they called ahead.'
  },
  {
    name: 'Sabrina Chowdhury',
    area: 'Mohammadpur',
    service: 'Sofa & Carpet Shampoo',
    rating: 5,
    date: '6 weeks ago',
    avatar: 'https://i.pravatar.cc/120?img=32',
    text: 'Our beige sofa had years of tea stains. It is not brand new, but it is close. They were honest that one old stain might not lift fully, and it did not. Still worth every taka.'
  },
  {
    name: 'Imran Hossain',
    area: 'Bashundhara R/A',
    service: 'Electrician Home Visit',
    rating: 5,
    date: '2 months ago',
    avatar: 'https://i.pravatar.cc/120?img=65',
    text: 'The breaker kept tripping and I was worried about the wiring. The electrician tested every circuit, found one overloaded line and explained exactly what to change. No upselling, no drama.'
  },
  {
    name: 'Ayesha Siddiqua',
    area: 'Mirpur',
    service: 'Kitchen Deep Clean',
    rating: 5,
    date: '2 months ago',
    avatar: 'https://i.pravatar.cc/120?img=49',
    text: 'The chimney filter was honestly a health hazard. Two hours later the kitchen was spotless and the hob looked new. They used their own degreaser and left no chemical smell.'
  },
  {
    name: 'Mahmudul Hasan',
    area: 'Rampura',
    service: 'General Pest Control',
    rating: 4.5,
    date: '3 months ago',
    avatar: 'https://i.pravatar.cc/120?img=68',
    text: 'Cockroaches in the kitchen drain were gone within two days. They came back for the free follow-up after three weeks without me having to remind them. The gel has no strong smell.'
  },
  {
    name: 'Shamima Akter',
    area: 'Khilgaon',
    service: 'Bathroom Deep Clean',
    rating: 5,
    date: '3 months ago',
    avatar: 'https://i.pravatar.cc/120?img=45',
    text: 'Hard-water marks on the shower glass that I had given up on are gone. The bathroom feels brighter. I only wish they had a monthly plan — I would sign up today.'
  }
];

const SERVICE_FAQS = {
  ac: [
    { q: 'How long does an AC service take?', a: 'A deep service takes about 90 minutes for one unit. If the outdoor unit is hard to reach or the AC has not been cleaned in years, allow up to two hours.' },
    { q: 'Is gas refill included?', a: 'No. Gas is charged separately and only after a pressure test shows it is needed. The technician will quote the amount before refilling.' },
    { q: 'Will servicing fix a water leak?', a: 'Usually yes — a blocked drain line is the most common cause. If the leak is from a cracked tray or a loose connection, the repair is quoted on site.' },
    { q: 'Do you service window and cassette ACs?', a: 'Yes. Choose the correct AC type when booking. Cassette and ducted units may need a short site check before we confirm the final price.' }
  ],
  cleaning: [
    { q: 'Do I need to arrange anything before the crew arrives?', a: 'Clear personal items and valuables from surfaces, and keep a water point available. The crew brings machines, cloths and cleaning supplies.' },
    { q: 'Are the cleaning products safe for children and pets?', a: 'We use food-safe kitchen products and standard bathroom disinfectants. Keep children and pets away from wet floors until they dry, usually 20–30 minutes.' },
    { q: 'How many people come for a deep clean?', a: 'A full home clean is a crew of three. Kitchen and bathroom-only jobs are usually one or two people depending on size.' },
    { q: 'What is not covered in a home deep clean?', a: 'Sofa and carpet shampoo, exterior windows above the second floor, and post-construction debris are separate. Add sofa shampoo in the same booking if needed.' }
  ],
  plumbing: [
    { q: 'Do you charge if I only need advice?', a: 'The visit covers diagnosis and a written quote. Minor tightening and washers are included. If no work is approved, you pay the visit charge only.' },
    { q: 'Can you fix a leak inside the wall?', a: 'We can locate it and carry out the plumbing repair, but wall breaking and patching is civil work. We will explain the scope and any extra cost before starting.' },
    { q: 'Do you bring spare parts?', a: 'The plumber carries common washers, tape and connectors. Taps, sanitaryware and special fittings are bought after you approve the choice and price.' },
    { q: 'What if the blockage comes back?', a: 'Drain clearing carries a 7-day workmanship warranty. If the same point blocks again within a week, we return to clear it at no extra labour charge.' }
  ],
  electrical: [
    { q: 'Are your electricians licensed?', a: 'Yes. Every electrician on a Sera job is trained, ID-verified and works to our safety checklist. We do not send helpers to do electrical work alone.' },
    { q: 'Can you work on a live board?', a: 'No. The circuit is isolated before work starts. If the board cannot be safely isolated, we will explain what needs to change first.' },
    { q: 'Do you supply switches and lights?', a: 'We fit standard parts from our kit. If you want a specific brand or design, buy it or tell us and we will quote it separately.' },
    { q: 'What is covered by the workmanship warranty?', a: 'Electrical labour carries a 30-day warranty. If the same point develops a fault from our work, we return to fix it.' }
  ],
  pest: [
    { q: 'Do I need to leave the home during treatment?', a: 'For general pest gel and spray, you can stay in another room while we work. For fogging, everyone leaves the treated area for about 30 minutes.' },
    { q: 'Is the treatment safe for children and pets?', a: 'We use approved products and give you a safety sheet. Keep children and pets away from treated surfaces until dry, and store food away during the visit.' },
    { q: 'How soon will I see results?', a: 'Cockroaches and ants usually drop within 2–3 days. The free follow-up at 30 days catches newly hatched activity.' },
    { q: 'Do you treat bed bugs?', a: 'We do not currently offer bed bug treatment. We would rather tell you than take a booking we cannot do properly.' }
  ],
  painting: [
    { q: 'Is paint included in the price?', a: 'The listed price covers labour, primer and standard plastic paint. Premium, weathercoat and texture paints are quoted separately.' },
    { q: 'How long does a room take?', a: 'One room is usually a single day, including masking and two coats. Drying time between coats is built into the schedule.' },
    { q: 'Do you move furniture?', a: 'We move light furniture to the centre of the room and mask it. Large wardrobes, beds and wall-mounted TVs need to be cleared before the crew arrives.' },
    { q: 'Can you match an existing wall colour?', a: 'We try. Bring the old paint code or a small sample. Exact matching on a sun-faded wall is not always possible, so a full-wall repaint may be recommended.' }
  ],
  appliance: [
    { q: 'Do you repair at my home?', a: 'Most fridge and washing machine faults are repaired at home. If a control board needs workshop repair, we quote the cost and timeline before taking it.' },
    { q: 'Is the inspection fee adjusted against the repair?', a: 'Yes. If you approve the repair on the same visit, the inspection fee is adjusted against the final bill.' },
    { q: 'Do you carry spare parts?', a: 'We carry common relays, belts and seals. Brand-specific boards, compressors and drums are sourced after you approve the quote.' },
    { q: 'What brands do you service?', a: 'We service most common brands sold in Bangladesh. Tell us the brand and model on WhatsApp and we will confirm before booking.' }
  ],
  shifting: [
    { q: 'How far in advance should I book?', a: 'Two to three days is comfortable for a home move. Month-end and Friday slots fill up first, so book early if you have a fixed date.' },
    { q: 'Is packing material included?', a: 'Yes. Boxes, bubble wrap and tape are included in the home shifting price. Extra boxes after packing are charged at cost.' },
    { q: 'Do you move across cities?', a: 'Within Dhaka is our standard coverage. Inter-city moves can be arranged on WhatsApp with a separate quote based on distance and truck size.' },
    { q: 'What about fragile items?', a: 'We wrap glass, mirrors and crockery carefully. Pianos, safes and high-value art need special crating and are quoted separately.' }
  ]
};

const GENERAL_FAQS = [
  {
    q: 'How does booking work?',
    a: 'Choose your service, add it to the bag, pick a date and time slot, and send the booking to our WhatsApp. A coordinator confirms the technician and any visit charge with you there.'
  },
  {
    q: 'Do I pay online?',
    a: 'No. Nothing is charged on this website. You pay the technician after the work is finished, in cash or by bKash/Nagad as agreed on WhatsApp.'
  },
  {
    q: 'Is the price on the website final?',
    a: 'For fixed-price services, yes — unless you ask for extra work on site. For inspection-first services, the technician quotes after diagnosis and you approve before any work starts.'
  },
  {
    q: 'Are your technicians verified?',
    a: 'Every technician is interviewed, ID-checked and rated after each job. Electrical and AC gas work is handled only by trained specialists.'
  },
  {
    q: 'What if something goes wrong after the visit?',
    a: 'Tell us on WhatsApp within 30 days. If it is a workmanship issue, we send someone back at no charge. Parts carry the supplier’s warranty.'
  },
  {
    q: 'Which areas of Dhaka do you cover?',
    a: 'Dhanmondi, Gulshan, Banani, Baridhara, Uttara, Mirpur, Mohammadpur, Bashundhara R/A, Badda, Rampura, Khilgaon, Motijheel, Tejgaon, Wari, Old Dhaka and Savar. Outside these areas, a ৳300 visit charge applies.'
  },
  {
    q: 'Can I reschedule or cancel?',
    a: 'Yes. Message us on WhatsApp at least 3 hours before the slot. There is no cancellation fee for a first reschedule.'
  }
];

window.SERVICE_CATEGORIES = CATEGORIES;
window.SERVICES = SERVICES;
window.SERVICE_AREAS = SERVICE_AREAS;
window.REVIEWS = REVIEWS;
window.SERVICE_FAQS = SERVICE_FAQS;
window.GENERAL_FAQS = GENERAL_FAQS;
