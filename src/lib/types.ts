export type EventType = 'live' | 'release' | 'other';

export const EVENT_TYPE_LABEL: Record<EventType, string> = {
  live: 'LIVE',
  release: 'RELEASE',
  other: 'OTHER',
};

export type EventRow = {
  id: string;
  event_date: string; // YYYY-MM-DD
  type: EventType;
  title: string;
  venue: string | null;
  venue_url: string | null;
  address: string | null;
  open_time: string | null;
  start_time: string | null;
  ticket_url: string | null;
  ticket_price: string | null;
  ticket_note: string | null;
  lineup: string | null;
  description: string | null;
  flyer_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type EventInput = Omit<EventRow, 'id' | 'created_at' | 'updated_at'>;

export type TrackRow = {
  id: string;
  track_no: number;
  title: string;
  duration: string | null;
  release_name: string | null;
  release_date: string | null;
  audio_url: string | null;
  streaming_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type TrackInput = Omit<TrackRow, 'id' | 'created_at' | 'updated_at'>;

export type PhotoRow = {
  id: string;
  image_url: string;
  caption: string | null;
  x: number;
  y: number;
  rot: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};
