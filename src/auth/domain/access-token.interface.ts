export const ACCESS_TOKEN_ISSUER = 'ACCESS_TOKEN_ISSUER';
export const ACCESS_TOKEN_VERIFIER = 'ACCESS_TOKEN_VERIFIER';

// Isi token menurut kacamata aplikasi (bukan menurut format JWT).
export interface AccessTokenClaims {
  userId: string;
}

// Dipakai oleh LoginUseCase: hanya butuh menerbitkan token.
export interface IAccessTokenIssuer {
  issue(claims: AccessTokenClaims): Promise<string>;
}

// Dipakai oleh JwtAuthGuard: hanya butuh memeriksa token.
export interface IAccessTokenVerifier {
  /** Mengembalikan null untuk token apa pun yang tidak valid (rusak, kedaluwarsa, dipalsukan). */
  verify(accessToken: string): Promise<AccessTokenClaims | null>;
}
