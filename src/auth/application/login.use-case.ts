import { Inject, Injectable } from '@nestjs/common';
import { USER_REPOSITORY } from '../domain/user.repository.interface.js';
import type { IUserRepository } from '../domain/user.repository.interface.js';
import { PASSWORD_VERIFIER } from '../domain/password-verifier.interface.js';
import type { IPasswordVerifier } from '../domain/password-verifier.interface.js';
import { ACCESS_TOKEN_ISSUER } from '../domain/access-token.interface.js';
import type { IAccessTokenIssuer } from '../domain/access-token.interface.js';
import { InvalidCredentialsError } from '../domain/invalid-credentials.error.js';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string;
  user: { id: string; email: string };
}

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_VERIFIER) private readonly passwordVerifier: IPasswordVerifier,
    @Inject(ACCESS_TOKEN_ISSUER) private readonly accessTokenIssuer: IAccessTokenIssuer,
  ) {}

  async execute(input: LoginInput): Promise<LoginResult> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const userCredentials = await this.userRepository.findCredentialsByEmail(normalizedEmail);

    // Verifikasi selalu dijalankan, termasuk saat user tidak ditemukan (lihat kontrak IPasswordVerifier).
    const isPasswordValid = await this.passwordVerifier.verify(
      input.password,
      userCredentials?.passwordHash ?? null,
    );

    if (!userCredentials || !isPasswordValid) {
      throw new InvalidCredentialsError();
    }

    const accessToken = await this.accessTokenIssuer.issue({ userId: userCredentials.id });

    return {
      accessToken,
      user: { id: userCredentials.id, email: userCredentials.email },
    };
  }
}
