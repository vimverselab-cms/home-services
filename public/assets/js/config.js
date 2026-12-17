/* ==========================================================================
   SERA HOME SERVICES — site configuration
   This is the ONLY file an owner needs to edit for brand, contact, charges,
   time slots and storage keys. Nothing here is repeated in the page scripts.
   ========================================================================== */

const CONFIG = {
  /* Brand ---------------------------------------------------------------- */
  brandName: 'Sera Home Services',
  brandShort: 'Sera',
  brandTagline: 'Home services, handled.',
  brandAbout:
    'A Dhaka home-services crew for AC, cleaning, plumbing, electrical, pest control, painting, appliances and shifting. Verified people, clear prices, and a real person on WhatsApp.',

  /* Contact -------------------------------------------------------------- */
  whatsappNumber: '8801817807594', // international format, no + or spaces
  phoneDisplay: '+880 1817-807594',
  email: 'hello@serahome.services',
  address: 'House 42, Road 12, Dhanmondi, Dhaka 1209',
  hours: 'Saturday–Thursday · 8:00 am – 9:00 pm',
  responseTime: 'Replies in about 10 minutes',

  /* Booking -------------------------------------------------------------- */
  refPrefix: 'HS',
  currency: '৳',
  slots: ['9am-12pm', '12pm-3pm', '3pm-6pm', '6pm-9pm'],
  visitChargeOutsideArea: 300,
  warrantyDays: 30,
  maxSavedAddresses: 6,
  maxHistory: 20,
  outsideAreaLabel: 'Other area (outside coverage)',

  /* Seasonal campaign ---------------------------------------------------- */
  seasonal: {
    title: 'Pre-summer AC tune-up',
    discount: '20%',
    endsMonth: 3, // 15 March, next upcoming year (0-indexed month)
    endsDay: 15,
    code: 'SERA20'
  },

  /* Storage — versioned keys, shared by every page ----------------------- */
  storageKeys: {
    cart: 'hs.cart.v1',
    address: 'hs.address.v1',
    history: 'hs.history.v1',
    profile: 'hs.profile.v1',
    theme: 'hs.theme.v1',
    recent: 'hs.recent.v1',
    area: 'hs.area.v1',
    waTip: 'hs.waTip.v1'
  }
};

/* Expose for plain scripts and (optionally) module-style access. */
window.CONFIG = CONFIG;
