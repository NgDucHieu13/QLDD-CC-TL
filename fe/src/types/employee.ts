export interface User {
  id_user: number;
  full_name: string;
  email: string;
  phone: string;
}

export type CreateUserInput = User;