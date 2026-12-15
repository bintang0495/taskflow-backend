import bcrypt from 'bcrypt';
import { BcryptPasswordVerifier } from './bcrypt-password-verifier.js';

describe('BcryptPasswordVerifier', () => {
  const passwordVerifier = new BcryptPasswordVerifier();

  it('true untuk password yang cocok, false untuk yang salah', async () => {
    const storedPasswordHash = await bcrypt.hash('Password123!', 4); // cost rendah agar tes cepat

    expect(await passwordVerifier.verify('Password123!', storedPasswordHash)).toBe(true);
    expect(await passwordVerifier.verify('salah', storedPasswordHash)).toBe(false);
  });

  it('false (bukan error) bila tidak ada hash tersimpan', async () => {
    expect(await passwordVerifier.verify('apa-saja', null)).toBe(false);
  });
});
