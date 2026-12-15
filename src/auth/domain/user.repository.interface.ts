export const USER_REPOSITORY = 'USER_REPOSITORY';

// Data yang dibutuhkan untuk memverifikasi login. Memuat hash password,
// jadi tipe ini tidak boleh dikirim keluar dari modul auth.
export interface UserCredentials {
  id: string;
  email: string;
  passwordHash: string;
}

export interface IUserRepository {
  findCredentialsByEmail(email: string): Promise<UserCredentials | null>;
}
