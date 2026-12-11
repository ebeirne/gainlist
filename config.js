// Gainlist settings. Everything that can change lives here.
window.GAINLIST = {
  brandName: "Gainlist", // working name. App Store search Dec 8 2026 found no app by this name. Not a trademark clearance.
  businessName: "Ethan Beirne", // sole proprietor DBA, like the other ventures
  supportEmail: "ethan.g.beirne@gmail.com",

  price: 9, // dollars a month (changed from a $19 one-time plan on Dec 9 2026)
  // Stripe Payment Link for the $9 a month plan. Empty = button shows "opening soon".
  // When created: set its after-payment redirect to <site>/thanks.html.
  // The page adds ?client_reference_id=<quiz answers> and ?prefilled_email=<email> so every order carries the intake.
  stripeLink: "https://buy.stripe.com/5kQaEZ4HQ7KhgBp9MV4Rq0j", // $9/month, created Dec 9 2026, capped at 300 subscribers, redirects to gainlist.app/thanks.html
  // Old one-time link (not used by the site any more): https://buy.stripe.com/5kQ5kFeiq4y53ODaQZ4Rq0i

  loseLive: true, // fat-loss goal in the quiz and the app. Turned on Dec 11 2026 after the engine checks passed. false hides it.
  deliveryHours: 24,
  foundingSpots: 300, // honest cap: the Stripe link stops at 300 subscribers

  // Free event counters (no account, no cookies): abacus.jasoncameron.dev/<op>/<namespace>/<key>
  counterNamespace: "gainlist-test1"
};
