/* ==========================================================================
   Upasham — OWNER CONFIG
   Edit this file only when rebranding. Every page reads these values, so the
   brand name, hotline, WhatsApp number and charges change everywhere at once.
   ========================================================================== */

const CONFIG = {
  /* Brand ---------------------------------------------------------------- */
  brandName: "Upasham",
  brandFull: "Upasham Clinic & Diagnostics",
  tagline: "Care that feels calm.",
  refPrefix: "UP",                       // used in request references: UP-261114-K7Q2

  /* Contact -------------------------------------------------------------- */
  whatsappNumber: "8801817807594",       // international format, no + or spaces
  whatsappDisplay: "+880 1817 807594",   // shown in the footer and policy text
  emergencyPhone: "09612345678",         // 24/7 emergency & ambulance hotline
  phone: "09612345678",                  // front desk
  email: "hello@upasham.clinic",
  address: "House 42, Road 7, Sector 4, Uttara, Dhaka 1230",
  hours: "Sat–Thu, 8:00 AM – 10:00 PM · Fri, 3:00 PM – 10:00 PM",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Uttara+Sector+4+Dhaka",

  /* Charges -------------------------------------------------------------- */
  currency: "৳",
  homeCollectionFee: 300,
  homeCollectionAreas: "Inside Dhaka and Gazipur",

  /* Copy ----------------------------------------------------------------- */
  disclaimer:
    "This website does not give medical advice. In an emergency call the hotline or go to the nearest hospital.",

  /* Storage keys (versioned, safe to bump if the shape changes) ----------- */
  storageKeys: {
    cart: "up.cart.v1",          // test bag
    patient: "up.patient.v1",    // last used patient details
    profiles: "up.profiles.v1",  // saved family profiles (max 6)
    history: "up.history.v1",    // last 20 requests made on this device
    collection: "up.collection.v1",
    recent: "up.recent.v1",      // recently viewed doctors
    theme: "up.theme.v1",
    hint: "up.hint.v1"           // one-time WhatsApp tooltip
  }
};

window.CONFIG = CONFIG;
