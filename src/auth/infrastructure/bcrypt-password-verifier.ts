import { Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import type { IPasswordVerifier } from '../domain/password-verifier.interface.js';

const PASSWORD_HASH_COST = 12;

@Injectable()
export class BcryptPasswordVerifier implements IPasswordVerifier {
  // Hash palsu yang valid, dibuat sekali. Dipakai agar waktu respons tetap sama
  // ketika tidak ada hash tersimpan (user tidak ditemukan).
  private readonly placeholderPasswordHash = bcrypt.hashSync('placeholder-password', PASSWORD_HASH_COST);

  async verify(plainPassword: string, storedPasswordHash: string | null): Promise<boolean> {
    const isMatch = await bcrypt.compare(plainPassword, storedPasswordHash ?? this.placeholderPasswordHash);
    return storedPasswordHash !== null && isMatch;
  }
}
