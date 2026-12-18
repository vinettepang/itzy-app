import { CHEER_GUIDES, songTitleToCheerSlug } from '@/pages/cheer/cheerData';
import raw from './tours.json';

export type SetlistPlace = 'OPENING' | 'MAIN SET' | 'COVER' | 'SOLO' | 'HITS' | 'ENCORE';

export type TourSong = {
  title: string;
  /** Member for solo stages or cover performances */
  member?: string;
  place: SetlistPlace;
  year: string;
};

export type TourRecord = {
  id: string;
  n: number;
  theme: string;
  ordinal: string;
  yearLabel: string;
  years: string;
  period: string;
  poster: string;
  songs: TourSong[];
};

const FILE = raw as { tours: TourRecord[] };

export const TOURS: TourRecord[] = FILE.tours;
export const DEFAULT_TOUR_ID = 'tunnel-vision';

export function tourById(id: string | null | undefined): TourRecord {
  return TOURS.find((t) => t.id === id) ?? TOURS.find((t) => t.id === DEFAULT_TOUR_ID) ?? TOURS[TOURS.length - 1];
}

export function songHasCheer(title: string): boolean {
  return Boolean(CHEER_GUIDES[songTitleToCheerSlug(title)]);
}

export function cheerHref(title: string): string {
  return `/pv/cheer/${songTitleToCheerSlug(title)}`;
}
