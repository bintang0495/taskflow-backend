import { JwtService } from '@nestjs/jwt';
import { JwtAccessTokenService } from './jwt-access-token.service.js';

const TEST_SECRET = 'rahasia-khusus-tes-yang-cukup-panjang-12345';

function createAccessTokenService(secret: string, expiresInSeconds = 60) {
  const jwtService = new JwtService({
    secret,
    signOptions: { algorithm: 'HS256', expiresIn: expiresInSeconds },
    verifyOptions: { algorithms: ['HS256'] },
  });
  return new JwtAccessTokenService(jwtService);
}

describe('JwtAccessTokenService', () => {
  it('token yang diterbitkan bisa diverifikasi dan mengembalikan userId yang sama', async () => {
    const accessTokenService = createAccessTokenService(TEST_SECRET);

    const accessToken = await accessTokenService.issue({ userId: 'user-1' });

    expect(await accessTokenService.verify(accessToken)).toEqual({ userId: 'user-1' });
  });

  it('mengembalikan null untuk token yang dirusak', async () => {
    const accessTokenService = createAccessTokenService(TEST_SECRET);
    const accessToken = await accessTokenService.issue({ userId: 'user-1' });

    expect(await accessTokenService.verify(accessToken.slice(0, -2) + 'xx')).toBeNull();
  });

  it('mengembalikan null untuk token yang ditandatangani secret lain', async () => {
    const attackerTokenService = createAccessTokenService('secret-milik-penyerang-yang-juga-panjang-99');
    const forgedAccessToken = await attackerTokenService.issue({ userId: 'user-1' });

    expect(await createAccessTokenService(TEST_SECRET).verify(forgedAccessToken)).toBeNull();
  });

  it('mengembalikan null untuk token yang sudah kedaluwarsa', async () => {
    const accessTokenService = createAccessTokenService(TEST_SECRET, -10);
    const expiredAccessToken = await accessTokenService.issue({ userId: 'user-1' });

    expect(await accessTokenService.verify(expiredAccessToken)).toBeNull();
  });

  it('mengembalikan null untuk teks sembarang', async () => {
    expect(await createAccessTokenService(TEST_SECRET).verify('bukan-token')).toBeNull();
  });
});
