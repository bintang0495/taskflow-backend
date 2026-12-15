import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type {
  AccessTokenClaims,
  IAccessTokenIssuer,
  IAccessTokenVerifier,
} from '../domain/access-token.interface.js';

@Injectable()
export class JwtAccessTokenService implements IAccessTokenIssuer, IAccessTokenVerifier {
  constructor(private readonly jwtService: JwtService) {}

  issue(claims: AccessTokenClaims): Promise<string> {
    // `sub` (subject) adalah nama klaim standar JWT untuk "siapa pemilik token ini".
    return this.jwtService.signAsync({ sub: claims.userId });
  }

  async verify(accessToken: string): Promise<AccessTokenClaims | null> {
    try {
      const tokenPayload = await this.jwtService.verifyAsync<{ sub?: unknown }>(accessToken);
      return typeof tokenPayload.sub === 'string' ? { userId: tokenPayload.sub } : null;
    } catch {
      return null;
    }
  }
}
