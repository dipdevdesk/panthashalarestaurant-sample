export type Dish = {
  id: string
  name: string
  description?: string
  /** Numeric amount in the configured currency. Do not use formatted strings here. */
  price?: number
  category: string
  image?: string
  tag?: string
  available?: boolean
}

export type OpeningHour = { day: string; opens: string; closes: string }

/**
 * Owner configuration. Replace blank values only with verified business details.
 * WhatsApp numbers must be international digits only (country code + number), e.g. 91XXXXXXXXXX.
 */
export const restaurant = {
  name: 'Panthashala Restaurant',
  brandName: 'PANTHASHALA',
  descriptor: 'RESTAURANT',
  description: 'Discover Panthashala Restaurant — food, atmosphere and the experience.',
  logo: '',
  siteUrl: '', // e.g. https://www.your-restaurant-domain.com
  phone: '+917501481011', // Public phone, preferably E.164: +91XXXXXXXXXX
  whatsappNumber: '07501481011', // wa.me format: digits only, country code included, no + or spaces
  email: '',
  instagramUrl: '',
  address: 'Deshbandhu Rd, Doctor Para, Rampurhat, West Bengal 731224', // Complete verified postal address
  latitude: null as number | null,
  longitude: null as number | null,
  googleMapsPlaceUrl: 'https://maps.app.goo.gl/8TZ1jHyWVAMmFgCj6',
  googleMapsDirectionsUrl: 'https://maps.app.goo.gl/8TZ1jHyWVAMmFgCj6',
  googleMapsEmbedUrl: '',
  currency: 'INR',
  locale: 'en-IN',
  openingHours: [
    { day: 'Monday', opens: '08:30', closes: '22:30' },
    { day: 'Tuesday', opens: '08:30', closes: '22:30' },
    { day: 'Wednesday', opens: '08:30', closes: '22:30' },
    { day: 'Thursday', opens: '08:30', closes: '22:30' },
    { day: 'Friday', opens: '08:30', closes: '22:30' },
    { day: 'Saturday', opens: '08:30', closes: '22:30' },
    { day: 'Sunday', opens: '08:30', closes: '22:30' },
  ] as OpeningHour[],
  ordering: {
    deliveryEnabled: true,
    pickupEnabled: true,
    deliveryNote: '',
    pickupNote: ''
  },
  reservation: { enabled: true },
  menu: [] as Dish[], // Add only the current, owner-approved menu and prices.
  categories: [] as string[],
  images: {
    hero: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=2200&q=88',
    story: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85',
    detail: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85',
    gallery: [
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=85',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=85',
      'https://images.unsplash.com/photo-1546549032-9571cd6b27df?auto=format&fit=crop&w=1100&q=85',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=85',
      'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1100&q=85',
      'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=1100&q=85'
    ]
  }
}
