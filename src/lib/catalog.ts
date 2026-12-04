import { categoryFor, type Place } from '../data/places';
export interface Filters { query?: string; category?: string; price?: string; outing?: string }
export const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function filterPlaces(places: Place[], f: Filters) {
  const query = normalize(f.query ?? '');
  return places.filter(p => (!query || normalize(`${p.name} ${p.summary} ${p.area} ${categoryFor(p.category).name}`).includes(query))
    && (!f.category || p.category === f.category) && (!f.price || p.price === f.price)
    && (!f.outing || p.tags.some(tag => tag === f.outing)));
}
export function distanceKm(a: [number, number], b: [number, number]) {
  const rad = (n: number) => n * Math.PI / 180;
  const dlat = rad(b[0] - a[0]), dlon = rad(b[1] - a[1]);
  const x = Math.sin(dlat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dlon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}
export function randomPlace(items: Place[], random = Math.random): Place | undefined {
  return items.length ? items[Math.min(items.length - 1, Math.max(0, Math.floor(random() * items.length)))] : undefined;
}
export function directionsUrl(place: Place) {
  return place.coordinatePrecision === 'verified' && !place.isDemo
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.coordinates.join(','))}` : undefined;
}
export function safeExternalUrl(value?: string) {
  try { const url = new URL(value ?? ''); return url.protocol === 'https:' ? url.href : undefined; } catch { return undefined; }
}
