export const PASSWORD_VERIFIER = 'PASSWORD_VERIFIER';

export interface IPasswordVerifier {
  /**
   * Mengembalikan true hanya jika password cocok dengan hash tersimpan.
   * Kontrak keamanan: bila `storedPasswordHash` null (user tidak ditemukan),
   * implementasi tetap harus menghabiskan waktu yang sebanding dan mengembalikan false,
   * supaya penyerang tidak bisa menebak email terdaftar dari selisih waktu respons.
   */
  verify(plainPassword: string, storedPasswordHash: string | null): Promise<boolean>;
}
