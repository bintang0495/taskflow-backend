import { LoginUseCase } from './login.use-case.js';
import { InvalidCredentialsError } from '../domain/invalid-credentials.error.js';
import type { IUserRepository, UserCredentials } from '../domain/user.repository.interface.js';
import type { IPasswordVerifier } from '../domain/password-verifier.interface.js';
import type { AccessTokenClaims, IAccessTokenIssuer } from '../domain/access-token.interface.js';

// Pengganti (fake) yang sederhana: tidak butuh database, bcrypt, maupun JWT sungguhan.
class FakeUserRepository implements IUserRepository {
  requestedEmails: string[] = [];
  constructor(private readonly storedUser: UserCredentials | null) {}

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    this.requestedEmails.push(email);
    return this.storedUser;
  }
}

class FakePasswordVerifier implements IPasswordVerifier {
  verifyCallCount = 0;

  async verify(plainPassword: string, storedPasswordHash: string | null): Promise<boolean> {
    this.verifyCallCount += 1;
    return storedPasswordHash !== null && storedPasswordHash === `hash-of:${plainPassword}`;
  }
}

class FakeAccessTokenIssuer implements IAccessTokenIssuer {
  async issue(claims: AccessTokenClaims): Promise<string> {
    return `token-for:${claims.userId}`;
  }
}

const registeredUser: UserCredentials = {
  id: 'user-1',
  email: 'admin@majujaya.com',
  passwordHash: 'hash-of:Password123!',
};

function createLoginUseCase(storedUser: UserCredentials | null) {
  const userRepository = new FakeUserRepository(storedUser);
  const passwordVerifier = new FakePasswordVerifier();
  const loginUseCase = new LoginUseCase(userRepository, passwordVerifier, new FakeAccessTokenIssuer());
  return { loginUseCase, userRepository, passwordVerifier };
}

describe('LoginUseCase', () => {
  it('menerbitkan token dan hanya mengembalikan id + email (tanpa hash password)', async () => {
    const { loginUseCase } = createLoginUseCase(registeredUser);

    const loginResult = await loginUseCase.execute({ email: 'admin@majujaya.com', password: 'Password123!' });

    expect(loginResult.accessToken).toBe('token-for:user-1');
    expect(loginResult.user).toEqual({ id: 'user-1', email: 'admin@majujaya.com' });
    expect(JSON.stringify(loginResult)).not.toContain('hash-of');
  });

  it('menormalisasi email (trim + huruf kecil) sebelum mencari user', async () => {
    const { loginUseCase, userRepository } = createLoginUseCase(registeredUser);

    await loginUseCase.execute({ email: '  Admin@MajuJaya.com ', password: 'Password123!' });

    expect(userRepository.requestedEmails).toEqual(['admin@majujaya.com']);
  });

  it('menolak password yang salah dengan InvalidCredentialsError', async () => {
    const { loginUseCase } = createLoginUseCase(registeredUser);

    await expect(
      loginUseCase.execute({ email: 'admin@majujaya.com', password: 'salah' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('menolak email tak dikenal, tetap menjalankan verifikasi password (cegah timing attack)', async () => {
    const { loginUseCase, passwordVerifier } = createLoginUseCase(null);

    await expect(
      loginUseCase.execute({ email: 'tidak-ada@majujaya.com', password: 'apa-saja' }),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    expect(passwordVerifier.verifyCallCount).toBe(1);
  });

  it('memakai pesan yang sama untuk email tak dikenal dan password salah', async () => {
    const unknownEmailCase = createLoginUseCase(null);
    const wrongPasswordCase = createLoginUseCase(registeredUser);

    const unknownEmailError = await unknownEmailCase.loginUseCase
      .execute({ email: 'x@majujaya.com', password: 'x' })
      .catch((error: Error) => error);
    const wrongPasswordError = await wrongPasswordCase.loginUseCase
      .execute({ email: 'admin@majujaya.com', password: 'salah' })
      .catch((error: Error) => error);

    expect((unknownEmailError as Error).message).toBe((wrongPasswordError as Error).message);
  });
});
