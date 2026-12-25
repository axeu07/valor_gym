/** LocalBusiness (HealthClub) structured data, built from content.ts so it never drifts from the page. */
import { contact, site, zones } from "./content";
import { asset } from "./media";

/** Set NEXT_PUBLIC_SITE_URL once the gym has a domain. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:4310";

// Opening hours, prices and ratings are left out: none of them are confirmed.
export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HealthClub",
  name: site.name,
  url: `${SITE_URL}${asset("/")}`,
  telephone: contact.phoneE164,
  email: contact.email.value,
  image: `${SITE_URL}${asset("/og.jpg")}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${contact.address.line1}, ${contact.address.line2}`,
    addressLocality: contact.address.city,
    addressRegion: contact.address.region,
    postalCode: contact.address.postalCode,
    addressCountry: contact.address.country,
  },
  geo: { "@type": "GeoCoordinates", latitude: contact.geo.lat, longitude: contact.geo.lng },
  sameAs: [contact.instagram.value.url],
  amenityFeature: zones.items.map((z) => ({ "@type": "LocationFeatureSpecification", name: `${z.name} zone`, value: true })),
};
