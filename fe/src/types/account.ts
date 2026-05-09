export interface Account {
  id_user: number;
  username: string;
  role: string;
  full_name?: string;
  email?: string;
}

export interface CreateAccountInput {
  id_user: number;
  username: string;
  password: string;
  role: string;
}

export interface UpdateAccountInput {
  username: string;
  password?: string;
  role?: string;
}
