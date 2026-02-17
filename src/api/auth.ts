/**
 * Authentication API functions.
 */
import apiClient from './client';
import type { LoginCredentials, LoginResponse } from '../types/auth';

// Re-export types for convenience
export type { LoginCredentials, LoginResponse, User } from '../types/auth';

/**
 * Login with email and password.
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
  return response.data;
}
