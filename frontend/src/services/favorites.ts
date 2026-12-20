import api from '../api.js';
import type { Favorite, FavoriteCreate } from '../types.js';

export async function getFavorites(): Promise<Favorite[]> {
  const { data } = await api.get<Favorite[]>('/favorites/');
  return data;
}

export async function addFavorite(payload: FavoriteCreate): Promise<Favorite> {
  const { data } = await api.post<Favorite>('/favorites/', payload);
  return data;
}

export async function removeFavorite(id: number): Promise<void> {
  await api.delete(`/favorites/${id}`);
}
