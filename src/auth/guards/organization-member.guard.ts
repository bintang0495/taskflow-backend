import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ORGANIZATION_MEMBER_REPOSITORY } from '../domain/organization-member.repository.interface.js';
import type { IOrganizationMemberRepository } from '../domain/organization-member.repository.interface.js';
import type { AuthenticatedRequest } from '../auth.types.js';

@Injectable()
export class OrganizationMemberGuard implements CanActivate {
  constructor(
    @Inject(ORGANIZATION_MEMBER_REPOSITORY)
    private readonly organizationMemberRepository: IOrganizationMemberRepository,
  ) {}

  async canActivate(executionContext: ExecutionContext): Promise<boolean> {
    const request = executionContext.switchToHttp().getRequest<AuthenticatedRequest>();

    const authenticatedUserId = request.authenticatedUser?.userId;
    if (!authenticatedUserId) throw new UnauthorizedException();

    // Nilai ini dikirim klien lewat URL, jadi belum boleh dipercaya sebelum diperiksa.
    const organizationIdFromUrl = request.params['organizationId'];
    if (typeof organizationIdFromUrl !== 'string') throw new ForbiddenException();

    const organizationMembership = await this.organizationMemberRepository.findMembership(
      authenticatedUserId,
      organizationIdFromUrl,
    );

    // Pesan sama untuk "organisasi tidak ada" dan "bukan anggota": tidak membocorkan keberadaan organisasi.
    if (!organizationMembership) {
      throw new ForbiddenException('Tidak memiliki akses ke organisasi ini');
    }

    request.organizationMembership = organizationMembership;
    return true;
  }
}
