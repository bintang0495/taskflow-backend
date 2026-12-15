import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { IUserRepository, UserCredentials } from '../domain/user.repository.interface.js';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.prismaService.user.findUnique({
      where: { email },
      select: { id: true, email: true, passwordHash: true },
    });
  }
}
