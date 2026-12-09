// Gainlist settings. Everything that can change lives here.
window.GAINLIST = {
  brandName: "Gainlist", // working name. App Store search Dec 8 2026 found no app by this name. Not a trademark clearance.
  businessName: "Ethan Beirne", // sole proprietor DBA, like the other ventures
  supportEmail: "ethan.g.beirne@gmail.com",

  price: 19,
  // Stripe Payment Link for the $19 founding spot. Empty = button shows "opening soon".
  // When created: set its after-payment redirect to <site>/thanks.html.
  // The page adds ?client_reference_id=<quiz answers> and ?prefilled_email=<email> so every order carries the intake.
  stripeLink: "https://buy.stripe.com/5kQ5kFeiq4y53ODaQZ4Rq0i", // created Dec 8 2026, capped at 300 payments (raised from 100 on Dec 9 2026), redirects to thanks.html

  deliveryHours: 24,
  foundingSpots: 300, // honest cap: founding price ends after 300 orders or when the app launches

  // Free event counters (no account, no cookies): abacus.jasoncameron.dev/<op>/<namespace>/<key>
  counterNamespace: "gainlist-test1"
};
