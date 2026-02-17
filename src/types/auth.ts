/**
 * Authentication type definitions.
 */

export type LoginCredentials = {
  email: string;
  password: string;
};

export type User = {
  id: string;
  email: string;
  full_name: string | null;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user: User;
};
