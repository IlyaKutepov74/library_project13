import api from '../api.js';
import type {
  ChangePasswordPayload,
  LoginCredentials,
  RegisterPayload,
  TokenResponse,
} from '../types.js';

export async function register(payload: RegisterPayload): Promise<unknown> {
  const { data } = await api.post('/users/register', payload);
  return data;
}

export async function login(credentials: LoginCredentials): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>('/users/login', credentials);
  return data;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<unknown> {
  const { data } = await api.post('/users/change-password', payload);
  return data;
}

export async function refreshToken(token: string): Promise<TokenResponse> {
  const { data } = await api.post<TokenResponse>('/users/refresh-token', { token });
  return data;
}
