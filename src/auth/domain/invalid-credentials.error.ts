// Error milik domain auth. Sengaja TIDAK memakai exception HTTP dari NestJS,
// agar lapisan Application tidak tahu apa pun tentang HTTP.
export class InvalidCredentialsError extends Error {
  constructor() {
    super('Email atau password salah');
    this.name = 'InvalidCredentialsError';
  }
}
