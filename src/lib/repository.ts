import { places, type Place } from '../data/places';
// UI depends on this contract. A future Supabase adapter implements it without changing pages.
export interface PlaceRepository { list(signal?: AbortSignal): Promise<Place[]> }
export const placeRepository: PlaceRepository = {
  async list(signal) {
    if (signal?.aborted) throw new DOMException('Operação cancelada', 'AbortError');
    return places;
  },
};
