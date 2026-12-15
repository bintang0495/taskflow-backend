import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { LoginUseCase } from './application/login.use-case.js';
import { USER_REPOSITORY } from './domain/user.repository.interface.js';
import { ORGANIZATION_MEMBER_REPOSITORY } from './domain/organization-member.repository.interface.js';
import { PASSWORD_VERIFIER } from './domain/password-verifier.interface.js';
import { ACCESS_TOKEN_ISSUER, ACCESS_TOKEN_VERIFIER } from './domain/access-token.interface.js';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository.js';
import { PrismaOrganizationMemberRepository } from './infrastructure/prisma-organization-member.repository.js';
import { BcryptPasswordVerifier } from './infrastructure/bcrypt-password-verifier.js';
import { JwtAccessTokenService } from './infrastructure/jwt-access-token.service.js';
import { ACCESS_TOKEN_TTL_SECONDS } from './auth.constants.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret || jwtSecret.length < 32) {
          throw new Error('JWT_SECRET wajib diisi (minimal 32 karakter)');
        }
        return {
          secret: jwtSecret,
          signOptions: { algorithm: 'HS256', expiresIn: ACCESS_TOKEN_TTL_SECONDS },
          verifyOptions: { algorithms: ['HS256'] },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    LoginUseCase,

    // Satu-satunya tempat yang memilih "alat" konkret untuk setiap kontrak.
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    { provide: ORGANIZATION_MEMBER_REPOSITORY, useClass: PrismaOrganizationMemberRepository },
    { provide: PASSWORD_VERIFIER, useClass: BcryptPasswordVerifier },

    // Satu kelas, dua kontrak terpisah (menerbitkan vs memeriksa token).
    JwtAccessTokenService,
    { provide: ACCESS_TOKEN_ISSUER, useExisting: JwtAccessTokenService },
    { provide: ACCESS_TOKEN_VERIFIER, useExisting: JwtAccessTokenService },
  ],
  // Hanya yang dibutuhkan guard di modul lain. USER_REPOSITORY (memuat hash password) tetap privat.
  exports: [ACCESS_TOKEN_VERIFIER, ORGANIZATION_MEMBER_REPOSITORY],
})
export class AuthModule {}
