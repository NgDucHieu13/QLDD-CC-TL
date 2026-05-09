export interface AuthState {
  isLoginView: boolean;
}

export interface UserCredentials {
  email: string;
  password?: string;
}