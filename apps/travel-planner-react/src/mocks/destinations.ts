/**
 * Mock-Daten für Storybook – eine kleine Auswahl an Reisezielen.
 *
 * @remarks
 * Bewusst eine Kopie statt eines Imports von `mock-api/data.json`: Die Datei
 * enthält zur Laufzeit auch Benutzerkonten, die nicht in einen Storybook-Build
 * (z. B. bei Chromatic) gelangen dürfen. Die Daten entsprechen dem Format der
 * Mock-API (`GET /destinations`).
 *
 * @workshop storybook-react
 * @chapter storybook-react mocks/testdaten
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';

/* Constants */

/** Drei Reiseziele aus den Demodaten (Lissabon, Kyoto, Norwegische Fjorde). */
export const mockDestinations = [
  {
    id: 1,
    slug: 'lissabon-pt',
    title: 'Lissabon',
    description:
      'Historische Straßenbahnen, farbenfrohe Häuser und Aussichtspunkte über den Tejo machen Lissabon zum idealen Ziel für einen abwechslungsreichen Städtetrip.',
    country: 'Portugal',
    season: 'Frühling',
    tags: ['Städtereise', 'Kultur', 'Kulinarik', 'Meer'],
    price: 749,
    duration: 5,
    imageUrl:
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1600&q=85',
    details: {
      flightTime: 'ca. 3,5 h',
      language: 'Portugiesisch',
      monthlyRatings: [3, 3, 4, 5, 5, 4, 3, 3, 5, 5, 4, 3],
      priceDescription: 'Flug, Unterkunft und Nahverkehr für 5 Tage',
      costs: [
        {
          label: 'Flug (retour)',
          value: '220 €',
        },
        {
          label: 'Unterkunft / Nacht',
          value: '95 €',
        },
        {
          label: 'Nahverkehr / Tag',
          value: '7 €',
        },
        {
          label: 'Essen / Tag',
          value: '35 €',
        },
      ],
      coordinates: {
        latitude: 38.7223,
        longitude: -9.1393,
      },
      highlights: [
        {
          title: 'Alfama',
          description:
            'Enge Gassen, kleine Plätze und traditionelle Fado-Lokale.',
          imageUrl: 'https://loremflickr.com/800/600/lisbon,alfama?lock=101',
        },
        {
          title: 'Belém',
          description: 'Historische Bauwerke direkt am Ufer des Tejo.',
          imageUrl:
            'https://loremflickr.com/800/600/lisbon,belem,tower?lock=102',
        },
        {
          title: 'Tram 28',
          description: 'Die berühmte Straßenbahn durch Lissabons alte Viertel.',
          imageUrl:
            'https://loremflickr.com/800/600/lisbon,yellow,tram?lock=103',
        },
      ],
      similarDestinationIds: [9, 12, 6],
    },
  },
  {
    id: 4,
    slug: 'kyoto-jp',
    title: 'Kyoto',
    description:
      'Alte Tempel, traditionelle Gärten und Teehäuser prägen die frühere Kaiserstadt inmitten bewaldeter Hügel. Zur Kirschblüte im April ist Kyoto besonders eindrucksvoll, aber auch am vollsten und teuersten.',
    country: 'Japan',
    season: 'Frühling',
    tags: ['Kultur', 'Tempel', 'Kirschblüte', 'Kulinarik'],
    price: 2399,
    duration: 7,
    durationMax: 10,
    imageUrl:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=85',
    details: {
      flightTime: 'ca. 13 h',
      language: 'Japanisch',
      monthlyRatings: [1, 1, 3, 5, 4, 2, 1, 1, 3, 4, 5, 2],
      priceDescription: 'Flug, Unterkunft und Bahnpass für 7–10 Tage',
      costs: [
        {
          label: 'Flug (retour)',
          value: '1.100 €',
        },
        {
          label: 'Unterkunft / Nacht',
          value: '140 €',
        },
        {
          label: 'Bahnpass 7 Tage',
          value: '320 €',
        },
        {
          label: 'Essen / Tag',
          value: '45 €',
        },
      ],
      coordinates: {
        latitude: 35.0116,
        longitude: 135.7681,
      },
      highlights: [
        {
          title: 'Fushimi Inari',
          description:
            'Tausende Torii-Tore am Berghang, früh morgens noch angenehm leer.',
          imageUrl:
            'https://loremflickr.com/800/600/fushimi,inari,torii?lock=401',
        },
        {
          title: 'Arashiyama',
          description: 'Bambuswald und Affenpark am westlichen Stadtrand.',
          imageUrl:
            'https://loremflickr.com/800/600/arashiyama,bamboo,forest?lock=402',
        },
        {
          title: 'Kiyomizu-dera',
          description:
            'Berühmte Holzterrasse über der Stadt und UNESCO-Welterbe.',
          imageUrl:
            'https://loremflickr.com/800/600/kiyomizu,dera,kyoto?lock=403',
        },
      ],
      similarDestinationIds: [5, 6, 12],
    },
  },
  {
    id: 7,
    slug: 'norwegische-fjorde-no',
    title: 'Norwegische Fjorde',
    description:
      'Tiefe Fjorde, steile Berghänge und kleine Küstenorte bieten ideale Bedingungen für Wanderungen und ausgedehnte Touren durch die Natur.',
    country: 'Norwegen',
    season: 'Sommer',
    tags: ['Natur', 'Wandern', 'Roadtrip', 'Fjorde'],
    price: 1549,
    duration: 10,
    imageUrl:
      'https://images.unsplash.com/photo-1520769669658-f07657f5a307?auto=format&fit=crop&w=1600&q=85',
    details: {
      flightTime: 'ca. 2 h',
      language: 'Norwegisch',
      monthlyRatings: [1, 1, 2, 3, 4, 5, 5, 5, 4, 2, 1, 1],
      priceDescription: 'Flug, Unterkunft und Mietwagen für 10 Tage',
      costs: [
        {
          label: 'Flug (retour)',
          value: '280 €',
        },
        {
          label: 'Unterkunft / Nacht',
          value: '135 €',
        },
        {
          label: 'Mietwagen / Tag',
          value: '75 €',
        },
        {
          label: 'Essen / Tag',
          value: '50 €',
        },
      ],
      coordinates: {
        latitude: 61.5539,
        longitude: 6.9496,
      },
      highlights: [
        {
          title: 'Geirangerfjord',
          description: 'Steile Felswände und Wasserfälle entlang des Fjords.',
          imageUrl:
            'https://loremflickr.com/800/600/geirangerfjord,norway?lock=701',
        },
        {
          title: 'Preikestolen',
          description: 'Markante Felskanzel hoch über dem Lysefjord.',
          imageUrl:
            'https://loremflickr.com/800/600/preikestolen,lysefjord?lock=702',
        },
        {
          title: 'Flåmbahn',
          description: 'Spektakuläre Bahnstrecke durch das Gebirge.',
          imageUrl:
            'https://loremflickr.com/800/600/flam,railway,norway?lock=703',
        },
      ],
      similarDestinationIds: [3, 11, 12],
    },
  },
] satisfies Destination[];
