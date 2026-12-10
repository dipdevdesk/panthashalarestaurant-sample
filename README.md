# Panthashala Restaurant website

Existing React + TypeScript + Vite + Tailwind CSS + Framer Motion project, extended with client-side restaurant enquiry features while retaining the established page sections, typography, colours, gallery and responsive layout.

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Owner setup — one configuration file

Edit `src/data/restaurant.ts`. The project intentionally contains no invented contact details, address, coordinates, menu items or prices.

1. `phone`: public contact phone in international form, for example `+91...`.
2. `whatsappNumber`: WhatsApp Business number as digits only, country code included, with no plus sign, spaces or punctuation (for example `91XXXXXXXXXX`). The app validates 8–15 digits before creating a `wa.me` link.
3. `email`: real monitored email address. Contact form falls back to the visitor's email app if WhatsApp is not configured.
4. `instagramUrl`: complete verified Instagram profile URL. No generic Instagram link is shown when blank.
5. `address`: complete verified postal address.
6. `latitude` and `longitude`: actual restaurant coordinates. Alternatively supply the exact `googleMapsPlaceUrl`, `googleMapsDirectionsUrl` and/or `googleMapsEmbedUrl`. The map is not pinned to a guessed location; if only a verified address is entered, a Google Maps query/embed is derived from that exact address.
7. `siteUrl`: production origin, e.g. `https://www.example.com`, without a trailing slash. This drives canonical metadata and JSON-LD URL.
8. `openingHours`: add only confirmed hours. Each item uses Schema.org day names (`Monday`, `Tuesday`, etc.) and 24-hour times (`09:00`, `22:00`).
9. `currency` and `locale`: update to the restaurant's currency/locale if different from the defaults.
10. `ordering.deliveryEnabled`, `ordering.pickupEnabled`: turn off any service the restaurant does not offer.

## Configure the WhatsApp number

Set `whatsappNumber` in `src/data/restaurant.ts` to the international digits-only number. Do not include `+`, spaces, parentheses or hyphens. Both order and reservation forms use this one setting. The site opens a prefilled message; the customer must review and send it in WhatsApp, and the restaurant must manually confirm it.

## Add the real menu

In `src/data/restaurant.ts`, add categories and dishes using the existing `Dish` shape:

```ts
categories: ['Verified category'],
menu: [
  {
    id: 'stable-unique-dish-id',
    name: 'Owner-approved dish name',
    description: 'Optional approved description',
    category: 'Verified category',
    price: 250,
    image: '/images/dish.webp',
    available: true
  }
]
```

`price` must be a number in the configured currency (not a formatted string). Use a unique stable `id`. A dish without a valid price is displayed but cannot be added to the cart. `available: false` disables ordering. Never enter sample dishes or assumed prices in production.

## Ordering and reservations

- Cart items are stored in browser `localStorage`, so they remain when navigating between `/` and `/menu` in the same browser.
- Quantities are limited to 99 per dish. Subtotal and total are calculated from configured menu prices.
- No delivery fee, tax, payment processing, stock check or order database is implemented. The shown total is the menu subtotal; the restaurant must confirm any additional charges.
- WhatsApp is a customer-initiated handoff. The site does not know whether the customer actually sent the message and does not claim an order or reservation is confirmed.
- Reservation enquiries are sent to the configured WhatsApp number. No table inventory or automatic booking system exists.
- The contact form opens WhatsApp when configured, otherwise a `mailto:` draft when an email address is configured. It does not post to a backend.

## Google Maps

Add the verified address and/or coordinates. If using custom links, supply exact Google Maps URLs in the matching fields. An interactive map iframe is displayed only when an embed URL, verified coordinates or verified address is configured. Directions use the supplied directions/place URL first, then verified coordinates, then the verified address.

## SEO and deployment

- Titles, descriptions, Open Graph and Twitter metadata are set per route. Canonical URLs are emitted only after `siteUrl` is configured.
- Restaurant JSON-LD is emitted only when at least one verified address, phone or coordinate pair is configured. Optional fields are omitted until supplied.
- Replace `YOUR_DOMAIN` in `public/sitemap.xml` before production and add the matching Sitemap line to `public/robots.txt`.
- `/menu` is a client-side Vite route. Configure your host to serve `index.html` for unknown paths. `public/_redirects` is included for Netlify; `vercel.json` is included for Vercel.
- Build with `npm run build`; deploy the generated `dist/` directory to a static host. Configure HTTPS and the SPA fallback at the host.

## Images

Current photography is representative editorial imagery from Unsplash, not verified photographs of Panthashala or its dishes. Replace URLs in `restaurant.images` and dish images with owner-approved, compressed WebP/AVIF assets before launch. Gallery images are lazy-loaded.

## Backend and production limitations

This is a frontend-only website. There is no API server, order persistence, payment processing, table availability engine, email delivery service, admin menu editor, customer account, analytics or consent-management integration. WhatsApp click-to-chat is a handoff, not a delivery receipt. The owner must supply and verify all business details and test the live WhatsApp and Maps destinations before advertising the site.
