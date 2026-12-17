export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=80';

export const POPULAR_DESTINATIONS = [
  {
    id: 'goa-india',
    name: 'Goa',
    country: 'India',
    region: 'Konkan Coast',
    lat: 15.2993,
    lon: 74.124,
    category: 'Beach & Coast',
    tagline: 'Sun-drenched beaches, Portuguese heritage, and vibrant coastal culture.',
    image:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'manali-india',
    name: 'Manali',
    country: 'India',
    region: 'Himachal Pradesh',
    lat: 32.2432,
    lon: 77.1892,
    category: 'Mountains & Nature',
    tagline: 'Alpine pine valleys, snow-capped Himalayan peaks, and riverside trails.',
    image:
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'mumbai-india',
    name: 'Mumbai',
    country: 'India',
    region: 'Maharashtra',
    lat: 19.076,
    lon: 72.8777,
    category: 'City & Culture',
    tagline: 'Historic seafronts, Victorian architecture, and unstoppable coastal energy.',
    image:
      'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'paris-france',
    name: 'Paris',
    country: 'France',
    region: 'Île-de-France',
    lat: 48.8566,
    lon: 2.3522,
    category: 'Heritage & Art',
    tagline: 'Iconic boulevards, world-renowned museums, and riverside cafés along the Seine.',
    image:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'tokyo-japan',
    name: 'Tokyo',
    country: 'Japan',
    region: 'Kanto',
    lat: 35.6762,
    lon: 139.6503,
    category: 'City & Culture',
    tagline: 'Neon-lit districts, serene centuries-old shrines, and culinary mastery.',
    image:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'santorini-greece',
    name: 'Santorini',
    country: 'Greece',
    region: 'Cyclades',
    lat: 36.3932,
    lon: 25.4615,
    category: 'Island & Coast',
    tagline: 'Cliffside whitewashed villages overlooking the deep blue Aegean Sea.',
    image:
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'kyoto-japan',
    name: 'Kyoto',
    country: 'Japan',
    region: 'Kansai',
    lat: 35.0116,
    lon: 135.7681,
    category: 'Heritage & Art',
    tagline: 'Bamboo groves, tranquil Zen gardens, and timeless wooden temples.',
    image:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'interlaken-switzerland',
    name: 'Interlaken',
    country: 'Switzerland',
    region: 'Bernese Oberland',
    lat: 46.6863,
    lon: 7.8632,
    category: 'Mountains & Nature',
    tagline: 'Turquoise glacial lakes framed by the dramatic Eiger and Jungfrau peaks.',
    image:
      'https://images.unsplash.com/photo-1527668752968-14dc70a27c95?auto=format&fit=crop&w=1000&q=80',
  },
];

export const CATEGORY_FALLBACK_IMAGES = {
  'Beach & Coast':
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  'Mountains & Nature':
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
  'City & Culture':
    'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1000&q=80',
  'Heritage & Art':
    'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1000&q=80',
  'Island & Coast':
    'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
  Destination:
    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80',
};

export function getFallbackImage(category = 'Destination', seedText = '') {
  const pool = [
    CATEGORY_FALLBACK_IMAGES[category] || CATEGORY_FALLBACK_IMAGES.Destination,
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80',
  ];
  if (!seedText) return pool[0];
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % pool.length;
  }
  return pool[Math.abs(hash)];
}
