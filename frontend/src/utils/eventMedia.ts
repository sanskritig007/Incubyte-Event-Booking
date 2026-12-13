import { EventItem } from '../types';

const EVENT_CODE_POSTERS: Record<string, string> = {
  'CONCERT-JOON': '/images/events/joon.jpg',
  'CONCERT-POP': '/images/events/popular.jpg',
  'CONCERT-SYNC': '/images/events/sync.jpg',
  'CONCERT-BOLLY': '/images/events/bollywood.jpg',
  'CONF-TEDX': '/images/events/tedx.jpg',
  'CONF-CAP': '/images/events/capital.jpg',
  'SPORT-KUIA': '/images/events/kuia.jpg',
  'SPORT-BADM': '/images/events/badminton.jpg',
};

const CATEGORY_FALLBACK_POSTERS: Record<string, string> = {
  concert: '/images/events/joon.jpg',
  conference: '/images/events/tedx.jpg',
  sports: '/images/events/kuia.jpg',
  theatre: '/images/events/popular.jpg',
};

const EVENT_DESCRIPTIONS: Record<string, string> = {
  'CONCERT-JOON':
    'An evening of originals, raw acoustic energy, and unforgettable live music under the courtyard lights. Join JOON for a high-energy set blending indie rock, soul, and crowd favorites.',
  'CONCERT-POP':
    'Experience a stadium-scale audio-visual spectacle featuring chart-topping synth-pop anthems, dramatic stage lighting, and an electrifying crowd atmosphere.',
  'CONCERT-SYNC':
    'Sundays hit differently at SYNC. Expect back-to-back DJ sets, immersive club visuals, and non-stop electronic & hip-hop grooves till late.',
  'CONCERT-BOLLY':
    'Get ready for the ultimate Bollywood Night featuring Amit Saxena live on the decks — classic remixes, high-voltage drops, and dance-floor anthems all night.',
  'CONF-TEDX':
    'Independently organized TEDx gathering bringing together founders, researchers, and storytellers to share ideas worth spreading across tech, design, and society.',
  'CONF-CAP':
    'Meet the leaders driving excellence and building legacies. A full-day executive summit with keynote panels, fireside chats, and curated networking.',
  'SPORT-KUIA':
    'Track sprints, relays, and multi-sport showdowns at the annual KUIA Athletics Meet. Cheer for top athletes competing across track and field.',
  'SPORT-BADM':
    'Fast-paced rallies, smash duels, and knockout championship rounds at the Pro Badminton Championship. Witness top-seeded shuttlers battle for the title.',
};

export function getEventPoster(event: Pick<EventItem, 'eventCode' | 'category' | 'imageUrl'>): string {
  if (event.imageUrl) return event.imageUrl;

  const byCode = EVENT_CODE_POSTERS[event.eventCode.toUpperCase()];
  if (byCode) return byCode;

  return (
    CATEGORY_FALLBACK_POSTERS[event.category.toLowerCase()] ||
    '/images/events/sync.jpg'
  );
}

export function getEventDescription(event: Pick<EventItem, 'eventCode' | 'name' | 'category' | 'venue'>): string {
  const custom = EVENT_DESCRIPTIONS[event.eventCode.toUpperCase()];
  if (custom) return custom;

  return `Join us live for ${event.name} at ${event.venue}. Reserve your seats early for an unforgettable ${event.category} experience with instant e-ticket confirmation.`;
}
