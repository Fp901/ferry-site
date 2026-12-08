// Shared structured data for The Ferry Cafe.
// Single source of truth for NAP (name/address/phone), hours, geo and ratings.
// imported by Layout.astro so every page carries LocalBusiness data.

export const SITE = 'https://theferry.cafe';

/**
 * Temporary holiday opening hours. Drives both the site-wide notice
 * (src/components/SeasonalNotice.astro) and the schema entries below.
 * Both disappear automatically from any build made after `to`, so a
 * rebuild + deploy after the end date removes them. Update for next year.
 */
export const SEASONAL_HOURS = {
  from: '2026-12-19',
  to: '2027-01-03',
  opens: '10:00',
  closes: '15:00',
  // Every closed date, including the pre-Christmas closures (kept in step
  // with the Google Business Profile special hours).
  closed: [
    { date: '2026-12-08', day: 'Tuesday' },
    { date: '2026-12-09', day: 'Wednesday' },
    { date: '2026-12-10', day: 'Thursday' },
    { date: '2026-12-16', day: 'Wednesday' },
    { date: '2026-12-17', day: 'Thursday' },
    { date: '2026-12-18', day: 'Friday' },
    { date: '2026-12-25', day: 'Friday' },
    { date: '2026-12-26', day: 'Saturday' },
  ],
  heading: 'December, Christmas & New Year opening hours',
  // Shown as separate lines in the pop-up (src/components/SeasonalNotice.astro).
  lines: [
    { label: 'Closed', when: '9–10 December and 16–18 December' },
    { label: 'Open every day, 10am–3pm', when: 'Saturday 19 December to Sunday 3 January' },
    { label: 'Closed', when: 'Christmas Day and Boxing Day (25 & 26 December)' },
  ],
};

/** True while the seasonal hours are current or upcoming (evaluated at build time). */
export const seasonalHoursActive =
  new Date() <= new Date(`${SEASONAL_HOURS.to}T23:59:59Z`);

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Holiday hours in Google's documented pattern: a validFrom/validThrough range,
// plus single-day entries with opens = closes = 00:00 to mark closed days.
const seasonalHoursSchema = seasonalHoursActive
  ? [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ALL_DAYS,
        opens: SEASONAL_HOURS.opens,
        closes: SEASONAL_HOURS.closes,
        validFrom: SEASONAL_HOURS.from,
        validThrough: SEASONAL_HOURS.to,
      },
      ...SEASONAL_HOURS.closed.map(c => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: c.day,
        opens: '00:00',
        closes: '00:00',
        validFrom: c.date,
        validThrough: c.date,
      })),
    ]
  : [];

/**
 * Restaurant / LocalBusiness schema rendered site-wide.
 *
 * aggregateRating uses Google as the single source. Re-confirm the live count on
 * the Google Business Profile before launch and keep the visible badge in
 * src/pages/index.astro matching ratingValue / reviewCount exactly.
 */
export const restaurantSchema = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  '@id': `${SITE}/#restaurant`,
  name: 'The Ferry Cafe',
  description:
    'Iconic 1950s-themed seaside café at Felixstowe Ferry, famous for hand-battered fish & chips. Also serving cooked breakfasts, brunch, large artisan baker\'s rolls, homemade cakes and barista coffee with views over the River Deben estuary. Est. 1953.',
  url: `${SITE}/`,
  telephone: '+441394276305',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Felixstowe Ferry',
    addressLocality: 'Felixstowe',
    addressRegion: 'Suffolk',
    postalCode: 'IP11 9RZ',
    addressCountry: 'GB',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 51.9664, longitude: 1.3765 },
  // Café opening hours. Kitchen stops serving at 14:00; the café stays open to
  // 15:00. Sat & Sun open 10:00; Wed/Thu/Fri open 11:00.
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Wednesday', 'Thursday', 'Friday'],
      opens: '11:00',
      closes: '15:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Saturday', 'Sunday'],
      opens: '10:00',
      closes: '15:00',
    },
    ...seasonalHoursSchema,
  ],
  servesCuisine: ['Fish and Chips', 'Seafood', 'British', 'Breakfast'],
  priceRange: '££',
  hasMap: 'https://maps.google.com/?q=The+Ferry+Cafe+Felixstowe+Ferry+IP11+9RZ',
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Dog Friendly', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Outdoor Seating', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Takeaway', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Parking', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Licensed / Serves Alcohol', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Good for Children', value: true },
  ],
  menu: `${SITE}/menu/`,
  hasMenu: `${SITE}/menu/`,
  acceptsReservations: false,
  sameAs: [
    'https://www.facebook.com/p/The-Ferry-Cafe-100048562395567/',
    'https://www.tripadvisor.co.uk/Restaurant_Review-g503747-d4047876-Reviews-The_Ferry_Cafe-Felixstowe_Suffolk_East_Anglia_England.html',
    'https://www.google.com/maps/place/?q=place_id:ChIJIeBvYUN42UcRWsRJ8xkySJE',
  ],
  foundingDate: '1953',
  image: `${SITE}/og-image.jpg`,
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.2',
    reviewCount: '473',
    bestRating: '5',
    worstRating: '1',
  },
};

/** Build a BreadcrumbList schema from [name, path] pairs. */
export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      // Trailing slash to match canonical URLs.
      item: item.path === '/' ? `${SITE}/` : `${SITE}${item.path.replace(/\/+$/, '')}/`,
    })),
  };
}
