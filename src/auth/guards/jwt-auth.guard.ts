import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ACCESS_TOKEN_VERIFIER } from '../domain/access-token.interface.js';
import type { IAccessTokenVerifier } from '../domain/access-token.interface.js';
import { ACCESS_TOKEN_COOKIE } from '../auth.constants.js';
import type { AuthenticatedRequest } from '../auth.types.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(ACCESS_TOKEN_VERIFIER) private readonly accessTokenVerifier: IAccessTokenVerifier,
  ) {}

  async canActivate(executionContext: ExecutionContext): Promise<boolean> {
    const request = executionContext.switchToHttp().getRequest<AuthenticatedRequest>();

    const accessToken = request.cookies?.[ACCESS_TOKEN_COOKIE];
    if (!accessToken) throw new UnauthorizedException();

    const accessTokenClaims = await this.accessTokenVerifier.verify(accessToken);
    if (!accessTokenClaims) throw new UnauthorizedException();

    request.authenticatedUser = { userId: accessTokenClaims.userId };
    return true;
  }
}
