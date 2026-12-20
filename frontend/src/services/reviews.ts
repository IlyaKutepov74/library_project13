import api from '../api.js';
import type { Review, ReviewCreate } from '../types.js';

export async function getReviews(): Promise<Review[]> {
  const { data } = await api.get<Review[]>('/reviews/');
  return data;
}

export async function createReview(payload: ReviewCreate): Promise<Review> {
  const { data } = await api.post<Review>('/reviews/', payload);
  return data;
}
